/* Exam questions, one at a time: see the marks and the time allowed, start the clock, write your
   answer on the answer lines, then mark it against the mark scheme the way an examiner would.
   The question, the answer lines and the mark sheet are shared with mini mocks (js/views/mock.js). */
import { $, esc, T0, uid, topOffset, emit } from '../util.js';
import { SUBJ, topicRef } from '../course.js';
import { S, put, putConf, putPrefs, refresh, topicLabel } from '../store.js';
import { go, setGuard, setNavFor } from '../router.js';
import { questionsFor, findQuestion, topicOf, placeOf, loadBank, timeFor, dur, clock, marksOf, spotted, scoreOf, attemptsOf } from '../questions.js';
import { baselineIn } from '../paper.js';
import { confetti, reduced } from '../motion.js';
import { logTime } from './today.js';
import { openTopic } from './subjects.js';
import { nextButton } from './dayplan.js';
import { xpNow, gain, notice } from '../xp.js';
import { markAnswer, aiMsg } from '../ai.js';
import { show, lines, typed } from '../maths.js';

/* X: the open question. state: intro → write → mark → done */
let X = null, ticker = 0, last = 0, kept = 0;
/* the clock counts while the page is awake: a gap of more than five minutes means the phone or laptop was asleep */
export const since = t => { const s = (Date.now() - t) / 1000; return s > 0 && s < 300 ? s : 0; };

/* ---------- answers you've started ----------
   Kept in this browser until they're marked, so leaving a question, closing the page or a phone dropping the tab never
   loses one: {question: {topic, text, used, limit, up, over, state:'write' | 'mark', ticks, level, lmark, at, open}}.
   open: it was still on screen when the page went away */
const LS = 'swotbook-answers', KEEP = 12;
let D = {};
try { D = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) {}
const saveD = () => { D = Object.fromEntries(Object.entries(D).sort((a, b) => b[1].at - a[1].at).slice(0, KEEP)); try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} };
const forget = id => { if (D[id]) { delete D[id]; saveD(); } };
function keepAnswer(open) {
  if (!X || (X.state !== 'write' && X.state !== 'mark')) return false;
  if (X.state === 'write') count();
  if (!X.text.trim() && !(X.state === 'mark' && (X.ticks.some(Boolean) || X.level != null))) { forget(X.q.id); return false; }   // nothing written, nothing marked
  const {q, text, used, limit, up, over, state, ticks, level, lmark} = X;
  D[q.id] = {topic:q.topic, text, used, limit, up, over, state, ticks, level, lmark, at:Date.now(), open, from:X.from}; kept = Date.now(); saveD(); return true;
}
export const started = id => D[id] || null;
/* the answer you started most recently, for a reminder: null when there isn't one from the last week */
export const lastStarted = () => { const [id, d] = Object.entries(D).sort((a, b) => b[1].at - a[1].at)[0] || []; return d && Date.now() - d.at < 6048e5 && topicOf(id) ? {id, ...d} : null; };
const words = t => t.trim().split(/\s+/).filter(Boolean).length;
const MODES = [['on', 'Timed'], ['extra', '25% extra time'], ['off', 'No timer']];
const mode = () => S.prefs.timer || 'on';
/* Timed, extra time or no timer: the same choice everywhere */
export const timerSeg = () => `<div class="seg" role="group" aria-label="Timer">${MODES.map(([v, l]) => `<button type="button" data-tm="${v}" aria-pressed="${mode() === v}">${l}</button>`).join('')}</div>`;
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const stop = () => { clearInterval(ticker); ticker = 0; };
/* the tab bar is sticky, so scrolling stops below it */
const navH = topOffset;
/* after the answer or the mark: back up to the top of the question, never further down */
export const toTop = (box = $('xBox')) => { const y = box.getBoundingClientRect().top + scrollY - navH() - 12; if (y < scrollY) window.scrollTo({top:Math.max(0, y)}); };

