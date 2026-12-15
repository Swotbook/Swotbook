/* The Timetable tab: a week of revision sessions made for you. It fills the free time you set with
   the topics Next up would pick (weakest first, nearest exam, least revised this week), spread out so
   no topic comes back within a few days and subjects take turns. Exam days are marked, the day
   before an exam starts with that subject, and exam days are lighter.
   A session counts as done when you log revision on its topic that day (the focus timer does this
   for you), or when you tick it, which logs it like revision you log yourself (with its XP).
   Today's sessions also show on Today.
   The plan is kept with your settings: S.prefs.plan = {wk, we, wkAt, weAt, len, off, made, days, done}. */
import { $, esc, iso, parseISO, addDays, today, T0, dayDiff, emit } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, put, putPrefs, refresh, topicLabel, setStatus } from '../store.js';
import { examList } from '../derive.js';
import { hasBank } from '../questions.js';
import { go, onEnter } from '../router.js';
import { suggestions, startFocus, focusOn } from './focus.js';
import { openTopic } from './subjects.js';
import { logSession } from './today.js';
import { xpNow, gain } from '../xp.js';

const P0 = {wk:60, we:120, wkAt:'17:00', weAt:'10:00', len:45, off:[]};
const P = () => ({...P0, ...(S.prefs.plan || {})});
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WK = [1, 2, 3, 4, 5, 6, 0];   // Monday first
const LENS = [25, 45, 60], BREAK = 10;
const SCHOOL = [0, 30, 45, 60, 90, 120, 150, 180], WEEKEND = [0, 60, 90, 120, 180, 240, 300, 360];
const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const span = m => m === 0 ? 'None' : m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 : '');
const dm = d => parseISO(d).toLocaleDateString('en-GB', {day:'numeric', month:'short'});

/* what to do in the session: depends on how you rated the topic */
function how(id, k) {
  const c = S.conf[id] || 0, ex = hasBank(k) || S.myq.some(q => q.topic === id);
  if (c === 3) return ex ? 'Exam questions, then blurt it' : 'Blurt it, then a quiz';
  if (c === 2) return ex ? 'Flashcards, then exam questions' : 'Flashcards, then a quiz';
  if (c === 1) return 'Go over your notes, then flashcards';
  return 'Learn it: notes, then flashcards';
}

export function makePlan() {
  const p = P(), later = S.prefs.later || {}, last = {}, uses = {}, subj = {}, days = [];
  const ex = examList().filter(e => e.d && dayDiff(e.d) >= 0);
  for (let i = 0; i < 7; i++) {
    const d = addDays(today(), i), ds = iso(d), dow = d.getDay(), we = dow === 0 || dow === 6;
    const on = ex.filter(e => e.d === ds), next = new Set(ex.filter(e => e.d === iso(addDays(d, 1))).map(e => e.k)), sat = new Set(on.map(e => e.k));
    let mins = p.off.includes(dow) ? 0 : we ? p.we : p.wk;
    if (on.length) mins = Math.floor(mins / 2);
    const n = Math.min(8, Math.floor(mins / p.len)), b = [], sug = n ? suggestions(i).filter(s => !later[s.id]) : [];
    let at = toMin(we ? p.weAt : p.wkAt);
    for (let j = 0; j < n; j++) {
      let best = null, top = -Infinity;
      for (const s of sug) {
        if (b.some(x => x.t === s.id)) continue;                          // once a day per topic
        let v = s.score - 2.5 * (uses[s.id] || 0) - .8 * (subj[s.k] || 0); // topics and subjects take turns over the week
        if (last[s.id] != null) v -= Math.max(0, 9 - 3 * (i - last[s.id])); // and a topic isn't back within three days
        v -= 1.5 * b.filter(x => x.k === s.k).length;                     // subjects take turns in a day too
        if (b.length && b[b.length - 1].k === s.k) v -= 2;
        if (next.has(s.k)) v += j ? 2 : 6;                                  // exam tomorrow: that subject first
        if (sat.has(s.k)) v -= 8;                                           // not the subject you sat today
        if (v > top) { top = v; best = s; }
      }
      if (!best) break;
      b.push({k:best.k, t:best.id, how:how(best.id, best.k), at:hhmm(at), m:p.len});
      last[best.id] = i; uses[best.id] = (uses[best.id] || 0) + 1; subj[best.k] = (subj[best.k] || 0) + 1; at += p.len + BREAK;
    }
    days.push({d:ds, b, ex:on.map(e => `${SUBJ[e.k]?.name || ''} ${e.p.split(':')[0]}${e.s ? ' (' + e.s + ')' : ''}`)});
  }
  S.prefs.plan = {...p, made:T0(), days, done:p.done || {}}; putPrefs();
}

