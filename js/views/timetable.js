/* The Calendar tab's plan: one, two or four weeks of revision sessions made for you, shown in the Week
   view here and on the month calendar (js/views/calendar.js). It fills the free time you set with
   the topics that need you most (on a test this week, weakest, nearest exam, least revised), spread out so
   no topic comes back within a few days and subjects take turns. Exam and mock days are marked, the
   day before one starts with what's on it, and those days are lighter. Busy days get nothing, school
   holidays get your weekend hours, and sessions you missed last time come back first.
   A session counts as done when you log revision on its topic that day (the focus timer does this
   for you), or when you tick it, which logs it like revision you log yourself (with its XP), or once a
   third of its time has gone on that topic's flashcards and exam questions.
   Today's sessions are part of the day's plan on Today (js/views/dayplan.js).
   The plan is kept with your settings: S.prefs.plan = {wk, we, wkAt, weAt, len, off, wks, made, days, done};
   days keeps the last four weeks too, so the calendar can show what was planned and missed. */
import { $, esc, iso, parseISO, addDays, today, T0, dayDiff, emit } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, put, putPrefs, refresh, topicLabel } from '../store.js';
import { examList, weekTarget, weekOf } from '../derive.js';
import { hasBank } from '../questions.js';
import { go } from '../router.js';
import { suggestions, startFocus, focusOn } from './focus.js';
import { openTopic } from './subjects.js';
import { logSession } from './today.js';
import { xpNow, gain, notice } from '../xp.js';
import { EV, evOn, evEnd, evFull, dayKind } from '../events.js';
import { asks } from '../prep.js';
import { sfx } from '../sound.js';

const P0 = {wk:60, we:120, wkAt:'17:00', weAt:'10:00', len:45, off:[], wks:1};
const P = () => ({...P0, ...(S.prefs.plan || {})});
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WK = [1, 2, 3, 4, 5, 6, 0];   // Monday first
const LENS = [25, 45, 60], WKS = [1, 2, 4], BREAK = 10;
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

/* Today's sessions you've done stay, and count towards today. keep: it's being made again because something was added, so
   today stays as it was (unless you're busy) and only the days after it change */
