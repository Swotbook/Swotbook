/* The Questions tab. Practice goes one subject at a time: the question to do next, then every topic, folded by paper, with how
   you've done on each. Open a topic for its questions, or see all of the subject's to search and filter. The other side of the
   switch is your real past papers (js/views/papers.js). Built-in banks load the first time their subject is shown. */
import { $, esc, nb, uid, draw, centre, dayDiff } from '../util.js';
import { SUBJ, KEYS, topicRef, topicGroups, ownDecks } from '../course.js';
import { S, put, putMany, refresh, topicLabel } from '../store.js';
import { go, onEnter, setOver } from '../router.js';
import { optionTopics } from '../srs.js';
import { hasBank, bankReady, loadBank, questionsFor, findQuestion, attemptsOf, bestOf, bests, tally, pickQuestion, nextIn, yours, placeOf, brief, timeFor, parseScheme, ago, WEAK } from '../questions.js';
import { canPractise, hasPractice, practiceReady, loadPractice } from '../practice.js';
import { lostOn, paperName } from '../papers.js';
import { openQuestion, started, lastStarted } from './exam.js';
import { openMock, resumeMock, mockOn } from './mock.js';
import { openCards } from './flashcards.js';
import { plural } from './deckpage.js';
import { suggestions } from './focus.js';
import { showYearOf, ofYear, groupName, yearSwitch, yearWaits } from './years.js';
import { optionMenu } from './options.js';
import { startPractice, practiceTopics, skillsBlock } from './practice.js';
import { papersFront, paperTop, paperBody, initPapers } from './papers.js';
import { notice } from '../xp.js';
import { show } from '../maths.js';
import { norm } from '../parsecards.js';
import { sfx } from '../sound.js';

const n0 = n => n.toLocaleString('en-GB'), PAGE = 20;
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

/* what you're looking at. side: 'q' practice or 'p' past papers · sub: the subject · pages: what's open over the front, the last
   one on top: {t:'topic', id}, {t:'list', st, len, find, n (rows shown)}, {t:'add', id (its topic), ed (a question being changed)}
   or {t:'paper', …} · back: the question you opened last, to come back to · folds: papers you've folded open or shut */
let side = 'q', sub = '', pages = [], back = ''; const folds = new Map(), failed = new Set();   // failed: banks that couldn't load (offline)
const top = () => pages.at(-1);

/* ---------- the question to do next ---------- */
/* One you got under 60% on, once you've had a few days to forget it, or one on the topic that needs you most. The two take turns,
   so retries never hold up new ones. It stays the same until you do it or pass it over. */
const NX = {};
function nextFor(k, ids) {
  const N = NX[k] ||= {id:'', tries:0, not:[]}, on = new Set(ids), was = N.id && findQuestion(N.id);
  if (was && on.has(was.topic) && attemptsOf(was.id).length === N.tries) return was;
  const last = {}; for (const a of S.exq) if (a.k === k && !(last[a.q]?.at > a.at)) last[a.q] = a;
  const prev = Object.values(last).sort((a, b) => b.at - a.at)[0], retried = prev && attemptsOf(prev.q).length > 1, worst = a => a.s / a.m;
  let q = retried ? null : Object.values(bests()).filter(a => last[a.q] && worst(a) < WEAK && dayDiff(last[a.q].d) <= -3 && !N.not.includes(a.q)).sort((a, b) => worst(a) - worst(b)).map(a => findQuestion(a.q)).find(x => x && on.has(x.topic) && yours(x));
  if (!q) for (const id of new Set([...suggestions().map(s => s.id).filter(id => on.has(id)), ...ids])) if ((q = pickQuestion(id, N.not))) break;
  if (!q && N.not.length) { N.not = []; return nextFor(k, ids); }   // you've been through them all
  Object.assign(N, {id:q?.id || '', tries:q ? attemptsOf(q.id).length : 0}); return q || null;
}
function whyNext(q) {
  const b = bestOf(q.id), c = S.conf[q.topic], P = lostOn()[q.topic];
  return b ? `You got ${b.s} out of ${b.m}, ${ago(b.d)}.` : P ? `This topic cost you marks in ${esc(paperName(P) || 'a past paper')}.` : c === 1 || c === 2 ? `You rated this topic ${c === 1 ? 'red' : 'amber'}.` : S.exq.some(a => a.topic === q.topic) ? '' : 'You haven’t tried this topic yet.';
}
const mins = q => Math.max(1, Math.round(timeFor(q.k, q.m, S.prefs.timer === 'extra' ? 'extra' : 'on') / 60));
const nextCard = q => `<section class="panel nq" aria-labelledby="nqT"><h3 id="nqT">Next question</h3>
    <p class="note">${esc(placeOf(q))}\u00a0· ${nb(plural(q.m, 'mark'))}\u00a0· ${nb(`about ${mins(q)} min`)}</p>
    <p class="nq-q">${show(brief(q), q.k)}</p>
    <div class="row"><button type="button" data-xq="${esc(q.id)}">${started(q.id) ? 'Carry on' : 'Start'}</button><button type="button" class="ghost" id="qbSkip">Another one</button><span class="note">${whyNext(q)}</span></div></section>`;

