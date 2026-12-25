/* The course you chose: subjects, boards, topics and exam papers.
   Everything exported here is a live binding that setCourse() fills in, so other modules always see
   the current choice. Flashcard decks load only for the subjects you take.
   A subject that isn't in the catalogue (History, say) is one of your own. Its key starts with x, and the course keeps
   {n: its name, c: its colour, ex: how many exam papers} in place of an exam board. It has no specification here, so
   the decks you make for it (js/decks.js) are its topics. */
import { slug, today } from './util.js';
import { CATALOGUE, SUBJECT_ORDER, papersIn } from './boards.js';
import { S } from './store.js';

export let SUBJ = {}, KEYS = [], ALL_TOPICS = [], EXAMS = [], LEARN = {}, SPECS = {}, PMT = {}, PAST = {}, HOME = {}, BASE = {};
export const CONF = [['Not started',''],['Red','r1'],['Amber','r2'],['Green','r3']];

/* where each subject's built-in flashcards live */
const DECKS = {ma:() => import('./data/cards-maths.js'), ph:() => import('./data/cards-physics.js'), ge:() => import('./data/cards-geography.js'),
  ch:() => import('./data/cards-chemistry.js'), bi:() => import('./data/cards-biology.js'), ps:() => import('./data/cards-psychology.js')};
const loaded = {};

/* Maths keeps its cards in lists, and each topic says which ones are its: 'list 0 2 5, another-list' */
const drawn = (k, cards, from) => from.split(',').flatMap(x => {
  const [src, ...n] = x.trim().split(' '), L = cards[src] || [];
  return (n.length ? n.map(Number) : L.map((_, i) => i)).filter(i => L[i]).map(i => { const [q, a, s, w] = L[i]; return {id:`p:${k}-${src}:${i}`, q, a, s, w}; });
});

/* A deck's `alias` lends its cards to other boards' topics: a list of topic ids, or [id, [card numbers], option].
   Cards keep the ids of the deck they come from, so progress follows a card wherever it is shown. */
function lend(D, list) {
  return list.flatMap(x => {
    const [src, nums, v] = typeof x === 'string' ? [x] : x, c = (v ? D[src]?.v?.[v] : D[src])?.c || [];
    const pre = 'b:' + src + ':' + (v ? slug(v) + ':' : '');
    return (nums || c.map((_, i) => i)).filter(i => c[i]).map(i => ({id:pre + i, q:c[i][0], a:c[i][1]}));
  });
}

/* one of the built-in cards by its id, whatever subjects you take: for a friend's challenge (js/share.js) */
export async function cardById(id) {
  const m = /^([bp]):([a-z]{2})-([\w-]+)(?::([\w-]+))?:(\d+)$/.exec(id), k = m?.[2]; if (!k || !Object.hasOwn(DECKS, k)) return null;
  const F = loaded[k] ||= await DECKS[k](), get = (o, x) => o && Object.hasOwn(o, x) ? o[x] : null, i = +m[5];
  if (m[1] === 'p') { const c = get(F.cards, m[3])?.[i]; return c ? {id, k, q:c[0], a:c[1], s:c[2], w:c[3]} : null; }
  const D = get(F.default, `${k}-${m[3]}`), c = (m[4] ? Object.entries(D?.v || {}).find(([n]) => slug(n) === m[4])?.[1].c : D?.c)?.[i];
  return c ? {id, k, q:c[0], a:c[1]} : null;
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
      return {p:g.p, d:g.d || '', t, ids, y:g.y, s:g.s, on:g.on, just:g.just && Object.fromEntries(t.map((n, i) => [ids[i], g.just[n]]).filter(x => x[1]))};
    })};
    specs[k] = {url:B.spec, sum:B.sum || B.exams.map(([p, len]) => p + (len ? ` (${len})` : '')).join(' · ') + '.'};
    pmt[k] = B.pmt; past[k] = B.past; home[k] = !!B.home;
    base[k] = Object.values(CATALOGUE[k].boards).find(x => x.home)?.label || '';
    /* exam ids stay as they were for the original three boards, so saved dates still line up */
    B.exams.forEach(([p, len, m, was], i) => exams.push({id:B.legacy ? `${k}-${i + 1}` : `${k}-${b}-${i + 1}`, k, p, len, m, was}));
  }
  for (const [k, v] of own) {
    subj[k] = {name:v.n, board:'', papers:[], own:true};
    for (let i = 1; i <= v.ex; i++) exams.push({id:`${k}-${i}`, k, p:`Paper ${i}`, len:'', m:0});
    document.documentElement.style.setProperty('--' + k, `var(--own${v.c})`);
  }
  SUBJ = subj; KEYS = [...keys, ...own.map(([k]) => k)]; SPECS = specs; PMT = pmt; PAST = past; HOME = home; BASE = base; EXAMS = exams;
  ALL_TOPICS = keys.flatMap(k => subj[k].papers.flatMap(p => p.ids));
  LEARN = Object.assign({}, ...keys.map(k => loaded[k]?.default || {}));
  for (const k of keys) if (loaded[k]?.cards) for (const [id, t] of Object.entries(loaded[k].default)) LEARN[id] = {s:t.s, any:true, x:drawn(k, loaded[k].cards, t.from)};
  /* x = lent cards; xv = lent cards for each option */
  for (const k of keys) for (const [id, a] of Object.entries(loaded[k]?.alias?.[sel[k]] || {}))
    LEARN[id] = Array.isArray(a) ? {x:lend(loaded[k].default, a)} : {xv:Object.fromEntries(Object.entries(a.v).map(([n, l]) => [n, lend(loaded[k].default, l)]))};
  refs = {};
  for (const k of keys) for (const p of subj[k].papers) p.ids.forEach((id, i) => { refs[id] ||= {k, t:p.t[i], paper:p.p, pd:p.just?.[id] ? papersIn(p.just[id]) : p.d, y:p.y, s:p.s}; });
}

