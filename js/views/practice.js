/* Quick practice: short questions, five at a time, marked as you type. What to ask and how it's marked is js/practice.js; this is
   the screen. You get a second go at a wrong answer, a hint if you want one, and the working at the end either way. A phone gets
   its own keypad, because its keyboard hasn't got powers, roots or fractions on it.
   Right first time is 6 XP, or 3 with the hint or on your second go. Each set is saved as one entry in S.qz: {g:'drill',
   r:[[kind of question, 2 right first time | 1 with help | 0 not], …]}, which is how it knows what to ask you next. */
import { $, esc, uid, T0, topOffset, emit } from '../util.js';
import { SUBJ, KEYS, topicRef, topicGroups } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { deck } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { confetti } from '../motion.js';
import { xpNow, gain, drillXP, icon, fmt, notice } from '../xp.js';
import { questionsFor, nextIn, loadBank, bankReady } from '../questions.js';
import { canPractise, hasPractice, practiceReady, loadPractice, kindsFor, kindBy, make, mark, reading, answerOf, past, stateOf, pickKind, pickTopic, taught } from '../practice.js';
import { show, lines } from '../maths.js';
import { nextButton } from './dayplan.js';
import { greenAsk } from './goals.js';
import { logTime } from './today.js';
import { openQuestion } from './exam.js';
import { ofYear } from './years.js';
import { choices } from './quiz.js';
import { formulaeLink } from './formulae.js';
import { sfx } from '../sound.js';

const SET = 5, TABS_BACK = ['today', 'questions', 'subjects', 'prep', 'plan', 'cards', 'progress', 'exams'];   // where it can go back to
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.6l4.4 4.4L19 7.4"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

/* A: the sitting. ids: the topics it asks about · only: the one kind you chose · from: the tab it was opened from · n: how many are in
   this set · L: the ones you've done in it, [{topic, kind, name, v}] · asked, seen: every kind and question so far
   the question now: q · topic · X: what's in each box · cur: the box you're in · miss: wrong goes · hint: you've had it · v: how it went, once
   it's over · box, say: what the marking said
   run, best: right first time in a row · z: the saved set · spent, last: seconds on each topic */
let A = null;
const touch = matchMedia('(pointer: coarse)');
const typed = b => b.t !== 'p', alone = q => q.a.length === 1 && !typed(q.a[0]);   // alone: one choice to make, like a quiz question

/* ---------- starting ---------- */
const WORDY = /proof|sampling/;   // more words than sums: not the first thing to be asked
/* the topics in a subject you'd be asked about: the ones you've started, in the year you're looking at. Before you've started any, the first few */
export function practiceTopics(k) {
  const all = ofYear(topicGroups(k)).flatMap(g => g.ids).filter(canPractise), tried = new Set(S.exq.map(a => a.topic)), met = new Set(); for (const z of S.qz) if (z.g === 'drill') for (const t of String(z.sc).split(',')) met.add(t);
  const L = all.filter(id => taught(id) && (S.conf[id] || tried.has(id) || met.has(id) || deck(id).cards.some(c => S.srs[c.id])));
  return L.length ? L : all.filter(taught).sort((a, b) => WORDY.test(a) - WORDY.test(b)).slice(0, 3);
}
/* o: {ids: topics, only: a kind's id, from: a tab} */
export async function startPractice(o) {
  const ids = o.ids.filter(canPractise); if (!ids.length) return;
  await Promise.all([...new Set(ids.map(id => topicRef(id).k))].map(loadPractice));
  const L = ids.filter(id => kindsFor(id).length);
  if (!L.length) { notice(ids.some(id => !practiceReady(topicRef(id).k)) ? 'The questions didn’t load. Check your internet and try again.' : 'No quick questions on this yet.'); return; }
  loadBank(topicRef(L[0]).k);   // for an exam question at the end
  A = {ids:L, only:o.only || '', from:TABS_BACK.includes(o.from) ? o.from : 'today', asked:[], seen:new Set(), run:0, best:0, spent:{}, sup:false};
  newSet(); go('practice'); render();
}
function newSet() { Object.assign(A, {n:SET, L:[], z:null, end:false, best:A.run}); ask(); }
/* the next question. like: the same kind again, with new numbers */
function ask(like) {
  const H = past(), topic = like ? A.topic : pickTopic(A.ids, A.topic), k = topicRef(topic).k, kind = like ? kindBy(k, A.q.kind) : A.only && kindBy(k, A.only) || pickKind(kindsFor(topic), A.asked, H);
  const same = q => q.q + (q.tb ? JSON.stringify(q.tb) : ''); let q; for (let i = 0; i < 20; i++) { q = make(kind, Math.floor(Math.random() * 2 ** 31), k); if (!A.seen.has(same(q))) break; }
  A.seen.add(same(q)); A.asked.push(kind.id);
  Object.assign(A, {q, topic, X:q.a.map(() => ''), cur:Math.max(0, q.a.findIndex(typed)), miss:0, hint:false, v:null, shown:false, box:[], out:[], say:'', last:Date.now(), sup:false});
}
/* time on each question, up to five minutes: long enough to do it on paper, not long enough to count a tea break */
function clockUp() { if (!A?.last) return; A.spent[A.topic] = (A.spent[A.topic] || 0) + Math.min(300, (Date.now() - A.last) / 1000); A.last = A.v == null && !A.end ? Date.now() : 0; }
function spend() { if (!A) return; if (A.v == null && !A.end) clockUp(); logTime(A.spent, 'Quick practice', 'drill'); A.spent = {}; }

