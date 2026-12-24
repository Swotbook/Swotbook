/* Your journey: the grades you're aiming for, the ones you're getting, and what each week needs between now and your exams.
   What you say is kept with your settings (S.prefs), so it follows your account:
     aim     {subject: grade} the grades you're aiming for
     why     what they're for, in your own words
     grades  {subject: [[day, grade], …]} grades you've typed in: a school mock, a report, a predicted grade
     went    {topic: day} the day each topic turned green (rate() below is the one place a topic's rating changes)
     week    {d: its Monday, t: [topics], x: [topics]} the topics picked for this week, so your phone and laptop agree, and any
             you've swapped for others
   A past paper, a mock or a test you've added with a grade counts as one of your grades too. Nothing here predicts a grade or
   guesses a grade boundary: it only shows what you've put in.
   The road there: every topic green by about ten weeks before your first exam, then past papers, then the exams. How many
   topics that means a week is worked out again each Monday, so a slow week is spread over the ones left.
   Its page is js/views/exams.js, with the goals in js/views/goals.js. */
import { iso, parseISO, addDays, today, T0 } from './util.js';
import { SUBJ, KEYS, topicRef, topicIds, topicGroups, notYet } from './course.js';
import { S, putConf, putPrefs } from './store.js';
import { examList } from './derive.js';
import { been, gone, allOver } from './prep.js';
import { papersOf } from './papers.js';
import { suggestions } from './views/focus.js';
import { checkTopics } from './views/quiz.js';
import { cloud } from './sync/cloud.js';

export const SCALE = ['U', 'E', 'D', 'C', 'B', 'A', 'A*'];
export const rank = g => SCALE.indexOf(g);
/* saves one of the settings above, or takes it away once there's nothing in it */
function keep(name, v) {
  const none = v == null || v === '' || typeof v === 'object' && !Object.keys(v).length;
  if (none) delete S.prefs[name]; else S.prefs[name] = v; putPrefs();
}

/* ---------- grades ---------- */
export const aimOf = k => rank(S.prefs.aim?.[k]) >= 0 ? S.prefs.aim[k] : '';
export const hasAim = () => KEYS.some(aimOf);
export const why = () => S.prefs.why || '';
export const setAim = (k, g) => { const a = {...S.prefs.aim}; if (g) a[k] = g; else delete a[k]; keep('aim', a); };
export const setWhy = t => keep('why', String(t || '').trim().slice(0, 60));
/* every grade you've had in a subject, oldest first: {d, g, s: the paper, mock or test it's from}. One you've typed goes after
   anything else that day, so it's the one that counts */
export function gradesOf(k) {
  const got = S.sess.filter(s => s.subj === k && +s.outOf > 0 && rank(s.g) >= 0).map(s => ({d:s.date, g:s.g, s})), said = (S.prefs.grades?.[k] || []).filter(([, g]) => rank(g) >= 0).map(([d, g]) => ({d, g}));
  return [...got, ...said].sort((a, b) => a.d.localeCompare(b.d) || !!b.s - !!a.s || (a.s?.at || 0) - (b.s?.at || 0));
}
/* where you are now: the latest of them */
export const nowOf = k => gradesOf(k).at(-1) || null;
/* a grade you've typed in: one a day at most, and none takes that day's away */
export function setGrade(k, g, d = T0()) {
  const L = (S.prefs.grades?.[k] || []).filter(x => x[0] !== d); if (g) L.push([d, g]);
  const o = {...S.prefs.grades, [k]:L.sort((a, b) => a[0].localeCompare(b[0]))}; if (!L.length) delete o[k]; keep('grades', o);
}
/* how many grades to go: nothing left once you're there, or null until you've said both */
export const toGo = k => { const n = nowOf(k), a = aimOf(k); return n && a ? Math.max(0, rank(a) - rank(n.g)) : null; };
/* a goal you've worked up to: you had a lower grade before */
export const reached = k => { const L = gradesOf(k), a = rank(aimOf(k)); return a >= 0 && L.length > 1 && rank(L.at(-1).g) >= a && L.some(x => rank(x.g) < a); };