/* ---------- the front ---------- */
/* short questions with new numbers each time, on the topics you've started (js/views/practice.js) */
const quick = k => hasPractice(k) && practiceTopics(k).length ? '<div class="panel carry quick"><p><b>Quick practice</b><span>Five short questions, with new numbers every time. Marked straight away.</span></p><button type="button" class="ghost" data-drill>Start</button></div>' : '';
/* a subject's topics that have questions, in groups */
const groupsOf = k => topicGroups(k).map(g => ({...g, ids:g.ids.filter(id => questionsFor(id).length)})).filter(g => g.ids.length);
const lines = T => T.tried ? `${T.tried} of ${T.n} · <b>${T.pct}%</b>` : plural(T.n, 'question');
const topicRow = (id, T) => `<li><button type="button" class="dkrow" data-qt="${esc(id)}"><span class="dk-ring" style="--p:${Math.round(T.tried / T.n * 100)}" aria-hidden="true"></span><span class="dk-t">${esc(topicLabel(id))}</span><span class="dk-m">${lines(T)}</span>${CHEV}</button></li>`;
const moreRow = (list, t, n) => `<li><button type="button" class="dkrow" data-qlist="${list}"><span class="dk-t">${t}</span><span class="dk-m">${n || ''}</span>${CHEV}</button></li>`;
const none = k => `<div class="panel qb-none"><p>${SUBJ[k].own && !ownDecks(k).length ? `Make a deck for each ${esc(SUBJ[k].name)} topic you study, then add exam questions to it.` : `There are no ready-made questions for ${esc(SUBJ[k].name)} yet. Add real ones from past papers, with their mark schemes. They’re timed and marked the same way.`}</p>
    ${SUBJ[k].own && !ownDecks(k).length ? '<button type="button" id="qbDeck">New deck</button>' : '<button type="button" data-qadd>Add a question</button>'}</div>`;