/* the decks you've made, for one subject or all of them */
const subjOf = d => KEYS.includes(d.k) ? d.k : 'own';
export const ownDecks = k => k == null ? S.decks : S.decks.filter(d => subjOf(d) === k);
/* a subject's topics in groups: its papers, then the decks you've made for it */
export const topicGroups = k => { const L = ownDecks(k); return [...(SUBJ[k]?.papers || []), ...(L.length ? [{p:'Your decks', d:'', t:L.map(d => d.n), ids:L.map(d => d.id), own:true}] : [])]; };
/* the topics you rate and plan: the specification's or, in a subject of your own, the decks you've made for it */
export const topicIds = k => !SUBJ[k] ? [] : SUBJ[k].own ? ownDecks(k).map(d => d.id) : SUBJ[k].papers.flatMap(p => p.ids);
/* the ones that are yours to learn now: next year's wait */
export const myTopics = k => topicIds(k).filter(id => !nextYear(id));
/* everything a plan can pick from, in spec order. In Year 2 the two years take turns, so a plan doesn't open with weeks of
   Year 1 */
export const planTopics = () => KEYS.flatMap(k => {
  const L = myTopics(k), two = L.filter(id => refs[id]?.y === 2), one = L.filter(id => refs[id]?.y !== 2), n = Math.max(one.length, two.length);
  return two.length && yearNow() === 2 ? Array.from({length:n}, (_, i) => [two[i], one[i]]).flat().filter(Boolean) : L;
});

/* what an id stands for: {k, t: name, paper, pd: what the paper covers, y and s: its year and part (Maths), own: the deck,
   if it's one you made} */
let refs = {};
export function topicRef(id) {
  if (String(id).startsWith('my-')) { const d = S.decks.find(x => x.id === id); return d ? {k:subjOf(d), t:d.n, paper:'Your decks', pd:'', own:d} : null; }
  return refs[id] || null;
}

/* Which year of the course you're in, for subjects split by year (Maths): 1 until the September before your exams, then 2.
   You can say otherwise in Settings (S.prefs.y2): 'on' for both years from now on, or 'off-2026' for Year 1 only, until
   the school year that began in 2026 is over. Year 2 topics wait while you're in Year 1: they're there to open, but
   nothing suggests them, unless you've rated one yourself. */
export const schoolYear = () => { const d = today(); return d.getFullYear() - (d.getMonth() < 8 ? 1 : 0); };
export const yearNow = () => S.prefs.y2 === 'on' ? 2 : S.prefs.y2 === 'off-' + schoolYear() || +S.prefs.year > schoolYear() + 1 ? 1 : 2;
export const splitByYear = k => !!SUBJ[k]?.papers.some(p => p.y);
export const nextYear = id => refs[id]?.y === 2 && !S.conf[id] && yearNow() === 1;
/* topics to leave out of anything Swotbook picks for you: next year's, and any you've said you haven't learned yet */
export const notYet = id => !!S.prefs.later?.[id] || nextYear(id);