export function makePlan(keep) {
  const p = P(), later = S.prefs.later || {}, last = {}, uses = {}, subj = {}, days = [], old = p.days || [], had = old.find(x => x.d === T0()), now = had?.b || [];
  const ex = examList().filter(e => e.d && dayDiff(e.d) >= 0), mocks = S.ev.filter(v => v.t === 'mock');
  /* sessions you missed in the last week come back first */
  const miss = new Set(old.filter(x => x.d < T0() && dayDiff(x.d) >= -7).flatMap(x => x.b.filter(b => !done(x.d, b)).map(b => b.t)));
  /* exams and mocks on a day: the subject ('' for a mock with none) and the topics that can come up, or null for any of them */
  const sitting = ds => [...ex.filter(e => e.d === ds).map(e => [e.k, asks(e)]), ...mocks.filter(v => v.d <= ds && evEnd(v) >= ds).map(v => [v.k || '', v.tp])].map(([k, ids]) => [k, ids?.length ? new Set(ids) : null]);
  const on_ = (L, s) => L.some(([k, ids]) => k === s.k && (!ids || ids.has(s.id)));
  for (let i = 0; i < 7 * (WKS.includes(+p.wks) ? +p.wks : 1); i++) {
    const d = addDays(today(), i), ds = iso(d), dow = d.getDay(), kind = dayKind(ds), we = dow === 0 || dow === 6 || kind === 'hol';
    const on = ex.filter(e => e.d === ds), sits = sitting(ds), next = sitting(iso(addDays(d, 1))), sat = new Set(sits.map(x => x[0]));
    let mins = kind === 'busy' || p.off.includes(dow) ? 0 : we ? p.we : p.wk;
    if (sits.length) mins = Math.floor(mins / 2);
    const n = Math.min(8, Math.floor(mins / p.len)), b = [], sug = n ? suggestions(i).filter(s => !later[s.id]) : [];
    let at = toMin(we ? p.weAt : p.wkAt);
    if (!i) for (const x of now) if (topicRef(x.t) && (done(ds, x) || keep && kind !== 'busy')) { b.push(x); last[x.t] = 0; uses[x.t] = 1; subj[x.k] = (subj[x.k] || 0) + 1; at = Math.max(at, toMin(x.at) + x.m + BREAK); }
    if (!i && keep && had && (had.o !== 'busy' || kind === 'busy')) sug.length = 0;
    for (let j = b.length; j < n; j++) {
      let best = null, top = -Infinity;
      for (const s of sug) {
        if (b.some(x => x.t === s.id)) continue;                          // once a day per topic
        let v = s.score - 2.5 * (uses[s.id] || 0) - .8 * (subj[s.k] || 0); // topics and subjects take turns over the week
        if (last[s.id] != null) v -= Math.max(0, 9 - 3 * (i - last[s.id])); // and a topic isn't back within three days
        v -= 1.5 * b.filter(x => x.k === s.k).length;                     // subjects take turns in a day too
        if (b.length && b[b.length - 1].k === s.k) v -= 2;
        if (on_(next, s)) v += j ? 2 : 6;                                   // exam tomorrow: what's on it first
        if (sat.has(s.k)) v -= 8;                                           // not the subject you sat today
        if (miss.has(s.id) && !uses[s.id]) v += 3;                          // missed last time: back in soon
        if (v > top) { top = v; best = s; }
      }
      if (!best) break;
      b.push({k:best.k, t:best.id, how:how(best.id, best.k), at:hhmm(at), m:p.len});
      last[best.id] = i; uses[best.id] = (uses[best.id] || 0) + 1; subj[best.k] = (subj[best.k] || 0) + 1; at += p.len + BREAK;
    }
    days.push({d:ds, b, ex:on.map(e => `${SUBJ[e.k]?.name || ''} ${e.p.split(':')[0]}${e.s ? ' (' + e.s + ')' : ''}`), ...(kind ? {o:kind} : {})});
  }
  const kept = old.filter(x => x.d < T0() && dayDiff(x.d) >= -28 && x.b);
  S.prefs.plan = {...p, made:T0(), days:[...kept, ...days], done:p.done || {}}; putPrefs();
}

/* a session is done once you've logged revision on its topic that day (the focus timer and ticking it both do), or
   spent about a third of its time on that topic's flashcards and exam questions */
