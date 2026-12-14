/* Import homework from Satchel One: pasted text (one task per line) or a calendar (.ics) file. */
import { $, esc, iso, addDays, today, uid } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh } from '../store.js';

const MON = {jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11};
const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const GUESS = [['ma', /\b(math|maths|mathematics|further|stats|statistics|mechanics|pure)\b/], ['ph', /\bphys/], ['ch', /\bchem/], ['bi', /\bbio/], ['ge', /\bgeog/], ['ps', /\bpsych/]];
/* only guesses one of the subjects you take */
export function guessSubj(s) { s = s.toLowerCase(); return GUESS.find(([k, r]) => KEYS.includes(k) && r.test(s))?.[0] || ''; }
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
let pending = [];
function previewLines(items) {
  pending = items.filter(x => x.title);
  if (!pending.length) { $('impPrev').innerHTML = '<p class="note">No tasks found. Put one task on each line.</p>'; return; }
  $('impPrev').innerHTML = `<div class="scroll" style="margin-top:14px"><table><thead><tr><th>Task</th><th>Subject</th><th>Due</th></tr></thead><tbody>${pending.map((p, i) => `<tr data-i="${i}"><td><input data-k="title" value="${esc(p.title)}"></td><td><select data-k="subj">${KEYS.map(k => `<option value="${k}" ${p.subj === k ? 'selected' : ''}>${SUBJ[k].name}</option>`).join('')}</select></td><td><input type="date" data-k="due" value="${esc(p.due)}"></td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:10px"><button type="button" id="impAdd">Add ${pending.length} task${pending.length > 1 ? 's' : ''}</button><span class="note" style="margin:0">Check subjects and dates first.</span></div>`;
}
export function initImporter() {
  $('impParse').addEventListener('click', () => {
    const lines = $('impText').value.split(/\r?\n/).map(s => s.trim()).filter(s => s.length > 2);
    previewLines(lines.map(line => {
      const g = guessDate(line); let title = line; if (g) title = title.replace(g.r, '');
      title = title.replace(/\b(due|set|deadline)\b:?/gi, '').replace(/\b(mon|tues?|wed|thu|thurs|fri|sat|sun)(day|nesday|rsday|urday)?\b\.?/gi, '').replace(/\b(a[\s-]?level\s+)?(mathematics|maths|math|physics|geography)\b/i, '').replace(/^[\s\-–—:|•·,]+|[\s\-–—:|•·,]+$/g, '').replace(/\s{2,}/g, ' ');
      return {title:title || line, subj:guessSubj(line) || KEYS[0], due:g ? g.d : iso(addDays(today(), 7))};
    }));
  });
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
  $('impPrev').addEventListener('input', e => { const tr = e.target.closest('tr[data-i]'); if (tr) pending[+tr.dataset.i][e.target.dataset.k] = e.target.value; });
  $('impPrev').addEventListener('click', e => {
    if (e.target.id !== 'impAdd') return; let n = 0;
    for (const p of pending) {
      if (!p.title || !p.due) continue;
      if (S.hw.some(h => h.title.toLowerCase() === p.title.toLowerCase() && h.due === p.due)) continue;
      const h = {id:uid(), subj:p.subj, title:p.title.slice(0, 200), due:p.due, done:false, src:'Satchel One'}; S.hw.push(h); put('h-' + h.id, h); n++;
    }
    pending = []; $('impPrev').innerHTML = `<p class="note">Added ${n} task${n === 1 ? '' : 's'}.</p>`; $('impText').value = ''; refresh();
  });
}
