/* The Calendar tab's Month view: a month at a glance with your exams, your own events (mocks, deadlines,
   busy days and school holidays, see js/events.js), homework due, the revision planned for each day and
   the revision you logged. Pick a day (or move with the arrow keys) to see it in full beside the month:
   tick off homework and planned sessions, start one, or add an event to that day. Coming up, under it, counts
   down to the next exams, mocks, deadlines and homework. Print gives a wall planner of the month (or week).
   The Week view is the plan as a list (js/views/timetable.js). The view you last used is kept in this browser. */
import { $, esc, iso, parseISO, addDays, T0, dayDiff, uid, emit } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, put, putPrefs, refresh, topicLabel } from '../store.js';
import { openDates } from './filldates.js';
import { examList } from '../derive.js';
import { onEnter, go } from '../router.js';
import { queueSize, allCards } from '../srs.js';
import { EV, evOn, evEnd, evName, evWhen, dayKind } from '../events.js';
import { block, done, planDays, hasPlan, makePlan, renderPlan } from './timetable.js';
import { startSession } from './study.js';
import { xpNow, gain, notice } from '../xp.js';
import { sfx } from '../sound.js';
import { paperName, kindOf, pct } from '../papers.js';

const CK = 'swotbook-cal';
let view = 'month';
try { if (localStorage.getItem(CK) === 'week') view = 'week'; } catch (e) {}
let pick = T0(), mon = pick.slice(0, 7);   // the day picked, and the month shown (YYYY-MM)
let edit = null, type = 'mock';             // the event in the form: its id, '' for a new one, null when closed

const long = ds => parseISO(ds).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'});
const dm = ds => parseISO(ds).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
const paper = e => e.p.split(':')[0];
const exShort = e => `${SUBJ[e.k]?.name || ''} ${paper(e).replace(/^(paper|component|unit)\s*/i, 'P')}`;
const sc = k => SUBJ[k] ? ` style="--c:var(--${esc(k)})"` : '';
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const short = m => m < 60 ? m + 'm' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '');

/* everything on each day, worked out once per drawing */
function index() {
  const by = (list, key) => { const m = {}; for (const x of list) { const d = key(x); if (d) (m[d] = m[d] || []).push(x); } return m; };
  return {ex:by(examList().filter(e => e.d && SUBJ[e.k]), e => e.d), hw:by(S.hw, h => h.due), log:by(S.sess.filter(s => +s.mins || s.outOf), s => s.date), plan:planDays()};
}
function day(ds, I) {
  const log = I.log[ds] || [], pl = I.plan[ds];
  return {ex:I.ex[ds] || [], ev:evOn(ds), hw:I.hw[ds] || [], log, mins:log.reduce((a, s) => a + (+s.mins || 0), 0),
    b:pl ? pl.b : [], pl:pl ? pl.b.filter(b => topicRef(b.t)) : [], kind:dayKind(ds)};
}

