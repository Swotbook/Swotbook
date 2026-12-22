/* Which deck do some notes belong to? Compares their words with each topic's name, specification and cards. A word that only a
   few topics use counts for a lot, and one that most of them use counts for next to nothing.
   guessTopic(text, k) → a topic's id, or '' when it isn't clear. k: only look in that subject. */
import { KEYS, SUBJ } from './course.js';
import { deck } from './srs.js';

const STOP = new Set('the and for are with that this from has have was were which when what why how its into than then they them their there these those you your can not but one two all any more most some such will would used use using between during after before also each both other very only over under per out off does did been being about where who whose while because name give state explain describe'.split(' '));
const words = t => (String(t).toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w)).map(w => w.length > 4 ? w.replace(/(?:ies|es|s|ing|ed|ic|al)$/, '') : w);
const tally = L => { const m = new Map(); L.forEach(w => m.set(w, (m.get(w) || 0) + 1)); return m; };
let made = '', topics = [], rare = new Map();
function build() {
  const now = KEYS.map(k => k + SUBJ[k].board).join(); if (now === made) return;
  made = now;
  topics = KEYS.flatMap(k => SUBJ[k].papers.flatMap(p => p.ids.map((id, i) => {
    const d = deck(id), name = words(p.t[i]);
    return {id, k, m:tally([...name, ...name, ...name, ...words(d.spec || ''), ...d.cards.filter(c => c.id.startsWith('b:')).flatMap(c => words(c.q + ' ' + c.a))])};
  })));
  const seen = new Map(); topics.forEach(t => t.m.forEach((_, w) => seen.set(w, (seen.get(w) || 0) + 1)));
  rare = new Map([...seen].map(([w, n]) => [w, Math.log((topics.length + 1) / n)]));
  topics.forEach(t => { let s = 0; t.m.forEach((n, w) => { const x = (1 + Math.log(n)) * rare.get(w); t.m.set(w, x); s += x * x; }); t.size = Math.sqrt(s) || 1; });
}
export function guessTopic(text, k = '') {
  build();
  const T = tally(words(text)); let hits = 0; T.forEach((_, w) => { if (rare.has(w)) hits++; });
  if (hits < 3) return '';
  const L = topics.filter(t => !k || t.k === k).map(t => { let s = 0, n = 0; T.forEach((c, w) => { const x = t.m.get(w); if (x) { s += x * (1 + Math.log(c)) * rare.get(w); n++; } }); return {id:t.id, n, s:s / t.size}; }).sort((a, b) => b.s - a.s);
  return L[0]?.n >= 3 && (!L[1] || L[0].s > L[1].s * 1.04) ? L[0].id : '';
}
