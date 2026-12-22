/* Exam questions, one at a time: see the marks and the time allowed, start the clock, write your
   answer on the answer lines, then mark it against the mark scheme the way an examiner would. */
import { $, esc, T0, uid, topOffset, emit } from '../util.js';
import { SUBJ, topicRef } from '../course.js';
import { S, put, putConf, putPrefs, refresh, topicLabel } from '../store.js';
import { go, setGuard, setNavFor } from '../router.js';
import { questionsFor, findQuestion, topicOf, loadBank, timeFor, dur, clock, marksOf, spotted, scoreOf, attemptsOf } from '../questions.js';
import { baselineIn } from '../paper.js';
import { confetti, reduced } from '../motion.js';
import { logSession } from './today.js';
import { openTopic } from './subjects.js';
import { xpNow, gain } from '../xp.js';
import { markAnswer, aiMsg } from '../ai.js';

/* X: the open question. state: intro → write → mark → done */
let X = null, ticker = 0;
const MODES = [['on', 'Timed'], ['extra', '25% extra time'], ['off', 'No timer']];
const mode = () => S.prefs.timer || 'on';
const para = t => esc(t).replace(/\n/g, '<br>');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const stop = () => { clearInterval(ticker); ticker = 0; };
/* the tab bar is sticky, so scrolling stops below it */
const navH = topOffset;
/* after the answer or the mark: back up to the top of the question, never further down */
const toTop = () => { const y = $('xBox').getBoundingClientRect().top + scrollY - navH() - 12; if (y < scrollY) window.scrollTo({top:Math.max(0, y)}); };

/* from: the tab to go back to ('subjects' goes back to the question's topic) */
export async function openQuestion(qid, from) {
  const topic = topicOf(qid), r = topic && topicRef(topic); if (!r) return;
  await loadBank(r.k);
  const q = findQuestion(qid); if (!q) return;
  const back = from || X?.from || 'subjects';
  stop(); X = {q, state:'intro', text:'', from:back};
  go('exam'); render();
}
const place = () => { const list = questionsFor(X.q.topic), i = list.findIndex(x => x.id === X.q.id); return {n:i + 1, of:list.length, next:list[i + 1] || null}; };

