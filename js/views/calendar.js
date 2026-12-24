/* The Calendar tab's Month view: a month at a glance with your exams, your own events (mocks, deadlines,
   busy days and school holidays, see js/events.js), homework due, the revision planned for each day and
   the revision you logged. Pick a day (or move with the arrow keys) to see it in full beside the month:
   tick off homework and planned sessions, start one, get ready for a test, or add something to that day (js/views/add.js).
   Coming up, under it, counts down to the next exams, mocks, tests, deadlines and homework. Print gives a wall planner of
   the month (or week).
   The Week view is the plan as a list (js/views/timetable.js). The view you last used is kept in this browser. */
import { $, esc, iso, parseISO, addDays, T0, dayDiff } from '../util.js';
import { SUBJ, KEYS, topicRef } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { examList } from '../derive.js';
import { onEnter, go } from '../router.js';
import { queueSize, allCards } from '../srs.js';
import { EV, evOn, evEnd, evName, evFull, evWhen, dayKind } from '../events.js';
import { isTest, been, resultOf, isMarked } from '../prep.js';
import { block, done, planDays, hasPlan, renderPlan } from './timetable.js';
import { startSession } from './study.js';
import { openAdd, onAdd } from './add.js';
import { openItem } from './prep.js';
import { lessonRow, weekName } from './lessons.js';
import { xpNow, gain } from '../xp.js';
import { sfx } from '../sound.js';
import { paperName, kindOf, pct } from '../papers.js';
import { read, write } from '../local.js';

const CK = 'swotbook-cal';
let view = 'month';
if (read(CK) === 'week') view = 'week';
let pick = T0(), mon = pick.slice(0, 7);   // the day picked, and the month shown (YYYY-MM)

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
    said.push(evFull(v));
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
/* the way to the page for an exam or a test (js/views/prep.js): to get ready for it, or once it's over, your mark */
function ready(id, name, v) {
  const over = v && been(evEnd(v), v.at || v.s), r = over && resultOf(id), t = !over ? 'Get ready' : isMarked(r) ? `${pct(r)}%` : 'Add your mark';
  return `<button type="button" class="ghost x" data-ci="${esc(id)}" aria-label="${esc(`${t}: ${name}`)}">${t}</button>`;
}
function agenda(I) {
  const ds = pick, D = day(ds, I), n = dayDiff(ds), items = [];
  const rel = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? `In ${n} days` : `${-n} days ago`;
  for (const e of D.ex) items.push(`<li class="cal-li x"${sc(e.k)}><span class="cal-tag">Exam</span><span class="t">${esc(SUBJ[e.k].name + ' ' + paper(e))}<small>${[e.s, e.p.split(': ')[1], e.len].filter(Boolean).map(esc).join(' · ')}</small></span>${been(e.d, e.s) ? '' : ready(e.id, SUBJ[e.k].name + ' ' + paper(e))}</li>`);
  for (const v of D.ev) {
    const when = [SUBJ[v.k]?.name, v.at || v.s, evWhen(v)].filter(Boolean);
    items.push(`<li class="cal-li ${esc(v.t)}"${sc(v.k)}><span class="cal-tag">${esc(EV[v.t].tag || 'Event')}</span><span class="t">${esc(evName(v))}${when.length ? `<small>${when.map(esc).join(' · ')}</small>` : ''}</span>${isTest(v) && SUBJ[v.k] ? ready(v.id, evName(v), v) : `<button type="button" class="ghost x" data-ci="${esc(v.id)}" aria-label="Edit ${esc(evName(v))}">Edit</button>`}</li>`);
  }
  for (const h of D.hw) items.push(`<li class="cal-li hw${h.done ? ' done' : ''}"${sc(h.subj)}><input type="checkbox" data-ch="${esc(h.id)}" aria-label="Mark ${esc(h.title)} done"${h.done ? ' checked' : ''}><button type="button" class="t" data-ci="${esc(h.id)}">${esc(h.title)}<small>${SUBJ[h.subj] ? '<span class="sw"></span>' : ''}${esc(SUBJ[h.subj]?.name || '')} homework due</small></button></li>`);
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
  const les = lessonRow(ds), wk = les && weekName(ds), any = items.length || plan || done_ || cards || les;
  $('calDay').innerHTML = `<div class="cal-agh"><h3 id="calDayT">${esc(long(ds))}</h3><span>${rel}${wk ? ` · ${wk}` : ''}</span></div>${les}
    ${items.length ? `<ul class="cal-list">${items.join('')}</ul>` : ''}${plan}${done_}${cards}${any ? '' : '<p class="cal-none">Nothing on this day.</p>'}`;
}

