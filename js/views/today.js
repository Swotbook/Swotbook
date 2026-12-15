/* Today tab: cards due, homework due soon, next exam, this week's chart and the session logger. */
import { $, esc, iso, parseISO, fmtDay, dayDiff, hrs, uid, T0 } from '../util.js';
import { SUBJ, KEYS } from '../course.js';
import { S, put, refresh, setStatus, label } from '../store.js';
import { queueSize, streak, allCards } from '../srs.js';
import { weekSums, nextExam, examList, weekTarget } from '../derive.js';
import { ring, forget, confetti, reduced } from '../motion.js';
import { startSession } from './study.js';

export function selOpts(el, val) { el.innerHTML = KEYS.map(k => `<option value="${k}">${SUBJ[k].name}</option>`).join(''); if (val) el.value = val; }
/* refill a subject menu when your subjects change, keeping its choice if it still applies */
export function fillSubjects(el) { const sig = KEYS.join(); if (el.dataset.sig === sig) return; const v = el.value; selOpts(el, KEYS.includes(v) ? v : KEYS[0]); el.dataset.sig = sig; }
export function topicOpts() {
  if (!KEYS.length) return; fillSubjects($('sSubj'));
  const k = $('sSubj').value, cur = $('sTopic').value;
  $('sTopic').innerHTML = SUBJ[k].papers.map(p => `<optgroup label="${esc(p.p)}">${p.t.map((t, i) => `<option value="${p.ids[i]}">${esc(label(k, t))}</option>`).join('')}</optgroup>`).join('');
  if ([...$('sTopic').options].some(o => o.value === cur)) $('sTopic').value = cur;
}

/* the header ring is drawn once, then only its value changes, so it sweeps smoothly */
function setRing(pct, met) {
  const box = $('kRingSvg');
  if (!box.firstChild) { box.innerHTML = ring(0, 'hdr'); requestAnimationFrame(() => requestAnimationFrame(() => setRing(pct, met))); return; }
  const v = box.querySelector('.val'); v.style.setProperty('--p', Math.max(0, Math.min(100, pct)).toFixed(1)); box.firstChild.classList.toggle('met', !!met);
}
/* on a phone the date is short (Tue 15 Dec) so it and your subjects fit on one ruled line */
const narrow = matchMedia('(max-width: 600px)');
export function renderHeader() {
  $('today').textContent = new Date().toLocaleDateString('en-GB', narrow.matches ? {weekday:'short', day:'numeric', month:'short'} : {weekday:'long', day:'numeric', month:'long', year:'numeric'}) + (KEYS.length ? ' · ' + KEYS.map(k => SUBJ[k].name).join(', ') : '');
  $('stripe').innerHTML = (KEYS.length ? KEYS : ['ma', 'ph', 'ge']).map(k => `<i style="--c:var(--${k})"></i>`).join('');
  $('stripe').style.gridTemplateColumns = `repeat(${Math.max(1, KEYS.length || 3)},1fr)`;
  const w = weekSums(), target = weekTarget(), pct = target ? w.all / 60 / target * 100 : 0;
  ['kWeek', 'kHw', 'kExam'].forEach(id => forget($(id)));
  $('kWeek').textContent = hrs(w.all); $('kWeekSub').textContent = target ? `of ${target}h · last 7 days` : 'last 7 days';
  setRing(pct, target && w.all / 60 >= target);
  $('kRing').setAttribute('aria-label', `${hrs(w.all)} revised in the last 7 days` + (target ? ` of a ${target}h target` : ''));
  $('kHw').textContent = S.hw.filter(h => !h.done).length;
  const nx = nextExam(), set = examList().filter(e => e.d).length;
  if (nx) { const n = dayDiff(nx.d); $('kExam').textContent = n + ' day' + (n === 1 ? '' : 's'); $('kExamSub').textContent = `to ${SUBJ[nx.k].name} ${nx.p.split(':')[0]}`; }
  else if (set) { $('kExam').textContent = 'Done'; $('kExamSub').textContent = 'all exams finished'; }
  else { $('kExam').textContent = '–'; $('kExamSub').textContent = 'add dates in Exams'; }
}

