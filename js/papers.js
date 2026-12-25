/* Real past papers: which ones your exam board has set, what they're called, and the ones you've done.
   A result is an ordinary logged session in S.sess, so it counts towards your hours, XP and Progress, and syncs, like any
   other. What makes it a paper is pp: {e: the paper's id in EXAMS, y: its series} for one of the board's, or {n: its name}
   for any other, such as a school mock. It also has score and outOf and, if you added them, g (your grade) and lost (the
   topics that cost you marks). A paper you've timed but not marked yet has pp and its minutes, and no score. */
import { today, parseISO, addDays, iso } from './util.js';
import { SUBJ, EXAMS, topicGroups } from './course.js';
import { CATALOGUE } from './boards.js';
import { S } from './store.js';

/* ---------- the papers there are ---------- */
/* in 2020 and 2021 there were no summer exams, so the papers were sat in the autumn */
export const seriesName = y => y === 's' ? 'Specimen' : `${y === '2020' || y === '2021' ? 'Autumn' : 'June'} ${y}`;
/* every series, newest first. This summer's papers join once they've been sat */
export function seriesOf(k) {
  const d = today(), last = d.getFullYear() - (d.getMonth() < 6 ? 1 : 0), first = CATALOGUE[k]?.from || 2018;
  return [...Array.from({length:Math.max(1, last - first + 1)}, (_, i) => String(last - i)), 's'];
}
export const papersOf = k => EXAMS.filter(e => e.k === k);
/* a paper by its id, even one from an exam board you've since changed from */
export function paperOf(id) {
  const e = EXAMS.find(x => x.id === id); if (e) return e;
  for (const [k, c] of Object.entries(CATALOGUE)) for (const [b, B] of Object.entries(c.boards)) {
    const i = B.exams.findIndex((_, i) => id === (B.legacy ? `${k}-${i + 1}` : `${k}-${b}-${i + 1}`)), x = B.exams[i];
    if (x) return {id, k, p:x[0], len:x[1], m:x[2], was:x[3], old:B.label};
  }
  return null;
}
/* 'Paper 3 (3A and 3B)' or 'Paper 1: Physical Geography' → 'Paper 3', 'Paper 1' */
export const short = e => e.p.split(':')[0].replace(/\s*\(.*\)$/, '');
/* what it's on, if its name says so */
export const about = e => (e.p.match(/:\s*(.+)$/) || e.p.match(/\((.+)\)$/) || [])[1] || '';
/* how long a paper was in a given series, in minutes: 0 if it isn't known. extra: with 25% extra time */
export function minsOf(e, y, extra) {
  const L = e.was && y !== 's' && +y < e.was[0] ? e.was[1] : e.len || '', [h, m] = [/(\d+)h/, /(\d+)m/].map(r => +(r.exec(L)?.[1] || 0));
  return Math.round((h * 60 + m) * (extra ? 1.25 : 1));
}
export const long = m => [Math.floor(m / 60) && `${Math.floor(m / 60)}h`, m % 60 && `${m % 60}m`].filter(Boolean).join(' ') || '0m';

/* the topics a paper can ask about, in the groups they're taught in: every topic, for one that can ask about anything */
export function paperTopics(e) {
  const G = SUBJ[e.k] ? topicGroups(e.k).filter(g => g.ids.length && !/\bNEA\b/.test(g.p)) : []; if (!SUBJ[e.k] || SUBJ[e.k].own) return G;
  const n = +(/\d/.exec(e.p) || [0])[0], named = G.filter(g => !g.own), text = g => `${g.p} · ${g.d}`;
  const nums = g => g.on || [...text(g).matchAll(/papers?\s+(\d(?:(?:,\s*|\s+and\s+)\d)*)/gi)].flatMap(m => m[1].match(/\d/g).map(Number));
  const here = (g, id) => g.just?.[id] ? g.just[id].includes(n) : /both papers/i.test(g.d) || nums(g).includes(n);
  const on = named.map(g => { const at = g.ids.map((_, i) => i).filter(i => here(g, g.ids[i])); return at.length === g.ids.length ? g : {...g, ids:at.map(i => g.ids[i]), t:at.map(i => g.t[i])}; }).filter(g => g.ids.length);
  return !on.length || /synoptic/i.test(e.p) || on.some(g => nums(g).includes(n) && /\b(any topic|all topics|all modules)\b/i.test(text(g))) ? named : on;
}

/* ---------- the ones you've done ---------- */
const newest = (a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0);
/* marked papers in a subject, newest first */
export const results = k => S.sess.filter(s => s.subj === k && +s.outOf > 0).sort(newest);
export const isFor = (s, e, y) => s.pp?.e === e && s.pp.y === y;
/* your goes at one paper, newest first */
export const goes = (e, y) => S.sess.filter(s => isFor(s, e, y) && +s.outOf > 0).sort(newest);
/* one you've timed and not marked yet */
export const unmarked = (e, y) => S.sess.filter(s => isFor(s, e, y) && !(+s.outOf > 0)).sort(newest)[0] || null;
export const pct = s => Math.round(s.score / s.outOf * 100);
/* the topics that cost you marks in the last two months, each with the latest paper it happened in: {id: result} */
export function lostOn() {
  const m = {}, from = iso(addDays(today(), -60));
  for (const s of S.sess) if (s.lost && s.date >= from) for (const id of s.lost) if (!(m[id]?.date >= s.date)) m[id] = s;
  return m;
}
/* 'Paper 1, June 2023', the name you gave it, or '' for a session that isn't a paper */
export function paperName(s) {
  if (!s?.pp) return ''; if (s.pp.n) return s.pp.n;
  const e = paperOf(s.pp.e); return e ? `${short(e)}, ${seriesName(s.pp.y)}${e.old ? ` (${e.old})` : ''}` : 'Past paper';
}
/* what a list calls a logged session's kind */
export const kindOf = s => s.pp && s.kind === 'Focus timer' ? 'Past paper, timed' : s.kind || '';
/* the average of your marks, counting your latest go at each paper */
export function average(L) {
  const seen = new Set(), one = L.filter(s => { const key = s.pp?.e ? s.pp.e + '|' + s.pp.y : s.id; return !seen.has(key) && seen.add(key); });
  return one.length ? Math.round(one.reduce((a, s) => a + s.score / s.outOf, 0) / one.length * 100) : 0;
}
export const dayOf = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
