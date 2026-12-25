/* The decks you make yourself, and the cards you write.
   A deck is {id, n: its name, k: its subject, at: when you made it, notes: notes kept with it, v: the video they came
   from, f: it's the one made from the formula sheet}, saved in S.decks. It works like a topic: its id goes anywhere a topic's does (topicRef in js/course.js), and
   its cards are the ones in S.my whose topic is that id. You can add your own cards to a ready-made deck too. */
import { uid } from './util.js';
import { KEYS, SUBJ, topicRef, ownKey, ownDecks } from './course.js';
import { S, put, putMany, putPrefs, refresh } from './store.js';
import { CATALOGUE } from './boards.js';
import { norm, same, MAX_Q, MAX_A } from './parsecards.js';
import { applyCourse } from './setup.js';

export const MAX_NAME = 80, MAX_NOTES = 60000, OWN_COLOURS = 6;
const tidy = (s, max) => String(s ?? '').replace(/[ \t\u00a0]+/g, ' ').trim().slice(0, max);
export const deckById = id => S.decks.find(d => d.id === id);

/* ---------- decks ---------- */
/* a name that isn't taken in that subject: "Waves", then "Waves 2" */
export function freeName(n, k) {
  const have = new Set(ownDecks().filter(d => d.k === k).map(d => norm(d.n))); let x = n, i = 2;
  while (have.has(norm(x))) x = `${n} ${i++}`;
  return x;
}
export function newDeck({n, k, notes = '', v = null, f}) {
  k = SUBJ[k] ? k : KEYS[0] || 'own';
  const d = {id:'my-' + uid(), n:freeName(tidy(n, MAX_NAME) || 'New deck', k), k, at:Date.now(), ...(notes ? {notes:notes.slice(0, MAX_NOTES)} : {}), ...(v ? {v} : {}), ...(f ? {f:true} : {})};
  S.decks = [...S.decks, d]; put('d-' + d.id, d);
  return d.id;
}
/* o: what to change. Something set to '' or null is taken off the deck */
export function saveDeck(id, o) {
  const d = deckById(id); if (!d) return;
  if ('n' in o) { o.n = tidy(o.n, MAX_NAME); if (!o.n) delete o.n; }
  if (o.notes) o.notes = o.notes.slice(0, MAX_NOTES);
  Object.assign(d, o); for (const f of ['notes', 'v']) if (!d[f]) delete d[f];
  put('d-' + id, d);
}
/* takes the deck and its cards away. Returns a function that puts them back */
export function deleteDeck(id) {
  const d = deckById(id), at = S.decks.indexOf(d), cs = S.my.filter(c => c.topic === id); if (!d) return () => {};
  S.decks = S.decks.filter(x => x !== d); S.my = S.my.filter(c => c.topic !== id);
  putMany([['d-' + id, null], ...cs.map(c => ['c-' + c.id, null])]);
  return () => { const L = [...S.decks]; L.splice(at, 0, d); S.decks = L; S.my = [...S.my, ...cs]; putMany([['d-' + id, d], ...cs.map(c => ['c-' + c.id, c])]); };
}

/* ---------- cards ---------- */
/* w: three wrong answers for quizzes, when Claude wrote the card. They go if the answer changes */
const card = ({q, a, w}) => ({q:tidy(q, MAX_Q), a:String(a ?? '').trim().slice(0, MAX_A), ...(w?.length === 3 && !w.some(x => same(x) === same(a)) ? {w} : {})});
/* adds cards to a deck or a topic, and returns the ones it added */
export function addCards(topic, list) {
  const L = list.map(card).filter(c => c.q && c.a).map(c => ({id:uid(), topic, ...c})); if (!L.length) return [];
  S.my.push(...L); putMany(L.map(c => ['c-' + c.id, c]));
  return L;
}
export function saveCard(id, o) {
  const c = S.my.find(x => x.id === id); if (!c) return false;
  const n = card({...c, ...(o.a != null && same(o.a) !== same(c.a) ? {w:null} : {}), ...o}); if (!n.q || !n.a) return false;
  if (!n.w) delete c.w;
  Object.assign(c, n); if (o.topic && topicRef(o.topic) && o.topic !== c.topic) { c.topic = o.topic; S.my = [...S.my]; }
  put('c-' + id, c); return true;
}
export function deleteCard(id) {
  const i = S.my.findIndex(x => x.id === id), c = S.my[i]; if (!c) return () => {};
  S.my = S.my.filter(x => x !== c); put('c-' + id, null);
  return () => { const L = [...S.my]; L.splice(i, 0, c); S.my = L; put('c-' + id, c); };
}

/* ---------- subjects Swotbook has no specification for ---------- */
/* the subject you typed, if it's one it knows under another name: "Mathematics", "bio" */
const KNOWN = {ma:/^(?:a[ -]?level )?math(?:s|ematics)?$/i, ph:/^physics$/i, ch:/^chem(?:istry)?$/i, bi:/^bio(?:logy)?$/i, ge:/^geog(?:raphy)?$/i, ps:/^psych(?:ology)?$/i};
export const knownSubject = name => Object.keys(KNOWN).find(k => KNOWN[k].test(name.trim())) || '';
/* the entry for one of your own subjects, in the first colour you aren't using */
export function ownSubject(name, course = S.prefs.course || {}) {
  const n = tidy(String(name).replace(/[<>"]/g, ''), 40) || 'My subject', k = ownKey(n), used = new Set(Object.values(course).map(v => v?.c)); let c = 1;
  while (used.has(c) && c < OWN_COLOURS) c++;
  return {k, v:{n:n.charAt(0).toUpperCase() + n.slice(1), c, ex:2}};
}
/* adds a subject from anywhere in the app (the setup screen has its own way) and returns its key. own: a subject of your own
   even though there's a ready-made course for it */
export async function addSubject(name, own) {
  const known = knownSubject(name); if (known && !own && KEYS.includes(known)) return known;
  const {k, v} = ownSubject(known ? CATALOGUE[known].name : name);
  if (!KEYS.includes(k)) { S.prefs.course = {...S.prefs.course, [k]:v}; putPrefs(); await applyCourse(); } else refresh();
  return k;
}
/* takes a ready-made course, for one exam board */
export async function setBoard(k, board) { S.prefs.course = absorb({...S.prefs.course, [k]:board}); putPrefs(); await applyCourse(); }
/* if you'd made that subject yourself first, its decks move to the ready-made one, and you don't end up with two */
export function absorb(course) {
  for (const k of Object.keys(course)) {
    const x = CATALOGUE[k] && ownKey(CATALOGUE[k].name); if (!x || !course[x]) continue;
    S.decks.filter(d => d.k === x).forEach(d => saveDeck(d.id, {k})); delete course[x];
  }
  return course;
}