export function renderToday() {
  const q = queueSize('mix'), n = q.due + q.nw, st = streak();
  $('tCards').innerHTML = `<div class="big" data-count="tCards">${n}</div><p class="sub">${n ? `${q.due} due for review, ${q.nw} new. Mixed subjects.` : allCards().length ? 'All caught up for today.' : 'No built-in cards for your subjects yet. Add your own on any topic in Subjects.'}${st ? ` ${st} day streak.` : ''}</p><div class="row">${n || allCards().length ? `<button type="button" id="tStart" ${n ? '' : 'disabled'}>${n ? 'Start review' : 'Done for today'}</button>` : ''}<button type="button" class="ghost x" data-go="subjects">Browse topics</button></div>`;
  const L = S.hw.filter(h => !h.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  $('dueSoon').innerHTML = L.length ? L.map(h => {
    const n = dayDiff(h.due), cls = n < 0 ? 'late' : n <= 2 ? 'soon' : '', when = n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : n < 0 ? `${-n} day${n === -1 ? '' : 's'} late` : fmtDay(h.due);
    return `<li data-id="${esc(h.id)}"><input type="checkbox" aria-label="Done"><span class="t">${esc(h.title)}</span><span class="due ${cls}">${when}</span><span class="m"><span class="sw" style="--c:var(--${esc(h.subj)})"></span>${esc(SUBJ[h.subj]?.name || '')}</span></li>`;
  }).join('') : '<li class="empty" style="display:block">Nothing due. Nice.</li>';
  const nx = nextExam();
  $('nextExamBox').classList.toggle('on', !!nx); $('nextExamBox').style.setProperty('--c', nx ? `var(--${nx.k})` : '');
  $('nextExam').innerHTML = nx ? `<div class="big" data-count="tExam">${dayDiff(nx.d)}</div><p class="sub">days until ${SUBJ[nx.k].name} ${esc(nx.p)}, ${fmtDay(nx.d)}${nx.s ? ' ' + nx.s : ''}</p><div class="row"><button type="button" class="ghost x" data-go="exams">All exams</button></div>`
    : '<p class="sub" style="margin-top:0">No exam dates yet. Add them from your school timetable.</p><div class="row"><button type="button" class="ghost x" data-go="exams">Add exam dates</button></div>';
  const w = weekSums(), tot = w.per.map(o => KEYS.reduce((n, k) => n + o[k], 0)), max = Math.max(60, ...tot), target = weekTarget();
  $('week').innerHTML = w.per.map((o, i) => `<div class="day" title="${fmtDay(w.days[i])}: ${hrs(tot[i])}">${KEYS.map(k => o[k] ? `<i style="--c:var(--${k});height:${o[k] / max * 86}%"></i>` : '').join('')}${tot[i] ? `<b style="bottom:${tot[i] / max * 86}%">${hrs(tot[i])}</b>` : ''}</div>`).join('');
  $('daylab').innerHTML = w.days.map((d, i) => `<span class="${i === 6 ? 'today' : ''}">${i === 6 ? 'Today' : parseISO(d).toLocaleDateString('en-GB', {weekday:'short'})}</span>`).join('');
  $('legend').innerHTML = KEYS.map(k => `<span style="--c:var(--${k})">${SUBJ[k].name} ${hrs(w.sum[k])}</span>`).join('');
  const low = w.all ? KEYS.slice().sort((a, b) => w.sum[a] - w.sum[b])[0] : null;
  $('weekTitle').textContent = !w.all ? 'This week: nothing logged yet' : !target ? `This week: ${hrs(w.all)}` : w.all / 60 >= target ? `This week: ${hrs(w.all)}, target met` : `This week: ${hrs(w.all)} of ${target}h, least on ${SUBJ[low].name}`;
}

/* homework ticked off: a check and a little burst, then the row leaves */
export function tickDone(li, box) {
  if (reduced()) { refresh(); return; }
  li.classList.add('ticked'); confetti(box, 12);
  setTimeout(refresh, 520);
}

/* add a revision session to the chart (also used by other tabs) */
export function logSession(s) { s = {id:uid(), date:T0(), at:Date.now(), ...s}; S.sess.push(s); put('s-' + s.id, s); return s; }

export function initToday() {
  $('tCards').addEventListener('click', e => { if (e.target.id === 'tStart') startSession('mix', 'today'); });
  $('dueSoon').addEventListener('change', e => {
    const li = e.target.closest('li'), h = li && S.hw.find(x => x.id === li.dataset.id); if (!h) return;
    h.done = true; put('h-' + h.id, h); tickDone(li, e.target);
  });
  $('sSubj').addEventListener('change', topicOpts);
  $('fSess').addEventListener('submit', e => {
    e.preventDefault();
    const s = {subj:$('sSubj').value, topic:$('sTopic').value, mins:Math.max(1, +$('sMins').value || 0), date:$('sDate').value || T0(), kind:$('sKind').value};
    const m = $('sScore').value.match(/(\d+(?:\.\d+)?)\s*(?:\/|out of)\s*(\d+(?:\.\d+)?)/i); if (m && +m[2] > 0) { s.score = +m[1]; s.outOf = +m[2]; }
    logSession(s); $('sScore').value = ''; refresh(); setStatus(`Logged ${s.mins} min of ${SUBJ[s.subj].name}.`);
  });
  $('sDate').value = T0();
  narrow.addEventListener('change', () => { if (KEYS.length) renderHeader(); });
}
