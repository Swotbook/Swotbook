/* Mini mock papers: several questions from the bank against one clock, like a short version of the real thing. You answer
   them in any order, then mark them one by one, then see where the marks went.
   M is the paper you're on: {k, name, ids, m, lim, state:'write' | 'mark', i, used, t:[seconds on each question],
   a:[answers], paper, up, over, sh:[mark sheets]}. paper: you're writing it on paper, and then seen:[questions you've finished
   with]. It's kept in this browser until it's marked, so leaving it or closing the page only pauses it. What's saved with the rest of your revision is each answer, as an ordinary attempt at that question, and
   the paper itself, as a round in S.qz: {id, d, at, g:'mock', k, name, s, m, t, lim, q:[[question, topic, mark, out of, seconds]]} */
import { $, esc, T0, uid, fmtDay, emit } from '../util.js';
import { SUBJ, KEYS, topicRef, splitByYear, yearNow, notYet } from '../course.js';
import { evName, evEnd } from '../events.js';
import { isTest, been } from '../prep.js';
import { S, putMany, putPrefs, refresh, topicLabel } from '../store.js';
import { go, setGuard, setNavFor } from '../router.js';
import { deck } from '../srs.js';
import { hasBank, loadBank, questionsFor, yours, findQuestion, bestOf, levelAt, timeFor, dur, clock } from '../questions.js';
import { marksKept } from './lookback.js';
import { openQuestion, openAnswer, plural, since, timerSeg, paperSeg, onPaper, setPaper, answerArea, swapLink, symbolKey, holdFocus, awake, toTop, questionHead, questionBody, ruled, grow, startSheet, markSheet, sheetClick, sheetChange, scoreNow, canSave, stopAI, claudeMarks, markMsg, thumbs, photoButton, addPhotos, dropPhotos } from './exam.js';
import { deckSteps } from './study.js';
import { openTopic } from './subjects.js';
import { unset, optionMenu } from './options.js';
import { formulaeLink } from './formulae.js';
import { logTime } from './today.js';
import { renderDay } from './dayplan.js';
import { confetti, reduced } from '../motion.js';
import { xpNow, gain, notice } from '../xp.js';
import { sfx } from '../sound.js';
import { common } from '../local.js';

