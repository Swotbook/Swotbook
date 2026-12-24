/* The page header, and the lower half of Today: what's coming up, this week's hours and the form for logging revision.
   The plan at the top of Today is js/views/dayplan.js. */
import { $, esc, dayDiff, hrs, uid, T0, draw } from '../util.js';
import { SUBJ, KEYS, topicRef, topicGroups } from '../course.js';
import { S, put, refresh, label } from '../store.js';
import { weekOf, nextExam, examList, weekTarget } from '../derive.js';
import { forget, confetti, reduced } from '../motion.js';
import { renderXPHeader, xpNow, gain, notice } from '../xp.js';
import { coming, upRow } from './calendar.js';
import { openAdd } from './add.js';
import { openItem } from './prep.js';
import { ticking } from './focus.js';
import { openPapers } from './questionbank.js';
import { goalRow } from './goals.js';
import { lessonDay } from './lessons.js';

export function selOpts(el, val) { el.innerHTML = KEYS.map(k => `<option value="${k}">${esc(SUBJ[k].name)}</option>`).join(''); if (val) el.value = val; }
/* refill a subject menu when your subjects change, keeping its choice if it still applies */
export function fillSubjects(el) { const sig = KEYS.join(); if (el.dataset.sig === sig) return; const v = el.value; selOpts(el, KEYS.includes(v) ? v : KEYS[0]); el.dataset.sig = sig; }
export function topicOpts() {
  if (!KEYS.length) return; fillSubjects($('sSubj'));
  const k = $('sSubj').value, cur = $('sTopic').value;
  $('sTopic').innerHTML = topicGroups(k).map(p => `<optgroup label="${esc(p.p)}">${p.t.map((t, i) => `<option value="${p.ids[i]}">${esc(p.own ? t : label(k, t))}</option>`).join('')}</optgroup>`).join('') || '<option value="">All of it</option>';
  if ([...$('sTopic').options].some(o => o.value === cur)) $('sTopic').value = cur;
}