export function done(d, b) {
  const L = S.sess.filter(s => s.date === d && s.topic === b.t);
  if (L.some(s => !s.src)) return true;
  const mins = L.reduce((n, s) => n + (['cards', 'quiz', 'drill'].includes(s.src) ? +s.mins || 0 : 0), 0) + S.exq.reduce((n, a) => n + (a.d === d && a.topic === b.t ? (+a.t || 0) / 60 : 0), 0);
  return mins > 0 && mins >= (+b.m || 25) / 3;
}
/* ticking a session logs it (and its XP); unticking takes back what the tick logged. el: the tick box */
export function tickSession(d, b, on, el) {
  if (on) { const b0 = xpNow(); logSession({subj:b.k, topic:b.t, mins:b.m, date:d, kind:b.at ? 'Timetable' : 'Revision', via:'plan'}); gain(b0, el); refresh(); emit('plan-tick'); return; }
  const s = S.sess.filter(y => y.date === d && y.topic === b.t && y.via === 'plan').pop();
  if (s) { S.sess = S.sess.filter(y => y !== s); put('s-' + s.id, null); refresh(); return; }
  if (el) el.checked = true;
  notice('This one counts as done because you logged revision on it that day.');
}
const live = () => (P().days || []).filter(x => x.d >= T0() && x.b);
/* every planned day still kept, past ones too, by date */
export const planDays = () => Object.fromEntries((P().days || []).filter(x => x.b).map(x => [x.d, x]));
export const hasPlan = () => live().length > 0;
/* planned sessions on past days that never happened */
export const missed = () => (P().days || []).filter(x => x.d < T0() && x.b && x.d >= (P().made || '')).flatMap(x => x.b.filter(b => topicRef(b.t) && !done(x.d, b)).map(b => [x.d, b]));
/* today's sessions, ticked or not: the study buddy suggests the next one */
export const todayPlan = () => { const x = live().find(y => y.d === T0()); return x ? x.b.map(b => ({...b, done:done(x.d, b)})) : []; };
export function block(d, b, j) {
  if (!topicRef(b.t)) return '';
  const ok = done(d, b), start = d === T0() && !ok && !focusOn(), at = `data-td="${esc(d)}" data-tj="${j}"`, name = esc(topicLabel(b.t));
  /* sessions still to come can move a day, swap topic or go */
  const more = !ok && d >= T0() ? `<button type="button" class="tt-more" data-tmore aria-expanded="false" aria-label="Change ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18.5" cy="12" r="1.5"/></svg></button>` : '';
  const opts = more ? `<div class="tt-opts" hidden><button type="button" class="ghost x" data-tmv ${at}>${d === T0() ? 'Move to tomorrow' : 'Move a day later'}</button><button type="button" class="ghost x" data-tsw ${at}>Swap topic</button><button type="button" class="ghost x" data-trm ${at}>Remove</button></div>` : '';
  return `<li style="--c:var(--${esc(b.k)})"${ok ? ' class="done"' : ''}><label class="tt-tick"><input type="checkbox" ${at} ${ok ? 'checked' : ''}${d > T0() ? ' disabled' : ''}><span class="sr">Done</span></label>
    <div class="tt-main"><span class="tt-time">${esc(b.at)}–${hhmm(toMin(b.at) + b.m)}${b.mv ? ' · moved' : ''}</span><button type="button" class="tt-topic" data-to="${esc(b.t)}">${name}</button><span class="tt-how"><span class="sw"></span>${esc(SUBJ[b.k]?.name || '')} · ${esc(b.how)}</span></div>
    ${start || more ? `<span class="tt-btns">${start ? `<button type="button" class="x" data-ts="${esc(d)}" data-tj="${j}">Start</button>` : ''}${more}</span>` : ''}${opts}</li>`;
}

/* ---------- changing one session ---------- */
const dayName = d => dayDiff(d) === 0 ? 'today' : dayDiff(d) === 1 ? 'tomorrow' : DAY[parseISO(d).getDay()];
const startOf = d => { const p = P(), dow = parseISO(d).getDay(); return toMin(dow === 0 || dow === 6 || dayKind(d) === 'hol' ? p.weAt : p.wkAt); };
/* every change keeps a copy of the plan before it, for Undo */
function change(fn) {
  const before = JSON.stringify(P().days || []), msg = fn(); if (!msg) return;
  putPrefs(); refresh(); sfx('next');
  notice(msg, () => { S.prefs.plan = {...P(), days:JSON.parse(before)}; putPrefs(); refresh(); });
}
export function moveBlock(d, j) {
  change(() => {
    const days = P().days, i = days.findIndex(x => x.d === d), b = days[i]?.b[j]; if (!b) return;
    const to = days.slice(i + 1).find(y => y.b && y.o !== 'busy' && !y.b.some(x => x.t === b.t));
    if (!to) { notice('There’s no later day in your plan for it. Make a new plan to plan further ahead.'); return; }
    days[i].b.splice(j, 1);
    const last = to.b.at(-1), at = last ? toMin(last.at) + last.m + BREAK : startOf(to.d);
    to.b.push({...b, at:hhmm(at), mv:1});
    return `Moved ${topicLabel(b.t)} to ${dayName(to.d)}.`;
  });
}
export function swapBlock(d, j) {
  change(() => {
    const x = (P().days || []).find(y => y.d === d), b = x?.b[j]; if (!b) return;
    const later = S.prefs.later || {}, s = suggestions(Math.max(0, dayDiff(d))).find(s => !later[s.id] && s.id !== b.t && !x.b.some(y => y.t === s.id) && !done(d, {t:s.id}));
    if (!s) { notice('Nothing else to swap it for right now.'); return; }
    x.b[j] = {...b, k:s.k, t:s.id, how:how(s.id, s.k)};
    return `Swapped for ${topicLabel(s.id)}.`;
  });
}
function removeBlock(d, j) {
  change(() => {
    const x = (P().days || []).find(y => y.d === d), b = x?.b[j]; if (!b) return;
    x.b.splice(j, 1);
    return `Took ${topicLabel(b.t)} off ${dayName(d)}.`;
  });
}