/* ---------- the question and the answer lines ---------- */
export const questionHead = (n, m) => `<div class="qhead"><b class="qn">${n}</b><span class="qm">[${plural(m, 'mark')}]</span></div>`;
export const questionBody = q => (q.d ? `<div class="qdata">${lines(q.d, q.k)}</div>` : '') + `<p class="qtext">${lines(q.q, q.k)}</p>`;
export const answerLines = (id, m) => `<label class="sr" for="${id}">Your answer</label><textarea id="${id}" class="lines" rows="${Math.min(24, Math.max(6, m * 2 + 2))}" placeholder="Write your answer here"></textarea>`;
/* the writing sits on the ruled lines, and the page grows with it (it never shrinks as you type: that makes a phone jump) */
export function ruled(ta) { const sit = () => ta.style.setProperty('--b', baselineIn(ta).toFixed(1) + 'px'); sit(); document.fonts?.ready.then(sit); grow(ta); }
export function grow(ta) { const h = ta.scrollHeight; if (h > ta.offsetHeight) ta.style.height = h + 'px'; }

/* ---------- the mark sheet: your answer beside its mark scheme ----------
   o: {q, text, sugg (points your wording seems to make), ticks, level, lmark, ai, aiMsg, aiBusy} · p: what its ids start with */
export function startSheet(o) { o.sugg = o.q.ms.map(p => spotted(p, o.text)); o.ticks = [...o.sugg]; o.level = null; o.lmark = null; return o; }
export const scoreNow = o => scoreOf(o.q, o.ticks, o.lmark);
export const canSave = o => !o.q.lv || o.lmark != null;   // an extended answer needs its level first
export function markSheet(o, p, note) {
  const q = o.q, lv = q.lv, total = q.ms.reduce((a, x) => a + marksOf(x[0]), 0);
  return `<div class="mgrid">
        <section><h4>Your answer</h4>${o.text.trim() ? `<div class="yourans">${typed(o.text, q.k)}</div>` : '<p class="empty">You didn’t type anything for this one.</p>'}
          ${note ? `<p class="note">${note}</p>` : ''}</section>
        <section><h4>Mark scheme</h4>
          ${o.text.trim() ? `<div class="xai ai-only"><button type="button" class="ghost" id="${p}AI">${o.aiBusy ? 'Stop' : o.ai ? 'Mark again with Claude' : 'Mark it with Claude'}</button><span class="note" role="status">${esc(o.aiMsg || '')}</span></div>` : ''}
          <p class="note mnote">${lv ? 'Tick what your answer covered, then choose the level that fits it best.' : o.ai ? '' : o.text.trim() ? 'Ticked points are where your wording seems to match. Check every point the way an examiner would: you decide.' : 'Did it on paper? Tick each point you made.'}${!lv && total > q.m ? ` Up to ${plural(q.m, 'mark')} from these.` : ''}</p>
          <ul class="ms">${q.ms.map((x, i) => `<li class="${o.sugg[i] ? 'spot' : ''}"><label><input type="checkbox" data-pt="${i}" ${o.ticks[i] ? 'checked' : ''}><span class="code">${esc(x[0])}</span><span>${lines(x[1], q.k)}${o.ai?.why[i] ? `<small class="aiwhy">Claude: ${show(o.ai.why[i], q.k)}</small>` : ''}</span>${o.sugg[i] ? '<em>spotted</em>' : ''}</label></li>`).join('')}</ul>
          ${lv ? levels(o, p) : ''}
          ${o.ai?.feedback ? `<p class="aifb"><b>Claude’s feedback.</b> ${lines(o.ai.feedback, q.k)}</p>` : ''}
          <div class="total"><span>Your mark</span><b id="${p}Score">${scoreNow(o)}</b><span>out of ${q.m}</span></div>
          ${q.model ? `<details class="model"><summary>Model answer</summary><p>${lines(q.model, q.k)}</p></details>` : ''}
          ${q.tip ? `<p class="tip"><b>Examiner’s tip.</b> ${show(q.tip, q.k)}</p>` : ''}
        </section>
      </div>`;
}
/* a button or a tick box on the sheet. True if it was the sheet's; draw() redraws it, on() says it's still on screen */
export function sheetClick(o, b, p, draw, on) {
  if (b.dataset.lm) { o.lmark = +b.dataset.lm; draw(); return true; }
  if (b.id === p + 'AI') { aiMark(o, draw, on); return true; }
  return false;
}
export function sheetChange(o, t, p, draw) {
  if (t.dataset.pt) { o.ticks[+t.dataset.pt] = t.checked; $(p + 'Score').textContent = scoreNow(o); return true; }
  if (t.name !== p + 'lv') return false;
  o.level = +t.value; o.lmark = o.level < 0 ? 0 : o.q.lv[o.level][1]; draw();
  document.querySelector(`input[name="${p}lv"][value="${t.value}"]`)?.focus({preventScroll:true}); return true;
}

