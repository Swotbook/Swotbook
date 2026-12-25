/* Exam questions, one at a time: see the marks and the time allowed, start the clock, write your answer on paper or on the
   answer lines, then mark it against the mark scheme the way an examiner would.
   The question, the answer lines and the mark sheet are shared with mini mocks (js/views/mock.js). */
import { $, esc, T0, uid, topOffset, emit } from '../util.js';
import { SUBJ, topicRef } from '../course.js';
import { S, put, putPrefs, refresh, topicLabel } from '../store.js';
import { rate } from '../journey.js';
import { greened } from './goals.js';
import { go, setGuard, setNavFor } from '../router.js';
import { questionsFor, findQuestion, topicOf, placeOf, loadBank, timeFor, dur, clock, marksOf, suggest, scoreOf, levelAt, attemptsOf, ago, WEAK } from '../questions.js';
import { marksKept, missedBlock, lookPage, makeCard } from './lookback.js';
import { baselineIn } from '../paper.js';
import { confetti, reduced } from '../motion.js';
import { logTime } from './today.js';
import { openTopic } from './subjects.js';
import { nextButton } from './dayplan.js';
import { formulaeLink } from './formulae.js';
import { xpNow, gain, notice } from '../xp.js';
import { markAnswer, aiMsg, imgMax } from '../ai.js';
import { smaller } from '../tidyphoto.js';
import { sfx } from '../sound.js';
import { show, lines, passage } from '../maths.js';
import { typed } from '../typed.js';
import { common } from '../local.js';

/* X: the open question. state: intro → write → mark → done, or look: an attempt you've marked before (X.look), and with list,
   the ones to go through after it */
let X = null, ticker = 0, last = 0, kept = 0;
/* the clock counts while the page is awake: a gap of more than five minutes means the phone or laptop was asleep. If you're
   writing on paper it may well sleep while you work, so only a gap of an hour and a half means you've gone */
export const since = (t, paper) => { const s = (Date.now() - t) / 1000; return s > 0 && s < (paper ? 5400 : 300) ? s : 0; };

/* ---------- answers you've started ----------
   Kept in this browser until they're marked, so leaving a question, closing the page or a phone dropping the tab never
   loses one: {question: {topic, text, used, limit, up, over, state:'write' | 'mark', ticks, level, lmark, ai, paper, read, part, at,
   open}}. paper: you're writing it on paper. read: the text is what Claude read in a photo of it. open: it was still on screen
   when the page went away */
const LS = 'swotbook-answers', KEEP = 12;
const D = common(LS), drafts = () => { const d = D.get(); return d && typeof d === 'object' ? d : {}; };
const saveD = d => D.set(Object.fromEntries(Object.entries(d).sort((a, b) => b[1].at - a[1].at).slice(0, KEEP)));
const forget = id => { const {[id]:gone, ...d} = drafts(); if (gone) saveD(d); };
function keepAnswer(open) {
  if (!X || (X.state !== 'write' && X.state !== 'mark')) return false;
  if (X.state === 'write') count();
  if (!X.text.trim() && !(X.paper ? X.used >= 20 || X.state === 'mark' : X.state === 'mark' && (X.ticks.some(Boolean) || X.level != null))) { forget(X.q.id); return false; }   // nothing written, nothing marked
  const {q, text, used, limit, up, over, state, ticks, level, lmark, ai, paper, read, part} = X;
  saveD({...drafts(), [q.id]:{topic:q.topic, text, used, limit, up, over, state, ticks, level, lmark, ai, paper, read, part, at:Date.now(), open, from:X.from}}); kept = Date.now(); return true;
}
export const started = id => drafts()[id] || null;
/* the answer you started most recently, for a reminder: null when there isn't one from the last week */
export const lastStarted = () => { const [id, d] = Object.entries(drafts()).sort((a, b) => b[1].at - a[1].at)[0] || []; return d && Date.now() - d.at < 6048e5 && topicOf(id) ? {id, ...d} : null; };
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

/* ---------- on paper, or typed ----------
   You choose for each subject and it's kept (S.prefs.paper = {ma:true}). Maths starts on paper: that's how it's done in the
   exam, and working is slow to type. The question and the clock stay on screen, so the screen is kept awake */