/* ---------- coming up: exams, mocks, deadlines, holidays and homework, soonest first (Today shows some of these too) ---------- */
/* each: {id, d the day, k subject, c class, kind, t title, s when in the day, hw the homework} */
export function coming() {
  const L = [], t0 = T0();
  for (const e of examList()) if (e.d >= t0 && SUBJ[e.k]) L.push({id:e.id, d:e.d, k:e.k, c:'ex', kind:'Exam', t:`${SUBJ[e.k].name} ${paper(e)}`, s:e.s});
  for (const v of S.ev) if (EV[v.t] && v.t !== 'busy' && !v.rep && evEnd(v) >= t0 && !(v.t === 'hol' && v.d < t0)) L.push({id:v.id, d:v.d < t0 ? t0 : v.d, k:v.k, c:v.t, kind:EV[v.t].tag || 'Event', t:evName(v), s:v.at || v.s});
  for (const h of S.hw) if (!h.done && h.due >= t0) L.push({id:h.id, d:h.due, k:h.subj, c:'hw', kind:'Homework', t:h.title, hw:h});
  return L.sort((a, b) => a.d.localeCompare(b.d) || (a.c === 'ex' ? -1 : 0));
}
const away = n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days`;
/* here a row picks its day; on Today (open) it opens the thing itself */
export function upRow(x, open) {
  const d = parseISO(x.d);
  return `<li><button type="button" class="cal-ui ${esc(x.c)}" ${open === true ? `data-up="${esc(x.id)}"` : `data-cd="${x.d}"`}${sc(x.k)}><span class="cal-ud"><b>${d.getDate()}</b>${esc(d.toLocaleDateString('en-GB', {month:'short'}))}</span><span class="t">${esc(x.t)}<small>${esc(x.kind)}${x.s ? ' · ' + esc(x.s) : ''}</small></span><em>${away(dayDiff(x.d))}</em></button></li>`;
}
function comingUp() {
  const L = coming(), noEx = !examList().some(e => e.d);
  $('calUp').innerHTML = (L.length ? `<ul class="cal-ul">${L.slice(0, 6).map(x => upRow(x)).join('')}</ul>${L.length > 6 ? `<p class="cal-none">And ${L.length - 6} more after that.</p>` : ''}` : '<p class="cal-none">Nothing coming up. Add tests, mocks and deadlines to see them here.</p>')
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
  /* the keyboard stays on what you pressed, or goes to Add if that's gone */
  const f = $('calDay').contains(document.activeElement) ? document.activeElement : null, at = f && [...f.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  agenda(I); if (f) ((at && $('calDay').querySelector(at)) || $('calAdd')).focus({preventScroll:true});
  comingUp();
  $('calPrint').hidden = !!window.claude;
}
const dayDiffFrom = (a, b) => Math.round((b - a) / 864e5);

/* ---------- moving around ---------- */
function show(ds, focus) {
  pick = ds; mon = ds.slice(0, 7);
  renderCal();
  if (focus) $('calGrid').querySelector(`[data-cd="${ds}"]`)?.focus();
}
const shiftMonth = (ds, n) => { const d = parseISO(ds), t = new Date(d.getFullYear(), d.getMonth() + n, 1); t.setDate(Math.min(d.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); return iso(t); };
function applyView() {
  $('calMonth').hidden = view !== 'month'; $('calWeek').hidden = view !== 'week';
  $('calView').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === view));
}
export function setCalView(v) { view = v === 'week' ? 'week' : 'month'; write(CK, view); applyView(); renderPlan(); renderCal(); }
/* the calendar on a day */
export function openCalendar(ds = T0()) { view = 'month'; pick = ds; mon = ds.slice(0, 7); go('plan'); setCalView('month'); }

export function initCal() {
  onEnter('plan', () => { applyView(); renderPlan(); renderCal(); });
  applyView();
  onAdd(d => { if (!$('p-plan').hidden && view === 'month') show(d, true); });   // something new or changed: its day
  $('calView').addEventListener('click', e => { const b = e.target.closest('[data-cv]'); if (b) setCalView(b.dataset.cv); });
  $('calMonth').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cd) {
      show(b.dataset.cd, true);
      if (matchMedia('(max-width: 900px)').matches) $('calDay').scrollIntoView({block:'nearest', behavior:'smooth'});
    }
    else if (b.dataset.cm) { const n = +b.dataset.cm; show(n ? shiftMonth(pick, n) : T0()); }
    else if (b.dataset.ci) openItem(b.dataset.ci);
    else if ('cst' in b.dataset) startSession('mix', 'plan');
    else if (b.id === 'calAdd') openAdd({t:'hw', kinds:'all', d:pick});
  });
  /* phones: swipe the month sideways to change it */
  let sw = null;
  $('calGrid').addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, {passive:true});
  $('calGrid').addEventListener('touchend', e => {
    if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 40) show(shiftMonth(pick, dx < 0 ? 1 : -1));
  }, {passive:true});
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
