/* Flashcard decks and spaced repetition. */
import { slug, iso, parseISO, addDays, today, T0 } from './util.js';
import { KEYS, LEARN, HOME, ALL_TOPICS, topicRef, topicGroups, ownDecks, nextYear } from './course.js';
import { S } from './store.js';
import { testedOn } from './prep.js';
import { read, write } from './local.js';
import { proper } from './typed.js';

/* a card you made, ready to study. Its words are set the way the exam prints them, so H2SO4 is H₂SO₄. src is the card just as you typed it */
const neat = new WeakMap();
export function yourCard(c, k = topicRef(c.topic)?.k) {
  const was = [k, c.q, c.a, ...(c.w || [])].join('\n'); let n = neat.get(c);
  if (n?.was !== was) neat.set(c, n = {was, q:proper(c.q, k), a:proper(c.a, k), w:c.w?.map(x => proper(x, k))});
  return {id:'c:' + c.id, q:n.q, a:n.a, w:n.w, mine:c.id, src:c};
}
/* the cards you made, by topic: worked out again only when some have been added or deleted */
let by = {}, byRef = null, byN = -1;
function yours(id, k) {
  if (S.my !== byRef || S.my.length !== byN) { by = {}; byRef = S.my; byN = S.my.length; for (const c of S.my) (by[c.topic] ||= []).push(c); }
  const L = by[id] || [], f = !!L.length && !!S.decks.find(d => d.id === id)?.f;
  return L.map(c => ({...yourCard(c, k), f}));
}
/* all cards for a topic: built-in cards (for the chosen option, if any) plus your own. A deck you made has only yours */
export function deck(id) {
  const r = topicRef(id), L = LEARN[id] || {};
  let spec = HOME[r.k] || L.any ? L.s || '' : '', cards = [], variant = '', choices = null;
  const pick = V => { choices = Object.keys(V); variant = S.prefs.choice?.[r.k + '-' + r.t] || ''; return V[variant]; };
  /* x: cards ready to use. In Maths they have a worked answer a, a short answer s and three tempting wrong answers w */
  if (L.xv) cards = pick(L.xv) || [];
  else if (L.x) cards = L.x;
  else if (L.v && HOME[r.k]) {
    const V = pick(L.v);
    if (V) { spec = V.s || ''; cards = V.c.map((c, i) => ({id:'b:' + id + ':' + slug(variant) + ':' + i, q:c[0], a:c[1]})); }
  } else cards = (L.c || []).map((c, i) => ({id:'b:' + id + ':' + i, q:c[0], a:c[1]}));
  cards = cards.concat(yours(id, r.k));
  return {spec, cards:cards.map(c => ({...c, topic:id, k:r.k})), variant, choices, r};
}
/* the topics where schools choose one of several options: [{id, k, t, key, choices, v: yours}] */
export const optionTopics = () => ALL_TOPICS.flatMap(id => {
  const r = topicRef(id), V = LEARN[id]?.xv || (HOME[r.k] && LEARN[id]?.v), key = r.k + '-' + r.t;
  return V ? [{id, k:r.k, t:r.t, key, choices:Object.keys(V), v:S.prefs.choice?.[key] || ''}] : [];
});
/* what a card's answer is in a few words: a practice question's short answer, otherwise the answer itself */
export const short = c => c.s || c.a;
/* the same with nothing after it, for picking or matching. A card from the formula sheet (f) has a note under its formula */
export const brief = c => c.s || (c.f ? c.a.split('\n')[0] : c.a);
/* every card in your subjects, once each (a card lent to two topics counts once) */
export const allCards = k => { const seen = new Set(); return [...(k ? [k] : KEYS).flatMap(s => topicGroups(s).flatMap(p => p.ids)), ...(k ? [] : ownDecks('own').map(d => d.id))].flatMap(id => deck(id).cards).filter(c => !seen.has(c.id) && seen.add(c.id)); };
/* the cards in a set of topics (decks), once each */
export const deckCards = ids => { const seen = new Set(); return ids.flatMap(id => topicRef(id) ? deck(id).cards : []).filter(c => !seen.has(c.id) && seen.add(c.id)); };
/* sc names what to study: 'mix' (everything), a subject key, 't:<topic id>', 'd:<id>,<id>…' (decks you picked),
   'r:<id>,…' (only what's due in those decks), 'a:<id>,…' (every card in them, due or not), 'l:<id>,…' (a last look over them
   before a test) or 'hard' (the ones you forget). scIds gives the topics for the ones that name them, otherwise null */