function render() {
  const q = X.q, {n, of, next} = place(), box = $('xBox');
  box.style.setProperty('--c', `var(--${q.k})`);
  const chip = `<p class="xchip"><span class="sw"></span><span>${esc(SUBJ[q.k].name)} · ${esc(topicLabel(q.topic))} · question ${n} of ${of}${q.src ? ' · ' + esc(q.src) : ''}</span></p>`;
  const qhead = `<div class="qhead"><b class="qn">${n}</b><span class="qm">[${plural(q.m, 'mark')}]</span></div>`;
  const qbody = (q.d ? `<div class="qdata">${para(q.d)}</div>` : '') + `<p class="qtext">${para(q.q)}</p>`;

  if (X.state === 'intro') {
    const t = timeFor(q.k, q.m, mode());
    box.innerHTML = `${chip}<article class="paper xintro">
      <h2>${plural(q.m, 'mark')}, ${t ? dur(t) : 'no time limit'}</h2>
      <p>${t ? 'That’s about the pace of the real papers. The question appears and the clock starts when you press Start. When time runs out it’s pens down, then you mark your answer against the mark scheme.' : 'No clock this time. The question appears when you press Start. Take as long as you need, then mark your answer against the mark scheme.'}</p>
      <div class="seg" role="group" aria-label="Timer">${MODES.map(([v, l]) => `<button type="button" data-tm="${v}" aria-pressed="${mode() === v}">${l}</button>`).join('')}</div>
      <ul class="xtips">${q.k === 'ma' ? '<li>Type powers as x^2 and roots as sqrt(x). Show your working: most of the marks are for method.</li>' : ''}<li>Write in full sentences and use the key terms. Each mark needs its own point.</li></ul>
      <div class="row"><button type="button" class="big-btn" id="xStart">Start</button><button type="button" class="ghost" id="xBack">${backLabel()}</button></div>
    </article>`;
    $('xStart').focus({preventScroll:true});
  } else if (X.state === 'write') {
    box.innerHTML = `${chip}<div class="xbar"><div class="xtrack" aria-hidden="true"><i id="xTrack"></i></div><div class="clock" role="timer" id="xClock"></div></div>
      <article class="paper">${qhead}${qbody}
        <div id="xPens"></div>
        <label class="sr" for="xIn">Your answer</label>
        <textarea id="xIn" class="lines" rows="${Math.min(24, Math.max(6, q.m * 2 + 2))}" placeholder="Write your answer here"></textarea>
        <div class="row xfoot"><button type="button" id="xDone">Finish and mark</button><button type="button" class="ghost" id="xQuit">Leave</button><span class="note">Ctrl + Enter also finishes.</span></div>
      </article><p class="sr" aria-live="polite" id="xLive"></p>`;
    const ta = $('xIn'); ta.value = X.text;
    const lines = () => ta.style.setProperty('--b', baselineIn(ta).toFixed(1) + 'px');
    lines(); document.fonts?.ready.then(lines); grow();
    ta.focus({preventScroll:true});
    tick(); ticker = setInterval(tick, 250);
  } else if (X.state === 'mark') {
    const lv = q.lv, total = q.ms.reduce((a, p) => a + marksOf(p[0]), 0), over = X.limit && X.spent > X.limit ? X.spent - X.limit : 0;
    box.innerHTML = `${chip}<article class="paper">${qhead}${qbody}
      <div class="mgrid">
        <section><h4>Your answer</h4>${X.text.trim() ? `<div class="yourans">${esc(X.text)}</div>` : '<p class="empty">You didn’t write anything this time.</p>'}
          <p class="note">${dur(X.spent)}${X.limit ? (over ? `, ${dur(over)} over time` : ', in time') : ', untimed'}</p></section>
        <section><h4>Mark scheme</h4>
          ${X.text.trim() ? `<div class="xai ai-only"><button type="button" class="ghost" id="xAI">${X.aiBusy ? 'Stop' : X.ai ? 'Mark again with Claude' : 'Mark it with Claude'}</button><span class="note" role="status">${esc(X.aiMsg || '')}</span></div>` : ''}
          <p class="note mnote">${lv ? 'Tick what your answer covered, then choose the level that fits it best.' : X.ai ? '' : 'Ticked points are where your wording seems to match. Check every point the way an examiner would: you decide.'}${!lv && total > q.m ? ` Up to ${plural(q.m, 'mark')} from these.` : ''}</p>
          <ul class="ms">${q.ms.map((p, i) => `<li class="${X.sugg[i] ? 'spot' : ''}"><label><input type="checkbox" data-pt="${i}" ${X.ticks[i] ? 'checked' : ''}><span class="code">${esc(p[0])}</span><span>${para(p[1])}${X.ai?.why[i] ? `<small class="aiwhy">Claude: ${esc(X.ai.why[i])}</small>` : ''}</span>${X.sugg[i] ? '<em>spotted</em>' : ''}</label></li>`).join('')}</ul>
          ${lv ? levels(q) : ''}
          ${X.ai?.feedback ? `<p class="aifb"><b>Claude’s feedback.</b> ${esc(X.ai.feedback)}</p>` : ''}
          <div class="total"><span>Your mark</span><b id="xScore">${scoreOf(q, X.ticks, X.lmark)}</b><span>out of ${q.m}</span></div>
          ${q.model ? `<details class="model"><summary>Model answer</summary><p>${para(q.model)}</p></details>` : ''}
          ${q.tip ? `<p class="tip"><b>Examiner’s tip.</b> ${esc(q.tip)}</p>` : ''}
        </section>
      </div>
      <div class="row xfoot"><button type="button" id="xSave" ${lv && X.lmark == null ? 'disabled' : ''}>Save mark</button><button type="button" class="ghost" id="xRedo">Try again</button><button type="button" class="ghost" id="xExit">Leave</button></div>
    </article>`;
  } else {
    const a = X.saved, pct = Math.round(a.s / a.m * 100), tries = attemptsOf(q.id).length;
    const sug = pct < 40 ? 1 : pct < 70 ? 2 : 3, cur = S.conf[q.topic] || 0;
    box.innerHTML = `${chip}<article class="paper xdone">
      <div class="xres"><span class="big" id="xBig">${a.s}/${a.m}</span><span class="pct">${pct}%</span></div>
      <p class="meta">${dur(a.t)}${a.lim ? (a.o ? `, ${dur(a.o)} over time` : ', in time') : ', untimed'} · ${tries > 1 ? `attempt ${tries}` : 'first attempt'}</p>
      <div class="block"><h4>How confident are you on ${esc(topicLabel(q.topic))} now?</h4>
        <div class="conf" role="group" aria-label="Confidence">${[[1, 'Red', 'r1'], [2, 'Amber', 'r2'], [3, 'Green', 'r3']].map(([v, l, c]) => `<button type="button" data-xcf="${v}" aria-pressed="${cur === v}"><span class="dot ${c}"></span>${l}${v === sug && cur !== v ? '<em class="sugg">suggested</em>' : ''}</button>`).join('')}</div></div>
      <div class="row">${next ? `<button type="button" data-xq="${esc(next.id)}">Next question</button>` : ''}<button type="button" class="${next ? 'ghost' : ''}" id="xBack">${backLabel()}</button>
        <button type="button" class="ghost" id="xLog" ${X.logged ? 'disabled' : ''}>${X.logged ? 'Added to your chart' : `Add ${Math.max(1, Math.round(a.t / 60))} min to your chart`}</button></div>
    </article>`;
    if (pct >= 80 && !X.cheered) { X.cheered = true; confetti($('xBig'), 16); }
  }
}
const range = (a, b) => Array.from({length:b - a + 1}, (_, i) => a + i);
function levels(q) {
  const L = X.level;
  return `<fieldset class="levels"><legend>Level</legend>${q.lv.map(([name, lo, hi, d], i) => `<label class="lvl"><input type="radio" name="xlv" value="${i}" ${L === i ? 'checked' : ''}><b>${esc(name)}: ${lo}–${hi} marks</b><span>${esc(d)}</span></label>`).join('')}
    <label class="lvl"><input type="radio" name="xlv" value="-1" ${L === -1 ? 'checked' : ''}><b>0 marks</b><span>Nothing that answers the question.</span></label></fieldset>
    ${L != null && L >= 0 ? `<p class="note">Mark within ${esc(q.lv[L][0])}</p><div class="seg" role="group" aria-label="Mark within the level">${range(q.lv[L][1], q.lv[L][2]).map(v => `<button type="button" data-lm="${v}" aria-pressed="${X.lmark === v}">${v}</button>`).join('')}</div>` : ''}`;
}

