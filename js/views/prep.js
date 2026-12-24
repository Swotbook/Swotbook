/* Getting ready for a class test, a mock or one of your exams: a page for each, opened from Today, the Calendar, Exams, search or
   your buddy. It says how long there is and how many of its flashcards you know, gives the best thing to do next, and lists its
   topics, the ones that need you most first. Once a test or a mock has happened it asks how it went: your mark, and the topics
   that cost you marks, which come first in your plan. js/prep.js works out what's on it, what you know and what's been marked. */
import { $, esc, dayDiff, parseISO, iso, addDays, today, emit } from '../util.js';
import { SUBJ, CONF, topicRef, topicIds } from '../course.js';
import { S, put, refresh, topicLabel } from '../store.js';
import { BATCH, batch } from '../srs.js';
import { hasBank, bankReady, loadBank, pickQuestion, questionsFor, yours } from '../questions.js';
import { prepOf, been, known, weakest, resultOf, isMarked } from '../prep.js';
import { papersOf, pct } from '../papers.js';
import { go, setGuard, setNavFor, onEnter } from '../router.js';
import { celebrate, notice } from '../xp.js';
import { nowOf } from '../journey.js';
import { graded } from './goals.js';
import { confetti } from '../motion.js';
import { sfx } from '../sound.js';
import { startSession, startLearn } from './study.js';
import { startQuiz, quizCards } from './quiz.js';
import { startPractice } from './practice.js';
import { canPractise } from '../practice.js';
import { openQuestion } from './exam.js';
import { openMock, mockFor, LEAST } from './mock.js';
import { openPapers } from './questionbank.js';
import { openTopic } from './subjects.js';
import { openCards } from './flashcards.js';
import { openAdd, topicBoxes, pressTopics } from './add.js';
import { logSession } from './today.js';
import { GRADES } from './papers.js';
import { load, keep } from '../local.js';

const PK = 'swotbook-prep', SOME = 8, HOME = {today:'Today', plan:'Calendar', exams:'Goals and exams', progress:'Progress'};
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const long = d => parseISO(d).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'});

/* the page you're on. id: what it's for · from: the tab it was opened from · all: every topic is listed ·
   f: how it went, while you fill it in: {s, m, g, lost: the topics that cost you marks} */
let P = null;
const back = () => HOME[P?.from] ? P.from : 'today';
/* the page for a test, a mock or an exam, by its id */
export function openPrep(id, from) {
  const p = prepOf(id); if (!p?.k) return false;
  const at = document.body.dataset.tab, was = P?.id === id && at === 'prep';
  P = {id, from:from || (was ? P.from : HOME[at] ? at : back()), all:was && P.all, f:null}; keep(PK, {id, from:P.from});
  go('prep'); $('prT')?.focus({preventScroll:true}); return true;
}
/* whatever a row in a list of dates stands for: homework, a test or an exam, or anything else on your calendar */
export function openItem(id) { if (!openPrep(id)) openAdd({id}); }

/* ---------- what to do next ---------- */
/* the most useful first: [button, what it does]. ids: its topics, the ones that need you most first */
function steps(p, ids, c, n) {
  const sc = ids.join(','), L = [], k = p.k, bank = bankReady(k);
  if (!n && c.n) L.push(['Quick look over', () => startSession('l:' + sc, 'prep', 15)]);
  if (c.due) L.push([`Review ${c.due} due`, () => startSession('r:' + sc, 'prep')]);
  if (n && c.nw) L.push([`Learn ${batch(c.nw)} new`, () => startLearn('d:' + sc, 'prep')]);
  if (quizCards('d:' + sc) >= 4) L.push(['Quiz me', () => startQuiz('d:' + sc, 'prep')]);
  if (n && ids.some(canPractise)) L.push(['Quick practice', () => startPractice({ids, from:'prep'})]);
  if (!n || !bank) return L;
  /* a mini mock on the test's own topics, if there are enough questions on them */
  const q = p.c !== 'mock' && ids.reduce((a, id) => a || pickQuestion(id), null), own = p.v && p.set && hasBank(k) && ids.flatMap(questionsFor).filter(yours).reduce((a, x) => a + x.m, 0) >= LEAST, mm = own ? 't' + p.id : p.c === 'mock' && hasBank(k) && mockFor(k)?.scope;
  if (q) L.push(['Exam question', () => openQuestion(q.id, 'prep')]);
  if (mm) L.push(['Mini mock', () => openMock(k, 'prep', mm)]);
  if (p.c !== 'test' && papersOf(k).length && !SUBJ[k].own) L.push(['Past papers', () => openPapers({k})]);
  return L;
}
/* how it's going, in a line: the new cards have to be met with a day to spare to go over them */
function pace(c, n) {
  if (!n) return 'A look over the ones you find hardest is all you need now. Good luck!';
  if (c.l === c.n) return 'You know them all. Keep up your reviews and you’re ready.';
  if (!c.nw) return `You’ve seen them all. ${c.due ? 'Review what’s due today to make them stick.' : 'Keep up your reviews to make them stick.'}`;
  const a = Math.ceil(c.nw / Math.max(1, n - 1)), left = `${c.nw} new one${c.nw === 1 ? '' : 's'} to learn`;
  if (n > 21 && c.nw > BATCH) return `${left}: about ${Math.ceil(c.nw / (n / 7 - 1))} a week gets you there with time to spare.`;
  return n === 1 ? `${left}. Do your weakest topic tonight, then go over what you know.` : a > 40 ? `${left}, which is a lot for ${n} days. Start at the top of the list.`
    : n === 2 ? `${left}: do ${c.nw === 1 ? 'it' : 'them'} today, with tomorrow to go over everything.` : batch(c.nw) === c.nw ? `${left}, then keep up your reviews.` : `${left}: about ${a} a day, with the last day to go over them.`;
}