/* ---------- the month ---------- */
function cell(ds, I, first) {
  const D = day(ds, I), d = parseISO(ds), past = ds < T0(), chips = [], said = [];
  for (const e of D.ex) { chips.push(`<span class="cal-c x"${sc(e.k)} title="${esc(SUBJ[e.k].name + ' ' + paper(e))}"><b>${esc(exShort(e))}</b></span>`); said.push(`${SUBJ[e.k].name} ${paper(e)} exam`); }
  for (const v of D.ev) {
    said.push((EV[v.t].tag ? EV[v.t].tag + ': ' : '') + evName(v));
    const rng = (v.t === 'busy' || v.t === 'hol') && !v.rep && evEnd(v) > v.d;   // a long one is named on its first day and at the start of each week
    if (!rng || v.d === ds || d.getDay() === 1 || ds === first) chips.push(`<span class="cal-c ${esc(v.t)}${rng ? ' rng' : ''}"${sc(v.k)} title="${esc(evName(v))}"><b>${esc(evName(v))}</b></span>`);
  }
  const open = D.hw.filter(h => !h.done).length;
  if (D.hw.length) { chips.push(`<span class="cal-c hw${open ? '' : ' ok'}"><b>${open ? open + ' HW' : 'HW done'}</b></span>`); said.push(`${plural(D.hw.length, 'homework')} due${open ? '' : ', done'}`); }
  const ok = D.pl.filter(b => done(ds, b)).length;
  if (D.pl.length) said.push(`${plural(D.pl.length, 'session')} planned, ${ok} done`);
  if (D.mins && !D.pl.length) said.push(`${D.mins} minutes revised`);
  /* three at most on screen; a printed page has room for them all */
  const more = chips.length > 3 ? chips.length - 2 : 0, shown = more ? [...chips.slice(0, 2), `<span class="cal-c more"><b>${more} more</b></span>`, ...chips.slice(2).map(c => c.replace('class="cal-c ', 'class="cal-c xtra '))] : chips;
  const cls = ['cal-d', ds.slice(0, 7) !== mon && 'out', ds === T0() && 'now', past && 'past', D.kind].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-cd="${ds}" aria-pressed="${ds === pick}" tabindex="${ds === pick ? 0 : -1}" aria-label="${esc(long(ds))}${ds === T0() ? ', today' : ''}: ${esc(said.join('; ') || 'nothing on')}">
    <span class="cal-n">${d.getDate()}</span>${D.mins && ds <= T0() ? `<span class="cal-m">${short(D.mins)}</span>` : ''}
    <span class="cal-it">${shown.join('')}</span>
    ${D.pl.length ? `<span class="cal-dots">${D.pl.map(b => `<i class="${done(ds, b) ? 'ok' : past ? 'miss' : ''}"${sc(b.k)}></i>`).join('')}</span>
    <span class="cal-pl">${D.pl.map(b => `<span class="${done(ds, b) ? 'ok' : past ? 'miss' : ''}"${sc(b.k)}>${esc(b.at)} ${esc(topicLabel(b.t))}</span>`).join('')}</span>` : ''}</button>`;
}

/* ---------- the day you picked ---------- */
function agenda(I) {
  const ds = pick, D = day(ds, I), n = dayDiff(ds), items = [];
  const rel = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? `In ${n} days` : `${-n} days ago`;
  for (const e of D.ex) items.push(`<li class="cal-li x"${sc(e.k)}><span class="cal-tag">Exam</span><span class="t">${esc(SUBJ[e.k].name + ' ' + paper(e))}<small>${[e.s, e.p.split(': ')[1], e.len].filter(Boolean).map(esc).join(' · ')}</small></span></li>`);
  for (const v of D.ev) {
    const when = [SUBJ[v.k]?.name, v.at || v.s, evWhen(v)].filter(Boolean);
    items.push(`<li class="cal-li ${esc(v.t)}"${sc(v.k)}><span class="cal-tag">${esc(EV[v.t].tag || 'Event')}</span><span class="t">${esc(evName(v))}${when.length ? `<small>${when.map(esc).join(' · ')}</small>` : ''}</span><button type="button" class="ghost x" data-ce="${esc(v.id)}" aria-label="Edit ${esc(evName(v))}">Edit</button></li>`);
  }
  for (const h of D.hw) items.push(`<li class="cal-li hw${h.done ? ' done' : ''}"${sc(h.subj)}><input type="checkbox" data-ch="${esc(h.id)}" aria-label="Mark ${esc(h.title)} done"${h.done ? ' checked' : ''}><span class="t">${esc(h.title)}<small>${SUBJ[h.subj] ? '<span class="sw"></span>' : ''}${esc(SUBJ[h.subj]?.name || '')} homework due</small></span></li>`);
  let plan = '';
  if (D.pl.length) {
    const ok = D.pl.filter(b => done(ds, b)).length;
    plan = `<h4>Revision planned <span class="h2n">${ok} of ${D.pl.length} done</span></h4><ol class="tt-blocks">${D.b.map((b, j) => block(ds, b, j)).join('')}</ol>`;
  } else if (ds >= T0()) {
    const last = Object.keys(I.plan).sort().pop();
    plan = D.kind === 'busy' ? '<p class="cal-none">Busy: no revision planned.</p>'
      : !hasPlan() ? '<p class="cal-none">No revision planned yet.</p>'
      : ds > last ? `<p class="cal-none">Your plan runs to ${esc(dm(last))}. Plan further ahead with Change times, or make a new plan nearer the day.</p>` : '';
  }
  const done_ = D.log.length ? `<h4>Revision done <span class="h2n">${short(D.mins)}</span></h4><ul class="cal-done">${D.log.map(s => `<li${sc(s.subj)}><span class="sw"></span><span>${esc(paperName(s) || topicLabel(s.topic) || SUBJ[s.subj]?.name || '')}<small>${[+s.mins && `${+s.mins} min`, kindOf(s), s.outOf > 0 && `${pct(s)}%`].filter(Boolean).map(esc).join(' · ')}</small></span></li>`).join('')}</ul>` : '';
  let cards = '';
  if (n === 0) {
    const q = queueSize('mix'), t = q.due && q.nw ? `${plural(q.due, 'flashcard')} due and ${q.nw} new today.` : q.due ? `${plural(q.due, 'flashcard')} due today.` : `${plural(q.nw, 'new flashcard')} to learn today.`;
    if (q.due + q.nw) cards = `<p class="cal-cards">${t}<button type="button" class="ghost x" data-cst>Review now</button></p>`;
  }
  else if (n > 0) { const c = allCards().filter(x => S.srs[x.id]?.d === ds).length; if (c) cards = `<p class="cal-cards">${plural(c, 'flashcard')} come${c === 1 ? 's' : ''} back for review.</p>`; }
  const any = items.length || plan || done_ || cards;
  $('calDay').innerHTML = `<div class="cal-agh"><h3 id="calDayT">${esc(long(ds))}</h3><span>${rel}</span></div>
    ${items.length ? `<ul class="cal-list">${items.join('')}</ul>` : ''}${plan}${done_}${cards}${any ? '' : '<p class="cal-none">Nothing on this day.</p>'}`;
}

/* ---------- coming up: exams, mocks, deadlines, holidays and homework, soonest first (Today shows some of these too) ---------- */
/* each: {d the day, k subject, c class, kind, t title, s when in the day, hw the homework} */
export function coming() {
  const L = [], t0 = T0();
  for (const e of examList()) if (e.d >= t0 && SUBJ[e.k]) L.push({d:e.d, k:e.k, c:'ex', kind:'Exam', t:`${SUBJ[e.k].name} ${paper(e)}`, s:e.s});
  for (const v of S.ev) if (EV[v.t] && v.t !== 'busy' && !v.rep && evEnd(v) >= t0 && !(v.t === 'hol' && v.d < t0)) L.push({d:v.d < t0 ? t0 : v.d, k:v.k, c:v.t, kind:EV[v.t].tag || 'Event', t:evName(v), s:v.at || v.s});
  for (const h of S.hw) if (!h.done && h.due >= t0) L.push({d:h.due, k:h.subj, c:'hw', kind:'Homework', t:h.title, hw:h});
  return L.sort((a, b) => a.d.localeCompare(b.d) || (a.c === 'ex' ? -1 : 0));
}
const away = n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days`;
export function upRow(x) {
  const d = parseISO(x.d);
  return `<li><button type="button" class="cal-ui ${esc(x.c)}" data-cd="${x.d}"${sc(x.k)}><span class="cal-ud"><b>${d.getDate()}</b>${esc(d.toLocaleDateString('en-GB', {month:'short'}))}</span><span class="t">${esc(x.t)}<small>${esc(x.kind)}${x.s ? ' · ' + esc(x.s) : ''}</small></span><em>${away(dayDiff(x.d))}</em></button></li>`;
}
function comingUp() {
  const L = coming(), noEx = !examList().some(e => e.d);
  $('calUp').innerHTML = (L.length ? `<ul class="cal-ul">${L.slice(0, 6).map(upRow).join('')}</ul>${L.length > 6 ? `<p class="cal-none">And ${L.length - 6} more after that.</p>` : ''}` : '<p class="cal-none">Nothing coming up. Add mocks and deadlines to see them here.</p>')
    + (noEx ? '<p class="cal-none">Add your exam dates to count down to them here.</p><button type="button" class="ghost x" data-go="exams">Add exam dates</button>' : '');
}

export function renderCal() {
  if (!KEYS.length || $('p-plan').hidden || $('calMonth').hidden) return;
  const I = index(), m0 = parseISO(mon + '-01'), start = addDays(m0, -((m0.getDay() + 6) % 7)), first = iso(start);
  const end = addDays(parseISO(mon + '-01'), 0); end.setMonth(end.getMonth() + 1, 0);
  const weeks = Math.ceil((dayDiffFrom(start, end) + 1) / 7);
  $('calTitle').textContent = m0.toLocaleDateString('en-GB', {month:'long', year:'numeric'});
  const had = document.activeElement?.closest?.('#calGrid');
  $('calGrid').innerHTML = [...Array(weeks * 7)].map((_, i) => cell(iso(addDays(start, i)), I, first)).join('');
  if (!$('calGrid').querySelector('[tabindex="0"]')) $('calGrid').querySelector(`[data-cd="${mon}-01"]`)?.setAttribute('tabindex', 0);
  if (had) $('calGrid').querySelector('[tabindex="0"]')?.focus();
  /* keep what you're typing: the day is drawn again only when the form isn't in use */
  if (!$('calDay').contains(document.activeElement)) agenda(I);
  comingUp();
  $('calPrint').hidden = !!window.claude;
}
const dayDiffFrom = (a, b) => Math.round((b - a) / 864e5);

/* ---------- events: add, change, delete ---------- */
function setType(t) {
  type = EV[t] ? t : 'mock';
  $('cType').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.et === type));
  const span = type === 'busy' || type === 'hol';
  $('cTitle').placeholder = EV[type].ph; $('cHint').textContent = EV[type].hint; $('cHint').hidden = !EV[type].hint; $('cImpP').hidden = type !== 'mock' || !!edit;
  $('cSubjL').hidden = span; $('cAtL').hidden = span;
  $('cRepL').hidden = !(type === 'busy' || type === 'other'); repHint();
}
/* repeating: Until ends the repeats */
function repHint() {
  const r = !$('cRepL').hidden && $('cRep').checked;
  $('cToN').textContent = r ? `Repeats every ${parseISO($('cFrom').value || pick).toLocaleDateString('en-GB', {weekday:'long'})}. Set Until to stop it, or leave it empty to keep it going.` : 'Leave Until empty for one day.';
}
function openForm(v) {
  edit = v ? v.id : '';
  $('cSubj').innerHTML = `<option value="">No subject</option>` + KEYS.map(k => `<option value="${k}">${esc(SUBJ[k].name)}</option>`).join('');
  setType(v?.t || 'mock');
  $('cTitle').value = v?.title || ''; $('cSubj').value = SUBJ[v?.k] ? v.k : '';
  $('cFrom').value = v?.d || pick; $('cTo').value = v?.e || ''; $('cAt').value = v?.at || ''; $('cRep').checked = !!v?.rep; repHint();
  $('calFormT').textContent = v ? 'Change this event' : `Add to ${dm(pick)}`;
  $('cDel').hidden = !v; $('calForm').hidden = false; $('calAdd').hidden = true; $('calAdd').setAttribute('aria-expanded', true);
  $('cTitle').focus();
}
function closeForm(focus = true) {
  edit = null; $('calForm').hidden = true; $('calAdd').hidden = false; $('calAdd').setAttribute('aria-expanded', false);
  if (focus) $('calAdd').focus();
}
/* busy days, holidays and mocks change the plan: make it again if they touch it */
function replan(...vs) {
  const days = Object.keys(planDays()).filter(d => d >= T0()).sort();
  if (!hasPlan() || !vs.some(v => v && ['busy', 'hol', 'mock'].includes(v.t) && v.d <= days.at(-1) && evEnd(v) >= T0())) return '';
  makePlan(); return ' Your plan now works around it.';
}
function save(e) {
  e.preventDefault();
  let d = $('cFrom').value, to = $('cTo').value; if (!d) return;
  if (to && to < d) [d, to] = [to, d];
  const span = type === 'busy' || type === 'hol', title = $('cTitle').value.trim().slice(0, 80), k = span ? '' : $('cSubj').value, at = span ? '' : $('cAt').value;
  const rep = !$('cRepL').hidden && $('cRep').checked, was = S.ev.find(x => x.id === edit);
  const v = {id:edit || uid(), t:type, d, ...(to && to > d ? {e:to} : {}), ...(SUBJ[k] ? {k} : {}), ...(/^\d\d:\d\d$/.test(at) ? {at} : was?.s && was.d === d ? {s:was.s} : {}), ...(title ? {title} : {}), ...(rep ? {rep:'w'} : {})};
  const old = S.ev.find(x => x.id === v.id);
  S.ev = old ? S.ev.map(x => x.id === v.id ? v : x) : [...S.ev, v];
  put('e-' + v.id, v);
  const msg = replan(v, old);
  pick = d; mon = d.slice(0, 7); closeForm(false); refresh();
  notice(`Saved ${evName(v)}.${msg}`); sfx('tick');
  if (!old && v.t === 'mock') emit('ev-add', {t:v.t, name:evName(v), n:dayDiff(v.d), k:v.k, plan:!!msg});
  $('calGrid').querySelector(`[data-cd="${d}"]`)?.focus();
}
/* deleting can be undone, plan and all */
function del() {
  const v = S.ev.find(x => x.id === edit); if (!v) return closeForm();
  const plan = JSON.stringify(S.prefs.plan || null);
  S.ev = S.ev.filter(x => x.id !== v.id); put('e-' + v.id, null);
  const msg = replan(v); closeForm(); refresh();
  notice(`Deleted ${evName(v)}.${msg}`, () => { S.ev = [...S.ev, v]; put('e-' + v.id, v); if (msg) { S.prefs.plan = JSON.parse(plan); putPrefs(); } refresh(); });
}