let wkOff = 0, setOpen = null;   // the week the Week view shows; the times panel (null: open until there's a plan)
const evLine = v => `<p class="tt-ev ${esc(v.t)}"${SUBJ[v.k] ? ` style="--c:var(--${esc(v.k)})"` : ''}>${esc(evFull(v))}${v.at || v.s ? ' · ' + esc(v.at || v.s) : ''}</p>`;
const offs = p => WK.filter(d => p.off.includes(d)).map(d => DAY[d]);
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a.join('');

export function renderPlan() {
  if (!KEYS.length) return;
  if ($('p-plan').hidden) return;
  const p = P(), days = live(), all = days.flatMap(x => x.b.filter(b => topicRef(b.t)).map(b => [x.d, b])), miss = missed();
  const fill = (id, list, v) => { const el = $(id); if (document.activeElement !== el) el.innerHTML = list.map(m => `<option value="${m}" ${m === v ? 'selected' : ''}>${span(m)}</option>`).join(''); };
  fill('ttWk', SCHOOL, p.wk); fill('ttWe', WEEKEND, p.we);
  if (document.activeElement !== $('ttWkAt')) $('ttWkAt').value = p.wkAt;
  if (document.activeElement !== $('ttWeAt')) $('ttWeAt').value = p.weAt;
  $('ttLen').innerHTML = LENS.map(m => `<button type="button" data-tl="${m}" aria-pressed="${p.len === m}">${m} min</button>`).join('');
  $('ttWks').innerHTML = WKS.map(w => `<button type="button" data-tw="${w}" aria-pressed="${+p.wks === w}">${w === 1 ? '1 week' : w + ' weeks'}</button>`).join('');
  $('ttOff').innerHTML = WK.map(d => `<button type="button" data-tf="${d}" aria-pressed="${!p.off.includes(d)}" aria-label="${DAY[d]}">${DAY[d].slice(0, 3)}</button>`).join('');
  const hours = Math.round(all.reduce((a, [, b]) => a + b.m, 0) / 6) / 10, n = all.filter(([d, b]) => done(d, b)).length;
  $('ttSum').textContent = !days.length ? 'Your exams, mocks, homework and revision plan in one place.'
    : `${all.length} session${all.length === 1 ? '' : 's'}, ${hours}h planned up to ${dm(days.at(-1).d)}. ${n} done.` + (miss.length ? ` ${miss.length} missed: make a new plan to fit ${miss.length === 1 ? 'it' : 'them'} back in.` : '');
  const off = offs(p);
  $('ttProg').innerHTML = !days.length ? '<p class="tt-intro">Swotbook fits your revision around your exams, mocks and busy days, weakest topics first.</p>' : weekBar();
  $('ttLine').innerHTML = `<b>${days.length ? 'Your plan' : 'Your times'}:</b> ${!p.wk ? 'nothing on school days' : span(p.wk) + ' on school days from ' + esc(p.wkAt)}, ${!p.we ? 'nothing at weekends' : span(p.we) + ' at weekends and holidays from ' + esc(p.weAt)}, in ${p.len} min sessions, ${+p.wks === 1 ? 'a week' : p.wks + ' weeks'} ahead.${off.length ? ' Days off: ' + list(off) + '.' : ''}`;
  const open = setOpen ?? false;
  $('ttSet').hidden = !open; $('ttEdit').hidden = false; $('ttLine').hidden = !!days.length && !open;
  $('ttEdit').setAttribute('aria-expanded', open); $('ttEdit').textContent = open ? 'Hide times' : 'Change times';
  $('ttMake').textContent = days.length ? 'Make a new plan' : 'Make my plan';
  $('ttIcs').hidden = !!window.claude || !(all.length || S.ev.length || examList().some(e => e.d && dayDiff(e.d) >= 0) || S.hw.some(h => !h.done));
  if ($('calWeek').hidden) return;
  const pages = Math.max(1, Math.ceil(days.length / 7)); wkOff = Math.min(Math.max(0, wkOff), pages - 1);
  const wk = days.slice(wkOff * 7, wkOff * 7 + 7);
  $('ttPager').innerHTML = pages > 1 ? `<button type="button" class="hicon" data-tp="-1" aria-label="Earlier week"${wkOff ? '' : ' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button><span>${dm(wk[0].d)} to ${dm(wk.at(-1).d)}</span><button type="button" class="hicon" data-tp="1" aria-label="Later week"${wkOff < pages - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>` : '';
  $('ttPager').hidden = pages < 2;
  $('ttWeek').innerHTML = !days.length ? `<div class="panel tt-empty"><h3>Your revision, planned for you</h3><p>Swotbook fills your free time with the topics you most need: the ones you rated red, the ones for your nearest exam or mock, and the ones you haven’t touched for a while. Set how much time you have, then press Make my plan.</p></div>`
    : wk.map(x => { const dd = parseISO(x.d), dow = dd.getDay();
      return `<div class="tt-day${x.d === T0() ? ' now' : ''}"><h3>${x.d === T0() ? 'Today' : dayDiff(x.d) === 1 ? 'Tomorrow' : DAY[dow]}<small>${dm(x.d)}</small></h3>
        ${(x.ex || []).map(e => `<p class="tt-exam">Exam: ${esc(e)}</p>`).join('')}${evOn(x.d).map(evLine).join('')}
        ${x.b.length ? `<ol class="tt-blocks">${x.b.map((b, j) => block(x.d, b, j)).join('')}</ol>` : `<p class="empty">${x.o === 'busy' ? 'Busy: nothing planned' : P().off.includes(dow) ? 'Day off' : 'Nothing planned'}</p>`}</div>`; }).join('');
}