/* ---------- drawing it ---------- */
function countdown(n, over) {
  const [a, b] = over ? ['', ''] : n <= 0 ? ['Today', ''] : n === 1 ? ['Tomorrow', ''] : [n, 'days to go'];
  return a === '' ? '' : `<p class="pr-n${b ? '' : ' w'}"><b class="big">${a}</b>${b ? `<span>${b}</span>` : ''}</p>`;
}
function rows(p, ids) {
  const L = P.all ? ids : ids.slice(0, ids.length > SOME + 2 ? SOME : ids.length);
  return `<div class="secthead qg-h"><h3>What’s on it</h3>${p.v ? '<button type="button" class="ghost x" data-pr="topics">Change topics</button>' : ''}</div>
    <ul class="dk-list qb-rows">${L.map(id => {
      const c = known([id]), r = S.conf[id] || 0;
      return `<li><button type="button" class="dkrow" data-prt="${esc(id)}"><span class="dk-ring" style="--p:${c.n ? Math.round(c.l / c.n * 100) : 0}" aria-hidden="true"></span><span class="dk-t">${esc(topicLabel(id))}${r ? `<em><span class="dot ${CONF[r][1]}"></span>${CONF[r][0]}</em>` : ''}</span><span class="dk-m">${c.due ? `<b>${c.due} due</b>` : c.n ? `${c.l} of ${c.n}` : ''}</span>${CHEV}</button></li>`;
    }).join('')}</ul>${L.length < ids.length ? `<button type="button" class="ghost x pr-all" data-pr="all">Show all ${ids.length}</button>` : ''}`;
}
export function renderPrep() {
  const box = $('prBox'); if (!box || $('p-prep').hidden || !P) return;
  const p = prepOf(P.id); if (!p?.k) { const to = back(); P = null; go(to); return; }   // it's been deleted
  const n = dayDiff(p.d), over = been(p.end, p.at), ids = weakest(p.ids), c = known(p.ids), r = resultOf(p.id), k = p.k;
  if (hasBank(k) && !bankReady(k)) loadBank(k).then(() => { if (P?.id === p.id && bankReady(k)) renderPrep(); });
  const L = over ? [] : steps(p, ids, c, Math.max(0, n)); if (document.activeElement?.closest('#prF') && document.activeElement.matches('input,select')) return;   // you're typing
  const bare = p.v && !topicIds(k).length, when = p.end !== p.d ? `${long(p.d)} to ${long(p.end)}` : long(p.d);
  box.style.setProperty('--c', `var(--${k})`);
  box.innerHTML = `<button type="button" class="ghost x dk-back" data-pr="back"><span aria-hidden="true">←</span> ${HOME[back()]}</button>
    <div class="panel dk-head pr-h"><div class="dk-name"><h2 id="prT" tabindex="-1">${esc(p.t)}</h2>${p.v ? '<button type="button" class="ghost x" data-pr="edit">Edit</button>' : ''}</div>
      <p class="dk-sub"><span class="sw"></span>${esc([SUBJ[k].name, when, p.at].filter(Boolean).join(' · '))}</p>
      ${over ? p.v ? '' : '<p class="pr-p">You’ve sat this one. Results come out in August.</p>'
      : `<div class="pr-g">${countdown(n, over)}${c.n ? `<div class="pr-k"><p><b>${c.l} of ${plural(c.n, 'flashcard')} known</b>${c.on ? `<span>${c.on} getting there</span>` : ''}</p><div class="fc-bar" aria-hidden="true"><i style="width:${c.l / c.n * 100}%"></i><i class="on" style="width:${c.on / c.n * 100}%"></i></div><p class="note">${pace(c, Math.max(0, n))}</p></div>`
        : ids.length ? '<p class="pr-p">No flashcards on these topics yet. Practise with exam questions, or make a deck for them.</p>' : ''}</div>
        ${bare ? `<p class="pr-p">Make a deck for ${esc(SUBJ[k].name)} first: type your cards, paste them or scan your notes. Then say it’s on this ${p.c === 'mock' ? 'mock' : 'test'}.</p><div class="row"><button type="button" data-pr="deck">Make a deck</button></div>`
        : ids.length ? L.length ? `<div class="row">${L.map(([t], i) => `<button type="button" data-prs="${i}"${i ? ' class="ghost"' : ''}>${esc(t)}</button>`).join('')}</div>` : '' : `<p class="pr-p">Say which topics it’s on, and your plan, flashcards and questions will get you ready for them.</p><div class="row"><button type="button" data-pr="topics">Choose its topics</button></div>`}`}</div>
    ${over ? p.v ? went(p, r) : '' : ids.length ? rows(p, ids) : ''}`;
  acts = L;
}
let acts = [];

