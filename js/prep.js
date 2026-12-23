/* Getting ready for something with a date: a class test, a mock, or one of your real papers. Which topics it's on, how many of
   their cards you know, whether it has happened yet, and how it went. Its page is js/views/prep.js.
   A class test is one of your calendar's events (S.ev, js/events.js) of kind 'test', with tp: the topics it's on. A mock can have
   them too. How it went is a result like a past paper's (js/papers.js) with ev: the event's id. It may be just the topics that
   went badly, until you have the mark. ask, on the event: the day to ask about it again, or 'no' to leave it. */
import { T0, dayDiff } from './util.js';
import { SUBJ, KEYS, topicRef, topicIds, myTopics, notYet } from './course.js';
import { S } from './store.js';
import { deckCards, isDue, isNew, learned } from './srs.js';
import { examList } from './derive.js';
import { evName, evEnd } from './events.js';
import { paperTopics, short } from './papers.js';

export const CLOSE = 3, WEEK = 7;   // days before it: when it's the main thing on Today, and when its topics come first
export const isTest = v => v.t === 'test' || v.t === 'mock';

/* has it happened yet? Papers start at about 9 or 1:30 and last a couple of hours; a test in class is over by the end of school */
export function been(d, at) {
  const n = dayDiff(d); if (n) return n < 0;
  const t = new Date(), now = t.getHours() * 60 + t.getMinutes(), [h, m] = /^\d/.test(at || '') ? at.split(':').map(Number) : [];
  return now >= (h != null ? h * 60 + m + 90 : at === 'AM' ? 750 : at === 'PM' ? 1020 : 945);
}
/* off: looking ahead that many days, as the calendar's plan does. By that evening the day's paper is behind you */
const past = (e, off) => off ? dayDiff(e.d) <= off : been(e.d, e.s);

/* the topics an exam paper can ask about */
export const asks = e => !SUBJ[e.k] ? [] : SUBJ[e.k].own ? topicIds(e.k) : paperTopics(e).filter(g => !g.own).flatMap(g => g.ids);
/* one of them, by an event's or a paper's id: {id, c: 'test', 'mock' or 'ex', k, t: its name, d: the day, end: the last one, at,
   ids: its topics, set: you (or the exam board) said which, v: the event, e: the paper} or null */
export function prepOf(id) {
  const v = S.ev.find(x => x.id === id);
  if (v) {
    if (!isTest(v)) return null; const k = SUBJ[v.k] ? v.k : '', ids = (v.tp || []).filter(t => topicRef(t)?.k === k);
    return {id, c:v.t, k, t:evName(v), d:v.d, end:evEnd(v), at:v.at || v.s || '', set:ids.length > 0, ids:ids.length || !k ? ids : v.t === 'mock' ? myTopics(k).filter(t => !notYet(t)) : [], v};
  }
  const e = examList().find(x => x.id === id && x.d);
  return e && SUBJ[e.k] ? {id, c:'ex', k:e.k, t:`${SUBJ[e.k].name} ${short(e)}`, d:e.d, end:e.d, at:e.s || '', set:true, ids:asks(e), e} : null;
}
/* everything still to come within `days`, soonest first. Exams and mocks go before class tests on the same day */
export const ahead = (days = WEEK) => [...examList().filter(e => e.d && SUBJ[e.k]), ...S.ev.filter(v => isTest(v) && SUBJ[v.k])]
  .filter(x => { const n = dayDiff(x.d); return n >= 0 && n <= days && !been(x.d, x.at || x.s); })
  .sort((a, b) => a.d.localeCompare(b.d) || (a.t === 'test') - (b.t === 'test')).map(x => prepOf(x.id)).filter(Boolean);