/* ---------- the clock ---------- */
function tick() {
  if (!X || X.state !== 'write') return stop();
  const el = $('xClock'); if (!el) return;
  const used = (Date.now() - X.start) / 1000, lim = X.limit;
  if (!lim) { el.textContent = clock(used); return; }
  const left = lim - used;
  $('xTrack').style.setProperty('--k', Math.min(1, used / lim));
  if (left > 0) {
    el.textContent = clock(Math.ceil(left)); el.dataset.st = left <= Math.min(60, lim * .2) ? 'low' : '';
    if (!X.warned && left <= 60 && lim > 120) { X.warned = true; $('xLive').textContent = 'One minute left.'; }
  } else if (!X.up) timeUp();
  else { el.textContent = X.over ? '+' + clock(-left) : '0:00'; el.dataset.st = 'over'; }
}
function timeUp() {
  X.up = true; X.text = $('xIn').value; $('xIn').readOnly = true;
  $('xClock').textContent = '0:00'; $('xClock').dataset.st = 'over';
  $('xPens').innerHTML = `<div class="pens" role="alert"><span>Time’s up. Pens down.</span><div class="row"><button type="button" id="xMark">Mark my answer</button><button type="button" class="ghost" id="xMore">Keep writing</button></div></div>`;
  $('xMark').focus({preventScroll:true});
  /* make sure pens down is seen, even when writing further down the page */
  const r = $('xPens').getBoundingClientRect();
  if (r.top < navH() + 60 || r.bottom > innerHeight) $('xPens').scrollIntoView({block:'center', behavior:reduced() ? 'auto' : 'smooth'});
}
function grow() { const ta = $('xIn'); if (!ta) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }

function finish() {
  if (!X || X.state !== 'write') return;
  X.text = $('xIn').value; X.spent = Math.round((Date.now() - X.start) / 1000); stop();
  X.sugg = X.q.ms.map(p => spotted(p, X.text)); X.ticks = [...X.sugg]; X.level = null; X.lmark = null;
  X.state = 'mark'; render(); toTop();
}
/* Mark it with Claude (Claude copy only): Claude ticks the points it would credit, with a reason for each,
   and picks a level for extended answers. The student still decides: everything stays editable. */
let xCtl = null;
async function aiMark() {
  if (xCtl) { xCtl.abort(); return; }
  const me = X, q = X.q, ctl = xCtl = new AbortController();
  X.aiBusy = true; X.aiMsg = 'Claude is marking your answer. This can take a minute.'; render();
  try {
    const r = await markAnswer({subject:SUBJ[q.k]?.name || '', q, answer:X.text, signal:ctl.signal});
    if (X !== me || X.state !== 'mark') return;
    const why = [], ticks = q.ms.map(() => false);
    for (const p of Array.isArray(r?.points) ? r.points : []) { const i = +p?.i; if (Number.isInteger(i) && i >= 0 && i < q.ms.length) { ticks[i] = p.ok === true; why[i] = String(p.why || '').slice(0, 240); } }
    X.ticks = ticks; X.ai = {why, feedback:String(r?.feedback || '').slice(0, 900)};
    const L = Number(r?.level);
    if (q.lv && Number.isInteger(L) && L >= -1 && L < q.lv.length) { X.level = L; const [lo, hi] = L < 0 ? [0, 0] : [q.lv[L][1], q.lv[L][2]]; X.lmark = Math.min(hi, Math.max(lo, Math.round(Number(r.mark) || lo))); }
    X.aiMsg = 'Claude has ticked the points it would give. You decide: change anything you disagree with.';
  } catch (e) { if (X === me) X.aiMsg = aiMsg(e); }
  finally { if (xCtl === ctl) xCtl = null; if (X === me) { X.aiBusy = false; if (X.state === 'mark') render(); } }
}
function save() {
  const q = X.q, s = scoreOf(q, X.ticks, X.lmark);
  const a = {id:uid(), q:q.id, topic:q.topic, k:q.k, d:T0(), at:Date.now(), s, m:q.m, t:X.spent, lim:X.limit || 0, o:X.limit && X.spent > X.limit ? X.spent - X.limit : 0, a:X.text.slice(0, 4000)};
  const b = xpNow(); S.exq.push(a); put('x-' + a.id, a); gain(b, $('xSave'));
  X.saved = a; X.state = 'done'; refresh(); render(); toTop();
  if (a.m) emit('exam-marked', {pct:Math.round(a.s / a.m * 100)});
}
const backLabel = () => ({subjects:'Back to topic', questions:'Back to questions', today:'Back to Today', plan:'Back to calendar'})[X.from] || 'Back';
function leave() { const t = X.q.topic, f = X.from; stop(); X = null; if (f === 'subjects') openTopic(t); go(f); }

