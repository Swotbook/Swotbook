/* Your school timetable: what you have each period of the week. You fill it in once (js/views/lessons.js). After that homework is
   due at your next lesson unless you say otherwise, Today shows the next school day, and so does each day in the calendar.
   S.prefs.les is {n: periods in a day, a: [Monday to Friday, each a list of subject keys, '' for none], b: the second week's, when
   it takes two weeks to come round, with w: a Monday and wk: the week, 'a' or 'b', that started then, made: the day it was saved}.
   A new school year brings a new timetable, so one made before the summer isn't used after it. */
import { S } from './store.js';
import { SUBJ, schoolYear } from './course.js';
import { iso, parseISO, addDays, today, T0, dayDiff } from './util.js';
import { evOn } from './events.js';

export const PERIODS = 6, FEWEST = 3, MOST = 10;
const HOME = 15 * 60 + 30;   // when the school day is over, in minutes: Today then shows the next one
const yearOf = d => +d.slice(0, 4) - (d.slice(5, 7) < '09' ? 1 : 0);
/* your timetable, or null if you haven't one for this school year */
export const lessons = () => { const L = S.prefs.les; return L?.a?.some(d => d.some(k => SUBJ[k])) && yearOf(L.made || T0()) === schoolYear() ? L : null; };

/* ---------- days there's no school ---------- */
/* Easter Sunday (the usual calendar sum) */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1);
}
const monday = d => addDays(d, -((d.getDay() + 6) % 7)), lastMay = y => iso(monday(new Date(y, 4, 31)));
const bank = {};   // the bank holidays in term time, by year
const banks = y => bank[y] ||= [addDays(easter(y), -2), addDays(easter(y), 1), monday(new Date(y, 4, 7))].map(iso).concat(lastMay(y));
/* Holidays differ from school to school, so the ones in your calendar count, with the days that are off everywhere: weekends, bank
   holidays, Christmas Eve to New Year's Day and the end of July and August. In the year of your exams, lessons have finished by the
   last week of May */
export function noSchool(d) {
  const x = parseISO(d), md = d.slice(5), y = +d.slice(0, 4);
  return x.getDay() % 6 === 0 || md >= '12-24' || md === '01-01' || md >= '07-25' && md <= '08-31' || banks(y).includes(d) || evOn(d).some(v => v.t === 'hol') || y === +S.prefs.year && d >= lastMay(y) && md < '09-01';
}

/* ---------- which week it is ---------- */
/* 'a' or 'b'. The weeks take turns, and a week off school doesn't count as one */
export function weekAB(d, L = S.prefs.les) {
  if (!L?.b) return 'a';
  const to = monday(parseISO(d)), from = monday(parseISO(L.w || d)), back = to < from, open = m => [0, 1, 2, 3, 4].some(i => !noSchool(iso(addDays(m, i))));
  let n = 0; for (let m = back ? to : from, end = back ? from : to; m < end; m = addDays(m, 7)) if (open(m)) n++;
  return (L.wk === 'b') === (n % 2 === 0) ? 'b' : 'a';
}

/* ---------- lessons ---------- */
/* a day's lessons in order, and the free periods between them: [{k, from, to}], k '' for free. null when there's no school */
export function lessonsOn(d) {
  const L = lessons(); if (!L || noSchool(d)) return null;
  const row = (L[weekAB(d, L)] || [])[parseISO(d).getDay() - 1] || [], P = row.map(k => SUBJ[k] ? k : ''), last = P.findLastIndex(k => k), out = [];
  for (let i = P.findIndex(k => k); i >= 0 && i <= last; i++) { const x = out.at(-1); if (x && x.k === P[i]) x.to = i + 1; else out.push({k:P[i], from:i + 1, to:i + 1}); }
  return out;
}
/* "P2" or "P2–3" */
export const span = x => `P${x.from}${x.to > x.from ? '–' + x.to : ''}`;
/* when you have a subject on a day: "P1", "P1–2 and P5", or '' */
export const periodsOf = (d, k) => (lessonsOn(d) || []).filter(x => x.k === k).map(span).join(' and ');
export const hasLesson = (d, k) => !!periodsOf(d, k);
/* the day of your next lesson in a subject, after today, or '' */
export function nextLesson(k) {
  if (!lessons() || !SUBJ[k]) return '';
  for (let i = 1; i <= 70; i++) { const d = iso(addDays(today(), i)); if (hasLesson(d, k)) return d; }
  return '';
}
/* the first day of school from today on: it's in the week you'd say is A or B */
export function backAt() { for (let i = 0; i <= 70; i++) { const d = iso(addDays(today(), i)); if (!noSchool(d)) return d; } return T0(); }
/* the school day to show on Today: today's until lessons are over, then the next one, as long as it's no more than a weekend away */
export function showDay(now = new Date()) {
  if (!lessons()) return '';
  for (let i = now.getHours() * 60 + now.getMinutes() < HOME ? 0 : 1; i <= 3; i++) { const d = iso(addDays(today(), i)); if (lessonsOn(d)?.length) return d; }
  return '';
}
/* "today", "tomorrow", "Monday" or "4 January" */
export const dayName = d => { const n = dayDiff(d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : parseISO(d).toLocaleDateString('en-GB', n > 1 && n < 7 ? {weekday:'long'} : {day:'numeric', month:'long'}); };