/* ---------- how it went ---------- */
const chosen = r => (r?.lost || []).filter(topicRef);
function went(p, r) {
  if (isMarked(r) && !P.f) {
    const lost = chosen(r);
    return `<div class="panel pr-r"><div class="pp-r"><b class="big">${pct(r)}%</b><p><b>${+r.score} out of ${+r.outOf}${r.g ? `, grade ${esc(r.g)}` : ''}</b><span>Your mark</span></p></div><div class="row"><button type="button" class="ghost" data-pr="change">Change</button></div></div>
      ${lost.length ? `<div class="secthead qg-h"><h3>Go over these</h3></div><ul class="dk-list qb-rows">${lost.map(id => `<li><button type="button" class="dkrow" data-prt="${esc(id)}"><span class="dk-t">${esc(topicLabel(id))}</span>${CHEV}</button></li>`).join('')}</ul>` : ''}`;
  }
  const F = P.f ||= {s:r?.score ?? '', m:r?.outOf ?? '', g:r?.g || '', lost:new Set(chosen(r))}, edit = isMarked(r);
  return `<form class="panel pp-w pr-f" id="prF" autocomplete="off" novalidate><h3>${edit ? 'Change your result' : 'How did it go?'}</h3>
    <div class="pr-m"><label>Your mark<input id="prS" type="number" inputmode="decimal" min="0" step="any" value="${esc(F.s)}"></label><label>Out of<input id="prM" type="number" inputmode="numeric" min="1" step="any" value="${esc(F.m)}"></label>
      <label>Grade (optional)<select id="prG"><option value="">Not sure</option>${GRADES.map(g => `<option${F.g === g ? ' selected' : ''}>${g}</option>`).join('')}</select></label></div>
    <h4>Any topics that went badly?</h4><p class="note">They’ll come up first in your plan.</p>${topicPills(p, F.lost)}
    <p class="note pp-err" id="prE" role="alert"></p>
    <div class="row"><button type="submit">Save</button>${edit ? '<button type="button" class="ghost" data-pr="stop">Cancel</button>' : `<button type="button" class="ghost" data-pr="wait">No mark yet</button>${p.v.ask === 'no' ? '' : '<button type="button" class="ghost" data-pr="skip">Skip</button>'}`}</div></form>`;
}
/* the topics you said it was on, or all of the subject's in their groups */
const topicPills = (p, on) => p.set ? `<div class="nw-pills" style="--c:var(--${p.k})">${p.ids.map(id => `<button type="button" data-adt="${esc(id)}" aria-pressed="${on.has(id)}">${esc(topicLabel(id))}</button>`).join('')}</div>` : `<div class="ad-tp">${topicBoxes(p.k, on)}</div>`;