/* this week, Monday to Sunday: planned sessions done, and time revised against your target */
function weekBar() {
  const w = weekOf(), wk = w.days, mins = w.all;
  const pd = Object.fromEntries((P().days || []).map(x => [x.d, x])), all = wk.flatMap(d => (pd[d]?.b || []).filter(b => topicRef(b.t)).map(b => [d, b]));
  const n = all.filter(([d, b]) => done(d, b)).length, tgt = weekTarget();
  const h = m => m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '');
  return `<div class="tt-wk"><div class="tt-wkt"><b>This week</b><span>${all.length ? `${n} of ${all.length} planned session${all.length === 1 ? '' : 's'} done` : 'Nothing planned this week'}</span></div>
    <div class="tt-bars"><div class="tt-bar1" role="img" aria-label="${n} of ${all.length} planned sessions done"><i style="width:${all.length ? Math.round(n / all.length * 100) : 0}%"></i></div>
    <small>${h(mins)} revised${tgt ? ` of your ${tgt}h target` : ''}</small></div></div>`;
}

/* the plan, exams, mocks, events and homework as a calendar file, for Google Calendar, Outlook or Apple Calendar */
function ics() {
  const t = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const fold = l => l.length <= 74 ? l : l.match(/.{1,73}/g).join('\r\n ');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const at = (d, m) => d.replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00';
  const day = d => d.replace(/-/g, ''), after = d => iso(addDays(parseISO(d), 1)).replace(/-/g, '');
  const vev = (id, when, sum, desc) => ['BEGIN:VEVENT', `UID:${id}@swotbook`, `DTSTAMP:${stamp}`, ...when, `SUMMARY:${t(sum)}`, ...(desc ? [`DESCRIPTION:${t(desc)}`] : []), 'END:VEVENT'];
  const allDay = (d, e) => [`DTSTART;VALUE=DATE:${day(d)}`, `DTEND;VALUE=DATE:${after(e || d)}`];
  const timed = (d, m0, m1) => [`DTSTART:${at(d, m0)}`, `DTEND:${at(d, m1)}`];
  const ev = [
    ...live().flatMap(x => x.b.filter(b => topicRef(b.t)).map((b, j) => vev(`${x.d}-${j}-${b.t}`, timed(x.d, toMin(b.at), toMin(b.at) + b.m), SUBJ[b.k].name + ': ' + topicLabel(b.t), b.how + '. Planned in Swotbook.'))),
    ...examList().filter(e => e.d && dayDiff(e.d) >= 0).map(e => vev('exam-' + e.id, allDay(e.d), `Exam: ${SUBJ[e.k]?.name || ''} ${e.p.split(':')[0]}${e.s ? ' (' + e.s + ')' : ''}`, e.p)),
    ...S.ev.filter(v => EV[v.t] && evEnd(v) >= T0()).map(v => vev('ev-' + v.id, [...(v.at && (v.rep || evEnd(v) === v.d) ? timed(v.d, toMin(v.at), toMin(v.at) + 60) : allDay(v.d, v.rep ? v.d : evEnd(v))), ...(v.rep ? [`RRULE:FREQ=WEEKLY${v.e ? ';UNTIL=' + day(v.e) : ''}`] : [])], evFull(v), SUBJ[v.k]?.name || '')),
    ...S.hw.filter(h => !h.done && h.due >= T0()).map(h => vev('hw-' + h.id, allDay(h.due), 'Homework due: ' + h.title, SUBJ[h.subj]?.name || '')),
  ];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Swotbook//Revision calendar//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Swotbook', ...ev.flat(), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

function set(k, v) { S.prefs.plan = {...P(), [k]:v}; if (live().length) makePlan(); else putPrefs(); refresh(); }
const blockAt = el => (P().days || []).find(x => x.d === (el.dataset.td || el.dataset.ts))?.b[+el.dataset.tj];

export function initPlan() {
  const tap = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ttMake') { const had = live().length; makePlan(); setOpen = false; wkOff = 0; refresh(); sfx('made'); notice(had ? 'Your new plan is ready.' : 'Your plan is ready. Tick sessions off as you go.'); }
    else if ('tmore' in b.dataset) { const li = b.closest('li'), o = li.querySelector('.tt-opts'); o.hidden = !o.hidden; b.setAttribute('aria-expanded', !o.hidden); if (!o.hidden) o.querySelector('button').focus(); }
    else if ('tmv' in b.dataset) moveBlock(b.dataset.td, +b.dataset.tj);
    else if ('tsw' in b.dataset) swapBlock(b.dataset.td, +b.dataset.tj);
    else if ('trm' in b.dataset) removeBlock(b.dataset.td, +b.dataset.tj);
    else if (b.id === 'calPrint') window.print();
    else if (b.id === 'ttEdit') { setOpen = !(setOpen ?? false); renderPlan(); }
    else if (b.id === 'ttIcs') {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics()], {type:'text/calendar'})); a.download = 'swotbook-calendar.ics';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      notice('Saved swotbook-calendar.ics. Open it to add everything to your phone’s or computer’s calendar.');
    }
    else if (b.dataset.tl) set('len', +b.dataset.tl);
    else if (b.dataset.tw) set('wks', +b.dataset.tw);
    else if (b.dataset.tp) { wkOff += +b.dataset.tp; renderPlan(); }
    else if (b.dataset.tf) { const d = +b.dataset.tf, off = P().off; set('off', off.includes(d) ? off.filter(x => x !== d) : [...off, d]); }
    else if (b.dataset.to) { openTopic(b.dataset.to); go('subjects'); }
    else if (b.dataset.ts) { const x = blockAt(b); if (x) { startFocus(x.k, x.t, x.m); go('today'); } }
  };
  const el = $('p-plan');
  el.addEventListener('click', tap);
  el.addEventListener('change', e => { const c = e.target, x = c.dataset.td && blockAt(c); if (x) tickSession(c.dataset.td, x, c.checked, c); });
  for (const [id, k] of [['ttWk', 'wk'], ['ttWe', 'we']]) $(id).addEventListener('change', e => set(k, +e.target.value));
  for (const [id, k] of [['ttWkAt', 'wkAt'], ['ttWeAt', 'weAt']]) $(id).addEventListener('change', e => { if (/^\d\d:\d\d$/.test(e.target.value)) set(k, e.target.value); });
}
