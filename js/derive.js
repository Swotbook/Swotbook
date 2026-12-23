/* Figures worked out from saved data, shared by several tabs. */
import { iso, addDays, today } from './util.js';
import { KEYS, EXAMS } from './course.js';
import { S } from './store.js';
import { been } from './prep.js';

/* minutes on each subject, day by day, over seven days from `start` */
function sums(start) {
  const days = [...Array(7)].map((_, i) => iso(addDays(start, i)));
  const zero = () => Object.fromEntries(KEYS.map(k => [k, 0]));
  const per = days.map(d => { const o = zero(); for (const s of S.sess) if (s.date === d && o[s.subj] != null) o[s.subj] += +s.mins || 0; return o; });
  const sum = zero(); per.forEach(o => KEYS.forEach(k => sum[k] += o[k]));
  return {days, per, sum, all:KEYS.reduce((a, k) => a + sum[k], 0)};
}
/* the last seven days, up to today (what's had least time lately) */
export const weekSums = () => sums(addDays(today(), -6));
/* a week, Monday to Sunday: this one, or `back` weeks ago */
export const weekOf = (back = 0) => { const t = today(); return sums(addDays(t, -((t.getDay() + 6) % 7) - 7 * back)); };
export function examList() {
  return EXAMS.map(e => ({...e, ...(S.prefs.exams[e.id] || {})}))
    .sort((a, b) => (a.d || '9999').localeCompare(b.d || '9999') || (a.s === 'PM') - (b.s === 'PM'));
}
/* the next exam you haven't sat: the morning's paper is behind you by the afternoon */
export const nextExam = () => examList().find(e => e.d && !been(e.d, e.s));
/* weekly target in hours; 0 means no target */
export const weekTarget = () => { const t = S.prefs.target; return t === 0 || t === '0' ? 0 : (+t || 12); };
