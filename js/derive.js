/* Figures worked out from saved data, shared by several tabs. */
import { iso, addDays, today, dayDiff } from './util.js';
import { KEYS, EXAMS } from './course.js';
import { S } from './store.js';

export function weekSums() {
  const days = [...Array(7)].map((_, i) => iso(addDays(today(), i - 6)));
  const per = days.map(d => { const o = {ma:0, ph:0, ge:0}; for (const s of S.sess) if (s.date === d && o[s.subj] != null) o[s.subj] += +s.mins || 0; return o; });
  const sum = {ma:0, ph:0, ge:0}; per.forEach(o => KEYS.forEach(k => sum[k] += o[k]));
  return {days, per, sum, all:sum.ma + sum.ph + sum.ge};
}
export function examList() {
  return EXAMS.map(e => ({...e, ...(S.prefs.exams[e.id] || {})}))
    .sort((a, b) => (a.d || '9999').localeCompare(b.d || '9999') || (a.s === 'PM') - (b.s === 'PM'));
}
export const nextExam = () => examList().find(e => e.d && dayDiff(e.d) >= 0);
/* weekly target in hours; 0 means no target */
export const weekTarget = () => { const t = S.prefs.target; return t === 0 || t === '0' ? 0 : (+t || 12); };