/* on a phone the date is short (Tue 15 Dec) so it and your subjects fit on one ruled line */
const narrow = matchMedia('(max-width: 600px)');
export function renderHeader() {
  $('today').textContent = new Date().toLocaleDateString('en-GB', narrow.matches ? {weekday:'short', day:'numeric', month:'short'} : {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  $('stripe').innerHTML = (KEYS.length ? KEYS : ['ma', 'ph', 'ge']).map(k => `<i style="--c:var(--${k})"></i>`).join('');
  $('stripe').style.gridTemplateColumns = `repeat(${Math.max(1, KEYS.length || 3)},1fr)`;
  renderXPHeader(); forget($('kExam'));
  const nx = nextExam(), set = examList().filter(e => e.d).length;
  if (nx) { const n = dayDiff(nx.d), t = `${SUBJ[nx.k].name} ${nx.p.split(':')[0]}`; $('kExam').textContent = n > 1 ? n + ' days' : n ? 'Tomorrow' : 'Today'; $('kExamSub').textContent = n > 1 ? 'to ' + t : t; }
  else if (set) { $('kExam').textContent = 'Done'; $('kExamSub').textContent = 'all exams finished'; }
  else { $('kExam').textContent = '–'; $('kExamSub').textContent = 'add your dates'; }
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function renderToday() {
  /* the next month, without the homework that's already in today's plan, and always the next exam */
  const L = coming().filter(x => x.c !== 'hol' && !(x.hw && dayDiff(x.d) <= 1)), ex = L.find(x => x.c === 'ex'), up = L.filter(x => dayDiff(x.d) <= 28).slice(0, 4);
  if (ex && !up.includes(ex)) { if (up.length > 3) up.pop(); up.push(ex); }
  draw('tUp', lessonDay() + (up.length ? `<ul class="cal-ul">${up.map(x => upRow(x, true)).join('')}</ul>` : '')
    + (examList().some(e => e.d) ? up.length ? '' : '<p class="note">Nothing coming up.</p>' : `<div class="td-add"><p class="note">Add your exam dates and the countdown starts here.</p><button type="button" class="ghost x" data-go="exams">Add exam dates</button></div>`));
  /* this week, Monday to Sunday: hours against your target, day by day */
  const w = weekOf(), t = weekTarget(), day = w.per.map(o => KEYS.reduce((n, k) => n + o[k], 0)), max = Math.max(60, ...day), low = KEYS.length > 1 && w.all ? KEYS.slice().sort((a, b) => w.sum[a] - w.sum[b])[0] : '';
  draw('tWeek', `<p class="td-big"><b>${hrs(w.all)}</b>${t ? ` of ${t}h` : ' revised'}${t && w.all / 60 >= t ? ', target met' : ''}</p>
    <div class="td-days${w.all ? '' : ' nil'}" role="img" aria-label="Revision each day: ${DAYS.map((d, i) => `${d} ${hrs(day[i])}`).join(', ')}">${DAYS.map((d, i) => `<span class="${w.days[i] === T0() ? 'now' : w.days[i] > T0() ? 'fut' : ''}" title="${d}: ${hrs(day[i])}"><i style="height:${day[i] ? Math.max(8, day[i] / max * 100) : 0}%"></i><small>${d[0]}</small></span>`).join('')}</div>
    <p class="note">${low ? `Least time so far: ${esc(SUBJ[low].name)}.` : 'What you do in Swotbook adds itself here. Log anything you do elsewhere.'}</p>${goalRow()}`);
}

/* homework ticked off: a check and a little burst, then the row leaves */
export function tickDone(li, box) {
  if (reduced()) { refresh(); return; }
  li.classList.add('ticked'); confetti(box, 12);
  setTimeout(refresh, 520);
}

/* add a revision session (also used by the focus timer and the calendar) */
export function logSession(s) { s = {id:uid(), date:T0(), at:Date.now(), ...s}; S.sess.push(s); put('s-' + s.id, s); return s; }

/* time spent on flashcards, quizzes and exam questions adds itself to your week: spent is {topic: seconds}. It makes one
   entry a day for each topic, or one for the subject after a mix of its topics. While the focus timer is running the
   timer counts that time instead. */
export function logTime(spent, kind, src) {
  if (ticking()) return;
  const by = {};
  for (const [t, sec] of Object.entries(spent)) { const k = topicRef(t)?.k; if (k && sec > 0) (by[k] ||= []).push([t, sec]); }
  for (const [k, L] of Object.entries(by)) {
    const topic = L.length === 1 ? L[0][0] : '', was = S.sess.find(s => s.src === src && s.sec != null && s.date === T0() && s.subj === k && s.topic === topic);
    const sec = Math.round((was?.sec || 0) + L.reduce((n, x) => n + x[1], 0)), s = {...(was || {id:uid(), date:T0(), subj:k, topic, kind, src}), sec, mins:Math.round(sec / 60), at:Date.now()};
    S.sess = [...S.sess.filter(x => x.id !== s.id), s]; put('s-' + s.id, s);
  }
}

export function initToday() {
  $('tUp').addEventListener('click', e => { const b = e.target.closest('[data-up]'); if (b) openItem(b.dataset.up); });
  $('tAdd').addEventListener('click', () => openAdd({t:'hw', kinds:'some'}));
  $('sSubj').addEventListener('change', topicOpts);
  $('sKind').addEventListener('change', e => { $('sWhole').hidden = e.target.value !== 'Past paper'; });
  $('sPapers').addEventListener('click', () => { $('logBox').open = false; openPapers({k:$('sSubj').value}); });
  $('fSess').addEventListener('submit', e => {
    e.preventDefault();
    let s = {subj:$('sSubj').value, topic:$('sTopic').value, mins:Math.max(1, +$('sMins').value || 0), date:$('sDate').value || T0(), kind:$('sKind').value};
    const m = $('sScore').value.match(/(\d+(?:\.\d+)?)\s*(?:\/|out of)\s*(\d+(?:\.\d+)?)/i); if (m && +m[2] > 0) { s.score = +m[1]; s.outOf = +m[2]; }
    const b = xpNow(); s = logSession(s); gain(b, e.submitter || $('fSess').querySelector('[type=submit]'));
    $('sScore').value = ''; $('logBox').open = false; refresh(); notice(`Logged ${s.mins} min of ${SUBJ[s.subj].name}.`, () => { S.sess = S.sess.filter(x => x.id !== s.id); put('s-' + s.id, null); refresh(); });
  });
  $('sDate').value = T0();
  narrow.addEventListener('change', () => { if (KEYS.length) renderHeader(); });
}