/* how many of the cards on some topics you know: l learned, on the way (started, not learned yet), due now, and nw new */
export function known(ids) {
  const C = deckCards(ids), n = C.length, l = C.filter(learned).length, nw = C.filter(isNew).length;
  return {n, l, on:n - l - nw, due:C.filter(isDue).length, nw};
}
/* some topics, the ones that need you most first: rated red or amber, then the fewest cards known */
export function weakest(ids) {
  const w = new Map(ids.map((id, i) => { const c = known([id]), r = S.conf[id] || 0; return [id, [({1:0, 2:1, 0:2, 3:3})[r], c.n ? (c.l + c.on / 2) / c.n : 1, i]]; }));
  return [...ids].sort((a, b) => { const x = w.get(a), y = w.get(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
}
/* minutes spent today on some topics: sessions on one of them or on a mix from the subject, and exam questions */
export function minsToday(k, ids) {
  const d = T0(), has = new Set(ids);
  return S.sess.reduce((n, s) => n + (s.date === d && s.subj === k && (has.has(s.topic) || !s.topic && !s.pp) ? +s.mins || 0 : 0), 0) + S.exq.reduce((n, a) => n + (a.d === d && has.has(a.topic) ? (+a.t || 0) / 60 : 0), 0);
}

/* ---------- what's coming, topic by topic ---------- */
/* topics on a class test in the week before it, or on a mock you've said the topics of: {topic: {n: days to go, t: its name}} */
export function testedOn(off = 0) {
  const m = {};
  for (const v of S.ev) if (isTest(v) && v.tp?.length) { const n = dayDiff(v.d) - off; if (n > 0 && n <= WEEK) for (const id of v.tp) if (!(m[id]?.n <= n)) m[id] = {n, t:evName(v)}; }
  return m;
}
/* when each topic could next come up in a real paper or a mock: {topic: {n: days to go, p: which}} */
export function askedOn(off = 0) {
  const m = {}, see = (ids, n, p) => { for (const id of ids) if (!(m[id]?.n <= n)) m[id] = {n, p}; };
  for (const e of examList()) if (e.d && SUBJ[e.k] && !past(e, off)) see(asks(e), dayDiff(e.d) - off, short(e));
  for (const v of S.ev) if (v.t === 'mock' && SUBJ[v.k] && !(off ? dayDiff(evEnd(v)) <= off : been(evEnd(v), v.at || v.s))) see(v.tp?.length ? v.tp : topicIds(v.k), Math.max(0, dayDiff(v.d) - off), 'Your mock');
  return m;
}
/* topics that can't come up any more: every paper that could ask about them has a date, and it's behind you. Once a subject's
   last paper is, that's all of its topics */
export function gone(off = 0) {
  const seen = new Set(), left = new Set(), L = examList();
  for (const e of L) for (const id of asks(e)) { seen.add(id); if (!e.d || !past(e, off)) left.add(id); }
  for (const k of KEYS) { const P = L.filter(e => e.k === k); if (P.length && P.every(e => e.d && past(e, off))) topicIds(k).forEach(id => seen.add(id)); }
  return new Set([...seen].filter(id => !left.has(id)));
}
/* you've sat every paper in every subject */
export const allOver = () => { const L = examList(); return KEYS.length > 0 && KEYS.every(k => { const P = L.filter(e => e.k === k); return P.length > 0 && P.every(e => e.d && been(e.d, e.s)); }); };

/* ---------- how it went ---------- */
export const resultOf = id => S.sess.find(s => s.ev === id) || null;
export const isMarked = s => !!s && +s.outOf > 0;
/* tests and mocks from the last four weeks that you haven't said about, or are still waiting for the mark of: the oldest first.
   You're asked from the day after */
export const toAsk = () => S.ev.filter(v => isTest(v) && SUBJ[v.k] && !v.rep && dayDiff(evEnd(v)) < 0 && dayDiff(evEnd(v)) > -28 && v.ask !== 'no' && !(v.ask > T0()) && !isMarked(resultOf(v.id)))
  .sort((a, b) => a.d.localeCompare(b.d));