/* ---------- topics ---------- */
export const isGreen = id => S.conf[id] === 3;
/* the topics your exams ask about: coursework isn't one of them */
export const examTopics = () => [...new Set(KEYS.flatMap(k => SUBJ[k].own ? topicIds(k) : topicGroups(k).filter(g => !g.own && !/\bNEA\b/.test(g.p)).flatMap(g => g.ids)))];
/* rate topics yourself: {topic: 1 red, 2 amber, 3 green, 0 not rated} */
export function rate(o) {
  const conf = {...S.conf}, went = {...S.prefs.went}; let moved = false;
  for (const [id, v] of Object.entries(o)) {
    if (v === 3 && conf[id] !== 3) { went[id] = T0(); moved = true; } else if (v !== 3 && went[id]) { delete went[id]; moved = true; }
    if (v) conf[id] = v; else delete conf[id];
  }
  S.conf = conf; putConf(); if (moved) keep('went', went);
}

/* ---------- the road there ---------- */
const EARLY = 70, LATE = 21, MOST = 6, GUESS = '-05-15';   // days before your first exam to have every topic green by, topics a week that's comfortable, and when exams start if you haven't said
export const mondayOf = (d = today()) => iso(addDays(d, -((d.getDay() + 6) % 7)));
const gap = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5), plus = (d, n) => iso(addDays(parseISO(d), n));
export const examYear = () => +S.prefs.year || today().getFullYear() + (today().getMonth() > 6 ? 1 : 0);
/* where you've got to. stage: 'topics', then 'papers', then 'exams' from the first to the last, then 'over' · total, green: topics ·
   by: the day to have them all green, at `per` a week (tight: more than that is asking a lot) · first, next: exams */
export function road() {
  const M = mondayOf(), out = gone(), T = examTopics().filter(id => !out.has(id)), L = examList().filter(e => e.d && SUBJ[e.k]), first = L[0], start = first ? first.d : examYear() + GUESS;
  const green = T.filter(isGreen).length, mine = chosen(M), turned = T.filter(id => isGreen(id) && (S.prefs.went?.[id] >= M || mine.includes(id))), todo = T.length - green + turned.length;
  let by = '', weeks = 0;
  for (let b = EARLY; b >= LATE; b -= 7) { by = plus(start, -b); weeks = Math.floor(gap(M, by) / 7); if (weeks > 0 && todo / weeks <= MOST) break; }
  const per = todo ? Math.ceil(todo / Math.max(1, weeks)) : 0;
  const stage = allOver() ? 'over' : first && first.d <= T0() ? 'exams' : T.length && green === T.length || T0() >= by ? 'papers' : 'topics';
  return {stage, M, T, total:T.length, green, turned, todo, by, per, tight:per > MOST, first, next:L.find(e => !been(e.d, e.s)) || null, last:L.at(-1) || null, start};
}
/* this week's topics: what your calendar has planned, then what needs you most, with subjects taking turns. It's chosen once a week */
function choose(r, n, not = []) {
  const plan = new Set((S.prefs.plan?.days || []).filter(x => x.d >= r.M && x.d < plus(r.M, 7)).flatMap(x => (x.b || []).map(b => b.t))), has = new Set(r.T), used = {}, out = [];
  not.forEach(id => { const k = topicRef(id)?.k; used[k] = (used[k] || 0) + 1; });
  const L = suggestions().filter(s => has.has(s.id) && !isGreen(s.id) && !notYet(s.id) && !not.includes(s.id)).map(s => ({...s, v:s.score + (plan.has(s.id) ? 4 : 0)}));
  while (out.length < n && L.length) {
    let i = 0; L.forEach((s, j) => { if (s.v - 3 * (used[s.k] || 0) > L[i].v - 3 * (used[L[i].k] || 0)) i = j; });
    const [s] = L.splice(i, 1); used[s.k] = (used[s.k] || 0) + 1; out.push(s.id);
  }
  return out;
}
/* while your account is still loading, another device may have chosen already: until then this one's choice is only held here */
let held = null;
const settled = () => !['loading', 'syncing'].includes(cloud.state);
function save(r, t, x = []) { if (t.length) { const w = {d:r.M, t, ...(x.length && {x})}; if (settled()) { held = null; keep('week', w); } else held = w; } return t; }
const week = M => [S.prefs.week, held].find(w => w?.d === M) || {t:[]}, chosen = M => week(M).t;
/* nothing's been rated yet, and there are enough cards for the weak-spot check to do it for you */
export const unrated = () => !Object.keys(S.conf).length && checkTopics().length >= 4;
/* what this week is for.
   topics: {t: [topics, the picks first], n: how many to turn green, got: how many have} · papers: {t: [subjects], n, got, done: [subjects]} */