export const onPaper = k => S.prefs.paper?.[k] ?? k === 'ma';
export const setPaper = (k, on) => { S.prefs.paper = {...S.prefs.paper, [k]:!!on}; putPrefs(); };
export const paperSeg = k => `<div class="seg" role="group" aria-label="Where you’ll answer">${[[1, 'On paper'], ['', 'Type it']].map(([v, l]) => `<button type="button" data-pap="${v}" aria-pressed="${onPaper(k) === !!v}">${l}</button>`).join('')}</div>`;
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 1-4.6L16.1 4.3a1.8 1.8 0 0 1 2.6 0l1 1a1.8 1.8 0 0 1 0 2.6L8.6 19z"/><path d="m14 6.4 3.6 3.6"/></svg>';
/* where the answer goes, and the way to change your mind part way through */
export const answerArea = (id, q, paper) => paper ? `<div class="onpaper">${PEN}<p><b>Write your answer on paper</b><span>${q.k === 'ma' || q.k === 'ph' ? 'Show every step. ' : ''}The question and the clock stay here.</span></p></div>` : symbols(q.k) + answerLines(id, q.m);
export const swapLink = paper => `<button type="button" class="lk" data-swap>${paper ? 'Type it instead' : 'Do it on paper instead'}</button>`;
let lit = null, want = false;
async function light() {
  if (!want || lit || document.hidden || !navigator.wakeLock) return;
  try { const l = lit = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (lit === l) lit = null; }); if (!want) l.release(); } catch (e) { lit = null; }
}
export function awake(on) { want = !!on; if (want) light(); else if (lit) { lit.release().catch(() => {}); lit = null; } }
document.addEventListener('visibilitychange', light);   // the browser lets go of it when you look at something else

/* keys for symbols a keyboard hasn't got: [what it types, what it shows, its name]. What you type is set like a printed paper
   when you mark it (js/maths.js) */
const SYM = {
  ma:[['²', 'x²', 'Squared'], ['³', 'x³', 'Cubed'], ['^', 'xⁿ', 'To the power of'], ['√()', '√', 'Square root'], ['π', 'π', 'Pi'], ['θ', 'θ', 'Theta'], ['±', '±', 'Plus or minus'], ['×', '×', 'Times'], ['÷', '÷', 'Divided by'], ['≤', '≤', 'At most'], ['≥', '≥', 'At least'], ['≠', '≠', 'Not equal to'], ['∫', '∫', 'Integral'], ['Σ', 'Σ', 'Sum'], ['⇒', '⇒', 'So']],
  ph:[['²', 'x²', 'Squared'], ['³', 'x³', 'Cubed'], ['^', 'xⁿ', 'To the power of'], ['⁻¹', 'x⁻¹', 'To the power of minus one'], ['√()', '√', 'Square root'], ['×', '×', 'Times'], ['±', '±', 'Plus or minus'], ['°', '°', 'Degrees'], ['Δ', 'Δ', 'Change in'], ['λ', 'λ', 'Lambda'], ['θ', 'θ', 'Theta'], ['ω', 'ω', 'Omega'], ['π', 'π', 'Pi'], ['μ', 'μ', 'Micro'], ['Ω', 'Ω', 'Ohms'], ['→', '→', 'Arrow']],
  ch:[['→', '→', 'Arrow'], ['⇌', '⇌', 'Reversible'], ['₂', 'H₂', 'Small two below'], ['₃', 'H₃', 'Small three below'], ['₄', 'H₄', 'Small four below'], ['⁺', 'H⁺', 'Plus charge'], ['⁻', 'H⁻', 'Minus charge'], ['²⁺', 'M²⁺', 'Two plus charge'], ['²⁻', 'X²⁻', 'Two minus charge'], ['Δ', 'Δ', 'Change in'], ['°', '°', 'Degrees'], ['×', '×', 'Times'], ['^', 'xⁿ', 'To the power of'], ['⁻¹', 'x⁻¹', 'To the power of minus one']],
};
const symbols = k => SYM[k] ? `<div class="symk" role="group" aria-label="Symbols">${SYM[k].map(([v, l, n]) => `<button type="button" data-sym="${v}" aria-label="${n}" title="${n}">${l}</button>`).join('')}</div>` : '';
/* it goes in where the cursor is, or round what's selected for a root */
export function symbolKey(v, ta) {
  if (!ta || ta.readOnly) return; ta.focus({preventScroll:true});
  const root = v === '√()', sel = root ? ta.value.slice(ta.selectionStart, ta.selectionEnd) : '', t = root ? `√(${sel})` : v;
  if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', {bubbles:true})); }
  if (root && !sel) ta.selectionStart = ta.selectionEnd = ta.selectionEnd - 1;
}
/* a tap on one leaves the cursor (and a phone's keyboard) where it was */
export const holdFocus = box => box.addEventListener('mousedown', e => { if (e.target.closest('[data-sym]')) e.preventDefault(); });