/* ---------- marking ---------- */
function check() {
  if (!A || A.end || A.v != null) return;
  const r = mark(A.q, A.X), at = {at:A.L.length + 1, of:A.n}; A.box = r.box;
  if (r.st === 'right') return over(A.miss || A.hint ? 1 : 2);
  if (r.st === 'wrong') { A.miss++; A.run = 0; if (A.miss > 1 || alone(A.q) && A.q.a[0].o.length < 3) { A.say = r.say; return over(0); } }
  emit('drill-answer', {right:false, soft:r.st !== 'wrong', run:0, ...at});
  A.say = (r.st === 'wrong' ? `<b>Not quite.</b> ` : '') + show(r.say || 'Have another go.', A.q.k); A.st = r.st;
  if (alone(A.q)) { A.out.push(+A.X[0]); A.X[0] = ''; }
  marks(r.at);
}
/* it's over: v is 2 right first time, 1 right with help, 0 not. Saved straight away */
function over(v, shown) {
  const b = xpNow(), k = A.q.k; clockUp(); A.v = v; A.shown = shown; A.last = 0;
  A.run = v === 2 ? A.run + 1 : 0; A.best = Math.max(A.best, A.run);
  A.L.push({topic:A.topic, kind:A.q.kind, name:A.q.name, v});
  if (!A.z) { A.z = {id:uid(), d:T0(), at:Date.now(), g:'drill', k, sc:'', n:0, ok:0, x:0, fin:false, r:[]}; S.qz.push(A.z); }
  const z = A.z; z.n++; if (v) z.ok++; z.x += drillXP(v); z.r.push([A.q.kind, v]); z.sc = [...new Set(A.L.map(x => x.topic))].join(',');
  put('z-' + z.id, z); render(); gain(b, $('ptNext'));
  emit('drill-answer', {right:v > 0, shown, run:A.run, at:A.L.length, of:A.n});
}
function next(like) {
  if (!A || A.v == null) return;
  if (like && A.L.length >= A.n) A.n = A.L.length + 1;
  if (A.L.length < A.n) { ask(like); render(); toTop(); sfx('next'); return; }
  A.z.fin = true; put('z-' + A.z.id, A.z); A.end = true; spend(); refresh(); render(); toTop();
  const n = A.L.length, ok = A.L.filter(x => x.v).length; if (n >= SET && A.L.every(x => x.v === 2)) confetti($('qzScore'), 26);
  emit('drill-end', {ok, n});
}
function toTop() { const y = $('ptBox').getBoundingClientRect().top + scrollY - topOffset() - 12; if (y < scrollY) window.scrollTo({top:Math.max(0, y)}); }