/* from: the tab to go back to ('subjects' goes back to the question's topic). on: straight back into an answer you'd started */
export async function openQuestion(qid, from, on) {
  const topic = topicOf(qid), r = topic && topicRef(topic); if (!r) return;
  await loadBank(r.k);
  const q = findQuestion(qid); if (!q) return;
  const back = from || X?.from || 'subjects';
  if (X) keepAnswer();
  stop(); X = {q, state:'intro', text:'', from:back};
  go('exam'); if (on && D[qid]) carryOn(); else render();
}
/* back to where you left it: the clock starts again from the time you'd used */
function carryOn() {
  const d = D[X.q.id]; if (!d) return render();
  Object.assign(X, {text:d.text, used:+d.used || 0, limit:d.limit, up:d.up, over:d.over, warned:!!d.limit && d.limit - d.used <= 60});
  if (d.state === 'mark') { startSheet(X); if (d.ticks?.length === X.ticks.length) X.ticks = d.ticks; X.level = d.level ?? null; X.lmark = d.lmark ?? null; X.spent = Math.round(X.used); }
  X.state = d.state; render();
}
const place = () => { const list = questionsFor(X.q.topic), i = list.findIndex(x => x.id === X.q.id); return {n:i + 1, of:list.length, next:list[i + 1] || null}; };