/* ---------- the mark sheet: your answer beside its mark scheme ----------
   o: {q, text, paper, sugg (points your wording seems to make), ticks, level, lmark, ai, aiMsg, aiBusy, pics (photos of an
   answer on paper: [{f, url}]), read (the text is what Claude read in them), part (what you'd typed before you went to paper),
   whole (its number in a mini mock, where the photos are of the whole paper), wait (Claude is marking all of that paper)}
   p: what its ids start with */
export function startSheet(o) { o.sugg = suggest(o.q, o.text); o.ticks = [...o.sugg]; o.level = null; o.lmark = null; return o; }
export const scoreNow = o => scoreOf(o.q, o.ticks, o.lmark);
export const canSave = o => !o.q.lv || o.lmark != null;   // an extended answer needs its level first
const aiRow = (o, p, more = '') => `<div class="xai ai-only"><button type="button" class="${o.pics?.length && !o.whole && !o.ai && !o.aiBusy ? '' : 'ghost'}" id="${p}AI">${o.aiBusy ? 'Stop' : o.ai ? 'Mark again with Claude' : 'Mark it with Claude'}</button>${more}<span class="note" role="status">${esc(o.aiMsg || '')}</span></div>`;
/* photos of an answer on paper, for Claude to read and mark (Claude copy only). They're never saved */
export const thumbs = (P, off) => P.length ? `<ul class="mk-pics">${P.map((x, i) => `<li><img src="${x.url}" alt="Photo ${i + 1} of your answer"><button type="button" class="mk-rm" data-phx="${i}" aria-label="Remove photo ${i + 1}" ${off ? 'disabled' : ''}>×</button></li>`).join('')}</ul>` : '';
export const photoButton = (label, P, off) => P.length < imgMax ? `<label class="filebtn">${P.length ? 'Add another photo' : label}<input type="file" data-ph accept="image/*" multiple ${off ? 'disabled' : ''}></label>` : '';
export const addPhotos = (P, input) => {
  const L = [...input.files].filter(f => /^image\//.test(f.type) || /\.(?:jpe?g|png|webp|heic|heif)$/i.test(f.name)).slice(0, Math.max(0, imgMax - P.length)); input.value = '';
  P.push(...L.map(f => ({f, url:URL.createObjectURL(f)}))); return L.length;
};
export const dropPhotos = P => { for (const x of (P || []).splice(0)) URL.revokeObjectURL(x.url); };
const photos = (o, p) => { const P = o.pics || [], n = P.length; return `<div class="xph ai-img-only">${thumbs(P, o.aiBusy)}${n ? aiRow(o, p, photoButton('', P, o.aiBusy)) : photoButton('Add a photo of it', P) + '<p class="note">Claude reads your writing and marks it. The photo isn’t kept.</p>'}</div>`; };
export function markSheet(o, p, note) {
  const q = o.q, lv = q.lv, total = q.ms.reduce((a, x) => a + marksOf(x[0]), 0), text = o.text.trim(), pics = o.pics?.length;
  const claude = !o.wait && (o.whole ? text || pics : text && !pics && (!o.paper || o.read));   // the button is beside your photos when there are some
  return `<div class="mgrid">
        <section><h4>Your answer${note ? `<small>${note}</small>` : ''}</h4>
          ${o.read ? '<p class="note">This is what Claude read. If it got something wrong, change the ticks.</p>' : o.paper ? `<p class="onp">It’s on paper. Have it next to you while you mark.</p>${text ? '<p class="note">You typed this part:</p>' : ''}` : text ? '' : '<p class="onp">You didn’t type anything for this one.</p>'}
          ${text ? `<div class="yourans">${typed(o.text, q.k)}</div>` : ''}
          ${o.whole || (text && !o.read && !o.paper) ? '' : photos(o, p)}</section>
        <section><h4>Mark scheme</h4>
          ${claude ? aiRow(o, p) : ''}
          <p class="note mnote">${lv ? 'Tick what your answer covered, then choose the level that fits it best.' : o.ai ? '' : o.paper ? 'Tick each point you made.' : text ? 'Ticked points are where your answer seems to match. Check every point the way an examiner would: you decide.' : 'Did it on paper? Tick each point you made.'}${!lv && total > q.m ? ` Up to ${plural(q.m, 'mark')} from these.` : ''}</p>
          <ul class="ms" style="--n:${Math.max(...q.ms.map(x => String(x[0]).length))}">${q.ms.map((x, i) => `<li class="${o.sugg[i] ? 'spot' : ''}"><label><input type="checkbox" data-pt="${i}" ${o.ticks[i] ? 'checked' : ''}><span class="code">${esc(x[0])}</span><span>${lines(x[1], q.k)}${o.ai?.why[i] ? `<small class="aiwhy">Claude: ${show(o.ai.why[i], q.k)}</small>` : ''}</span>${o.sugg[i] ? '<em>spotted</em>' : ''}</label></li>`).join('')}</ul>
          ${lv ? levels(o, p) : ''}
          ${o.ai?.feedback ? `<p class="aifb"><b>Claude’s feedback.</b> ${lines(o.ai.feedback, q.k)}</p>` : ''}
          <div class="total"><span>Your mark</span><b id="${p}Score">${scoreNow(o)}</b><span>out of ${q.m}</span></div>
          ${q.model ? `<details class="model"><summary>Model answer</summary>${passage(q.model, q.k)}</details>` : ''}
          ${q.tip ? `<p class="tip"><b>Examiner’s tip.</b> ${show(q.tip, q.k)}</p>` : ''}
        </section>
      </div>`;
}
/* a button or a tick box on the sheet. True if it was the sheet's; draw() redraws it, on() says it's still on screen */
export function sheetClick(o, b, p, draw, on) {
  if (b.dataset.lm) { o.lmark = +b.dataset.lm; draw(); return true; }
  if (b.id === p + 'AI') { aiMark(o, draw, on); return true; }
  if (b.dataset.phx != null && !o.whole) { dropPhotos(o.pics.splice(+b.dataset.phx, 1)); draw(); sfx('off'); return true; }
  return false;
}
export function sheetChange(o, t, p, draw) {
  if (t.dataset.ph != null) { if (addPhotos(o.pics ||= [], t)) { o.aiMsg = ''; draw(); const b = $(p + 'AI'); b?.focus({preventScroll:true}); b?.scrollIntoView({block:'nearest'}); } return true; }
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
  if (X) { keepAnswer(); dropPhotos(X.pics); }
  stop(); X = {q, state:'intro', text:'', from:back};
  go('exam'); if (on && started(qid)) carryOn(); else render();
}
/* an answer you've already marked, beside its mark scheme. list: attempts to go through one after another (a mini mock's) */
export async function openAnswer(id, from, list = []) {
  const a = S.exq.find(x => x.id === id), r = a && topicRef(a.topic); if (!r) return;
  await loadBank(r.k);
  const q = findQuestion(a.q); if (!q) return;
  if (X) { keepAnswer(); dropPhotos(X.pics); }
  stopAI(); stop(); X = {q, state:'look', look:a, list, text:'', from:from || X?.from || 'questions'};
  go('exam'); render(); toTop();
}
/* back to where you left it: the clock starts again from the time you'd used */
function carryOn() {
  const d = started(X.q.id); if (!d) return render();
  Object.assign(X, {text:d.text, paper:d.paper, used:+d.used || 0, limit:d.limit, up:d.up, over:d.over, warned:!!d.limit && d.limit - d.used <= 60});
  if (d.state === 'mark') { startSheet(X); if (d.ticks?.length === X.ticks.length) X.ticks = d.ticks; X.level = levelAt(X.q, d.lmark); X.lmark = X.level == null ? null : d.lmark; X.ai = d.ai; X.read = d.read; X.part = d.part; X.spent = Math.round(X.used); if (d.read) X.sugg = X.sugg.map(() => false); }
  X.state = d.state; render();
}
const place = () => { const list = questionsFor(X.q.topic), i = list.findIndex(x => x.id === X.q.id); return {n:i + 1, of:list.length, next:list[i + 1] || null}; };

function render() {
  const q = X.q, {n, of, next} = place(), box = $('xBox');
  box.style.setProperty('--c', `var(--${q.k})`);
  const chip = `<p class="xchip"><span class="sw"></span><span>${esc(SUBJ[q.k].name)} · ${esc(placeOf(q))}\u00a0· question ${n} of ${of}${q.src ? '\u00a0· ' + esc(q.src) : ''}</span>${X.state === 'write' ? formulaeLink(q.topic) : ''}</p>`;
  const qhead = questionHead(n, q.m), qbody = questionBody(q);
  awake(X.state === 'write' && X.paper);

  if (X.state === 'intro' && started(q.id)) {
    const d = started(q.id), n = words(d.text), left = d.limit ? d.limit - d.used : 0;
    box.innerHTML = `${chip}<article class="paper xintro">
      <h2>You’ve started this one</h2>
      <p>${d.state === 'mark' ? 'You’ve written your answer. All that’s left is to mark it.' : `${d.paper ? `You were writing it on paper` : `Your answer is saved: ${plural(n, 'word')} so far`}${d.limit ? left >= 1 ? `, with ${dur(Math.round(left))} left` : ', and the time’s up' : ''}.`}</p>
      <div class="row"><button type="button" class="big-btn" id="xOn">Carry on</button><button type="button" class="ghost" id="xRedo">Start again</button><button type="button" class="ghost" id="xBack">${backLabel()}</button></div>
    </article>`;
    $('xOn').focus({preventScroll:true});
  } else if (X.state === 'intro') {
    const t = timeFor(q.k, q.m, mode()), was = attemptsOf(q.id).reduce((a, b) => !a || b.at > a.at ? b : a, null);
    box.innerHTML = `${chip}<article class="paper xintro">
      <h2>${plural(q.m, 'mark')}, ${t ? dur(t) : 'no time limit'}</h2>
      <p>${t ? 'That’s about the pace of the real papers. The question appears and the clock starts when you press Start. Then you mark your answer against the mark scheme.' : 'No clock this time. The question appears when you press Start. Take as long as you need, then mark your answer against the mark scheme.'}</p>
      ${was ? `<p class="xwas">You got <b>${was.s} out of ${was.m}</b> ${ago(was.d)}. <button type="button" class="lk" data-look="${esc(was.id)}">See your answer</button></p>` : ''}
      <div class="xset">${timerSeg()}${paperSeg(q.k)}</div>
      <ul class="xtips">${q.k === 'ma' ? '<li>Show your working: most of the marks are for method.</li>' : '<li>Use the key terms, and make a separate point for each mark.</li>'}${onPaper(q.k) ? '<li class="ai-img-only">Take a photo of it afterwards and Claude can mark it.</li>' : ''}</ul>
      <div class="row"><button type="button" class="big-btn" id="xStart">Start</button><button type="button" class="ghost" id="xBack">${backLabel()}</button></div>
    </article>`;
    $('xStart').focus({preventScroll:true});
  } else if (X.state === 'write') {
    box.innerHTML = `${chip}<div class="xbar"><div class="xtrack" aria-hidden="true"><i id="xTrack"></i></div><div class="clock" role="timer" id="xClock"></div></div>
      <article class="paper">${qhead}${qbody}
        <div id="xPens"></div>
        ${answerArea('xIn', q, X.paper)}
        <div class="row xfoot"><button type="button" id="xDone">Finish and mark</button><button type="button" class="ghost" id="xQuit">Leave</button>${X.paper ? '' : '<span class="note kbd">Ctrl + Enter also finishes.</span>'}${swapLink(X.paper)}</div>
      </article><p class="sr" aria-live="polite" id="xLive"></p>`;
    const ta = $('xIn'); if (ta) { ta.value = X.text; ruled(ta); } if (X.up) pens(); if (ta && (!X.up || X.over)) ta.focus({preventScroll:true});
    stop(); last = Date.now(); tick(); ticker = setInterval(tick, 250);
  } else if (X.state === 'mark') {
    const over = X.limit && X.spent > X.limit ? X.spent - X.limit : 0;
    box.innerHTML = `${chip}<article class="paper">${qhead}${qbody}
      ${markSheet(X, 'x', dur(X.spent) + (X.limit ? (over ? `, ${dur(over)} over time` : ', in time') : ', untimed'))}
      <div class="row xfoot"><button type="button" id="xSave" ${canSave(X) ? '' : 'disabled'}>Save mark</button><button type="button" class="ghost" id="xRedo">Try again</button><button type="button" class="ghost" id="xExit">Leave</button></div>
    </article>`;
  } else if (X.state === 'look') {
    const a = X.look, after = X.list?.[X.list.indexOf(a.id) + 1];
    box.innerHTML = chip + lookPage(q, a, {head:qhead + qbody, foot:`${X.saved ? '<button type="button" id="xMarkB">Back to your mark</button>' : after ? `<button type="button" data-next="${esc(after)}">Next answer</button>` : ''}
      <button type="button" class="${X.saved || after ? 'ghost' : ''}" data-xq="${esc(q.id)}">Try it again</button>${X.saved ? '' : `<button type="button" class="ghost" id="xBack">${backLabel()}</button>`}`});
    $('xLook').focus({preventScroll:true});
  } else {
    const a = X.saved, pct = Math.round(a.s / a.m * 100), tries = attemptsOf(q.id).length;
    const sug = pct < 40 ? 1 : pct < 70 ? 2 : 3, cur = S.conf[q.topic] || 0, home = X.from === 'today', on = home ? nextButton() : '', go1 = on.startsWith('<button');
    box.innerHTML = `${chip}<article class="paper xdone">
      <div class="xres"><span class="big" id="xBig">${a.s}/${a.m}</span><span class="pct">${pct}%</span></div>
      <p class="meta">${dur(a.t)}${a.lim ? (a.o ? `, ${dur(a.o)} over time` : ', in time') : ', untimed'} · ${tries > 1 ? `attempt ${tries}` : 'first attempt'}</p>
      ${missedBlock(q, a)}
      <div class="block"><h4>How confident are you on ${esc(topicLabel(q.topic))} now?</h4>
        <div class="conf" role="group" aria-label="Confidence">${[[1, 'Red', 'r1'], [2, 'Amber', 'r2'], [3, 'Green', 'r3']].map(([v, l, c]) => `<button type="button" data-xcf="${v}" aria-pressed="${cur === v}"><span class="dot ${c}"></span>${l}</button>`).join('')}</div>${cur === sug ? '' : `<p class="note">This mark suggests ${['', 'red', 'amber', 'green'][sug]}.</p>`}</div>
      ${on}<div class="row">${next ? `<button type="button" class="${home || go1 ? 'ghost' : ''}" data-xq="${esc(next.id)}">${home ? 'Another question' : 'Next question'}</button>` : ''}<button type="button" class="${(next && !home) || go1 ? 'ghost' : ''}" id="xBack">${backLabel()}</button></div>
      <p class="xmore">${a.s / a.m < WEAK ? 'This question comes round again in a few days. ' : ''}<button type="button" class="lk" data-look="${esc(a.id)}">See your answer and the mark scheme</button></p>
    </article>`;
    if (pct >= 80 && !X.cheered) { X.cheered = true; confetti($('xBig'), 16); }
  }
}
const range = (a, b) => Array.from({length:b - a + 1}, (_, i) => a + i);
function levels(o, p) {
  const q = o.q, L = o.level;
  return `<fieldset class="levels"><legend>Level</legend>${q.lv.map(([name, lo, hi, d], i) => `<label class="lvl"><input type="radio" name="${p}lv" value="${i}" ${L === i ? 'checked' : ''}><b>${esc(name)}: ${lo}–${hi} marks</b><span>${show(d)}</span></label>`).join('')}
    <label class="lvl"><input type="radio" name="${p}lv" value="-1" ${L === -1 ? 'checked' : ''}><b>0 marks</b><span>Nothing that answers the question.</span></label></fieldset>
    ${L != null && L >= 0 ? `<p class="note">Mark within ${esc(q.lv[L][0])}</p><div class="seg" role="group" aria-label="Mark within the level">${range(q.lv[L][1], q.lv[L][2]).map(v => `<button type="button" data-lm="${v}" aria-pressed="${o.lmark === v}">${v}</button>`).join('')}</div>` : ''}`;
}

/* ---------- the clock ---------- */
const count = () => { X.used += since(last, X.paper); last = Date.now(); };
function tick() {
  if (!X || X.state !== 'write') return stop();
  const el = $('xClock'); if (!el) return;
  count(); if (Date.now() - kept > 5000 && (X.text.trim() || X.paper)) keepAnswer(true);
  const used = X.used, lim = X.limit;
  if (!lim) { el.textContent = clock(used); return; }
  const left = lim - used;
  $('xTrack').style.setProperty('--k', Math.min(1, used / lim));
  if (left > 0) {
    el.textContent = clock(Math.ceil(left)); el.dataset.st = left <= Math.min(60, lim * .2) ? 'low' : '';
    if (!X.warned && left <= 60 && lim > 120) { X.warned = true; $('xLive').textContent = 'One minute left.'; sfx('soon'); }
  } else if (!X.up) timeUp();
  else { el.textContent = X.over ? '+' + clock(-left) : '0:00'; el.dataset.st = 'over'; }
}
/* time's up: pens down, until you choose to carry on */
function pens() {
  if ($('xIn')) $('xIn').readOnly = !X.over;
  $('xPens').innerHTML = X.over ? '<p class="note overnote">Writing on in overtime. Your result will show how far over you went.</p>'
    : `<div class="pens" role="alert"><span>Time’s up. Pens down.</span><div class="row"><button type="button" id="xMark">Mark my answer</button><button type="button" class="ghost" id="xMore">Keep writing</button></div></div>`;
}
function timeUp() {
  X.up = true; if ($('xIn')) X.text = $('xIn').value; pens(); sfx('bell');
  $('xClock').textContent = '0:00'; $('xClock').dataset.st = 'over';
  $('xMark').focus({preventScroll:true});
  /* make sure pens down is seen, even when writing further down the page */
  const r = $('xPens').getBoundingClientRect();
  if (r.top < navH() + 60 || r.bottom > innerHeight) $('xPens').scrollIntoView({block:'center', behavior:reduced() ? 'auto' : 'smooth'});
}
function finish() {
  if (!X || X.state !== 'write') return;
  if ($('xIn')) X.text = $('xIn').value; count(); X.spent = Math.round(X.used); stop();
  startSheet(X); X.state = 'mark'; keepAnswer(true); render(); toTop(); sfx('flip');
}
/* Mark it with Claude (Claude copy only): Claude ticks the points it would credit, with a reason for each, and picks a level
   for extended answers. From photos it copies out what you wrote first. You still decide: everything stays editable */
export async function claudeMarks(o, signal) {
  const q = o.q, P = (o.pics || []).slice(0, imgMax), images = P.length ? await Promise.all(P.map(p => p.small ||= smaller(p.f))) : null;
  const r = await markAnswer({subject:SUBJ[q.k]?.name || '', q, answer:images && o.read ? o.part || '' : o.text, images, number:o.whole, signal});
  if (images) {
    const read = String(r?.read || '').trim(); if (!read) throw {code:'unread'};
    if (!o.read) o.part = o.text; o.text = read.slice(0, 4000); o.read = true; o.sugg = q.ms.map(() => false);
  }
  const why = [], ticks = q.ms.map(() => false);
  for (const p of Array.isArray(r?.points) ? r.points : []) { const i = +p?.i; if (Number.isInteger(i) && i >= 0 && i < q.ms.length) { ticks[i] = p.ok === true; why[i] = String(p.why || '').slice(0, 240); } }
  o.ticks = ticks; o.ai = {why, feedback:String(r?.feedback || '').slice(0, 900)};
  const L = Number(r?.level);
  if (q.lv && Number.isInteger(L) && L >= -1 && L < q.lv.length) { o.level = L; const [lo, hi] = L < 0 ? [0, 0] : [q.lv[L][1], q.lv[L][2]]; o.lmark = Math.min(hi, Math.max(lo, Math.round(Number(r.mark) || lo))); }
}
export const markMsg = (e, o) => e?.code === 'unread' && o?.whole ? `Claude couldn’t find your answer to question ${o.whole} in the photos.` : aiMsg(e);
let ctl = null;
export const stopAI = () => ctl?.abort();
async function aiMark(o, draw, on) {
  if (ctl) { ctl.abort(); return; }
  const c = ctl = new AbortController();
  o.aiBusy = true; o.aiMsg = `Claude is ${o.pics?.length ? 'reading your writing and marking it' : 'marking your answer'}. This can take a minute.`; draw();
  try {
    await claudeMarks(o, c.signal);
    o.aiMsg = 'Claude has ticked the points it would give. You decide: change anything you disagree with.';
  } catch (e) { o.aiMsg = markMsg(e, o); }
  finally { if (ctl === c) ctl = null; o.aiBusy = false; if (on()) draw(); }
}
function save() {
  const q = X.q, s = scoreNow(X);
  const a = {id:uid(), q:q.id, topic:q.topic, k:q.k, d:T0(), at:Date.now(), s, m:q.m, t:X.spent, lim:X.limit || 0, o:X.limit && X.spent > X.limit ? X.spent - X.limit : 0, a:X.text.slice(0, 4000), ...marksKept(X)};
  const b = xpNow(); S.exq.push(a); put('x-' + a.id, a); logTime({[a.topic]:a.t}, 'Exam questions', 'exam'); gain(b, $('xSave'));
  X.saved = a; X.state = 'done'; forget(q.id); refresh(); render(); toTop();
  if (a.m) emit('exam-marked', {pct:Math.round(a.s / a.m * 100)});
}
const redraw = () => { keepAnswer(true); render(); };   // your marks, or Claude's, are kept as they're made
const stillOn = me => () => X === me && X.state === 'mark';
const backLabel = () => ({subjects:'Back to topic', questions:'Back to questions', today:'Back to Today', plan:'Back to calendar', prep:'Back to getting ready', mock:'Back to your result'})[X.from] || 'Back';
function leave() { const t = X.q.topic, f = X.from; if (f === 'subjects') openTopic(t); go(f); }

export function initExam() {
  /* the exam pane only opens with a question; leaving one part way through keeps your answer for later */
  setGuard(t => {
    if (t === 'exam' && !X) return 'subjects';
    if (t !== 'exam' && X) {
      const {q, from} = X;
      stopAI(); if (keepAnswer()) notice(X.paper && !X.text ? 'Your place is saved for later.' : 'Your answer is saved for later.', () => openQuestion(q.id, from, true), 'Go back');
      stop(); awake(false); dropPhotos(X.pics); X = null;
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
    const keep = ['tm', 'pap', 'lm', 'xcf'].find(k => b.dataset[k] != null);
    if (keep) queueMicrotask(() => box.querySelector(`[data-${keep}="${b.dataset[keep]}"]`)?.focus({preventScroll:true}));
    if (b.dataset.tm) { S.prefs.timer = b.dataset.tm; putPrefs(); render(); }
    else if (b.dataset.pap != null) { setPaper(X.q.k, b.dataset.pap); render(); }
    else if (b.dataset.sym) symbolKey(b.dataset.sym, $('xIn'));
    else if (b.dataset.swap != null) { count(); if ($('xIn')) X.text = $('xIn').value; X.paper = !X.paper; render(); }
    else if (b.dataset.xq) openQuestion(b.dataset.xq, X.from);
    else if (b.dataset.look) { X.look = S.exq.find(a => a.id === b.dataset.look) || X.look; X.state = 'look'; render(); toTop(); }
    else if (b.dataset.next) openAnswer(b.dataset.next, X.from, X.list);
    else if (b.dataset.mkcard != null) makeCard(X.q, X.look && X.state === 'look' ? X.look : X.saved, () => { if (X?.state === 'done' || X?.state === 'look') { const y = scrollY; render(); window.scrollTo(0, y); } });
    else if (b.id === 'xMarkB') { X.state = 'done'; render(); toTop(); }
    else if (X.state === 'mark' && sheetClick(X, b, 'x', redraw, stillOn(X))) return;
    else if (b.dataset.xcf) { const id = X.q.topic, v = +b.dataset.xcf, was = S.conf[id]; rate({[id]:v}); refresh(); render(); if (v === 3 && was !== 3) greened(id, box.querySelector('[data-xcf="3"]')); else sfx('tap'); }
    else if (b.id === 'xStart') { X.state = 'write'; X.paper = onPaper(X.q.k); X.limit = timeFor(X.q.k, X.q.m, mode()); X.used = 0; render(); toTop(); sfx('start'); }
    else if (b.id === 'xOn') carryOn();
    else if (b.id === 'xBack' || b.id === 'xQuit' || b.id === 'xExit') leave();
    else if (b.id === 'xDone' || b.id === 'xMark') finish();
    else if (b.id === 'xMore') { X.over = true; pens(); $('xIn')?.focus(); tick(); }
    else if (b.id === 'xSave') save();
    else if (b.id === 'xRedo') { forget(X.q.id); dropPhotos(X.pics); X = {q:X.q, state:'intro', text:'', from:X.from}; render(); }
  });
  holdFocus(box);
  box.addEventListener('change', e => {
    if (X?.state === 'mark' && sheetChange(X, e.target, 'x', redraw)) keepAnswer(true);
  });
  box.addEventListener('input', e => { if (e.target.id === 'xIn' && X) { X.text = e.target.value; grow(e.target); } });
  box.addEventListener('keydown', e => { if (e.target.id === 'xIn' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(); } });
}