/* ---------- drawing it ---------- */
/* a label: "x =" is set as it would be in a sum, so it's drawn with a number after it, which is then taken off */
const label = (l, k) => !l ? '' : /=$/.test(l) ? show(l + ' 1', k).replace(/ ?1((?:<\/[^>]*>)*)$/, '$1').replace(/ 1"/, '"') : show(l, k);
const unit = (u, k) => k === 'ma' && /^[ijk]\b/.test(u) ? `<m-v>${u[0]}</m-v>${esc(u.slice(1))}` : esc(u);
const joined = l => /^[,)<]|^and$/.test(l || '');   // it carries on from the box before: (3, −2)
const pill = (b, i, k) => b.o.map((o, j) => {
  const on = A.X[i] !== '' && +A.X[i] === j, st = A.v == null ? on ? A.box[i] || '' : '' : j === b.v ? 'right' : on ? 'wrong' : 'dim';
  return `<button type="button" class="pt-p ${st}" data-pick="${i}:${j}" aria-pressed="${on}"${A.v == null ? '' : ' aria-disabled="true"'}>${show(o, k)}</button>`;
}).join('');
function field(b, i) {
  const k = A.q.k, l = b.l ? `<label class="pt-l${b.l.length < 9 ? ' sh' : ''}" for="ptIn${i}" id="ptL${i}">${label(b.l, k)}</label>` : '', u = b.u ? `<span class="pt-u${/ per /.test(b.u) ? ' long' : ''}">${unit(b.u, k)}</span>` : '';
  if (!typed(b)) return `<div class="pt-b pick">${b.l ? `<span class="pt-l" id="ptL${i}">${label(b.l, k)}</span>` : ''}<span class="pt-ps" role="group" aria-label="${b.l ? esc(b.l) : 'Your answer'}">${pill(b, i, k)}</span></div>`;
  if (A.v != null) return `<div class="pt-b">${b.l ? `<span class="pt-l">${label(b.l, k)}</span>` : ''}<span class="pt-v">${show(answerOf({...b, u:''}), k)}</span>${u}</div>`;   // done: the answer, set in type
  const size = b.t === 'e' || b.t === 'l' ? 'wide' : '';
  return `<div class="pt-b ${size}">${l}<input id="ptIn${i}" class="pt-in" data-i="${i}" type="text" inputmode="${touch.matches ? 'none' : 'text'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="160"${b.l ? '' : ' aria-label="Your answer"'} aria-describedby="ptPre">${u}</div>`;
}
/* after a row that's done: a tick, or what you put */
function how(g) {
  const T = g.filter(i => typed(A.q.a[i])); if (A.v == null || !T.length) return ''; if (T.every(i => A.box[i] === 'right')) return `<span class="pt-ok">${TICK}</span>`;
  const put = T.filter(i => A.X[i].trim()).map(i => show(reading(A.q.a[i], A.X[i], A.q.k !== 'ma') || A.X[i].trim(), A.q.k)); return put.length ? `<span class="pt-was">You put ${put.join(', ')}</span>` : '';
}
/* the boxes, in rows. Ones that belong together stay together */
function boxes() {
  const G = []; A.q.a.forEach((b, i) => i && joined(b.l) ? G.at(-1).push(i) : G.push([i]));
  const long = G.length > 1 && G.some(([i]) => (A.q.a[i].l || '').length > 5 || !typed(A.q.a[i]));
  return `<div class="pt-ans${long ? ' tall' : ''}" id="ptAns">${G.map(g => `<div class="pt-row${g.length > 1 ? ' many' : ''}">${g.map(i => field(A.q.a[i], i)).join('')}${how(g)}</div>`).join('')}</div>`;
}
const table = t => `<div class="scroll"><table class="pt-tb">${t.map((r, i) => `<tr>${r.map((c, j) => i && j ? `<td>${show(c, A.q.k)}</td>` : `<th scope="${i ? 'row' : 'col'}">${show(c, A.q.k)}</th>`).join('')}</tr>`).join('')}</table></div>`;
const steps = () => `<ol class="pt-steps">${A.q.s.map(s => `<li>${show(s, A.q.k)}</li>`).join('')}</ol>`;
const dots = () => { const now = A.v == null ? A.L.length : A.L.length - 1; return `<span class="pt-dots" role="img" aria-label="Question ${now + 1} of ${A.n}">${Array.from({length:A.n}, (_, i) => `<i class="${A.L[i] ? 'r' + A.L[i].v : ''}${i === now ? ' now' : ''}"></i>`).join('')}</span>`; };
/* what can go in, until there's something to show */
function help() {
  const b = A.q.a[A.cur]; if (!b || !typed(b)) return '';
  if (b.t === 'l') return 'If there’s more than one answer, put a comma between them.';
  return touch.matches ? '' : b.t === 'e' ? 'Type ^ for a power and / for a fraction, like 3x^2/4.' : A.q.k !== 'ma' ? Math.abs(b.v) >= 1e4 || Math.abs(b.v) < .01 ? 'Type 3.2e4 for 3.2 × 10⁴.' : '' : b.x ? 'Type sqrt3 for √3, and 3/4 for a fraction.' : '';
}
function render() {
  const box = $('ptBox'), q = A.q, k = A.end ? A.z.k : q.k; box.style.setProperty('--c', `var(--${k})`);
  if (A.end) { box.innerHTML = result(); pad(); land(box.querySelector('.dp-next') || $('ptMore')); return; }
  const done = A.v != null, last = A.L.length >= A.n, one = alone(q), help_ = !done && !one && q.a.some(typed);
  box.innerHTML = `<div class="sbar qzbar"><button type="button" class="ghost x sbx" id="ptEnd" aria-label="End practice">${CROSS}<span>End practice</span></button>${dots()}<span class="qzrun${A.run >= 3 ? ' hot' : ''}" ${A.run >= 2 ? '' : 'hidden'}>${icon('streak')}${A.run}<span class="w"> in a row</span></span></div>
    <div class="qcard qz pt${done ? ' done' : ''}" tabindex="-1">
      <div class="chip"><span class="sw" style="--c:var(--${k})"></span><span>${esc(SUBJ[k]?.name || '')} · ${esc(topicLabel(A.topic))}</span></div>
      <div class="pt-q" id="ptQ">${lines(q.q, k)}</div>${q.tb ? table(q.tb) : ''}${q.d ? `<p class="pt-d">${show(q.d, k)}</p>` : ''}
      ${one ? `<div class="pt-ans qzopts" id="ptAns" role="group" aria-labelledby="ptQ">${choices({opts:q.a[0].o, right:q.a[0].v}, done ? A.X[0] === '' ? -1 : +A.X[0] : null, k)}</div>` : boxes()}
      ${help_ ? `<p class="pt-pre" id="ptPre"></p>` : ''}
      <p class="pt-say" id="ptSay" role="status">${done ? verdict() : ''}</p>
      ${!done ? `<p class="pt-hint" id="ptHint" ${A.hint ? '' : 'hidden'}><b>Hint</b> ${show(q.s[0], k)}</p>` : A.v ? `<details class="pt-work"><summary>See the working</summary>${steps()}</details>` : `<div class="pt-work on"><h3>How to do it</h3>${steps()}</div>`}
      <div class="qzfoot">${done ? `<span class="row">${A.v < 2 ? `<button type="button" class="${A.v ? 'ghost' : ''}" id="ptLike">Try one like it</button>` : ''}<button type="button" class="${A.v ? '' : 'ghost'}" id="ptNext" aria-describedby="ptSay">${last ? 'See results' : 'Next'}</button></span>`
        : `${one ? '' : '<button type="button" id="ptCheck">Check</button>'}<span class="pt-help"><button type="button" class="lk" id="ptHintB" ${A.hint ? 'hidden' : ''}>Hint</button><button type="button" class="lk" id="ptShow">Show me how</button>${formulaeLink(A.topic)}</span>`}</div>
    </div>`;
  /* labels down the side line up */
  const T = [...box.querySelectorAll('.pt-ans.tall .pt-row > .pt-b:first-child > .pt-l')]; if (T.length > 1) { const w = Math.min(innerWidth < 340 ? 124 : 190, Math.max(...T.map(x => x.offsetWidth))); T.forEach(x => { x.style.minWidth = w + 'px'; }); }
  if (done) { land($(A.v ? 'ptNext' : 'ptLike') || $('ptNext')); pad(); keepIn($('ptSay'), box.querySelector('.qzfoot')); return; }
  pad(); preview(); focusBox(A.cur);
}
/* where the keyboard goes next. On a touch screen that's the card itself: after typing, a button would get a ring round it */
function land(b) { (touch.matches ? $('ptBox').querySelector('.qcard') : b)?.focus({preventScroll:true}); }
const verdict = () => A.v === 2 ? `<b>Right.</b> +${drillXP(2)} XP${A.run >= 3 ? `, ${A.run} in a row` : ''}` : A.v ? `<b>Got it.</b> +${drillXP(1)} XP` : A.shown ? '' : `<b>Not this time.</b> ${A.say ? show(A.say, A.q.k) : ''}`;
/* a go that wasn't right: which boxes, and what about them. Nothing is redrawn, so the cursor stays where it is */
function marks(at) {
  const q = A.q; $('ptSay').innerHTML = A.say; $('ptSay').className = 'pt-say ' + A.st;
  if (alone(q)) { for (const j of A.out) { const b = $('ptAns').children[j]; b?.classList.add('wrong'); b?.setAttribute('aria-disabled', 'true'); } }
  q.a.forEach((b, i) => {
    const st = A.box[i] || '';
    if (typed(b)) { const e = $('ptIn' + i)?.closest('.pt-b'); e?.classList.remove('right', 'wrong', 'near'); if (st) e?.classList.add(st); }
    else for (const p of $('ptAns').querySelectorAll(`[data-pick^="${i}:"]`)) { p.classList.remove('right', 'wrong', 'near'); if (st && p.getAttribute('aria-pressed') === 'true') p.classList.add(st); }
  });
  if (at >= 0 && typed(q.a[at])) focusBox(at, true); else if (at >= 0) land($('ptAns').querySelector(`[data-pick^="${at}:"]`));
  keepIn($('ptSay'));
}
/* the end of a set: how each one went, by name, and tapping one practises just that */
function result() {
  const n = A.L.length, ok = A.L.filter(x => x.v).length, on = A.from === 'today' ? nextButton() : '', go1 = on.startsWith('<button'), t = A.ids.length === 1 ? A.ids[0] : '', xq = t && bankReady(topicRef(t).k) && questionsFor(t).length;
  const rows = []; A.L.forEach((x, i) => { const r = rows.find(y => y.x.kind === x.kind); if (r) { r.x = x; r.vs.push(x.v); } else rows.push({x, i, vs:[x.v]}); });   // the same skill twice is one line
  return `<div class="qcard qz qzend" tabindex="-1"><p class="qzeye">${A.only ? esc(A.L[0].name) : t ? esc(topicLabel(t)) : 'Set done'}</p><h2 id="qzScore">${ok} out of ${n}</h2>
      ${A.z.x ? `<p class="meta">+${fmt(A.z.x)} XP${A.best > 1 ? ` · ${A.best} in a row right first time` : ''}</p>` : ''}
      ${on}<div class="row"><button type="button" class="${go1 ? 'ghost' : ''}" id="ptMore">${SET} more</button>${xq ? '<button type="button" class="ghost" id="ptExam">Exam question</button>' : ''}<button type="button" class="ghost" id="ptDone">Done</button></div>
      ${greenAsk(t, !A.only && n >= SET && A.L.filter(x => x.v > 1).length / n >= .8)}<div class="block"><h4>What you practised</h4><ul class="dk-list pt-list">${rows.map(({x, i, vs}) => `<li><button type="button" class="dkrow" data-one="${i}">${face(['weak', 'mid', 'ok'][x.v])}<span class="dk-t">${esc(x.name)}${t ? '' : `<em>${esc(topicLabel(x.topic))}</em>`}</span><span class="dk-m">${vs.length > 1 ? `${vs.filter(Boolean).length} of ${vs.length}` : ['Not yet', 'With help', 'First time'][x.v]}</span>${CHEV}</button></li>`).join('')}</ul></div></div>`;
}
/* how a skill is going: not tried, not yet, getting there, secure */
const face = st => `<span class="pt-f ${st}" aria-hidden="true">${st === 'ok' ? TICK : ''}</span>`;
const STATES = {new:'', weak:'Not yet', mid:'Getting there', ok:'Secure'};

