/* Your own calendar events, kept in S.ev and shown on the calendar (js/views/calendar.js):
   {id, t, title, d, e, k, at, s, rep}. t is the kind (one of EV below), d the first day, e the last day when it runs
   over several days, k a subject (optional), and at a start time or s just 'AM' or 'PM'
   (optional). rep 'w' repeats it every week on
   d's weekday, until e when there is one (a weekly shift, say).
   The plan (js/views/timetable.js) works around them: nothing is planned on busy days, school holidays get
   your weekend hours, and mocks count like exams. Today's plan weighs a mock like an exam that's coming. */
import { S } from './store.js';
import { SUBJ } from './course.js';
import { T0, dayDiff, parseISO } from './util.js';

export const EV = {
  mock: {n:'Mock exam', tag:'Mock', ph:'e.g. Chemistry mock', hint:'Planned like an exam: that subject comes up more in the days before, and the day itself is lighter.'},
  due: {n:'Deadline', tag:'Due', ph:'e.g. Coursework draft', hint:'Shows on your calendar, and on Today as it gets close.'},
  busy: {n:'Busy', tag:'Busy', ph:'e.g. Away, or a work shift', hint:'No revision is planned on busy days.'},
  hol: {n:'School holiday', tag:'Holiday', ph:'e.g. Christmas holidays', hint:'Holiday days are planned like weekends, with your weekend hours.'},
  other: {n:'Other', tag:'', ph:'e.g. Parents’ evening', hint:''},
};
const ORDER = Object.keys(EV);
/* the last day an event covers */
export const evEnd = v => v.rep ? (v.e || '9999-12-31') : v.e && v.e > v.d ? v.e : v.d;
const gap = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
const hits = (v, d) => v.d <= d && evEnd(v) >= d && (!v.rep || gap(v.d, d) % 7 === 0);
export const evOn = d => S.ev.filter(v => EV[v.t] && hits(v, d))
  .sort((a, b) => ORDER.indexOf(a.t) - ORDER.indexOf(b.t) || (a.at || '').localeCompare(b.at || ''));
/* busy beats holiday when both cover a day */
export const dayKind = d => { const L = evOn(d); return L.some(v => v.t === 'busy') ? 'busy' : L.some(v => v.t === 'hol') ? 'hol' : ''; };
export const evName = v => v.title || (SUBJ[v.k] && v.t === 'mock' ? SUBJ[v.k].name + ' mock' : SUBJ[v.k] && v.t === 'due' ? SUBJ[v.k].name + ' deadline' : EV[v.t]?.n || 'Event');
/* mocks and deadlines still to come within `days`, soonest first */
export const upcoming = (days = 30) => S.ev.filter(v => (v.t === 'mock' || v.t === 'due') && evEnd(v) >= T0() && dayDiff(v.d) <= days)
  .sort((a, b) => a.d.localeCompare(b.d) || (a.at || '').localeCompare(b.at || ''));
/* when it is, in words: "Every Saturday until 3 Jan", "19 Dec to 3 Jan" or nothing for one day */
const dm = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
export const evWhen = v => v.rep ? `Every ${parseISO(v.d).toLocaleDateString('en-GB', {weekday:'long'})}${v.e ? ' until ' + dm(v.e) : ''}`
  : evEnd(v) !== v.d ? `${dm(v.d)} to ${dm(evEnd(v))}` : '';