const done = (d, b) => S.sess.some(s => s.date === d && s.topic === b.t) || S.exq.some(a => a.d === d && a.topic === b.t);
const live = () => (P().days || []).filter(x => x.d >= T0() && x.b);
/* today's sessions, ticked or not: the study buddy suggests the next one */
export const todayPlan = () => { const x = live().find(y => y.d === T0()); return x ? x.b.map(b => ({...b, done:done(x.d, b)})) : []; };
function block(d, b, j) {
  if (!topicRef(b.t)) return '';
  const ok = done(d, b), start = d === T0() && !ok && !focusOn();
  return `<li style="--c:var(--${esc(b.k)})"${ok ? ' class="done"' : ''}><label class="tt-tick"><input type="checkbox" data-td="${esc(d)}" data-tj="${j}" ${ok ? 'checked' : ''}${d > T0() ? ' disabled' : ''}><span class="sr">Done</span></label>
    <div class="tt-main"><span class="tt-time">${esc(b.at)}–${hhmm(toMin(b.at) + b.m)}</span><button type="button" class="tt-topic" data-to="${esc(b.t)}">${esc(topicLabel(b.t))}</button><span class="tt-how"><span class="sw"></span>${esc(SUBJ[b.k]?.name || '')} · ${esc(b.how)}</span></div>
    ${start ? `<button type="button" class="x" data-ts="${esc(d)}" data-tj="${j}">Start</button>` : ''}</li>`;
}

/* Today: today's sessions under Next up, when there's a plan */
function renderToday() {
  const box = $('tPlan'); if (!box) return;
  const x = live().find(y => y.d === T0());
  box.hidden = !x?.b.length;
  if (box.hidden) return;
  const n = x.b.filter(b => done(x.d, b)).length;
  box.innerHTML = `<div class="tt-head"><h3>Today’s timetable <span class="h2n">${n} of ${x.b.length} done</span></h3><button type="button" class="ghost x" data-go="plan">Whole week</button></div><ol class="tt-blocks">${x.b.map((b, j) => block(x.d, b, j)).join('')}</ol>`;
}

export function renderPlan() {
  if (!KEYS.length) return;
  renderToday();
  if ($('p-plan').hidden) return;
  const p = P(), days = live(), all = days.flatMap(x => x.b.map(b => [x.d, b]));
  const fill = (id, list, v) => { const el = $(id); if (document.activeElement !== el) el.innerHTML = list.map(m => `<option value="${m}" ${m === v ? 'selected' : ''}>${span(m)}</option>`).join(''); };
  fill('ttWk', SCHOOL, p.wk); fill('ttWe', WEEKEND, p.we);
  if (document.activeElement !== $('ttWkAt')) $('ttWkAt').value = p.wkAt;
  if (document.activeElement !== $('ttWeAt')) $('ttWeAt').value = p.weAt;
  $('ttLen').innerHTML = LENS.map(m => `<button type="button" data-tl="${m}" aria-pressed="${p.len === m}">${m} min</button>`).join('');
  $('ttOff').innerHTML = WK.map(d => `<button type="button" data-tf="${d}" aria-pressed="${!p.off.includes(d)}" aria-label="${DAY[d]}">${DAY[d].slice(0, 3)}</button>`).join('');
  const hours = Math.round(all.reduce((a, [, b]) => a + b.m, 0) / 6) / 10, n = all.filter(([d, b]) => done(d, b)).length;
  $('ttSum').innerHTML = !days.length ? 'Set your free time, then make your week.' : `${all.length} session${all.length === 1 ? '' : 's'}, ${hours}h planned. ${n} done.${p.made < T0() ? ' Made on ' + dm(p.made) + '.' : ''}`;
  $('ttMake').textContent = days.length ? 'Make a new week' : 'Make my timetable';
  $('ttIcs').hidden = !all.length || !!window.claude;
  $('ttWeek').innerHTML = !days.length ? `<div class="panel tt-empty"><h3>Your week, planned for you</h3><p>Swotbook fills your free time with the topics you most need: the ones you rated red, the ones for your nearest exam and the ones you haven’t touched for a while. Set how much time you have, then press Make my timetable.</p></div>`
    : days.map(x => { const dd = parseISO(x.d), dow = dd.getDay();
      return `<div class="tt-day${x.d === T0() ? ' now' : ''}"><h3>${x.d === T0() ? 'Today' : dayDiff(x.d) === 1 ? 'Tomorrow' : DAY[dow]}<small>${dm(x.d)}</small></h3>
        ${(x.ex || []).map(e => `<p class="tt-exam">Exam: ${esc(e)}</p>`).join('')}
        ${x.b.length ? `<ol class="tt-blocks">${x.b.map((b, j) => block(x.d, b, j)).join('')}</ol>` : `<p class="empty">${P().off.includes(dow) ? 'Day off' : 'Nothing planned'}</p>`}</div>`; }).join('');
}