/* from search: the subject you practised last, or the first that has any */
export function quickStart() {
  const L = KEYS.filter(k => hasPractice(k) && practiceTopics(k).length), last = S.qz.filter(z => z.g === 'drill' && L.includes(z.k)).sort((a, b) => b.at - a.at)[0]?.k, k = last || L[0];
  if (k) startPractice({ids:practiceTopics(k), from:document.body.dataset.tab});
}

/* ---------- the skills in a topic, on its page in Questions ---------- */
/* how many of them are secure, and how many you've started: null until its questions have loaded */
export function skillsOf(id) { const k = topicRef(id)?.k; if (!practiceReady(k)) return null; const H = past(), L = kindsFor(id).map(x => stateOf(H[x.id])); return {n:L.length, ok:L.filter(s => s === 'ok').length, on:L.filter(s => s !== 'new').length}; }
export function skillsBlock(id, open) {
  if (!canPractise(id)) return ''; const k = topicRef(id).k;
  if (!practiceReady(k)) return '';
  const H = past(), L = kindsFor(id); if (!L.length) return ''; const st = L.map(x => stateOf(H[x.id])), ok = st.filter(s => s === 'ok').length;
  return `<details class="fold pt-skills" data-qfold="skills"${open ? ' open' : ''}><summary><span>Pick a skill to practise</span><em>${ok ? `${ok} of ${L.length} secure` : `${L.length} skill${L.length === 1 ? '' : 's'}`}</em></summary><p class="note">Short questions with new numbers each time. Two right first time in a row and a skill is secure.</p>
    <ul class="dk-list pt-list">${L.map((x, i) => `<li><button type="button" class="dkrow" data-skill="${esc(x.id)}">${face(st[i])}<span class="dk-t">${esc(x.n)}</span><span class="dk-m">${STATES[st[i]]}</span>${CHEV}</button></li>`).join('')}</ul></details>`;
}