function practice(k) {
  if (hasBank(k) && !bankReady(k) && !failed.has(k)) return '<p class="note">Loading questions…</p>';
  const G = ofYear(groupsOf(k)), ids = G.flatMap(g => g.ids), qs = ids.flatMap(questionsFor), B = bests();
  if (!qs.length) return none(k);
  const T = tally(qs, B), nx = nextFor(k, ids), weak = qs.filter(q => B[q.id] && B[q.id].s / B[q.id].m < WEAK).length, mine = qs.filter(q => q.mine).length;
  /* the paper you did a question on last is open to begin with, or the first */
  const lastT = S.exq.filter(a => ids.includes(a.topic)).reduce((a, b) => !a || b.at > a.at ? b : a, null)?.topic, first = G.find(g => g.ids.includes(lastT)) || G[0];
  return `${yearSwitch(k)}${yearWaits(k)}${nx ? nextCard(nx) : ''}${quick(k)}
    <div class="dk-sum"><p class="note">${T.tried ? `${n0(T.tried)} of ${n0(T.n)} tried · ${T.pct}% average` : 'Timed, then marked against a mark scheme.'}</p><div class="row">${hasBank(k) ? '<button type="button" class="ghost x" id="qbMock">Mini mock</button>' : ''}<button type="button" class="ghost x" data-qlist="">See all ${n0(T.n)}</button></div></div>
    ${G.map(g => {
      const key = k + '|' + g.p, on = folds.has(key) ? folds.get(key) : g === first, t = tally(g.ids.flatMap(questionsFor), B);
      return `<details class="dk-p" data-qfold="${esc(key)}" ${on ? 'open' : ''}><summary><span>${esc(groupName(g))}</span><em>${t.tried ? `${t.tried} of ${t.n}` : plural(t.n, 'question')}</em></summary>
        <ul class="dk-list">${g.ids.map(id => topicRow(id, tally(questionsFor(id), B))).join('')}</ul></details>`;
    }).join('')}
    <ul class="dk-list qb-rows">${weak ? moreRow('retry', 'Under 60%, to try again', weak) : ''}${mine ? moreRow('mine', 'Questions you added', mine) : ''}<li><button type="button" class="dkrow" data-qadd><span class="dk-t">Add a question from a past paper</span>${CHEV}</button></li></ul>`;
}
/* a paper or an answer you're part way through, with the way back to it */
function partWay() {
  const m = mockOn(), a = m ? null : lastStarted(), k = m?.k || topicRef(a?.topic)?.k;
  return !k ? '' : `<div class="panel carry" style="--c:var(--${k})"><p><b>${m ? `${esc(m.name)} mini mock` : `Your answer on ${esc(topicLabel(a.topic))}`}</b><span><span class="sw"></span>${m ? esc([m.text, m.time].filter(Boolean).join(' · ')) : a.state === 'mark' ? 'Written, not marked yet' : `${esc(SUBJ[k].name)} · part written`}</span></p><button type="button" data-on="${m ? 'mock' : esc(a.id)}">Carry on</button></div>`;
}
/* the subject to start on: the one you did a question in last, or the one that needs you most */
const startOn = () => { const k = S.exq.reduce((a, b) => !a || b.at > a.at ? b : a, null)?.k; return KEYS.includes(k) ? k : suggestions()[0]?.k || KEYS[0]; };

/* ---------- a list of questions ---------- */
function row(q, B, name) {
  const b = B[q.id], opt = !yours(q) ? ` · ${esc(q.v)}` : '';
  return `<li class="qrow${q.mine ? ' own' : ''}"><button type="button" data-xq="${esc(q.id)}"><span class="q-t"><b>${esc(name)}</b> · ${nb(plural(q.m, 'mark'))}${opt}${q.src ? ` · ${esc(q.src)}` : q.mine ? ' · yours' : ''}</span><span class="xq">${show(brief(q), q.k)}</span>
    <span class="q-m">${started(q.id) ? 'Carry on' : b ? `<b class="${b.s / b.m < WEAK ? 'lo' : 'hi'}">${b.s}/${b.m}</b>` : ''}</span>${CHEV}</button>${q.mine ? `<span class="q-own"><button type="button" class="ghost x" data-qed="${esc(q.mine)}">Change</button><button type="button" class="ghost x" data-qdel="${esc(q.mine)}">Delete</button></span>` : ''}</li>`;
}
const backTo = (label, id = 'qbBack') => `<button type="button" class="ghost x dk-back" id="${id}"><span aria-hidden="true">←</span> ${esc(label)}</button>`;

/* one topic: how you've done on it, and its questions */
function topicTop(p) {
  const r = topicRef(p.id), qs = questionsFor(p.id), T = tally(qs), o = optionTopics().find(x => x.id === p.id), under = r.own ? SUBJ[r.k].name : [r.paper, r.y ? '' : r.pd].filter(Boolean).join(' · ');
  return `${backTo(SUBJ[r.k].name)}<div class="panel dk-head"><div class="dk-name"><h2 id="qgTitle" tabindex="-1">${esc(topicLabel(p.id))}</h2></div>
    <p class="dk-sub"><span class="sw"></span>${esc(under)}</p>${o ? `<div class="opt">Your option${optionMenu(o)}</div>` : ''}
    ${qs.length ? `<p class="fc-st">${T.tried ? `${T.tried} of ${T.n} tried · ${T.pct}% average` : `${plural(T.n, 'question')}, none tried yet`}</p><div class="fc-bar" role="img" aria-label="${T.tried} of ${T.n} tried"><i style="width:${T.tried / T.n * 100}%"></i></div>` : `<p class="fc-st">No questions here yet.</p>`}
    <div class="row">${qs.length ? `<button type="button" id="qtGo">${!T.tried ? 'Start' : T.tried < T.n ? 'Next question' : 'Try one again'}</button>` : ''}${canPractise(p.id) ? `<button type="button" class="${qs.length ? 'ghost' : ''}" data-drill>Quick practice</button>` : ''}<button type="button" class="ghost" id="qtCards">Flashcards</button></div></div>`;
}
function topicBody(p) {
  const qs = questionsFor(p.id), B = bests();
  return `${skillsBlock(p.id, folds.get('skills'))}<div class="secthead qg-h"><h3>${qs.length ? plural(qs.length, 'question') : 'Add your own'}</h3><button type="button" class="ghost x" data-qadd>Add a question</button></div>
    ${qs.length ? `<ol class="qrows">${qs.map((q, i) => row(q, B, `Q${i + 1}`)).join('')}</ol>` : '<p class="note">Copy one in from a real past paper, with its mark scheme. It’s timed and marked the same way as the others.</p>'}`;
}