/* ---------- moving around ---------- */
function show(ds, focus) {
  pick = ds; mon = ds.slice(0, 7);
  if (edit === '' && !$('calForm').hidden) $('cFrom').value = ds;
  renderCal();
  if (focus) $('calGrid').querySelector(`[data-cd="${ds}"]`)?.focus();
}
const shiftMonth = (ds, n) => { const d = parseISO(ds), t = new Date(d.getFullYear(), d.getMonth() + n, 1); t.setDate(Math.min(d.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); return iso(t); };
function applyView() {
  $('calMonth').hidden = view !== 'month'; $('calWeek').hidden = view !== 'week';
  $('calView').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === view));
}
export function setCalView(v) { view = v === 'week' ? 'week' : 'month'; try { localStorage.setItem(CK, view); } catch (e) {} applyView(); renderPlan(); renderCal(); }
/* from search or Pip: the calendar on a day, with the form open to add something */
export function openCalendar(ds = T0(), add = false) {
  view = 'month'; pick = ds; mon = ds.slice(0, 7); go('plan'); setCalView('month');
  if (add) openForm(null);
}

export function initCal() {
  onEnter('plan', () => { applyView(); renderPlan(); renderCal(); });
  applyView();
  $('cType').innerHTML = Object.entries(EV).map(([k, x]) => `<button type="button" data-et="${k}" aria-pressed="false">${esc(x.n)}</button>`).join('');
  $('calView').addEventListener('click', e => { const b = e.target.closest('[data-cv]'); if (b) setCalView(b.dataset.cv); });
  $('calMonth').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cd) {
      show(b.dataset.cd, true);
      if (matchMedia('(max-width: 900px)').matches) $('calDay').scrollIntoView({block:'nearest', behavior:'smooth'});
    }
    else if (b.dataset.cm) { const n = +b.dataset.cm; show(n ? shiftMonth(pick, n) : T0()); }
    else if (b.dataset.ce) openForm(S.ev.find(x => x.id === b.dataset.ce));
    else if (b.dataset.et) setType(b.dataset.et);
    else if ('cst' in b.dataset) startSession('mix', 'plan');
    else if (b.id === 'calAdd') openForm(null);
    else if (b.id === 'cCancel') closeForm();
    else if (b.id === 'cImp') { closeForm(false); openDates(); }
    else if (b.id === 'cDel') del();
  });
  $('calForm').addEventListener('submit', save);
  $('cRep').addEventListener('change', repHint); $('cFrom').addEventListener('change', repHint);
  /* phones: swipe the month sideways to change it */
  let sw = null;
  $('calGrid').addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, {passive:true});
  $('calGrid').addEventListener('touchend', e => {
    if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 40) show(shiftMonth(pick, dx < 0 ? 1 : -1));
  }, {passive:true});
  $('calForm').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeForm(); } });
  /* homework ticked off from the calendar */
  $('calDay').addEventListener('change', e => {
    const c = e.target, h = c.dataset.ch && S.hw.find(x => x.id === c.dataset.ch); if (!h) return;
    const b = xpNow(); h.done = c.checked; if (h.done) { h.dd = T0(); sfx('tick'); } else delete h.dd;
    put('h-' + h.id, h); gain(b, c); refresh();
  });
  /* arrow keys move a day or a week, Page Up and Page Down a month, Home and End to the ends of the week */
  $('calGrid').addEventListener('keydown', e => {
    const b = e.target.closest('[data-cd]'); if (!b) return;
    const d = parseISO(b.dataset.cd), dow = (d.getDay() + 6) % 7;
    const n = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-dow, End:6 - dow}[e.key];
    if (n !== undefined) { e.preventDefault(); show(iso(addDays(d, n)), true); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); show(shiftMonth(b.dataset.cd, e.key === 'PageUp' ? -1 : 1), true); }
  });
}
