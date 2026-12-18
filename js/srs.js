/* Flashcard decks and spaced repetition. */
import { slug, iso, addDays, today, T0 } from './util.js';
import { KEYS, SUBJ, LEARN, HOME, topicRef } from './course.js';
import { S } from './store.js';

/* all cards for a topic: built-in cards (for the chosen option, if any) plus your own */
export function deck(id) {
  const r = topicRef(id), L = LEARN[id] || {};
  let spec = HOME[r.k] ? L.s || '' : '', cards = [], variant = '', choices = null;
  const pick = V => { choices = Object.keys(V); variant = S.prefs.choice?.[r.k + '-' + r.t] || ''; return V[variant]; };
  const lent = x => (x || []).map(([q, a, cid]) => ({id:cid, q, a}));
  if (L.xv) cards = lent(pick(L.xv));
  else if (L.x) cards = lent(L.x);
  else if (L.v && HOME[r.k]) {
    const V = pick(L.v);
    if (V) { spec = V.s || ''; cards = V.c.map((c, i) => ({id:'b:' + id + ':' + slug(variant) + ':' + i, q:c[0], a:c[1]})); }
  } else cards = (L.c || []).map((c, i) => ({id:'b:' + id + ':' + i, q:c[0], a:c[1]}))
    /* practice questions: worked answer a, short answer s and three tempting wrong answers w for the quiz */
    .concat((L.p || []).map(([q, a, s, w], i) => ({id:'p:' + id + ':' + i, q, a, s, w})));
  cards = cards.concat(S.my.filter(c => c.topic === id).map(c => ({id:'c:' + c.id, q:c.q, a:c.a, mine:c.id})));
  return {spec, cards:cards.map(c => ({...c, topic:id, k:r.k})), variant, choices, r};
}
/* what a card's answer is in a few words: a practice question's short answer, otherwise the answer itself */
export const short = c => c.s || c.a;
/* every card in your subjects, once each (a card lent to two topics counts once) */
export const allCards = k => { const seen = new Set(); return (k ? [k] : KEYS).flatMap(s => SUBJ[s].papers.flatMap(p => p.ids.flatMap(id => deck(id).cards))).filter(c => !seen.has(c.id) && seen.add(c.id)); };
export const isNew = c => !S.srs[c.id];
export const isDue = c => !!S.srs[c.id] && S.srs[c.id].d <= T0();
export const learned = c => (S.srs[c.id]?.i || 0) >= 3;
export const dayStat = d => S.stats.days?.[d] || {n:0, ok:0, nw:0};
export const newLeft = () => Math.max(0, (+S.prefs.newPerDay || 15) - (+dayStat(T0()).nw || 0));
const prio = id => ({1:0, 2:1, 0:2, 3:3})[S.conf[id] || 0];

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
const lastFirst = () => { try { return localStorage.getItem(FK) || ''; } catch (e) { return ''; } };
const setFirst = id => { try { localStorage.setItem(FK, id); } catch (e) {} };
/* sc: 'mix', a subject key, 't:<topic id>', or 'hard' (your 20 trickiest cards, due or not).
   Cards come in a fresh random order each time. New cards from red topics still come before amber,
   unrated and green ones (shuffled within each), and subjects (or topics) still take turns. */
export function buildQueue(sc) {
  const out = sc === 'hard' ? shuffle(hardest().slice(0, 20)) : mixed(sc);
  if (out.length > 1 && out[0].id === lastFirst()) { const j = 1 + Math.floor(Math.random() * (out.length - 1)); [out[0], out[j]] = [out[j], out[0]]; }
  if (out[0]) setFirst(out[0].id);
  return out;
}
function mixed(sc) {
  const topic = sc.startsWith('t:') ? sc.slice(2) : null, pool = topic ? deck(topic).cards : allCards(sc === 'mix' ? null : sc);
  let due = shuffle(pool.filter(isDue)), nw = shuffle(pool.filter(isNew));
  if (!topic) {
    nw = nw.map((c, i) => [c, i]).sort((a, b) => prio(a[0].topic) - prio(b[0].topic) || a[1] - b[1]).map(x => x[0]);
    if (sc === 'mix') nw = rr(nw, c => c.k);
    nw = nw.slice(0, newLeft());
  }
  due = rr(due, sc === 'mix' ? c => c.k : c => c.topic);
  const out = [];
  while (due.length || nw.length) { if (due.length) out.push(due.shift()); if (due.length) out.push(due.shift()); if (nw.length) out.push(nw.shift()); }
  return out;
}
export const queueSize = sc => { const pool = allCards(sc === 'mix' ? null : sc); return {due:pool.filter(isDue).length, nw:Math.min(pool.filter(isNew).length, newLeft())}; };

/* g: 1 forgot, 2 hard, 3 got it, 4 easy. i = days until next review, e = ease */
export function schedule(c, g) {
  const o = {i:0, e:2.5, r:0, l:0, ...(S.srs[c.id] || {})}; let i = o.i, e = o.e;
  if (g === 1) { i = 0; e = Math.max(1.3, e - .2); o.l++; }
  else if (g === 2) { i = i < 1 ? 1 : Math.max(i + 1, Math.round(i * 1.2)); e = Math.max(1.3, e - .15); }
  else if (g === 3) { i = i < 1 ? 1 : i < 3 ? 3 : Math.round(i * e); }
  else { i = i < 1 ? 4 : Math.round(Math.max(i, 2) * e * 1.3); e += .15; }
  return {...o, i, e:Math.round(e * 100) / 100, r:o.r + 1, d:iso(addDays(today(), i))};
}
export const ivl = i => i === 0 ? 'again now' : i === 1 ? '1 day' : i < 30 ? i + ' days' : Math.round(i / 30) + ' mo';
export function week7() { let n = 0, ok = 0; for (let i = 0; i < 7; i++) { const s = dayStat(iso(addDays(today(), -i))); n += s.n; ok += s.ok; } return {n, ok}; }