function render() {
  const q = X.q, {n, of, next} = place(), box = $('xBox');
  box.style.setProperty('--c', `var(--${q.k})`);
  const chip = `<p class="xchip"><span class="sw"></span><span>${esc(SUBJ[q.k].name)} · ${esc(placeOf(q))} · question ${n} of ${of}${q.src ? ' · ' + esc(q.src) : ''}</span></p>`;
  const qhead = questionHead(n, q.m), qbody = questionBody(q);

  if (X.state === 'intro' && D[q.id]) {
    const d = D[q.id], n = words(d.text), left = d.limit ? d.limit - d.used : 0;
    box.innerHTML = `${chip}<article class="paper xintro">
      <h2>You’ve started this one</h2>
      <p>${d.state === 'mark' ? 'You’ve written your answer. All that’s left is to mark it.' : `Your answer is saved: ${plural(n, 'word')} so far${d.limit ? left >= 1 ? `, with ${dur(Math.round(left))} left` : ', and the time’s up' : ''}.`}</p>
      <div class="row"><button type="button" class="big-btn" id="xOn">Carry on</button><button type="button" class="ghost" id="xRedo">Start again</button><button type="button" class="ghost" id="xBack">${backLabel()}</button></div>
    </article>`;
    $('xOn').focus({preventScroll:true});
  } else if (X.state === 'intro') {
    const t = timeFor(q.k, q.m, mode());
    box.innerHTML = `${chip}<article class="paper xintro">
      <h2>${plural(q.m, 'mark')}, ${t ? dur(t) : 'no time limit'}</h2>
      <p>${t ? 'That’s about the pace of the real papers. The question appears and the clock starts when you press Start. When time runs out it’s pens down, then you mark your answer against the mark scheme.' : 'No clock this time. The question appears when you press Start. Take as long as you need, then mark your answer against the mark scheme.'}</p>
      ${timerSeg()}
      <ul class="xtips">${q.k === 'ma' ? '<li>Show your working: most of the marks are for method.</li><li>Type powers as x^2 and roots as sqrt(x).</li>' : '<li>Use the key terms, and make a separate point for each mark.</li>'}</ul>
      <div class="row"><button type="button" class="big-btn" id="xStart">Start</button><button type="button" class="ghost" id="xBack">${backLabel()}</button></div>
    </article>`;
    $('xStart').focus({preventScroll:true});
  } else if (X.state === 'write') {
    box.innerHTML = `${chip}<div class="xbar"><div class="xtrack" aria-hidden="true"><i id="xTrack"></i></div><div class="clock" role="timer" id="xClock"></div></div>
      <article class="paper">${qhead}${qbody}
        <div id="xPens"></div>
        ${answerLines('xIn', q.m)}
        <div class="row xfoot"><button type="button" id="xDone">Finish and mark</button><button type="button" class="ghost" id="xQuit">Leave</button><span class="note">Ctrl + Enter also finishes.</span></div>
      </article><p class="sr" aria-live="polite" id="xLive"></p>`;
    const ta = $('xIn'); ta.value = X.text; ruled(ta); if (X.up) pens(); if (!X.up || X.over) ta.focus({preventScroll:true});
    stop(); last = Date.now(); tick(); ticker = setInterval(tick, 250);
  } else if (X.state === 'mark') {
    const over = X.limit && X.spent > X.limit ? X.spent - X.limit : 0;
    box.innerHTML = `${chip}<article class="paper">${qhead}${qbody}
      ${markSheet(X, 'x', dur(X.spent) + (X.limit ? (over ? `, ${dur(over)} over time` : ', in time') : ', untimed'))}
      <div class="row xfoot"><button type="button" id="xSave" ${canSave(X) ? '' : 'disabled'}>Save mark</button><button type="button" class="ghost" id="xRedo">Try again</button><button type="button" class="ghost" id="xExit">Leave</button></div>
    </article>`;
  } else {
    const a = X.saved, pct = Math.round(a.s / a.m * 100), tries = attemptsOf(q.id).length;
    const sug = pct < 40 ? 1 : pct < 70 ? 2 : 3, cur = S.conf[q.topic] || 0, home = X.from === 'today', on = home ? nextButton() : '', go1 = on.startsWith('<button');
    box.innerHTML = `${chip}<article class="paper xdone">
      <div class="xres"><span class="big" id="xBig">${a.s}/${a.m}</span><span class="pct">${pct}%</span></div>
      <p class="meta">${dur(a.t)}${a.lim ? (a.o ? `, ${dur(a.o)} over time` : ', in time') : ', untimed'} · ${tries > 1 ? `attempt ${tries}` : 'first attempt'}</p>
      <div class="block"><h4>How confident are you on ${esc(topicLabel(q.topic))} now?</h4>
        <div class="conf" role="group" aria-label="Confidence">${[[1, 'Red', 'r1'], [2, 'Amber', 'r2'], [3, 'Green', 'r3']].map(([v, l, c]) => `<button type="button" data-xcf="${v}" aria-pressed="${cur === v}"><span class="dot ${c}"></span>${l}${v === sug && cur !== v ? '<em class="sugg">suggested</em>' : ''}</button>`).join('')}</div></div>
      ${on}<div class="row">${next ? `<button type="button" class="${home || go1 ? 'ghost' : ''}" data-xq="${esc(next.id)}">${home ? 'Another question' : 'Next question'}</button>` : ''}<button type="button" class="${(next && !home) || go1 ? 'ghost' : ''}" id="xBack">${backLabel()}</button></div>
    </article>`;
    if (pct >= 80 && !X.cheered) { X.cheered = true; confetti($('xBig'), 16); }
  }
}
const range = (a, b) => Array.from({length:b - a + 1}, (_, i) => a + i);
function levels(o, p) {
  const q = o.q, L = o.level;
  return `<fieldset class="levels"><legend>Level</legend>${q.lv.map(([name, lo, hi, d], i) => `<label class="lvl"><input type="radio" name="${p}lv" value="${i}" ${L === i ? 'checked' : ''}><b>${esc(name)}: ${lo}–${hi} marks</b><span>${esc(d)}</span></label>`).join('')}
    <label class="lvl"><input type="radio" name="${p}lv" value="-1" ${L === -1 ? 'checked' : ''}><b>0 marks</b><span>Nothing that answers the question.</span></label></fieldset>
    ${L != null && L >= 0 ? `<p class="note">Mark within ${esc(q.lv[L][0])}</p><div class="seg" role="group" aria-label="Mark within the level">${range(q.lv[L][1], q.lv[L][2]).map(v => `<button type="button" data-lm="${v}" aria-pressed="${o.lmark === v}">${v}</button>`).join('')}</div>` : ''}`;
}