export const scIds = sc => sc.startsWith('t:') ? [sc.slice(2)] : /^[darl]:/.test(sc) ? sc.slice(2).split(',').filter(Boolean) : null;
export const poolFor = sc => { const ids = scIds(sc); return ids ? deckCards(ids) : sc === 'hard' ? hardest() : allCards(sc === 'mix' ? null : sc); };
export const isNew = c => !S.srs[c.id];
export const isDue = c => !!S.srs[c.id] && S.srs[c.id].d <= T0();
export const learned = c => (S.srs[c.id]?.i || 0) >= 3;
export const dayStat = d => S.stats.days?.[d] || {n:0, ok:0, nw:0};
export const newADay = () => +S.prefs.newPerDay || 15;
export const newLeft = () => Math.max(0, newADay() - (+dayStat(T0()).nw || 0));
/* how many flashcards a day's plan has room for at n new ones a day: all the new ones, with two that are due for each of them */
export const dayCards = (n = newADay()) => Math.max(30, 3 * n);
/* what the first n cards of a session are, with this many due and new: they're dealt two due, then one new, until either runs out (mixed) */
export const dealt = (n, due, nw) => { const w = Math.min(nw, Math.max(n - due, Math.floor(n / 3))); return {due:Math.min(due, n - w), nw:w}; };
const prio = id => ({1:0, 2:1, 0:2, 3:3})[S.conf[id] || 0];
/* a last look: the cards you've met, the ones you forget most first. With only a few of those, the rest follow */
const lookOver = C => {
  const met = C.filter(c => !isNew(c)).sort((a, b) => S.srs[b.id].l - S.srs[a.id].l || S.srs[a.id].e - S.srs[b.id].e || S.srs[a.id].i - S.srs[b.id].i);
  return met.length >= 8 ? met : [...met, ...shuffle(C.filter(isNew))];
};

/* round-robin so subjects (or topics) alternate */
export function rr(list, key) {
  const g = {}, ks = [];
  list.forEach(c => { const x = key(c); if (!g[x]) { g[x] = []; ks.push(x); } g[x].push(c); });
  const out = []; let i = 0;
  while (out.length < list.length) { const q = g[ks[i++ % ks.length]]; if (q.length) out.push(q.shift()); }
  return out;
}
/* the cards you forget most: forgotten at least once, most often first, then the lowest ease */
export const hardest = () => allCards().filter(c => S.srs[c.id]?.l > 0).sort((a, b) => S.srs[b.id].l - S.srs[a.id].l || S.srs[a.id].e - S.srs[b.id].e);
/* a fair shuffle (Fisher-Yates), in place */
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* the card the last session opened on, so the next one never opens on it again (this device only) */
const FK = 'swotbook-first';
const lastFirst = () => read(FK) || '';
const setFirst = id => write(FK, id);
/* sc: as for poolFor. 'hard' is your 20 trickiest cards, due or not.
   Cards come in a fresh random order each time. Those on a class test in the next week come first, due and new. After
   them, new cards from red topics come before amber, unrated and green ones (shuffled within each), and subjects (or
   topics) still take turns.
   New cards you made yourself come before the ready-made ones, which stay out of it if you've said so (S.prefs.ready) or
   if they're for next year (joins).
   Decks you picked ('d:') always give you something: with nothing due or new, every card in them, shuffled.
   most: how many of them you'll be given, if not all */