/* ---------- typing ---------- */
const input = i => $('ptIn' + i);
function focusBox(i, all) {
  const e = input(i); if (!e) { if (alone(A.q)) land($('ptAns').querySelector('button')); return; }
  A.cur = i; lit(); e.focus({preventScroll:true}); if (all && A.q.a[i].t === 'n') e.setSelectionRange(0, e.value.length); else e.setSelectionRange(e.value.length, e.value.length); keepIn(e);
}
function lit() { for (const e of $('ptBox').querySelectorAll('.pt-in')) e.classList.toggle('on', +e.dataset.i === A.cur); }
/* how what you've typed is read, set in type. A plain number needs no picture */
function preview() {
  const p = $('ptPre'); if (!p) return; const b = A.q.a[A.cur], t = b && typed(b) ? A.X[A.cur] : '', r = t.trim() ? reading(b, t, A.q.k !== 'ma') : '';
  p.classList.toggle('off', r === null);
  if (r === null && p.dataset.at === String(A.cur)) return;   // part way through typing: the last one stays, faded
  p.dataset.at = A.cur; p.classList.toggle('how', !r); p.innerHTML = r ? show(r, A.q.k === 'ma' ? 'ma' : 'ph') : t.trim() ? '' : esc(help());
}
/* the next box that's empty, or −1 */
const empty = () => { const n = A.q.a.length; for (let j = 1; j < n; j++) { const i = (A.cur + j) % n; if (typed(A.q.a[i]) && !A.X[i].trim()) return i; } return -1; };
function enter() { const i = A.X[A.cur]?.trim() ? empty() : -1; if (i >= 0) focusBox(i); else check(); }
function changed(e) {
  const i = +e.dataset.i; A.X[i] = e.value; A.cur = i; e.closest('.pt-b').classList.remove('right', 'wrong', 'near'); A.box[i] = '';
  if ($('ptSay').textContent) { $('ptSay').textContent = ''; $('ptSay').className = 'pt-say'; } preview(); okKey();
}
function choose(i, j) {
  if (A.v != null) return; A.X[i] = j; A.box[i] = '';
  for (const p of $('ptAns').querySelectorAll(`[data-pick^="${i}:"]`)) { p.setAttribute('aria-pressed', p.dataset.pick === i + ':' + j); p.classList.remove('right', 'wrong', 'near'); }
  if (!A.q.a.some(typed) && A.X.every(x => x !== '')) check();
}