const change = (id, o) => { const v = S.ev.find(x => x.id === id); if (!v) return; const n = {...v, ...o}; for (const [k, x] of Object.entries(o)) if (x === undefined) delete n[k]; S.ev = S.ev.map(x => x === v ? n : x); put('e-' + id, n); };
/* keep what you've said: s, m: your mark, or nothing yet */
function record(p, F, s, m) {
  const was = resultOf(p.id), lost = [...F.lost], o = {date:p.end, lost, g:F.g || undefined, pp:{n:p.t.slice(0, 60)}, ...(m ? {score:s, outOf:m} : {})};
  if (was) { const r = {...was, ...o}; S.sess = S.sess.map(x => x === was ? r : x); put('s-' + r.id, r); return r; }
  return logSession({subj:p.k, topic:'', kind:p.c === 'mock' ? 'Mock exam' : 'Class test', mins:0, ev:p.id, ...o});
}
function save(btn) {
  const p = prepOf(P.id), F = P.f, s = parseFloat(F.s), m = parseFloat(F.m), none = F.s === '' && F.m === '';
  if (none && F.lost.size && !isMarked(resultOf(p.id))) return wait();
  const bad = none || !(s >= 0) ? [none ? 'Add your mark, or tap No mark yet.' : 'Add your mark.', 'prS'] : !(m > 0) ? ['Add how many marks it was out of.', 'prM'] : s > m ? [`Your mark is more than ${m}. Check them both.`, 'prS'] : null;
  if (bad) { $('prE').textContent = bad[0]; $(bad[1]).focus(); return; }
  const had = nowOf(p.k)?.g, first = !isMarked(resultOf(p.id)), r = record(p, F, s, m); change(p.id, {ask:undefined}); P.f = null; document.activeElement?.blur(); refresh(); sfx('tick');
  scrollTo({top:0, behavior:'instant'}); $('prT')?.focus({preventScroll:true});
  const at = $('prBox').querySelector('.pp-r .big'), up = graded(p.k, had, at); celebrate(up);   // has your grade gone up?
  if (first) { emit('mock-done', {pct:pct(r), paper:true, test:p.c === 'test'}); if (pct(r) >= 70 && at && !up.length) confetti(at, 24); }
}
/* no mark yet: keep the topics, and ask again in a few days */
function wait() {
  const p = prepOf(P.id), F = P.f, day = later(p.id); if (F.lost.size) record(p, F);
  P.f = null; document.activeElement?.blur(); go(back()); refresh();
  notice(`${F.lost.size ? `${plural(F.lost.size, 'topic')} saved. ` : ''}Swotbook will ask for your mark on ${day}.`);
}
/* ask again in three days, and which day that is */
export function later(id) { const d = addDays(today(), 3); change(id, {ask:iso(d)}); return d.toLocaleDateString('en-GB', {weekday:'long'}); }
export function dontAsk(id) {
  const was = S.ev.find(x => x.id === id)?.ask; change(id, {ask:'no'}); refresh();
  notice('OK. You can still add your mark from the calendar.', () => { change(id, {ask:was}); refresh(); });
}

export function initPrep() {
  const box = $('prBox');
  /* opened from its address, or after the page was closed: the one you were on last */
  setGuard(t => { if (t !== 'prep') return t; const x = P || load(PK); if (!x || !prepOf(x.id)?.k) { P = null; return 'exams'; } P = {all:false, f:null, ...x}; return t; });
  setNavFor(t => t === 'prep' ? back() : t);
  onEnter('prep', renderPrep);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'), D = b?.dataset; if (!b || !P) return;
    if (D.prs) acts[+D.prs]?.[1]();
    else if (D.prt) { openTopic(D.prt); go('subjects'); }
    else if (D.adt) { const L = P.f.lost; if (L.has(D.adt)) L.delete(D.adt); else L.add(D.adt); pressTopics(box, L); $('prE').textContent = ''; }
    else if (D.pr === 'back') go(back());
    else if (D.pr === 'edit') openAdd({id:P.id});
    else if (D.pr === 'topics') openAdd({id:P.id, at:'tp'});
    else if (D.pr === 'deck') openCards('new');
    else if (D.pr === 'all') { P.all = true; renderPrep(); box.querySelectorAll('[data-prt]')[SOME]?.focus({preventScroll:true}); }
    else if (D.pr === 'change') { const r = resultOf(P.id); P.f = {s:r.score, m:r.outOf, g:r.g || '', lost:new Set(chosen(r))}; renderPrep(); $('prS').focus({preventScroll:true}); }
    else if (D.pr === 'stop') { P.f = null; renderPrep(); $('prT').focus({preventScroll:true}); }
    else if (D.pr === 'wait') wait();
    else if (D.pr === 'skip') { const id = P.id; P.f = null; go(back()); dontAsk(id); }
  });
  box.addEventListener('input', e => { const F = P?.f, k = {prS:'s', prM:'m', prG:'g'}[e.target.id]; if (F && k) { F[k] = e.target.value; $('prE').textContent = ''; } });
  box.addEventListener('submit', e => { e.preventDefault(); save(e.submitter); });
}