export const joins = c => !!c.mine || (S.prefs.ready !== 'off' && !nextYear(c.topic));
/* the cards that count towards a subject for now: next year's don't until you've started on them */
export const forNow = c => !!c.mine || !isNew(c) || !nextYear(c.topic);
export function buildQueue(sc, most = Infinity) {
  if (sc.startsWith('l:')) return lookOver(poolFor(sc));
  const out = sc === 'hard' ? shuffle(hardest().slice(0, 20)) : sc.startsWith('a:') ? shuffle(poolFor(sc)) : mixed(sc);
  if (!out.length && sc.startsWith('d:')) out.push(...shuffle(poolFor(sc)));
  const n = Math.min(out.length, most);
  if (n > 1 && out[0].id === lastFirst()) { const j = 1 + Math.floor(Math.random() * (n - 1)); [out[0], out[j]] = [out[j], out[0]]; }
  if (out[0]) setFirst(out[0].id);
  return out;
}
function mixed(sc) {
  const ids = scIds(sc), pool = poolFor(sc);
  let due = shuffle(pool.filter(isDue)), nw = sc.startsWith('r:') ? [] : shuffle(pool.filter(isNew));
  const T = ids ? {} : testedOn(), test = c => !!T[c.topic], turns = L => rr(L, sc === 'mix' ? c => c.k : c => c.topic);
  if (!ids) {
    nw = nw.filter(joins).map((c, i) => [c, i]).sort((a, b) => prio(a[0].topic) - prio(b[0].topic) || a[1] - b[1]).map(x => x[0]);
    const mix = L => sc === 'mix' ? turns(L) : L;
    nw = [...mix(nw.filter(test)), ...mix(nw.filter(c => !test(c) && c.mine)), ...mix(nw.filter(c => !test(c) && !c.mine))].slice(0, newLeft());
  } else if (ids.length > 1) nw = rr(nw, c => c.topic);
  due = [...turns(due.filter(test)), ...turns(due.filter(c => !test(c)))];
  const out = [];
  while (due.length || nw.length) { if (due.length) out.push(due.shift()); if (due.length) out.push(due.shift()); if (nw.length) out.push(nw.shift()); }
  return out;
}
/* how many cards a session on sc would bring: due ones, and new ones (up to today's allowance, except for topics you picked) */
export const queueSize = sc => {
  const pool = poolFor(sc), ids = scIds(sc), nw = sc.startsWith('r:') ? 0 : pool.filter(c => isNew(c) && (ids || joins(c))).length;
  return {due:pool.filter(isDue).length, nw:ids ? nw : Math.min(nw, newLeft())};
};
/* the cards a topic brings: all of them or, if you'd rather leave the ready-made ones out, your own */
const wanted = id => deck(id).cards.filter(c => c.mine || S.prefs.ready !== 'off');
export const hasCards = id => !!topicRef(id) && wanted(id).length > 0;
/* a few cards on each of some topics, for what you did in class today: any that are due, then the next new ones in the deck's
   order (about the order they're taught in, your own first), then others. The topics take turns */
export function recap(ids) {
  const n = Math.max(3, Math.min(5, Math.floor(15 / ids.length)));
  return rr(ids.flatMap(id => { const C = wanted(id); return [...shuffle(C.filter(isDue)), ...C.filter(isNew).sort((a, b) => !!b.mine - !!a.mine), ...shuffle(C.filter(c => !isNew(c) && !isDue(c)))].slice(0, n); }), c => c.topic);
}
/* have you gone over some of a topic's cards today? Three will do, or all of them if there are fewer */
export function overToday(id) { const C = wanted(id); return C.length > 0 && C.filter(c => { const s = S.srs[c.id]; return !!s?.d && iso(addDays(parseISO(s.d), -(s.i || 0))) === T0(); }).length >= Math.min(3, C.length); }
/* what Learn takes next from some decks: a handful of new cards that sit together in the deck, in a fresh order. When there are
   only one or two more than that they come too, so the next session isn't a single card */
export const BATCH = 8;
export const batch = n => n <= BATCH + 2 ? n : BATCH;
export const newCards = sc => poolFor(sc).filter(isNew);
export const learnNext = sc => { const L = newCards(sc); return shuffle(L.slice(0, batch(L.length))); };

/* g: 1 forgot, 2 hard, 3 got it, 4 easy. i = days until next review, e = ease */
export function schedule(c, g) {
  const o = {i:0, e:2.5, r:0, l:0, ...(S.srs[c.id] || {})}; let i = o.i, e = o.e;
  if (g === 1) { i = 0; e = Math.max(1.3, e - .2); o.l++; }
  else if (g === 2) { i = i < 1 ? 1 : Math.max(i + 1, Math.round(i * 1.2)); e = Math.max(1.3, e - .15); }
  else if (g === 3) { i = i < 1 ? 1 : i < 3 ? 3 : Math.round(i * e); }
  else { i = i < 1 ? 4 : Math.round(Math.max(i, 2) * e * 1.3); e += .15; }
  return {...o, i, e:Math.round(e * 100) / 100, r:o.r + 1, d:iso(addDays(today(), i))};
}
/* about how long a session takes: 10 seconds for a card you've met, 25 for a new one (read it, then recall it) */
export const cardMins = (due, nw) => due + nw ? Math.max(1, Math.round((due * 10 + nw * 25) / 60)) : 0;
export const ivl = i => i === 0 ? 'again now' : i === 1 ? '1 day' : i < 30 ? i + ' days' : Math.round(i / 30) + ' mo';
export function week7() { let n = 0, ok = 0; for (let i = 0; i < 7; i++) { const s = dayStat(iso(addDays(today(), -i))); n += s.n; ok += s.ok; } return {n, ok}; }
