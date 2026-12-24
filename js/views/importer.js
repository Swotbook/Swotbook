/* Import homework from any school app (Satchel One, Google Classroom, Teams, Class Charts...):
   pasted text or a calendar (.ics) file. A line with only a date or class name on it
   belongs to the task next to it, which is how Classroom and Teams lists paste. */
import { $, esc, iso, addDays, today, uid } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh } from '../store.js';
import { nextLesson } from '../lessons.js';
import { notice } from '../xp.js';
import { sfx } from '../sound.js';

const MON = {jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11};
const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const GUESS = [['ma', /\b(math|maths|mathematics|further|stats|statistics|mechanics|pure)\b/], ['ph', /\bphys/], ['ch', /\bchem/], ['bi', /\bbio/], ['ge', /\bgeog/], ['ps', /\bpsych/]];
/* only guesses one of the subjects you take. Your own go first, by name: Further Maths isn't Maths */
const spaced = s => ' ' + s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';   // whole words only: Art isn't in "start"
export function guessSubj(s) { const w = spaced(s); s = s.toLowerCase(); return KEYS.find(k => SUBJ[k].own && w.includes(spaced(SUBJ[k].name))) || GUESS.find(([k, r]) => KEYS.includes(k) && r.test(s))?.[0] || ''; }
export function guessDate(s) {
  const t = today(), l = s.toLowerCase(); let m;
  if (/\btoday\b/.test(l)) return {d:iso(t), r:/\btoday\b/i};
  if (/\btomorrow\b/.test(l)) return {d:iso(addDays(t, 1)), r:/\btomorrow\b/i};
  if (m = l.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)) return {d:m[0], r:new RegExp(m[0])};
  if (m = l.match(/\b(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/)) { let y = m[3] ? +m[3] : t.getFullYear(); if (y < 100) y += 2000; let d = new Date(y, +m[2] - 1, +m[1]); if (!m[3] && d < addDays(t, -60)) d.setFullYear(y + 1); return {d:iso(d), r:new RegExp(m[0].replace(/[.\/]/g, '\\$&'))}; }
  if (m = l.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:\s+(\d{4}))?/)) { let d = new Date(m[3] ? +m[3] : t.getFullYear(), MON[m[2]], +m[1]); if (!m[3] && d < addDays(t, -60)) d.setFullYear(d.getFullYear() + 1); return {d:iso(d), r:new RegExp(m[0], 'i')}; }
  if (m = l.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/)) { let d = new Date(t.getFullYear(), MON[m[1]], +m[2]); if (d < addDays(t, -60)) d.setFullYear(d.getFullYear() + 1); return {d:iso(d), r:new RegExp(m[0], 'i')}; }
  if (m = l.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/)) { const n = (WD.indexOf(m[1]) - t.getDay() + 7) % 7 || 7; return {d:iso(addDays(t, n)), r:new RegExp(m[0], 'i')}; }
  return null;
}
const NOISE = /^(assigned|posted|turned in|handed in|done|completed|marked|graded|returned|view (all|work|details)|no due date|missing|see all|to-?do|upcoming|overdue|this week|next week|later|earlier|class comments?|add class comment|\d+ points?|points?:?.*|\d+\s*\/\s*\d+)$/i;
const SUBJWORDS = /\b(a[\s-]?level\s+)?(further\s+)?(mathematics|maths|math|physics|chemistry|biology|geography|psychology|statistics|mechanics)\b/gi;
function clean(line, g) {
  let t = line; if (g) t = t.replace(g.r, '');
  return t.replace(/\b((due|for)\s+)?(the\s+)?next\s+(lesson|class)\b/gi, '').replace(/\b(at\s+)?\d{1,2}[:.]\d{2}\s*(am|pm)?\b/gi, '').replace(/\b\d{1,2}\s*(am|pm)\b/gi, '')
    .replace(/\b(due|set|deadline|by)\b:?/gi, '').replace(/\b(mon|tues?|wed|thu|thurs|fri|sat|sun)(day|nesday|rsday|urday)?\b\.?/gi, '')
    .replace(SUBJWORDS, '').replace(/\b(y(ear)?\s*)?1[23]\s*[a-z]{0,3}\b/gi, '').replace(/\b(class|group|set)\s*\w{0,3}\b/gi, '')
    .replace(/^[\s\-–—:|•·,()\/]+|[\s\-–—:|•·,()\/]+$/g, '').replace(/\s{2,}/g, ' ');
}
/* with no date given: your next lesson in it, if your lessons are in, or in a week */
const soon = k => nextLesson(k) || iso(addDays(today(), 7));
/* one task per line, or a title followed (or preceded) by its own date and class lines */
export function parseText(text) {
  const out = []; let held = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\t+/g, ' – ').trim();
    if (line.length < 2 || NOISE.test(line)) continue;
    const g = guessDate(line), subj = guessSubj(line), title = clean(line, g);
    const last = out[out.length - 1];
    if (title.length < 3) {
      /* a date or class line: give it to the task above if that still needs it, otherwise keep it for the next one */
      if (last && ((g && !last.due) || (subj && !last.subj)) && !(g && last.due) ) { if (g) last.due = g.d; if (subj && !last.subj) last.subj = subj; }
      else { if (g) held.due = g.d; if (subj) held.subj = subj; }
      continue;
    }
    out.push({title, subj:subj || held.subj || '', due:g ? g.d : held.due || ''}); held = {};
  }
  return out.map(x => { const subj = x.subj || KEYS[0]; return {...x, subj, due:x.due || soon(subj), auto:!x.due}; });
}
let pending = [];
function previewLines(items) {
  pending = items.filter(x => x.title);
  if (!pending.length) { $('impPrev').innerHTML = '<p class="note">No tasks found. Put one task on each line.</p>'; return; }
  $('impPrev').innerHTML = `<div class="scroll" style="margin-top:14px"><table class="stack imp"><thead><tr><th>Task</th><th>Subject</th><th>Due</th></tr></thead><tbody>${pending.map((p, i) => `<tr data-i="${i}"><td data-l="Task"><input data-k="title" value="${esc(p.title)}"></td><td data-l="Subject"><select data-k="subj">${KEYS.map(k => `<option value="${k}" ${p.subj === k ? 'selected' : ''}>${esc(SUBJ[k].name)}</option>`).join('')}</select></td><td data-l="Due"><input type="date" data-k="due" value="${esc(p.due)}"></td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:10px"><button type="button" id="impAdd">Add ${pending.length} task${pending.length > 1 ? 's' : ''}</button><span class="note" style="margin:0">Check subjects and dates first.</span></div>`;
}
export function initImporter() {
  /* an example with dates that haven't gone */
  const f = addDays(today(), (5 - today().getDay() + 7) % 7 || 7), n = addDays(today(), 5), two = v => String(v).padStart(2, '0');
  $('impText').placeholder = `Maths – Integration worksheet – Due Fri ${f.getDate()} ${f.toLocaleDateString('en-GB', {month:'short'})}\nPhysics: SHM exam questions ${two(n.getDate())}/${two(n.getMonth() + 1)}/${n.getFullYear()}\n\nCoastal case study notes\nDue tomorrow, 23:59\n13B Geography`;
  $('impParse').addEventListener('click', () => previewLines(parseText($('impText').value)));
  $('impFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; const txt = (await f.text()).replace(/\r?\n[ \t]/g, '');
    const ev = txt.split('BEGIN:VEVENT').slice(1).concat(txt.split('BEGIN:VTODO').slice(1));
    previewLines(ev.map(b => {
      const g = k => (b.match(new RegExp('^' + k + '[^:\\n]*:(.*)$', 'm')) || [])[1] || '';
      const sum = g('SUMMARY').replace(/\\,/g, ',').replace(/\\n/g, ' ').trim(), dt = (g('DUE') || g('DTSTART')).trim();
      const due = /^\d{8}/.test(dt) ? dt.slice(0, 4) + '-' + dt.slice(4, 6) + '-' + dt.slice(6, 8) : iso(addDays(today(), 7));
      return {title:sum, subj:guessSubj(sum + ' ' + g('DESCRIPTION') + ' ' + g('CATEGORIES')) || KEYS[0], due};
    }).filter(x => x.due >= iso(addDays(today(), -30))));
    e.target.value = '';
  });
  $('impPrev').addEventListener('input', e => { const tr = e.target.closest('tr[data-i]'); if (!tr) return; const p = pending[+tr.dataset.i], k = e.target.dataset.k; p[k] = e.target.value;
    if (k === 'due') p.auto = false; else if (k === 'subj' && p.auto) tr.querySelector('[data-k=due]').value = p.due = soon(p.subj); });
  $('impPrev').addEventListener('click', e => {
    if (e.target.id !== 'impAdd') return; const L = [];
    for (const p of pending) {
      if (!p.title || !p.due) continue;
      if (S.hw.some(h => h.title.toLowerCase() === p.title.toLowerCase() && h.due === p.due)) continue;
      const h = {id:uid(), subj:p.subj, title:p.title.slice(0, 200), due:p.due, done:false, src:'Import'}; S.hw.push(h); put('h-' + h.id, h); L.push(h);
    }
    pending = []; $('impPrev').innerHTML = L.length ? '' : '<p class="note">Those are all in your homework already.</p>'; refresh(); if (!L.length) return;
    $('impText').value = ''; $('impClose').click(); sfx('tick'); notice(`Added ${L.length} task${L.length === 1 ? '' : 's'}.`, () => { S.hw = S.hw.filter(h => !L.includes(h)); L.forEach(h => put('h-' + h.id, null)); refresh(); });
  });
}
