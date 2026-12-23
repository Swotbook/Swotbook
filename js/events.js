/* Your own calendar events, kept in S.ev, shown on the calendar (js/views/calendar.js) and added with js/views/add.js:
   {id, t, title, d, e, k, at, s, rep, tp, ask}. t is the kind (one of EV below), d the first day, e the last day when it runs
   over several days, k a subject (optional), and at a start time or s just 'AM' or 'PM' (optional). rep 'w' repeats it every
   week on d's weekday, until e when there is one (a weekly shift, say). tp and ask are for class tests and mocks: the topics
   it's on, and when to ask how it went (js/prep.js).
   The plan (js/views/timetable.js) works around them: nothing is planned on busy days, school holidays get your weekend hours,
   mocks count like exams, and a class test brings its topics up in the week before. */
import { S } from './store.js';
import { SUBJ } from './course.js';
import { T0, dayDiff, parseISO } from './util.js';

export const EV = {
  mock: {n:'Mock exam', tag:'Mock', ph:'e.g. Chemistry mock', hint:'Planned like an exam: that subject comes up more in the days before, and the day itself is lighter.'},
  test: {n:'Class test', tag:'Test', ph:'e.g. End of unit test', hint:''},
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
const AFTER = {mock:'mock', test:'test', due:'deadline'};
export const evName = v => v.title || (SUBJ[v.k] && AFTER[v.t] ? `${SUBJ[v.k].name} ${AFTER[v.t]}` : EV[v.t]?.n || 'Event');
/* with its kind in front, unless its name says so already: "Test: End of unit", "Biology mock", "Busy" */
export const evFull = v => { const n = evName(v), t = EV[v.t]?.tag || ''; return !t || n.toLowerCase().includes(t.toLowerCase()) ? n : `${t}: ${n}`; };
/* mocks, tests and deadlines still to come within `days`, soonest first */
export const upcoming = (days = 30) => S.ev.filter(v => AFTER[v.t] && evEnd(v) >= T0() && dayDiff(v.d) <= days)
  .sort((a, b) => a.d.localeCompare(b.d) || (a.at || '').localeCompare(b.at || ''));
/* when it is, in words: "Every Saturday until 3 Jan", "19 Dec to 3 Jan" or nothing for one day */
const dm = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
export const evWhen = v => v.rep ? `Every ${parseISO(v.d).toLocaleDateString('en-GB', {weekday:'long'})}${v.e ? ' until ' + dm(v.e) : ''}`
  : evEnd(v) !== v.d ? `${dm(v.d)} to ${dm(evEnd(v))}` : '';