/* all of a subject's questions (in the year you're looking at), to search and filter */
const ST = [['', 'All'], ['new', 'Not tried'], ['retry', 'Under 60%'], ['mine', 'Yours']], LEN = [['', 'Any length'], ['s', '1 to 3 marks'], ['m', '4 to 6 marks'], ['l', '7 marks or more']];
const listed = () => ofYear(groupsOf(sub)).flatMap(g => g.ids.flatMap(questionsFor));
function found(p, B = bests()) {
  const w = norm(p.find).split(' ').filter(Boolean), st = {new:q => !B[q.id], retry:q => B[q.id] && B[q.id].s / B[q.id].m < WEAK, mine:q => q.mine}[p.st], len = {s:q => q.m <= 3, m:q => q.m >= 4 && q.m <= 6, l:q => q.m >= 7}[p.len];
  return listed().filter(q => (!st || st(q)) && (!len || len(q)) && (!w.length || (t => w.every(x => t.includes(x)))(norm([placeOf(q), q.d, q.q, q.src].join(' ')))));
}
const listTop = p => `${backTo(SUBJ[sub].name)}<div class="secthead"><h2 id="qgTitle" tabindex="-1">${esc(SUBJ[sub].name)} questions</h2><button type="button" class="ghost" id="qlRand">Random one</button></div>
    <input type="search" id="qlFind" placeholder="Find a question" aria-label="Find a question" autocomplete="off" spellcheck="false">
    <div class="ql-f">${yearSwitch(sub)}<div class="seg ql-st" role="group" aria-label="Show">${ST.filter(([v]) => v !== 'mine' || listed().some(q => q.mine)).map(([v, l]) => `<button type="button" data-qs="${v}" aria-pressed="${p.st === v}">${l}</button>`).join('')}</div>
      <select id="qlLen" aria-label="Length">${LEN.map(([v, l]) => `<option value="${v}" ${p.len === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
function listBody(p) {
  const B = bests(), L = found(p, B);
  return !L.length ? `<p class="note ql-0" role="status">${p.find.trim() ? 'No questions match that. Try fewer words.' : p.st === 'retry' ? 'Nothing under 60%. Questions you score less than 60% on wait here for another go.' : p.st === 'new' ? 'You’ve tried every question here.' : 'No questions match. Try another length.'}</p>`
    : `<p class="note" role="status">${plural(L.length, 'question')}</p><ol class="qrows">${L.slice(0, p.n).map(q => row(q, B, placeOf(q))).join('')}</ol>${L.length > p.n ? `<button type="button" class="ghost" id="qlMore">Show ${Math.min(PAGE, L.length - p.n)} more</button>` : ''}`;
}

/* adding a question from a real paper, or changing one you added */
function addTop(p) {
  const q = p.ed && S.myq.find(x => x.id === p.ed), at = q?.topic || p.id, G = topicGroups(sub).filter(g => g.ids.length), before = pages.at(-2);
  return `${backTo(before?.t === 'topic' ? topicLabel(before.id) : before ? `${SUBJ[sub].name} questions` : SUBJ[sub].name)}
    <form class="panel qa" id="fQ" autocomplete="off"><h2 id="qgTitle" tabindex="-1">${q ? 'Change your question' : 'Add a question'}</h2>
      <label class="full">Topic<select id="qT">${G.map(g => `<optgroup label="${esc(g.p)}">${g.ids.map(id => `<option value="${esc(id)}" ${id === at ? 'selected' : ''}>${esc(topicLabel(id))}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="full">Question<textarea id="qQ" required rows="4" placeholder="Copy the question from the paper">${esc(q?.q || '')}</textarea></label>
      <label>Marks<input id="qM" type="number" min="1" max="40" required inputmode="numeric" placeholder="e.g. 4" value="${q?.m || ''}"></label>
      <label class="w2">Where it’s from (optional)<input id="qSrc" maxlength="80" placeholder="e.g. June 2023 Paper 1 Q5" value="${esc(q?.src || '')}"></label>
      <label class="full">Mark scheme, one point per line<textarea id="qMS" required rows="6" placeholder="M1 Uses the chain rule&#10;A1 dy/dx = 6(2x + 1)^2&#10;Energy is transferred to the surroundings (1)">${esc(q ? q.ms.map(([l, t]) => /^[MAB]\d$/.test(l) ? `${l} ${t}` : l === '1' ? t : `${t} (${l})`).join('\n') : '')}</textarea></label>
      <p class="note full">Start a line with M1, A1 or B1, or end it with (1) or (2), to set its marks. A line with neither is worth 1 mark.</p>
      <div class="row full"><button type="submit">${q ? 'Save' : 'Add question'}</button><button type="button" class="ghost" id="qaX">Cancel</button></div>
    </form>`;
}
function saveQuestion(p) {
  const ms = parseScheme($('qMS').value), m = Math.round(+$('qM').value), o = {topic:$('qT').value, q:$('qQ').value.trim().slice(0, 3000), m, ms, src:$('qSrc').value.trim().slice(0, 80)};
  if (!o.q || !ms.length || !(m >= 1)) return;
  const was = p.ed && S.myq.find(x => x.id === p.ed), q = {...(was || {id:uid()}), ...o};
  S.myq = was ? S.myq.map(x => x === was ? q : x) : [...S.myq, q]; put('q-' + q.id, q); sfx('tick');
  pages.pop(); if (top()?.t === 'topic' ? top().id !== q.topic : !was && top()?.t !== 'list') { pages = pages.filter(x => x.t !== 'topic'); pages.push({t:'topic', id:q.topic}); }   // to where it is now
  back = 'u:' + q.id; refresh(); land();
}
function deleteQuestion(qid) {
  const i = S.myq.findIndex(x => x.id === qid), q = S.myq[i], marks = S.exq.filter(a => a.q === 'u:' + qid); if (!q) return;
  S.myq = S.myq.filter(x => x !== q); S.exq = S.exq.filter(a => a.q !== 'u:' + qid); putMany([['q-' + qid, null], ...marks.map(a => ['x-' + a.id, null])]); refresh(); sfx('off');
  notice(marks.length ? 'Question and its marks deleted.' : 'Question deleted.', () => { S.myq.splice(i, 0, q); S.exq.push(...marks); putMany([['q-' + qid, q], ...marks.map(a => ['x-' + a.id, a])]); refresh(); });
}

/* ---------- drawing it ---------- */
const DRAW = {topic:[topicTop, topicBody], list:[listTop, listBody], add:[addTop, () => ''], paper:[paperTop, paperBody]};
export function renderQs() {
  if (!KEYS.length || $('p-questions').hidden) return;
  pages = pages.filter(p => p.t !== 'topic' || topicRef(p.id)); const p = top();   // a topic can go with its subject or board
  if (!KEYS.includes(sub)) { pages = []; sub = startOn(); if (p) return renderQs(); }
  setOver(pages.map(() => close));
  const k = sub; $('p-questions').style.setProperty('--c', `var(--${k})`);
  if (hasBank(k) && !bankReady(k) && !failed.has(k)) loadBank(k).then(() => { if (!bankReady(k)) failed.add(k); renderQs(); });
  if (p?.t === 'topic' && canPractise(p.id) && !practiceReady(k)) loadPractice(k).then(() => { if (practiceReady(k)) renderQs(); });
  $('qbHome').hidden = !!p; $('qbPage').hidden = !p;
  if (p) {
    if (p.t !== 'paper' && hasBank(k) && !bankReady(k) && !failed.has(k)) { draw('qgTop', '<p class="note">Loading questions…</p>'); draw('qgBody', ''); return; }
    draw('qgTop', DRAW[p.t][0](p), p.force); draw('qgBody', DRAW[p.t][1](p), p.force); p.force = false; return;
  }
  draw('qbOn', partWay());
  for (const b of $('qbSide').children) b.setAttribute('aria-pressed', b.dataset.side === side);
  draw('qbSubj', KEYS.length > 1 ? KEYS.map(x => `<button type="button" data-qk="${esc(x)}" aria-pressed="${x === k}">${esc(SUBJ[x].name)}</button>`).join('') : ''); centre($('qbSubj'));
  $('cwBox').hidden = side !== 'q';
  draw('qbBody', side === 'p' ? papersFront(k) : practice(k));
}

/* ---------- opening and closing ---------- */
function land() { scrollTo({top:0, behavior:'instant'}); if (!backToRow()) $('qgTitle')?.focus({preventScroll:true}); }
/* bring the question you opened (or just added) back into view */
function backToRow() {
  const id = back; back = ''; const b = id && [...$('qbPage').querySelectorAll('[data-xq]')].find(x => x.dataset.xq === id); if (!b) return false;
  requestAnimationFrame(() => { const r = b.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 70) b.scrollIntoView({block:'center'}); b.focus({preventScroll:true}); }); return true;
}
function open(p) { pages.push(p); $('qgTop').innerHTML = $('qgBody').innerHTML = ''; p.force = true; renderQs(); land(); if (p.t === 'list') { const f = $('qlFind'); if (f && matchMedia('(pointer:fine)').matches) f.focus({preventScroll:true}); } }
function close() {
  const was = pages.pop(); if (!was) return; if (top()) top().force = true;
  if (was.t === 'topic') { const f = [...$('qbBody').querySelectorAll('[data-qfold]')].find(x => x.querySelector(`[data-qt="${CSS.escape(was.id)}"]`)); if (f) folds.set(f.dataset.qfold, true); }
  renderQs(); scrollTo({top:0, behavior:'instant'}); if (top()) { $('qgTitle')?.focus({preventScroll:true}); return; }
  const at = was.t === 'topic' ? `[data-qt="${CSS.escape(was.id)}"]` : was.t === 'paper' && was.e ? `[data-pp="${CSS.escape(was.e + '|' + was.y)}"]` : was.t === 'list' ? `[data-qlist="${was.from || ''}"]` : '';
  const b = at && $('qbBody').querySelector(at); if (b) requestAnimationFrame(() => { const f = b.closest('details'); if (f) f.open = true; b.scrollIntoView({block:'center'}); b.focus({preventScroll:true}); });
}
const list = (st = '') => ({t:'list', st, from:st, len:'', find:'', n:PAGE});
/* from the other tabs. o: {topic} one topic's questions · {st:'retry'} the ones to try again · {k} a subject · {add:topic} a new one */
export function openQuestions(o = {}) {
  pages = []; side = 'q';
  if (o.topic || o.add) { sub = topicRef(o.topic || o.add).k; showYearOf(o.topic || o.add); }
  else if (o.st === 'retry') { const n = {}; for (const a of Object.values(bests())) if (a.s / a.m < WEAK) n[a.k] = (n[a.k] || 0) + 1; sub = KEYS.filter(k => n[k]).sort((a, b) => n[b] - n[a])[0] || (KEYS.includes(sub) ? sub : startOn()); }
  else if (KEYS.includes(o.k)) sub = o.k;
  go('questions'); if (o.topic) open({t:'topic', id:o.topic}); else if (o.add) open({t:'add', id:o.add}); else if (o.st != null) open(list(o.st)); else renderQs();
}
/* your past papers, or one of them. o: {k} its subject, and {e, y}, {id} or {fresh:true}, as in js/views/papers.js */
export function openPapers(o = {}) { pages = []; side = 'p'; if (KEYS.includes(o.k)) sub = o.k; go('questions'); if (o.e || o.id || o.fresh) open({t:'paper', ...o}); else renderQs(); }

/* what each command word asks for: the same across AQA, Edexcel and OCR */
const WORDS = [
  ['State, give or name', 'A short answer. No reasons needed.'],
  ['Outline', 'The main points, briefly.'],
  ['Describe', 'Say what something is like or what happens, step by step. No reasons needed.'],
  ['Explain', 'Give reasons: how or why it happens. Link each point with because or so.'],
  ['Calculate', 'Work out a value. Show your working and give units.'],
  ['Show that', 'The answer is given: the marks are for every step that gets you there.'],
  ['Determine or find', 'Work out the answer, which may take a few steps.'],
  ['Sketch', 'A rough graph or diagram with the key features labelled, such as shape and intercepts.'],
  ['Suggest', 'Use what you know in a new situation. More than one answer can get the marks.'],
  ['Compare', 'What is similar and what is different about both, side by side.'],
  ['Analyse', 'Break it down: what the data or source shows, and how the parts link.'],
  ['Discuss', 'Explore the issue from different sides, with reasons and evidence.'],
  ['Assess or evaluate', 'Weigh up the strengths and weaknesses, or the evidence for and against, then reach a judgement.'],
  ['To what extent', 'Arguments both ways, then a clear overall judgement on how far it is true.'],
  ['Justify', 'Back up a decision or conclusion with evidence.'],
];

export function initQs() {
  onEnter('questions', () => { renderQs(); if (back && top()) requestAnimationFrame(backToRow); });
  initPapers({open, close, redraw:() => { if (top()) top().force = true; renderQs(); }, top, sub:() => sub});
  $('cwList').innerHTML = WORDS.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('');
  const P = $('p-questions'), ask = id => { back = id; openQuestion(id, 'questions'); };
  P.addEventListener('click', e => {
    const b = e.target.closest('button'), D = b?.dataset, p = top(); if (!b) return;
    if (D.side) { side = D.side; renderQs(); }
    else if (D.qk) { sub = D.qk; renderQs(); $('qbSubj').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (D.xq) ask(D.xq);
    else if (D.on) D.on === 'mock' ? resumeMock('questions') : openQuestion(D.on, 'questions', true);
    else if (D.qt) open({t:'topic', id:D.qt});
    else if (D.qlist != null) open(list(D.qlist));
    else if (D.qadd != null) open({t:'add', id:p?.t === 'topic' ? p.id : ''});
    else if (D.qed) open({t:'add', ed:D.qed});
    else if (D.qdel) deleteQuestion(D.qdel);
    else if (D.qs != null) { p.st = D.qs; p.n = PAGE; renderQs(); $('qgTop').querySelector('[data-qs][aria-pressed=true]')?.focus({preventScroll:true}); }
    else if (D.drill != null) startPractice({ids:p?.t === 'topic' ? [p.id] : practiceTopics(sub), from:'questions'});
    else if (D.skill) startPractice({ids:[p.id], only:D.skill, from:'questions'});
    else if (b.id === 'qbMock') openMock(sub);
    else if (b.id === 'qbSkip') { NX[sub].not.push(NX[sub].id); NX[sub].id = ''; renderQs(); $('qbSkip')?.focus({preventScroll:true}); }
    else if (b.id === 'qbDeck') openCards('new', {k:sub});
    else if (b.id === 'qbBack' || b.id === 'qaX') close();
    else if (b.id === 'qtGo') ask(nextIn(p.id).id);
    else if (b.id === 'qtCards') openCards(p.id);
    else if (b.id === 'qlMore') { p.n += PAGE; renderQs(); $('qgBody').querySelectorAll('.qrow')[p.n - PAGE]?.querySelector('button')?.focus(); }
    else if (b.id === 'qlRand') { const all = found(p), mine = all.filter(yours), L = mine.length ? mine : all, B = bests(), fresh = L.filter(q => !B[q.id]), from = fresh.length ? fresh : L; if (from.length) ask(from[Math.floor(Math.random() * from.length)].id); }
  });
  P.addEventListener('submit', e => { if (e.target.id !== 'fQ') return; e.preventDefault(); saveQuestion(top()); });
  let tm = 0;
  P.addEventListener('input', e => { if (e.target.id !== 'qlFind') return; const p = top(); p.find = e.target.value; p.n = PAGE; clearTimeout(tm); tm = setTimeout(renderQs, 120); });
  P.addEventListener('change', e => { if (e.target.id === 'qlLen') { const p = top(); p.len = e.target.value; p.n = PAGE; renderQs(); $('qlLen').focus({preventScroll:true}); } });
  P.addEventListener('toggle', e => { const f = e.target.dataset?.qfold; if (f) folds.set(f, e.target.open); }, true);
  /* tapping Questions in the menu while a page is open goes back to the front */
  document.addEventListener('click', e => { if (e.target.closest('.navrow [data-go=questions]') && !P.hidden) { pages = []; back = ''; } }, true);
  addEventListener('online', () => { failed.clear(); renderQs(); });
}