/* the week as a calendar file, for Google Calendar, Outlook or Apple Calendar */
function ics() {
  const t = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const fold = l => l.length <= 74 ? l : l.match(/.{1,73}/g).join('\r\n ');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const at = (d, m) => d.replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00';
  const ev = live().flatMap(x => x.b.filter(b => topicRef(b.t)).map((b, j) => ['BEGIN:VEVENT', `UID:${x.d}-${j}-${b.t}@swotbook`, `DTSTAMP:${stamp}`, `DTSTART:${at(x.d, toMin(b.at))}`, `DTEND:${at(x.d, toMin(b.at) + b.m)}`,
    `SUMMARY:${t(SUBJ[b.k].name + ': ' + topicLabel(b.t))}`, `DESCRIPTION:${t(b.how + '. Planned in Swotbook.')}`, 'END:VEVENT']));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Swotbook//Revision timetable//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

function set(k, v) { S.prefs.plan = {...P(), [k]:v}; if (live().length) makePlan(); else putPrefs(); refresh(); }
const blockAt = el => live().find(x => x.d === el.dataset.td || x.d === el.dataset.ts)?.b[+el.dataset.tj];

export function initPlan() {
  onEnter('plan', renderPlan);
  const tap = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ttMake') { makePlan(); refresh(); setStatus('Your timetable is ready.'); }
    else if (b.id === 'ttIcs') {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics()], {type:'text/calendar'})); a.download = 'swotbook-timetable.ics';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setStatus('Saved swotbook-timetable.ics. Open it to add the week to your calendar.');
    }
    else if (b.dataset.tl) set('len', +b.dataset.tl);
    else if (b.dataset.tf) { const d = +b.dataset.tf, off = P().off; set('off', off.includes(d) ? off.filter(x => x !== d) : [...off, d]); }
    else if (b.dataset.to) { openTopic(b.dataset.to); go('subjects'); }
    else if (b.dataset.ts) { const x = blockAt(b); if (x) { startFocus(x.k, x.t, x.m); go('today'); } }
  };
  /* ticking a session logs it (and its XP); unticking takes back what the tick logged */
  const tick = e => {
    const c = e.target; if (!c.dataset.td) return;
    const d = c.dataset.td, x = blockAt(c); if (!x) return;
    if (c.checked) { const b0 = xpNow(); logSession({subj:x.k, topic:x.t, mins:x.m, date:d, kind:'Timetable', via:'plan'}); refresh(); gain(b0, c); emit('plan-tick'); }
    else {
      const s = S.sess.filter(y => y.date === d && y.topic === x.t && y.via === 'plan').pop();
      if (s) { S.sess = S.sess.filter(y => y !== s); put('s-' + s.id, null); refresh(); }
      else { c.checked = true; setStatus('This one counts as done because you logged revision on it today.'); }
    }
  };
  for (const el of [$('p-plan'), $('tPlan')]) { el.addEventListener('click', tap); el.addEventListener('change', tick); }
  for (const [id, k] of [['ttWk', 'wk'], ['ttWe', 'we']]) $(id).addEventListener('change', e => set(k, +e.target.value));
  for (const [id, k] of [['ttWkAt', 'wkAt'], ['ttWeAt', 'weAt']]) $(id).addEventListener('change', e => { if (/^\d\d:\d\d$/.test(e.target.value)) set(k, e.target.value); });
}