export function initExam() {
  /* the exam pane only opens with a question; leaving it mid-answer asks first */
  setGuard(t => {
    if (t === 'exam' && !X) return 'subjects';
    if (t !== 'exam' && X) {
      const typed = X.state === 'write' && ($('xIn')?.value || '').trim();
      if ((typed || X.state === 'mark') && !confirm(typed ? 'Leave this question? Your answer won’t be saved.' : 'Leave without saving your mark?')) return 'exam';
      stop(); X = null;
    }
    return t;
  });
  setNavFor(t => t === 'exam' ? X?.from || 'subjects' : t);
  const box = $('xBox'), nav = document.querySelector('.nav');
  /* the clock sticks to the top of the window, below any bar stuck there */
  if (nav && 'ResizeObserver' in window) new ResizeObserver(() => box.style.setProperty('--navh', topOffset() + 'px')).observe(nav);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !X) return;
    /* these redraw the card: keep keyboard focus on the button just used */
    const keep = ['tm', 'lm', 'xcf'].find(k => b.dataset[k] != null);
    if (keep) queueMicrotask(() => box.querySelector(`[data-${keep}="${b.dataset[keep]}"]`)?.focus({preventScroll:true}));
    if (b.dataset.tm) { S.prefs.timer = b.dataset.tm; putPrefs(); render(); }
    else if (b.dataset.xq) openQuestion(b.dataset.xq, X.from);
    else if (b.dataset.lm) { X.lmark = +b.dataset.lm; render(); }
    else if (b.dataset.xcf) { S.conf = {...S.conf, [X.q.topic]:+b.dataset.xcf}; putConf(); refresh(); render(); }
    else if (b.id === 'xStart') { X.state = 'write'; X.limit = timeFor(X.q.k, X.q.m, mode()); X.start = Date.now(); render(); }
    else if (b.id === 'xBack') leave();
    else if (b.id === 'xQuit') { if (!X.text.trim() && !$('xIn').value.trim() || confirm('Leave this question? Your answer won’t be saved.')) leave(); }
    else if (b.id === 'xDone' || b.id === 'xMark') finish();
    else if (b.id === 'xAI') aiMark();
    else if (b.id === 'xMore') { X.over = true; $('xIn').readOnly = false; $('xPens').innerHTML = '<p class="note overnote">Writing on in overtime. Your result will show how far over you went.</p>'; $('xIn').focus(); tick(); }
    else if (b.id === 'xSave') save();
    else if (b.id === 'xExit') go(X.from);
    else if (b.id === 'xRedo') { X = {q:X.q, state:'intro', text:'', from:X.from}; render(); }
    else if (b.id === 'xLog') { const a = X.saved; logSession({subj:a.k, topic:a.topic, mins:Math.max(1, Math.round(a.t / 60)), kind:'Exam questions', src:'exam'}); X.logged = true; refresh(); render(); }
  });
  box.addEventListener('change', e => {
    if (!X || X.state !== 'mark') return;
    const t = e.target;
    if (t.dataset.pt) { X.ticks[+t.dataset.pt] = t.checked; $('xScore').textContent = scoreOf(X.q, X.ticks, X.lmark); }
    else if (t.name === 'xlv') { X.level = +t.value; X.lmark = X.level < 0 ? 0 : X.q.lv[X.level][1]; render(); box.querySelector(`input[name="xlv"][value="${t.value}"]`)?.focus({preventScroll:true}); }
  });
  box.addEventListener('input', e => { if (e.target.id === 'xIn' && X) { X.text = e.target.value; grow(); } });
  box.addEventListener('keydown', e => { if (e.target.id === 'xIn' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(); } });
}