/* ---------- the clock ---------- */
const count = () => { X.used += since(last); last = Date.now(); };
function tick() {
  if (!X || X.state !== 'write') return stop();
  const el = $('xClock'); if (!el) return;
  count(); if (Date.now() - kept > 5000 && X.text.trim()) keepAnswer(true);
  const used = X.used, lim = X.limit;
  if (!lim) { el.textContent = clock(used); return; }
  const left = lim - used;
  $('xTrack').style.setProperty('--k', Math.min(1, used / lim));
  if (left > 0) {
    el.textContent = clock(Math.ceil(left)); el.dataset.st = left <= Math.min(60, lim * .2) ? 'low' : '';
    if (!X.warned && left <= 60 && lim > 120) { X.warned = true; $('xLive').textContent = 'One minute left.'; }
  } else if (!X.up) timeUp();
  else { el.textContent = X.over ? '+' + clock(-left) : '0:00'; el.dataset.st = 'over'; }
}
/* time's up: pens down, until you choose to carry on */
function pens() {
  $('xIn').readOnly = !X.over;
  $('xPens').innerHTML = X.over ? '<p class="note overnote">Writing on in overtime. Your result will show how far over you went.</p>'
    : `<div class="pens" role="alert"><span>Time’s up. Pens down.</span><div class="row"><button type="button" id="xMark">Mark my answer</button><button type="button" class="ghost" id="xMore">Keep writing</button></div></div>`;
}
function timeUp() {
  X.up = true; X.text = $('xIn').value; pens();
  $('xClock').textContent = '0:00'; $('xClock').dataset.st = 'over';
  $('xMark').focus({preventScroll:true});
  /* make sure pens down is seen, even when writing further down the page */
  const r = $('xPens').getBoundingClientRect();
  if (r.top < navH() + 60 || r.bottom > innerHeight) $('xPens').scrollIntoView({block:'center', behavior:reduced() ? 'auto' : 'smooth'});
}
function finish() {
  if (!X || X.state !== 'write') return;
  X.text = $('xIn').value; count(); X.spent = Math.round(X.used); stop();
  startSheet(X); X.state = 'mark'; keepAnswer(true); render(); toTop();
}
/* Mark it with Claude (Claude copy only): Claude ticks the points it would credit, with a reason for each,
   and picks a level for extended answers. The student still decides: everything stays editable. */
let ctl = null;
export const stopAI = () => ctl?.abort();
async function aiMark(o, draw, on) {
  if (ctl) { ctl.abort(); return; }
  const q = o.q, c = ctl = new AbortController();
  o.aiBusy = true; o.aiMsg = 'Claude is marking your answer. This can take a minute.'; draw();
  try {
    const r = await markAnswer({subject:SUBJ[q.k]?.name || '', q, answer:o.text, signal:c.signal});
    if (!on()) return;
    const why = [], ticks = q.ms.map(() => false);
    for (const p of Array.isArray(r?.points) ? r.points : []) { const i = +p?.i; if (Number.isInteger(i) && i >= 0 && i < q.ms.length) { ticks[i] = p.ok === true; why[i] = String(p.why || '').slice(0, 240); } }
    o.ticks = ticks; o.ai = {why, feedback:String(r?.feedback || '').slice(0, 900)};
    const L = Number(r?.level);
    if (q.lv && Number.isInteger(L) && L >= -1 && L < q.lv.length) { o.level = L; const [lo, hi] = L < 0 ? [0, 0] : [q.lv[L][1], q.lv[L][2]]; o.lmark = Math.min(hi, Math.max(lo, Math.round(Number(r.mark) || lo))); }
    o.aiMsg = 'Claude has ticked the points it would give. You decide: change anything you disagree with.';
  } catch (e) { o.aiMsg = aiMsg(e); }
  finally { if (ctl === c) ctl = null; o.aiBusy = false; if (on()) draw(); }
}
function save() {
  const q = X.q, s = scoreNow(X);
  const a = {id:uid(), q:q.id, topic:q.topic, k:q.k, d:T0(), at:Date.now(), s, m:q.m, t:X.spent, lim:X.limit || 0, o:X.limit && X.spent > X.limit ? X.spent - X.limit : 0, a:X.text.slice(0, 4000)};
  const b = xpNow(); S.exq.push(a); put('x-' + a.id, a); logTime({[a.topic]:a.t}, 'Exam questions', 'exam'); gain(b, $('xSave'));
  X.saved = a; X.state = 'done'; forget(q.id); refresh(); render(); toTop();
  if (a.m) emit('exam-marked', {pct:Math.round(a.s / a.m * 100)});
}
const stillOn = me => () => X === me && X.state === 'mark';
const backLabel = () => ({subjects:'Back to topic', questions:'Back to questions', today:'Back to Today', plan:'Back to calendar', mock:'Back to your result'})[X.from] || 'Back';
function leave() { const t = X.q.topic, f = X.from; if (f === 'subjects') openTopic(t); go(f); }

