/* The course you chose: subjects, boards, topics and exam papers.
   Everything exported here is a live binding that setCourse() fills in, so other modules always see
   the current choice. Flashcard decks load only for the subjects you take.
   A subject that isn't in the catalogue (History, say) is one of your own. Its key starts with x, and the course keeps
   {n: its name, c: its colour, ex: how many exam papers} in place of an exam board. It has no specification here, so
   the decks you make for it (js/decks.js) are its topics. */
import { slug } from './util.js';
import { CATALOGUE, SUBJECT_ORDER } from './boards.js';
import { S } from './store.js';

export let SUBJ = {}, KEYS = [], ALL_TOPICS = [], EXAMS = [], LEARN = {}, SPECS = {}, PMT = {}, PAST = {}, HOME = {}, BASE = {};
export const CONF = [['Not started',''],['Red','r1'],['Amber','r2'],['Green','r3']];

/* where each subject's built-in flashcards live */
const DECKS = {ma:() => import('./data/cards-maths.js'), ph:() => import('./data/cards-physics.js'), ge:() => import('./data/cards-geography.js'),
  ch:() => import('./data/cards-chemistry.js'), bi:() => import('./data/cards-biology.js'), ps:() => import('./data/cards-psychology.js')};
const loaded = {};

/* A deck's `alias` lends its cards to other boards' topics: a list of topic ids, or [id, [card numbers], option].
   Cards keep the ids of the deck they come from, so progress follows a card wherever it is shown. */
function lend(D, list) {
  return list.flatMap(x => {
    const [src, nums, v] = typeof x === 'string' ? [x] : x, c = (v ? D[src]?.v?.[v] : D[src])?.c || [];
    const pre = 'b:' + src + ':' + (v ? slug(v) + ':' : '');
    return (nums || c.map((_, i) => i)).filter(i => c[i]).map(i => [c[i][0], c[i][1], pre + i]);
  });
}

/* a subject of your own: its key comes from its name, so adding it again brings back what you did in it */
export const ownKey = name => { const x = slug(name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')); return x ? 'x' + x : 'x' + [...name].map(ch => ch.codePointAt(0).toString(36)).join(''); };
/* names are typed by you (or come from a backup), so they lose anything that could be taken for part of the page */
const mineOf = sel => Object.entries(sel).filter(([k, v]) => /^x[a-z0-9-]+$/.test(k) && typeof v?.n === 'string' && v.n.trim()).map(([k, v]) => [k, {n:v.n.replace(/[<>"]/g, '').slice(0, 40), c:Math.min(6, Math.max(1, +v.c || 1)), ex:Math.min(6, Math.max(0, +v.ex || 0))}]);

/* sel = {ma:'edexcel', ch:'ocr', xhistory:{n:'History', c:1, ex:2}, ...}. Unknown subjects or boards are ignored. */
export async function setCourse(sel = {}) {
  const keys = SUBJECT_ORDER.filter(k => sel[k] && CATALOGUE[k]?.boards[sel[k]]), own = mineOf(sel);
  await Promise.all(keys.filter(k => DECKS[k] && !loaded[k]).map(async k => { loaded[k] = await DECKS[k](); }));
  /* 'own' stands in for the subject of a deck whose own subject you've dropped */
  const subj = {own:{name:'Other', board:'', papers:[], own:true}}, specs = {}, pmt = {}, past = {}, home = {}, base = {}, exams = [];
  for (const k of keys) {
    const b = sel[k], B = CATALOGUE[k].boards[b];
    subj[k] = {name:CATALOGUE[k].name, board:`${B.label} ${B.code}`, papers:B.groups.map(g => {
      const t = g.t.map(x => Array.isArray(x) ? x[0] : x), ids = g.t.map(x => Array.isArray(x) ? x[1] : k + '-' + slug(x));
      return {p:g.p, d:g.d || '', t, ids};
    })};
    specs[k] = {url:B.spec, sum:B.sum || B.exams.map(([p, len]) => p + (len ? ` (${len})` : '')).join(' · ') + '.'};
    pmt[k] = B.pmt; past[k] = B.past; home[k] = !!B.home;
    base[k] = Object.values(CATALOGUE[k].boards).find(x => x.home)?.label || '';
    /* exam ids stay as they were for the original three boards, so saved dates still line up */
    B.exams.forEach(([p, len], i) => exams.push({id:B.legacy ? `${k}-${i + 1}` : `${k}-${b}-${i + 1}`, k, p, len}));
  }
  for (const [k, v] of own) {
    subj[k] = {name:v.n, board:'', papers:[], own:true};
    for (let i = 1; i <= v.ex; i++) exams.push({id:`${k}-${i}`, k, p:`Paper ${i}`, len:''});
    document.documentElement.style.setProperty('--' + k, `var(--own${v.c})`);
  }
  SUBJ = subj; KEYS = [...keys, ...own.map(([k]) => k)]; SPECS = specs; PMT = pmt; PAST = past; HOME = home; BASE = base; EXAMS = exams;
  ALL_TOPICS = keys.flatMap(k => subj[k].papers.flatMap(p => p.ids));
  LEARN = Object.assign({}, ...keys.map(k => loaded[k]?.default || {}));
  /* x = lent cards; xv = lent cards for each option */
  for (const k of keys) for (const [id, a] of Object.entries(loaded[k]?.alias?.[sel[k]] || {}))
    LEARN[id] = Array.isArray(a) ? {x:lend(loaded[k].default, a)} : {xv:Object.fromEntries(Object.entries(a.v).map(([n, l]) => [n, lend(loaded[k].default, l)]))};
}

/* the decks you've made, for one subject or all of them */
const subjOf = d => KEYS.includes(d.k) ? d.k : 'own';
export const ownDecks = k => k == null ? S.decks : S.decks.filter(d => subjOf(d) === k);
/* a subject's topics in groups: its papers, then the decks you've made for it */
export const topicGroups = k => { const L = ownDecks(k); return [...SUBJ[k].papers, ...(L.length ? [{p:'Your decks', d:'', t:L.map(d => d.n), ids:L.map(d => d.id), own:true}] : [])]; };
/* the topics you rate and plan: the specification's or, in a subject of your own, the decks you've made for it */
export const topicIds = k => SUBJ[k].own ? ownDecks(k).map(d => d.id) : SUBJ[k].papers.flatMap(p => p.ids);
export const planTopics = () => KEYS.flatMap(topicIds);

/* what an id stands for: {k, t: name, paper, pd: what the paper covers, own: the deck, if it's one you made} */
export function topicRef(id) {
  if (String(id).startsWith('my-')) { const d = S.decks.find(x => x.id === id); return d ? {k:subjOf(d), t:d.n, paper:'Your decks', pd:'', own:d} : null; }
  for (const k of KEYS) for (const p of SUBJ[k].papers) { const i = p.ids.indexOf(id); if (i >= 0) return {k, t:p.t[i], paper:p.p, pd:p.d}; }
  return null;
}
