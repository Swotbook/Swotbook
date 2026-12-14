/* The course you chose: subjects, boards, topics and exam papers.
   Everything exported here is a live binding that setCourse() fills in, so other modules always see
   the current choice. Flashcard decks load only for the subjects you take. */
import { slug } from './util.js';
import { CATALOGUE, SUBJECT_ORDER } from './boards.js';

export let SUBJ = {}, KEYS = [], ALL_TOPICS = [], EXAMS = [], LEARN = {}, SPECS = {}, PMT = {}, PAST = {}, HOME = {};
export const CONF = [['Not started',''],['Red','r1'],['Amber','r2'],['Green','r3']];

/* where each subject's built-in flashcards live */
const DECKS = {ma:() => import('./data/cards-maths.js'), ph:() => import('./data/cards-physics.js'), ge:() => import('./data/cards-geography.js')};
const loaded = {};

/* sel = {ma:'edexcel', ch:'ocr', ...}. Unknown subjects or boards are ignored. */
export async function setCourse(sel = {}) {
  const keys = SUBJECT_ORDER.filter(k => sel[k] && CATALOGUE[k]?.boards[sel[k]]);
  await Promise.all(keys.filter(k => DECKS[k] && !loaded[k]).map(async k => { loaded[k] = (await DECKS[k]()).default; }));
  const subj = {}, specs = {}, pmt = {}, past = {}, home = {}, exams = [];
  for (const k of keys) {
    const b = sel[k], B = CATALOGUE[k].boards[b];
    subj[k] = {name:CATALOGUE[k].name, board:`${B.label} ${B.code}`, papers:B.groups.map(g => {
      const t = g.t.map(x => Array.isArray(x) ? x[0] : x), ids = g.t.map(x => Array.isArray(x) ? x[1] : k + '-' + slug(x));
      return {p:g.p, d:g.d || '', t, ids};
    })};
    specs[k] = {url:B.spec, sum:B.sum || B.exams.map(([p, len]) => p + (len ? ` (${len})` : '')).join(' · ') + '.'};
    pmt[k] = B.pmt; past[k] = B.past; home[k] = !!B.home;
    /* exam ids stay as they were for the original three boards, so saved dates still line up */
    B.exams.forEach(([p, len], i) => exams.push({id:B.legacy ? `${k}-${i + 1}` : `${k}-${b}-${i + 1}`, k, p, len}));
  }
  SUBJ = subj; KEYS = keys; SPECS = specs; PMT = pmt; PAST = past; HOME = home; EXAMS = exams;
  ALL_TOPICS = keys.flatMap(k => subj[k].papers.flatMap(p => p.ids));
  LEARN = Object.assign({}, ...keys.map(k => loaded[k] || {}));
}

export function topicRef(id) {
  for (const k of KEYS) for (const p of SUBJ[k].papers) { const i = p.ids.indexOf(id); if (i >= 0) return {k, t:p.t[i], paper:p.p, pd:p.d}; }
  return null;
}