export function initExam() {
  /* the exam pane only opens with a question; leaving one part way through keeps your answer for later */
  setGuard(t => {
    if (t === 'exam' && !X) return 'subjects';
    if (t !== 'exam' && X) {
      const {q, from} = X;
      stopAI(); if (keepAnswer()) notice('Your answer is saved for later.', () => openQuestion(q.id, from, true), 'Go back');
      stop(); X = null;
    }
    return t;
  });
  /* and so does closing the page, or the phone locking */
  const put = () => { if (X && !$('p-exam').hidden) keepAnswer(true); };
  addEventListener('pagehide', put); document.addEventListener('visibilitychange', () => { if (document.hidden) put(); });
  setNavFor(t => t === 'exam' ? X?.from || 'subjects' : t);
  const box = $('xBox'), nav = document.querySelector('.nav');
  /* the clock sticks to the top of the window, below any bar stuck there */
  if (nav && 'ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--navh', topOffset() + 'px')).observe(nav);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !X) return;
    /* these redraw the card: keep keyboard focus on the button just used */
    const keep = ['tm', 'lm', 'xcf'].find(k => b.dataset[k] != null);
    if (keep) queueMicrotask(() => box.querySelector(`[data-${keep}="${b.dataset[keep]}"]`)?.focus({preventScroll:true}));
    if (b.dataset.tm) { S.prefs.timer = b.dataset.tm; putPrefs(); render(); }
    else if (b.dataset.xq) openQuestion(b.dataset.xq, X.from);
    else if (X.state === 'mark' && sheetClick(X, b, 'x', render, stillOn(X))) return;
    else if (b.dataset.xcf) { S.conf = {...S.conf, [X.q.topic]:+b.dataset.xcf}; putConf(); refresh(); render(); }
    else if (b.id === 'xStart') { X.state = 'write'; X.limit = timeFor(X.q.k, X.q.m, mode()); X.used = 0; render(); }
    else if (b.id === 'xOn') carryOn();
    else if (b.id === 'xBack' || b.id === 'xQuit' || b.id === 'xExit') leave();
    else if (b.id === 'xDone' || b.id === 'xMark') finish();
    else if (b.id === 'xMore') { X.over = true; pens(); $('xIn').focus(); tick(); }
    else if (b.id === 'xSave') save();
    else if (b.id === 'xRedo') { forget(X.q.id); X = {q:X.q, state:'intro', text:'', from:X.from}; render(); }
  });
  box.addEventListener('change', e => {
    if (X?.state === 'mark' && sheetChange(X, e.target, 'x', render)) keepAnswer(true);
  });
  box.addEventListener('input', e => { if (e.target.id === 'xIn' && X) { X.text = e.target.value; grow(e.target); } });
  box.addEventListener('keydown', e => { if (e.target.id === 'xIn' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(); } });
}