export function thisWeek(r = road()) {
  if (r.stage === 'papers') {
    const t = KEYS.filter(k => { const L = examList().filter(e => e.k === k); return !L.length || L.some(e => !e.d || !been(e.d, e.s)); }), done = t.filter(k => S.sess.some(s => s.subj === k && s.pp && !s.ev && s.date >= r.M));
    return {kind:'papers', t, done, n:t.length, got:done.length};
  }
  if (r.stage !== 'topics' || !r.total || unrated()) return null;
  if (held?.d === r.M && settled() && S.prefs.week?.d !== r.M) save(r, held.t, held.x);
  const ok = new Set(r.T); let picks = chosen(r.M).filter(id => ok.has(id) && !S.prefs.later?.[id]);   // not one you've since said you haven't learned yet
  if (!picks.length) {
    /* starting part way through a week, it's a smaller one */
    const days = 7 - gap(r.M, T0()), n = Math.min(MOST, Math.max(Math.min(2, r.per), Math.ceil(r.per * days / 7)));
    picks = save(r, choose(r, n));
  }
  /* a topic you've turned green that wasn't one of them takes the place of the last you haven't */
  const extra = r.turned.filter(id => !picks.includes(id)), n = Math.max(picks.length, r.turned.length), t = [...picks, ...extra];
  for (let i = picks.length - 1; i >= 0 && t.length > n; i--) if (!isGreen(picks[i])) t.splice(i, 1);
  return {kind:'topics', t, n, got:r.turned.length};
}
/* you've done them all, so here are a couple more: how many there were */
export function moreTopics(n = 2) { const r = road(), {t, x = []} = week(r.M), L = choose(r, n, [...t, ...x]); if (L.length) save(r, [...t, ...L], x); return L.length; }
/* a different topic in place of one you'd rather not do this week: {to: the new one, undo}, or null when there's nothing left to swap in */
export function swapTopic(id) {
  const r = road(), {t, x = []} = week(r.M); if (!t.includes(id)) return null;
  const [to] = choose(r, 1, [...t, ...x]); if (!to) return null;
  save(r, t.map(y => y === id ? to : y), [...x, id]); return {to, undo:() => save(r, t, x)};
}
/* how far you'll be at the end of each month if you keep it up, at most `most` of them: [{d, n: topics green}] */
export function checkpoints(r = road(), most = 4) {
  if (r.stage !== 'topics' || r.todo < 8 || r.tight) return [];
  const L = [], was = r.total - r.todo, weeks = Math.max(1, gap(r.M, r.by) / 7), end = (y, m) => iso(new Date(y, m + 1, 0)), t = today();
  for (let m = 0; m < 30; m++) { const d = end(t.getFullYear(), t.getMonth() + m); if (d > plus(r.by, -10)) break; if (gap(T0(), d) >= 10) L.push({d, n:Math.min(r.total - 1, was + Math.round(r.todo * gap(r.M, d) / 7 / weeks))}); }
  const step = Math.ceil(L.length / most);
  return L.filter((x, i) => (L.length - 1 - i) % step === 0 && x.n > r.green);
}
/* past papers there are for a subject: one of your own may have none */
export const hasPapers = k => papersOf(k).length > 0 && !SUBJ[k].own;
/* the day results come out: known for 2027, and mid-August other years */
export const RESULTS = {2027:'2027-08-12'};