/* ---------- the keypad (touch screens) and the symbol keys (laptops) ---------- */
const UP = Object.fromEntries([...'0123456789−xytnk'].map((c, i) => [c, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣʸᵗⁿᵏ'][i]])), ups = Object.values(UP).join('');
const it = c => `<m-i>${c}</m-i>`, FRAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="2.6" width="6.8" height="6.4" rx="1.4"/><path d="M4.5 12h15"/><rect x="8.6" y="15" width="6.8" height="6.4" rx="1.4"/></svg>', DEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.5L2.5 12z"/><path d="m11 9.3 5.4 5.4M16.4 9.3 11 14.7"/></svg>';
/* [what it types, what's on it, its name, its class] */
const KEY = {
  up:['up', `${it('x')}<m-u>${it('n')}</m-u>`, 'Power'], ten:['ten', `×10<m-u>${it('n')}</m-u>`, 'Times ten to the power'], del:['del', DEL, 'Delete', 'k2'], ok:['ok', 'Check', '', 'ok'],
  frac:['/', FRAC, 'Fraction, or divide'], root:['√', '√', 'Square root'], times:['×', '×', 'Times'], plus:['+', '+', 'Plus'], minus:['−', '−', 'Minus'], open:['(', '(', 'Open bracket'], shut:[')', ')', 'Close bracket'],
  dot:['.', '.', 'Point'], comma:[',', ',', 'Comma'], pi:['π', 'π', 'Pi'], e:['e', it('e'), 'e'], pm:['±', '±', 'Plus or minus'],
};
const num = n => [n, n, ''], fn = f => [f + ' ', f, f], letter = c => [c, it(c), c];
const key = ([v, l, n, c]) => `<button type="button" data-key="${esc(v)}"${c ? ` class="${c}"` : ''}${n ? ` aria-label="${esc(n)}"` : ''}><span>${l}</span></button>`;
/* the big pad for sums and expressions, the small one where a number is all that's wanted */
function keys(q) {
  const K = KEY, d = s => [...s].map(num), T = q.a.filter(typed), E = T.find(b => b.t === 'e'), full = q.k === 'ma' && T.some(b => b.t !== 'n' || b.x);
  if (!full) return ['small', [...d('789'), K.minus, K.del, ...d('456'), K.frac, K.ten, ...d('123'), K.ok, [...num('0'), 'zero'], K.dot]];
  const more = E ? [...[...E.vars].map(letter), ...(/integra|differen/.test(A.topic) && !E.vars.includes('c') ? [letter('c')] : []), K.e, fn('ln'), fn('sin'), fn('cos'), fn('tan'), K.pi] : [K.pi, K.e, fn('ln'), K.pm];
  return ['full', [...d('789'), K.open, K.shut, K.del, ...d('456'), K.times, K.frac, K.up, ...d('123'), K.plus, K.minus, K.root, num('0'), K.dot, K.comma, K.ok], more];
}
function pad() {
  const p = $('ptPad'), on = !!A && !A.end && A.v == null && A.q.a.some(typed) && touch.matches; document.body.classList.toggle('padded', on);
  if (!on) { p.hidden = true; p.innerHTML = ''; return; }
  const [size, L, more] = keys(A.q); p.className = 'pt-pad ' + size;
  p.innerHTML = `<div class="pt-keys">${more ? `<div class="pt-more">${more.map(key).join('')}</div>` : ''}<div class="pt-grid">${L.map(key).join('')}</div></div>`; p.hidden = false; okKey();
  document.body.style.setProperty('--padh', p.offsetHeight + 'px');
}
const okKey = () => { const b = $('ptPad').querySelector('.ok'); if (b) b.firstChild.textContent = A.X[A.cur]?.trim() && empty() >= 0 ? 'Next box' : 'Check'; };
const supKey = on => { A.sup = on; $('ptPad').querySelector('[data-key=up]')?.classList.toggle('lit', on); };
function put_(e, t, from = e.selectionStart) { e.setRangeText(t, from, e.selectionEnd, 'end'); e.dispatchEvent(new Event('input', {bubbles:true})); }
/* One key. After xⁿ, numbers and letters go in raised until something else is pressed, so 3 x xⁿ 2 + 5 is 3x²+5 */
function press(v) {
  if (!A || A.end || A.v != null) return; const e = input(A.cur); if (!e) return;
  if (v === 'ok') return enter();
  if (document.activeElement !== e) { const at = [e.selectionStart, e.selectionEnd]; e.focus({preventScroll:true}); e.setSelectionRange(...at); }
  const i = e.selectionStart, was = e.value[i - 1] || '';
  if (v === 'up') { supKey(!A.sup); return; }
  if (v === 'del') {
    if (A.sup && !ups.includes(was)) return supKey(false);
    if (e.selectionEnd > i) put_(e, ''); else if (i) { const word = /(?:ln|sin|cos|tan) $|10$/.exec(e.value.slice(0, i)), n = word && (word[0] !== '10' || e.value[i - 3] === '×') ? word[0].length + (word[0] === '10' ? 1 : 0) : 1; put_(e, '', i - n); }   // a key's worth at a time
    supKey(A.sup && ups.includes(e.value[e.selectionStart - 1] || '¿')); return;
  }
  if (v === 'ten') { put_(e, was && !/[×(,]/.test(was) ? '×10' : '10'); return supKey(true); }
  if (A.sup) {
    if (UP[v] && !(v === '−' && ups.includes(was))) return put_(e, UP[v]);
    supKey(false);
    /* a power that's a sum or a decimal: x^(n + 1), x^1.5 */
    if (v === '(') return put_(e, '^(');
    if (v === '.' && ups.includes(was)) { let j = i; while (j && ups.includes(e.value[j - 1])) j--; return put_(e, '^' + [...e.value.slice(j, i)].map(c => Object.keys(UP).find(x => UP[x] === c)).join('') + '.', j); }
  }
  put_(e, v);
}
/* a box, or a message, stays in sight above what's along the bottom: the keypad, or the buttons */
function keepIn(e, foot = $('ptPad')) {
  if (!e) return; const r = e.getBoundingClientRect(), low = innerHeight - (foot?.offsetHeight || 0) - 10;
  if (r.bottom > low) scrollBy({top:r.bottom - low, behavior:'instant'}); else if (r.top < 8) scrollBy({top:r.top - 8, behavior:'instant'});
}

export function initPractice() {
  /* the screen only opens with a question on it. Leaving it ends the sitting: what you've done is already saved */
  setGuard(t => { if (t === 'practice' && !A) return 'today'; if (t !== 'practice' && A) { spend(); A = null; pad(); refresh(); } return t; });
  addEventListener('pagehide', spend);
  setNavFor(t => t === 'practice' ? A?.from || 'today' : t);
  const box = $('ptBox'), P = $('ptPad');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'), D = b?.dataset; if (!b || !A) return;
    if (D.o != null) { if (A.v == null && !b.hasAttribute('aria-disabled')) { A.X[0] = +D.o; check(); } }
    else if (D.pick) { const [i, j] = D.pick.split(':'); choose(+i, +j); }
    else if (D.one != null) { const x = A.L[+D.one]; startPractice({ids:[x.topic], only:x.kind, from:A.from}); }
    else if (b.id === 'ptCheck') check();
    else if (b.id === 'ptNext') next();
    else if (b.id === 'ptLike') next(true);
    else if (b.id === 'ptShow') over(0, true);
    else if (b.id === 'ptHintB') { A.hint = true; b.hidden = true; $('ptHint').hidden = false; keepIn($('ptHint')); if (!touch.matches) focusBox(A.cur); emit('drill-hint'); }
    else if (b.id === 'ptMore') { newSet(); render(); toTop(); }
    else if (b.id === 'ptExam') { const id = A.ids[0]; openQuestion(nextIn(id).id, A.from); }
    else if (b.id === 'ptEnd' || b.id === 'ptDone') go(A.from);
  });
  box.addEventListener('input', e => { if (e.target.matches('.pt-in') && A && A.v == null) changed(e.target); });
  box.addEventListener('focusin', e => { if (!e.target.matches('.pt-in') || !A) return; const i = +e.target.dataset.i; if (i === A.cur && e.target.classList.contains('on')) return; A.cur = i; if (A.sup) supKey(false); lit(); preview(); okKey(); });
  box.addEventListener('pointerdown', e => { if (A?.sup && e.target.matches('.pt-in')) supKey(false); });   // moving the cursor: back to ordinary numbers
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.pt-in') && !e.isComposing) { e.preventDefault(); enter(); } });
  document.addEventListener('keydown', e => {
    if (!A || A.end || A.v != null || $('p-practice').hidden || e.ctrlKey || e.metaKey || e.altKey || !alone(A.q) || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const b = $('ptAns').children[+e.key - 1]; if (+e.key >= 1 && b) { e.preventDefault(); b.click(); }
  });
  /* the keys answer as soon as they're touched, and the box keeps its cursor. Hold delete to clear */
  let hold = 0; const stop = () => { clearTimeout(hold); clearInterval(hold); hold = 0; P.querySelector('.down')?.classList.remove('down'); };
  P.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-key]'); if (e.pointerType === 'mouse' || !b) return; stop(); b.classList.add('down'); press(b.dataset.key);
    if (b.dataset.key === 'del') hold = setTimeout(() => { hold = setInterval(() => press('del'), 70); }, 420);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) P.addEventListener(t, stop);
  P.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, {passive:false});
  P.addEventListener('mousedown', e => e.preventDefault());
  P.addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key); });
  touch.addEventListener?.('change', () => { if (A && !A.end && A.v == null) { for (const e of box.querySelectorAll('.pt-in')) e.inputMode = touch.matches ? 'none' : 'text'; pad(); preview(); } });
}
