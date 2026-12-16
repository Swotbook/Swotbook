/* Your own calendar events, kept in S.ev and shown on the calendar (js/views/calendar.js):
   {id, t, title, d, e, k, at}. t is the kind (one of EV below), d the first day, e the last day when it runs
   over several days, k a subject (optional) and at a start time (optional).
   The plan (js/views/timetable.js) works around them: nothing is planned on busy days, school holidays get
   your weekend hours, and mocks count like exams. Next up weighs a mock like an exam that's coming. */
import { S } from './store.js';
import { SUBJ } from './course.js';
import { T0, dayDiff } from './util.js';

export const EV = {
  mock: {n:'Mock exam', tag:'Mock', ph:'e.g. Chemistry mock', hint:'Planned like an exam: that subject comes up more in the days before, and the day itself is lighter.'},
  due: {n:'Deadline', tag:'Due', ph:'e.g. Coursework draft', hint:'Shows on your calendar, and on Today as it gets close.'},
  busy: {n:'Busy', tag:'Busy', ph:'e.g. Away, or a work shift', hint:'No revision is planned on busy days.'},
  hol: {n:'School holiday', tag:'Holiday', ph:'e.g. Christmas holidays', hint:'Holiday days are planned like weekends, with your weekend hours.'},
  other: {n:'Other', tag:'', ph:'e.g. Parents’ evening', hint:''},
};
const ORDER = Object.keys(EV);
/* the last day an event covers */
export const evEnd = v => v.e && v.e > v.d ? v.e : v.d;
export const evOn = d => S.ev.filter(v => EV[v.t] && v.d <= d && evEnd(v) >= d)
  .sort((a, b) => ORDER.indexOf(a.t) - ORDER.indexOf(b.t) || (a.at || '').localeCompare(b.at || ''));
/* busy beats holiday when both cover a day */
export const dayKind = d => { const L = evOn(d); return L.some(v => v.t === 'busy') ? 'busy' : L.some(v => v.t === 'hol') ? 'hol' : ''; };
export const evName = v => v.title || (SUBJ[v.k] && v.t === 'mock' ? SUBJ[v.k].name + ' mock' : SUBJ[v.k] && v.t === 'due' ? SUBJ[v.k].name + ' deadline' : EV[v.t]?.n || 'Event');
/* mocks and deadlines still to come within `days`, soonest first */
export const upcoming = (days = 30) => S.ev.filter(v => (v.t === 'mock' || v.t === 'due') && evEnd(v) >= T0() && dayDiff(v.d) <= days)
  .sort((a, b) => a.d.localeCompare(b.d) || (a.at || '').localeCompare(b.at || ''));