const LS = 'swotbook-mock', SIZES = [20, 40, 60]; export const LEAST = 12;   // marks; a set of topics with fewer than LEAST can't make a paper
let M = null, qs = [], view = '', from = 'questions', ticker = 0, last = 0, kept = 0, R = null;   // view: '', 'set', 'paper' or 'result'
const O = {k:'', scope:'all', size:20};   // what you chose last
const P = common(LS); M = P.get();
const keep = open => { kept = Date.now(); if (M) { M.at = kept; M.open = !!open; } P.set(M); };
/* one you've carried on with, finished or thrown away in another tab */
const fresh = () => { if (P.get() === M) return false; M = P.get(); return true; };
const mode = () => S.prefs.timer || 'on', box = () => $('mmBox');
const sum = (L, f) => L.reduce((a, x) => a + f(x), 0), marks = L => sum(L, q => q.m);
/* the whole minutes allowed for m marks */
const limit = (k, m) => Math.ceil(timeFor(k, m, mode()) / 60) * 60;
const mins = s => { const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') || '0 min'; };
const paperName = x => `${SUBJ[x.k]?.name || ''} mini mock${x.name ? ` · ${x.name}` : ''}`;

/* the paper you've started, for a reminder on Questions and Today: null when there isn't one.
   open: it was still on screen when the page went away */
export function mockOn() {
  if (view !== 'paper') fresh();
  if (!M || !KEYS.includes(M.k)) return null;
  const left = M.lim ? Math.max(0, M.lim - M.used) : 0, mark = M.state === 'mark';
  return {k:M.k, name:SUBJ[M.k].name, text:`${mark ? 'Marking question' : 'Question'} ${M.i + 1} of ${M.ids.length}`, time:mark || !M.lim ? '' : left ? `${mins(Math.max(60, left))} left` : 'time’s up',
    m:mark ? M.ids.length - M.i : left ? Math.max(1, Math.round(left / 60)) : 5, open:M.open, at:M.at};
}

/* ---------- choosing the questions ---------- */
/* the papers you can ask for. Maths goes by Pure, Statistics and Mechanics, as pure questions come up on several papers.
   wide: a paper that can ask about anything, so it draws on the whole course, but mostly on its own topics */
const papers = k => splitByYear(k) ? [...new Set(SUBJ[k].papers.map(p => p.s))].map(name => ({name, ids:SUBJ[k].papers.filter(p => p.s === name).flatMap(p => p.ids)}))
  : SUBJ[k].papers.map(p => ({name:p.p, ids:p.ids, wide:/\b(any topic|all topics|all modules)\b/i.test(p.p + ' ' + p.d)}));
/* what a paper can cover: the whole course, topics you've started, your weak ones, what a test you've got coming is on, one paper or one year. Topics you've
   said you haven't learned yet are left out, unless you ask for the paper they're on. In Year 1, so are Year 2's, unless
   you ask for both years */
function scopes(k) {
  const all = SUBJ[k].papers.flatMap(p => p.ids.flatMap(id => questionsFor(id))).filter(yours), tried = new Set(S.exq.map(a => a.topic));
  const known = all.filter(q => S.conf[q.topic] || !notYet(q.topic)), begun = {}, has = id => begun[id] ??= !!S.conf[id] || tried.has(id) || deck(id).cards.some(c => S.srs[c.id]);
  const split = splitByYear(k), y1 = split && yearNow() === 1, fits = y1 ? known : all;
  const L = [['all', y1 ? 'All of Year 1' : 'Whole course', known, null, known.every(q => has(q.topic))], ['mine', 'Topics I’ve started', known.filter(q => has(q.topic))], ['weak', 'My red and amber topics', known.filter(q => S.conf[q.topic] === 1 || S.conf[q.topic] === 2)]];
  if (split && !y1) for (const y of [1, 2]) L.push(['y' + y, `Year ${y}`, all.filter(q => topicRef(q.topic).y === y)]);
  for (const v of S.ev) if (isTest(v) && v.k === k && v.tp?.length && !been(evEnd(v), v.at || v.s)) L.push(['t' + v.id, 'What’s on your ' + evName(v), all.filter(q => v.tp.includes(q.topic))]);
  papers(k).forEach((p, i) => { const own = fits.filter(q => p.ids.includes(q.topic)); if (own.length) L.push(['p' + i, p.name, p.wide ? [...new Set([...known, ...own])] : own, p.wide ? p.ids : null]); });
  if (y1) L.push(['y', 'Year 1 and Year 2', all]);
  return L.filter(([id, , q]) => id === 'all' || (marks(q) >= LEAST && (!['mine', 'weak'].includes(id) || q.length < known.length))).map(([id, name, list, own, mine]) => ({id, name, list, own, m:marks(list), mine:mine || id === 'mine'}));
}
/* one for the weekend: 20 marks on the topics you've started, or null if you haven't started enough of them. Its questions must be loaded */
export function mockFor(k) { const sc = scopes(k).find(x => x.mine), n = SIZES[0]; return sc && marks(usable(sc.list, n)) >= n ? {scope:sc.id, n, m:Math.round(limit(k, n) / 60)} : null; }
/* no single question takes more than about four fifths of a paper */
const usable = (list, want) => list.filter(q => q.m <= Math.max(want * .8, 4));
/* questions adding up to about the marks you asked for: spread over topics, mostly ones you haven't tried or didn't do well
   on, and not all long answers. It draws a few papers and keeps the best, then puts the short questions first */
function build({list, own}, want) {
  const w = new Map(list.map(q => { const b = bestOf(q.id); return [q, (b ? b.s / b.m < .6 ? 2 : .5 : 3) * ({1:1.6, 2:1.3}[S.conf[q.topic]] || 1) * (own?.includes(q.topic) ? 4 : 1)]; }));
  if (want >= marks(list) - 2) return [...list].sort((a, b) => a.m - b.m);
  const pool = usable(list, want), long = pool.some(q => q.m >= 12); let best = null;
  for (let go = 0; go < 60; go++) {
    const order = pool.map(q => [Math.random() ** (1 / w.get(q)), q]).sort((a, b) => b[0] - a[0]).map(x => x[1]), out = [], per = {}; let m = 0, big = 0;
    for (let round = 1; round < 9 && m < want - 1; round++) for (const q of order) {
      if (m >= want - 1) break;
      if (out.includes(q) || (per[q.topic] || 0) >= round || m + q.m > want + 2 || (q.m >= 12 && big + q.m > want * .8)) continue;
      out.push(q); per[q.topic] = (per[q.topic] || 0) + 1; m += q.m; if (q.m >= 12) big += q.m;
    }
    const cost = Math.abs(want - m) * 3 + Math.max(0, out.length - Object.keys(per).length - 1) + (long && want >= 40 && !big ? 3 : 0);
    if (!best || cost < best.cost) best = {out, cost};
    if (cost <= 1) break;
  }
  return best.out.sort((a, b) => a.m - b.m);
}

/* ---------- setting one up ---------- */
export async function openMock(k, back = 'questions', scope) {
  from = back; if (scope) { O.scope = scope; O.size = SIZES[0]; } O.k = [k, O.k, ...KEYS].find(x => x && KEYS.includes(x) && hasBank(x)); if (!O.k) return;
  view = 'set'; go('mock'); renderSet(); box().querySelector('h2')?.focus({preventScroll:true});
}
async function renderSet() {
  const b = box(), k = O.k; b.style.setProperty('--c', `var(--${k})`);
  await loadBank(k); if (view !== 'set' || O.k !== k) return;
  const L = scopes(k), sc = L.find(x => x.id === O.scope) || L[0], on = mockOn(), subj = KEYS.filter(hasBank);
  const sizes = SIZES.filter(n => marks(usable(sc.list, n)) >= n); if (!sizes.length || (sizes.length < SIZES.length && sc.m > sizes.at(-1) + 5)) sizes.push(sc.m);   // a small set of topics: everything there is
  if (!sizes.includes(O.size)) O.size = sizes.filter(n => n <= O.size).at(-1) || sizes[0];
  const past = S.qz.filter(z => z.g === 'mock' && SUBJ[z.k]).sort((x, y) => y.at - x.at).slice(0, 4);
  b.innerHTML = `<div class="mm-top"><h2 tabindex="-1">Mini mock paper</h2><p class="note">Several questions against one clock, then you mark them.</p></div>
    ${on ? `<div class="panel carry"><p><b>You’re part way through one</b><span>${esc([on.name, on.text, on.time].filter(Boolean).join(' · '))}</span></p><div class="row"><button type="button" id="mmGo">Carry on</button><button type="button" class="ghost" id="mmBin">Throw it away</button></div></div>` : ''}
    <div class="panel mm-set">
      ${subj.length > 1 ? `<div class="lrow"><span class="lab">Subject</span><div class="seg fc-subj" role="group" aria-label="Subject">${subj.map(x => `<button type="button" data-mk="${x}" aria-pressed="${x === k}">${esc(SUBJ[x].name)}</button>`).join('')}</div></div>` : ''}
      <div class="lrow"><label class="lab" for="mmScope">Topics</label><select id="mmScope">${L.map(x => `<option value="${x.id}" ${x === sc ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      ${unset(k).map(o => `<div class="lrow"><span class="lab">${esc(o.t)}<small>Choose your option to include it</small></span>${optionMenu(o)}</div>`).join('')}
      <div class="lrow"><span class="lab">Length</span><div class="mm-size" role="group" aria-label="Length">${sizes.map(n => `<button type="button" data-ms="${n}" aria-pressed="${n === O.size}"><b>${n} marks</b><small>${mode() === 'off' ? 'no limit' : mins(limit(k, n))}</small></button>`).join('')}</div></div>
      <div class="lrow"><span class="lab">Timer</span>${timerSeg()}</div>
      <div class="lrow"><span class="lab">Answer</span>${paperSeg(k)}</div>
      <div class="row mm-start"><button type="button" class="big-btn" id="mmStart">Start${on ? ' a new one' : ''}</button><button type="button" class="ghost" id="mmBack">Back</button></div>
    </div>
    ${past.length ? `<section class="mm-past"><h3>Your mini mocks</h3><ul class="panel pg-l">${past.map(z => pastRow(z)).join('')}</ul></section>` : ''}`;
}
/* one finished paper in a list: also used on Progress */
export const pastRow = z => `<li><button type="button" class="mm-row" data-mz="${esc(z.id)}"><span class="sw" style="--c:var(--${esc(z.k)})"></span><span class="t"><b>${esc(SUBJ[z.k]?.name || '')}${z.name ? ` · ${esc(z.name)}` : ''}</b><small>${fmtDay(z.d)} · Mini mock</small></span><em>${z.s}/${z.m} <b>${Math.round(z.s / z.m * 100)}%</b></em></button></li>`;

function start() {
  const sc = scopes(O.k).find(x => x.id === O.scope) || scopes(O.k)[0], L = build(sc, O.size); if (!L.length) return;
  const m = marks(L), was = M; qs = L;
  stopAll(); dropPhotos(pics); allSaid = ''; M = {k:O.k, name:/^[py]/.test(sc.id) ? sc.name : '', ids:L.map(q => q.id), m, paper:onPaper(O.k), seen:[], lim:mode() === 'off' ? 0 : limit(O.k, m), state:'write', i:0, used:0, t:L.map(() => 0), a:L.map(() => ''), up:false, over:false, sh:null};
  keep(true); paper(); sfx('begin');
  if (was) notice('Your other paper was thrown away.', () => { M = was; keep(); resumeMock(); });
}
/* back to a paper you'd left. A question that's gone (you changed exam board, say) is dropped */
export async function resumeMock(back) {
  if (!M) return openMock('', back);
  if (back) from = back;
  await loadBank(M.k); qs = M.ids.map(findQuestion);
  if (qs.some(q => !q)) {
    const on = M.ids.map((_, i) => i).filter(i => qs[i]); for (const f of ['ids', 't', 'a', 'seen', 'sh']) if (M[f]) M[f] = on.map(i => M[f][i]);
    qs = on.map(i => qs[i]); M.m = marks(qs); M.i = Math.min(M.i, Math.max(0, qs.length - 1));
    if (!qs.length) { M = null; keep(); return openMock('', back); }
  }
  M.sh?.forEach((x, i) => {   // a mark scheme that has changed since
    const q = qs[i]; if (x.ticks.length !== q.ms.length) { const {ticks, sugg} = startSheet({q, text:M.a[i]}); Object.assign(x, {ticks, sugg, ai:undefined}); }
    x.level = levelAt(q, x.lmark); if (x.level == null) x.lmark = null;
  });
  paper();
}
function paper() { view = 'paper'; go('mock'); render(); toTop(box()); }

/* ---------- the clock ---------- */
function count() { const s = since(last, M.paper); last = Date.now(); M.used += s; M.t[M.i] += s; }
function run() { stop(); last = Date.now(); ticker = setInterval(tick, 250); tick(); }
const stop = () => { clearInterval(ticker); ticker = 0; };
function tick() {
  if (!M || M.state !== 'write' || view !== 'paper') return stop();
  count(); if (Date.now() - kept > 5000) keep(true);
  const el = $('mmClock'); if (!el) return;
  if (!M.lim) { el.textContent = clock(M.used); return; }
  const left = M.lim - M.used;
  $('mmTrack').style.setProperty('--k', Math.min(1, M.used / M.lim));
  if (left > 0) {
    el.textContent = clock(Math.ceil(left)); el.dataset.st = left <= Math.min(300, M.lim * .15) ? 'low' : '';
    if (!M.warned && left <= 300 && M.lim > 900) { M.warned = true; $('mmLive').textContent = 'Five minutes left.'; sfx('soon'); }
  } else { if (!M.up) { M.up = true; keep(true); pens(true); sfx('bell'); } el.textContent = M.over ? '+' + clock(-left) : '0:00'; el.dataset.st = 'over'; }
}
/* time's up: pens down, until you choose to carry on */
function pens(now) {
  if ($('mmIn')) $('mmIn').readOnly = !M.over; if (M.over) { $('mmPens').innerHTML = '<p class="note overnote">Writing on in overtime. Your result will show how far over you went.</p>'; return; }
  $('mmPens').innerHTML = `<div class="pens" role="alert"><span>Time’s up. Pens down.</span><div class="row"><button type="button" id="mmMark">Mark my paper</button><button type="button" class="ghost" id="mmMore">Keep writing</button></div></div>`;
  if (now) { $('mmMark').focus({preventScroll:true}); show(); }
}
/* make sure it's seen, even when writing further down the page */
const show = () => { const r = $('mmPens').getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) $('mmPens').scrollIntoView({block:'center', behavior:reduced() ? 'auto' : 'smooth'}); };

/* ---------- the paper ---------- */
const typed = i => !!M.a[i].trim();
/* one you've answered. On paper that's one you've said you've finished with; blank is one you never got to */
const did = i => typed(i) || !!(M.paper && M.seen?.[i]), blank = i => !did(i) && !(M.paper && M.t[i] >= 3);
const sheet = i => ({...M.sh[i], q:qs[i], text:M.a[i], paper:M.paper, pics, whole:i + 1, wait:!!all});
let cur = null, pics = [], all = null, allSaid = '';   // the mark sheet on screen · photos of the paper · Claude marking all of it: {ctl, n, done} · how that went
const score = i => scoreNow({...M.sh[i], q:qs[i]});
/* the next one still to mark after this, or the first of those before it: -1 when they're all done */
const rest = () => { const L = qs.map((_, i) => i).filter(i => i !== M.i && !M.sh[i].ok); return L.find(i => i > M.i) ?? L[0] ?? -1; };
function render(o) {
  const b = box(), i = M.i, q = qs[i], n = qs.length, end = i === n - 1, writing = M.state === 'write';
  b.style.setProperty('--c', `var(--${M.k})`); awake(writing && M.paper);
  const steps = `<div class="mm-steps" role="group" aria-label="Questions">${qs.map((x, j) => { const ok = writing ? did(j) : M.sh[j].ok; return `<button type="button" data-mi="${j}" class="${ok ? 'ok' : ''}"${j === i ? ' aria-current="step"' : ''} aria-label="Question ${j + 1}, ${plural(x.m, 'mark')}${ok ? writing ? ', answered' : ', marked' : ''}">${j + 1}</button>`; }).join('')}</div>`;
  const chip = `<p class="xchip"><span class="sw"></span><span>${esc(paperName(M))}${writing ? '' : ' · marking'}</span>${writing ? formulaeLink(M.k, true) : ''}</p>`, back = i ? '<button type="button" class="ghost" id="mmPrev">Back</button>' : '';
  if (writing) {
    b.innerHTML = `${chip}<div class="xbar"><div class="xtrack" aria-hidden="true"><i id="mmTrack"></i></div><div class="clock" role="timer" id="mmClock"></div></div>${steps}
      <article class="paper">${questionHead(i + 1, q.m)}${questionBody(q)}<div id="mmPens"></div>${answerArea('mmIn', q, M.paper)}<div id="mmAsk"></div>
        <div class="row xfoot"><button type="button" id="mmNext">${end ? 'Finish and mark' : 'Next question'}</button>${back}${M.paper ? '' : '<span class="note kbd">Ctrl + Enter moves on.</span>'}${swapLink(M.paper)}</div></article>
      <p class="mm-out">${end ? '' : '<button type="button" class="ghost x" id="mmEnd">Finish now</button>'}<button type="button" class="ghost x" id="mmPause">Save and leave</button></p><p class="sr" aria-live="polite" id="mmLive"></p>`;
    const ta = $('mmIn'); if (ta) { ta.value = M.a[i]; ruled(ta); } if (M.up) pens();
    run(); if (ta && (!M.up || M.over)) ta.focus({preventScroll:true});
  } else {
    stop(); cur = o || sheet(i);
    b.innerHTML = `${chip}${steps}<div id="mmAll">${allBox()}</div><article class="paper">${questionHead(i + 1, q.m)}${questionBody(q)}${markSheet(cur, 'mm', M.t[i] >= 5 ? dur(M.t[i]) : '')}
        <div class="row xfoot"><button type="button" id="mmNext" ${canSave(cur) ? '' : 'disabled'}>${rest() < 0 ? 'See your result' : 'Next answer'}</button>${back}</div></article>
      <p class="mm-out"><button type="button" class="ghost x" id="mmPause">Save and leave</button></p>`;
  }
}
/* the sheet you're on goes back into the paper after every change */
const store = ({q, text, paper, pics:_, whole, wait, aiBusy, aiMsg, ...x}, i, ok) => { M.a[i] = text; M.sh[i] = {...x, ok:ok || !!M.sh[i].ok}; };
const hold = ok => { store(cur, M.i, ok); keep(true); };
const drawSheet = () => { hold(); render(cur); };
function move(i) {
  if (i < 0 || i >= qs.length || i === M.i) return;
  if (M.state === 'write') count(); else { stopAI(); hold(); }
  M.i = i; keep(true); render(); toTop(box()); sfx(M.state === 'write' ? 'flip' : 'next');
}
/* finishing early with blanks: say which, with a way to the first */
function ask() {
  count(); const none = qs.map((_, i) => i).filter(blank); if (M.up || !none.length) return finish();
  const every = none.length === qs.length && !M.paper, one = none.length === 1, at = none.includes(M.i) ? M.i : none[0];
  $('mmAsk').innerHTML = `<div class="pens ask" role="alert"><span>${every ? 'Nothing’s typed yet. Did you do it on paper?' : M.paper ? `You haven’t got to ${one ? `question ${none[0] + 1}` : `${none.length} questions`} yet.` : one ? `Question ${none[0] + 1} is blank.` : `${none.length} questions are blank.`}</span><div class="row"><button type="button" id="mmMark">${every ? 'Yes, mark it' : 'Finish anyway'}</button><button type="button" class="ghost" id="mmGap" data-at="${at}">${at === M.i ? 'Keep writing' : `Go to question ${at + 1}`}</button></div></div>`;
  $('mmMark').focus({preventScroll:true}); if ($('mmAsk').getBoundingClientRect().bottom > innerHeight - 40) $('mmAsk').scrollIntoView({block:'center', behavior:reduced() ? 'auto' : 'smooth'});
}
function finish() {
  if (!M || M.state !== 'write') return;
  count(); stop(); if (!M.paper && qs.every((_, i) => !typed(i))) M.paper = true;   // nothing typed, and still they want to mark it: it's on paper
  M.sh = qs.map((q, i) => { const {q:_, text, ...x} = startSheet({q, text:M.a[i]}); if (q.lv && !text.trim() && blank(i)) { x.level = -1; x.lmark = 0; } return x; });
  M.state = 'mark'; M.i = 0; keep(true); render(); toTop(box()); sfx('flip');
}

/* ---------- Claude marks the whole paper (Claude copy only) ----------
   From what you typed, or photos of it on paper. It does two questions at a time while you check the ones it's finished,
   and carries on if you go and do something else */
const toMark = () => qs.map((_, i) => i).filter(i => !M.sh[i].ai && (M.paper ? pics.length : typed(i)));
function allBox() {
  const left = toMark().length, box = (ai, b, t, more) => `<div class="panel xall ${ai}"><p role="status"><b>${b}</b><span>${t}</span></p>${more}</div>`;
  if (all) return box('ai-only', 'Claude is marking your paper', all.done ? `${all.done} of ${all.n} done. Check them as they come.` : 'This can take a few minutes. You can start checking your answers.', '<button type="button" class="ghost" id="mmStop">Stop</button>');
  if (!left && M.sh.some(x => x.ai)) return box('ai-only', `Claude has marked it: ${sum(qs.map((_, i) => i), score)} out of ${M.m}`, 'Check each one. You decide: change anything you disagree with.', rest() < 0 ? '' : '<button type="button" class="ghost" id="mmRes">See your result</button>');
  const said = allSaid ? `<p class="note" role="status">${esc(allSaid)}</p>` : '', go = `<button type="button" ${pics.length ? '' : 'class="ghost"'} id="mmEvery">Mark ${M.sh.some(x => x.ai) ? 'the rest' : 'it all'} with Claude</button>`;
  if (M.paper) return box('ai-img-only', pics.length ? 'Photos of your paper' : 'Want Claude to mark it?', pics.length ? 'Add every page, then Claude marks each question.' : 'Take photos of your pages. They aren’t kept.', `${thumbs(pics)}<div class="row">${pics.length ? go : ''}${photoButton('Add photos', pics)}</div>${said}`);
  return left > 1 ? box('ai-only', 'Want Claude to mark it?', 'It marks every question, then you check them.', go + said) : '';
}
const drawAll = () => { if (view === 'paper' && M?.state === 'mark') { cur.wait = !!all; hold(); render(cur); } };
async function markAll() {
  const me = M, todo = toMark(), a = {ctl:new AbortController(), n:todo.length, done:0}, on = () => all === a && M === me, missed = [];
  stopAI(); all = a; allSaid = ''; drawAll();
  const work = async () => {
    for (let i; on() && (i = todo.shift()) != null;) {
      const o = i === M.i && view === 'paper' ? cur : sheet(i);
      try { await claudeMarks(o, a.ctl.signal); }
      catch (e) { if (!on()) return; if (e?.code !== 'unread') { allSaid = markMsg(e, o); todo.length = 0; return; } missed.push(i + 1); }
      if (!on()) return; a.done++;
      const mine = M.sh[i]; if (mine.ok) Object.assign(o, {ticks:mine.ticks, level:mine.level, lmark:mine.lmark});   // you've marked this one already: yours stands, with Claude's comments beside it
      store(o, i); keep(view === 'paper'); if (view !== 'paper') continue;
      if (i === M.i) render(cur = o); else $('mmAll').innerHTML = allBox();
    }
  };
  await Promise.all([work(), work()]);
  if (!on()) return; all = null;
  if (missed.length) allSaid = `Claude couldn’t find your answer to question ${missed.sort((x, y) => x - y).join(', ').replace(/, (\d+)$/, ' or $1')} in the photos.`;
  drawAll(); if (view !== 'paper' && !allSaid) notice('Claude has marked your mini mock.', () => resumeMock(), 'See it');
}
const stopAll = () => { const a = all; all = null; a?.ctl.abort(); };
/* all marked: every answer is saved as an attempt, and the paper as a round */
function save() {
  hold(true);
  const at = Date.now(), d = T0(), s = score, secs = M.t.map(Math.round);
  const done = qs.map((q, i) => i).filter(i => typed(i) || s(i) || secs[i] >= 30);   // one you never got to isn't an attempt
  const L = done.map(i => ({id:uid(), q:qs[i].id, topic:qs[i].topic, k:M.k, d, at, s:s(i), m:qs[i].m, t:secs[i], lim:0, o:0, a:M.a[i].slice(0, 4000), ...marksKept({...M.sh[i], paper:M.paper})}));
  const z = {id:uid(), d, at, g:'mock', k:M.k, name:M.name, s:sum(qs, (q) => s(qs.indexOf(q))), m:M.m, t:Math.round(M.used), lim:M.lim, q:qs.map((q, i) => [q.id, q.topic, s(i), q.m, secs[i]])};
  const b = xpNow(), by = {}; done.forEach(i => { by[qs[i].topic] = (by[qs[i].topic] || 0) + secs[i]; });
  S.exq.push(...L); S.qz.push(z); putMany([...L.map(a => ['x-' + a.id, a]), ['z-' + z.id, z]]); logTime(by, 'Mini mock', 'mock');
  stopAll(); dropPhotos(pics); allSaid = ''; M = null; keep(); refresh(); showResult(z, b);
}

/* ---------- the result ---------- */
export async function openResult(id, back) { const z = S.qz.find(x => x.id === id && x.g === 'mock'); if (!z) return; if (back) from = back; await loadBank(z.k); showResult(z); }
/* b: your XP before it was saved, when it's just been marked */
function showResult(z, b) {
  R = z; view = 'result'; drawResult(!!b); go('mock'); toTop(box()); $('mmBig').focus({preventScroll:true});
  if (!b) return;
  const pct = Math.round(z.s / z.m * 100); gain(b, $('mmBig')); emit('mock-done', {pct}); if (pct >= 70) confetti($('mmBig'), 24);
}
/* your answer to one of a paper's questions, if you got to it */
const goAt = (z, i) => S.exq.find(a => a.q === z.q[i][0] && a.at === z.at)?.id;
function drawResult(fresh) {
  const z = R, b = box(), pct = Math.round(z.s / z.m * 100), pace = z.lim ? z.lim / z.m : 0, left = z.lim ? z.lim - z.t : 0; b.style.setProperty('--c', `var(--${z.k})`);
  /* topics where you lost the most marks */
  const per = {}; z.q.forEach(([, t, s, m]) => { const x = per[t] ||= {t, s:0, m:0}; x.s += s; x.m += m; });
  const weak = Object.values(per).filter(x => topicRef(x.t) && x.s / x.m < .7).sort((a, b) => (b.m - b.s) - (a.m - a.s)).slice(0, 3);
  /* the question that took far longer than its marks are worth */
  const slow = pace && z.q.map(([, , , m, t], i) => ({i, m, t, x:t - m * pace})).filter(q => q.x > 90 && q.t > q.m * pace * 1.6).sort((a, b) => b.x - a.x)[0];
  b.innerHTML = `<p class="xchip"><span class="sw"></span><span>${esc(paperName(z))}${fresh ? '' : ' · ' + fmtDay(z.d)}</span></p>
    <article class="paper xdone mm-res"><div class="xres"><h2 class="big" id="mmBig" tabindex="-1">${z.s}/${z.m}</h2><span class="pct">${pct}%</span></div>
      <p class="meta">${mins(z.t)}${!z.lim ? ', no time limit' : left >= 60 ? `, with ${mins(left)} to spare` : left < -59 ? `, ${mins(-left)} over time` : ', right on time'}. Real grade boundaries change every year, so there’s no grade here.</p>
      <h3>Question by question</h3><p class="note mm-tap">Open one to see your answer, its mark scheme and what you missed.</p>
      <ol class="mm-q">${z.q.map(([id, t, s, m, secs], i) => { const q = findQuestion(id), T = topicLabel(t); return `<li><button type="button" ${q ? `data-mq="${i}"` : 'disabled'} aria-label="Question ${i + 1}, ${esc(T)}, ${s} out of ${m}. ${goAt(z, i) ? 'See your answer' : 'Try it'}"><b>${i + 1}</b><span class="t">${esc(T || 'Not on your course now')}<small>${q ? esc(q.q.split('\n')[0]) : ''}</small></span><span class="mm-bar" aria-hidden="true"><i style="width:${s / m * 100}%"></i></span><em>${s}/${m}</em><small class="n">${secs >= 60 ? mins(secs) : secs >= 5 ? `${secs} s` : s ? '' : 'Not tried'}</small></button></li>`; }).join('')}</ol>
      ${slow ? `<p class="note">Question ${slow.i + 1} took ${mins(slow.t)} for ${plural(slow.m, 'mark')}. At the pace of the paper it’s about ${mins(slow.m * pace)}: when you’re stuck, move on and come back.</p>` : ''}
      ${weak.length ? `<h3>Worth another look</h3><ul class="mm-weak">${weak.map(x => { const [verb, n, what] = deck(x.t).cards.length ? deckSteps(x.t)[0][0].split(' ') : ['Open']; return `<li><span class="t"><b>${esc(topicLabel(x.t))}</b><small>${x.s} of ${plural(x.m, 'mark')}${n ? ` · ${what === 'due' ? `${plural(+n, 'card')} due` : `${n} new card${n === '1' ? '' : 's'}`}` : ''}</small></span><button type="button" class="ghost" data-mt="${esc(x.t)}">${esc(verb)}</button></li>`; }).join('')}</ul>` : ''}
      <div class="row xfoot"><button type="button" id="mmNew">Another mini mock</button><button type="button" class="ghost" id="mmBack">${({today:'Back to Today', progress:'Back to Progress', prep:'Back to getting ready'})[from] || 'Back to questions'}</button></div>
    </article>`;
}
export function initMock() {
  setGuard(t => {
    if (t === 'mock' && !view) { if (!R) return 'questions'; view = 'result'; drawResult(); }   // back from a question or some cards
    else if (t !== 'mock' && view) {
      if (view === 'paper' && M) { if (M.state === 'write') count(); stop(); awake(false); stopAI(); keep(); renderDay(); notice('Your mini mock is saved for later.', () => resumeMock(), 'Go back'); }
      view = '';
    }
    return t;
  });
  setNavFor(t => t === 'mock' ? from : t);
  const b = box();
  b.addEventListener('click', e => {
    const x = e.target.closest('button'), d = x?.dataset; if (!x) return;
    const same = ['tm', 'pap', 'lm', 'mk', 'ms'].find(k => d[k] != null);   // these redraw the page: the focus stays on the button
    if (same) setTimeout(() => b.querySelector(`[data-${same}="${d[same]}"]`)?.focus({preventScroll:true}));
    if (view === 'set') {
      if (d.mk) { O.k = d.mk; O.scope = 'all'; renderSet(); }
      else if (d.ms) { O.size = +d.ms; renderSet(); }
      else if (d.tm) { S.prefs.timer = d.tm; putPrefs(); renderSet(); }
      else if (d.pap != null) { setPaper(O.k, d.pap); renderSet(); }
      else if (x.id === 'mmStart') start();
      else if (x.id === 'mmGo') resumeMock();
      else if (x.id === 'mmBin') { const was = M; stopAll(); M = null; keep(); renderSet(); sfx('off'); notice('Thrown away.', () => { M = was; keep(); if (view === 'set') renderSet(); }); }
    } else if (view === 'paper') {
      if (M.state === 'mark' && sheetClick(cur, x, 'mm', drawSheet, (me => () => view === 'paper' && M?.state === 'mark' && M.i === me)(M.i))) return;
      if (d.mi != null) move(+d.mi);
      else if (d.sym) symbolKey(d.sym, $('mmIn'));
      else if (d.swap != null) { count(); if ($('mmIn')) M.a[M.i] = $('mmIn').value; M.paper = !M.paper; keep(true); render(); }
      else if (d.phx != null) { dropPhotos(pics.splice(+d.phx, 1)); render(cur); sfx('off'); }
      else if (x.id === 'mmEvery') markAll();
      else if (x.id === 'mmStop') { stopAll(); drawAll(); }
      else if (x.id === 'mmRes') save();
      else if (x.id === 'mmPrev') move(M.i - 1);
      else if (x.id === 'mmNext') next();
      else if (x.id === 'mmEnd') ask();
      else if (x.id === 'mmMark') finish();
      else if (x.id === 'mmGap') { if (+d.at !== M.i) move(+d.at); else { $('mmAsk').innerHTML = ''; $('mmIn')?.focus(); } }
      else if (x.id === 'mmMore') { M.over = true; keep(true); pens(); $('mmIn')?.focus(); tick(); }
      else if (x.id === 'mmPause') go(from);
    } else if (d.mq) { const a = goAt(R, +d.mq); if (a) openAnswer(a, 'mock', R.q.map((_, i) => goAt(R, i)).filter(Boolean)); else openQuestion(R.q[+d.mq][0], 'mock'); }
    else if (d.mt) { const t = d.mt; if (deck(t).cards.length) deckSteps(t, 'mock')[0][1](); else { openTopic(t); go('subjects'); } }
    else if (x.id === 'mmNew') openMock(R?.k);
    if (d.mz) openResult(d.mz); else if (x.id === 'mmBack') go(from);
  });
  holdFocus(b);
  b.addEventListener('change', e => {
    if (e.target.dataset.opt) renderSet().then(() => $('mmScope')?.focus({preventScroll:true}));   // the option you've just chosen can now come up
    else if (e.target.id === 'mmScope') { O.scope = e.target.value; renderSet().then(() => $('mmScope')?.focus({preventScroll:true})); }
    else if (e.target.dataset.ph != null) { if (addPhotos(pics, e.target)) { allSaid = ''; render(cur); $('mmEvery')?.focus({preventScroll:true}); } }
    else if (view === 'paper' && M?.state === 'mark' && sheetChange(cur, e.target, 'mm', drawSheet)) { hold(); if (cur.ai) $('mmAll').innerHTML = allBox(); }
  });
  b.addEventListener('input', e => { if (e.target.id === 'mmIn' && M) { M.a[M.i] = e.target.value; grow(e.target); b.querySelector('[aria-current]')?.classList.toggle('ok', typed(M.i)); } });
  b.addEventListener('keydown', e => { if (e.target.id === 'mmIn' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); next(); } });
  /* put away safely when the page is closed or the phone locks */
  const put = () => { if (view === 'paper' && M) { if (M.state === 'write' && ticker) count(); keep(true); } };
  addEventListener('pagehide', put);
  /* back to this tab: if you've been doing the same paper in another one, carry on from there */
  document.addEventListener('visibilitychange', () => { if (document.hidden) return put(); if (view !== 'paper' || !fresh()) return; stop(); stopAI(); if (M) resumeMock(); else go(from); });
}
function next() {
  if (M.state === 'write') { if (M.paper) (M.seen ||= [])[M.i] = 1; return M.i < qs.length - 1 ? move(M.i + 1) : ask(); }
  if (!canSave(cur)) return;
  const i = rest(); if (i < 0) save(); else { hold(true); move(i); }
}
