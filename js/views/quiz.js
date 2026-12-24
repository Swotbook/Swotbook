/* Quiz: quick rounds of up to 10 multiple-choice questions made from your flashcards.
   The wrong answers are written for each card, from common slips (js/wrong.js). For your own cards they're
   other cards' answers, from the same topic where possible and of a similar length, so the longest answer
   isn't always the right one (for a formula, the ones beside it on the formula sheet). A right answer earns 2 XP, or 3 once
   you're on a run of 3; finishing a round adds 5, or 15 if every answer was right.
   A miss puts that card into today's flashcard review. A right answer on a card that's due (or new)
   moves it on a little, less than recalling it would, because picking an answer is easier than
   remembering it.
   The weak-spot check is a round with one question from each of up to 12 topics you haven't rated,
   spread across your subjects and papers. A right answer rates the topic amber and a wrong one red;
   "Not learned yet" leaves it unrated, and your plan passes over it for now (S.prefs.later). A rating
   you've set yourself is never changed, and the check doesn't touch flashcard scheduling.
   A challenge is a round a friend has done already, with their score to beat (js/views/beat.js). It works before you've
   chosen any subjects, and then nothing is saved. */
import { $, esc, uid, iso, addDays, today, T0, topOffset, emit } from '../util.js';
import { SUBJ, KEYS, CONF, topicRef, nextYear, notYet } from '../course.js';
import { CATALOGUE } from '../boards.js';
import { S, put, putSrs, putPrefs, refresh, topicLabel } from '../store.js';
import { rate } from '../journey.js';
import { greenAsk } from './goals.js';
import { beatEnd, beatButton, canSend, readyLink, sendBeat, right as rights } from './beat.js';
import { openPicker } from './welcome.js';
import { deck, allCards, isNew, isDue, schedule, rr, buildQueue, shuffle, poolFor, scIds, short, brief as ans, joins, forNow } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { confetti } from '../motion.js';
import { xpNow, gain, quizXP, roundXP, icon, fmt } from '../xp.js';
import { startSession } from './study.js';
import { openTopic } from './subjects.js';
import { nextButton } from './dayplan.js';
import { logTime } from './today.js';
import { loadWrong, wrongFor } from '../wrong.js';
import { show, lines } from '../maths.js';
import { sfx } from '../sound.js';

const N = 10;
/* Q: the round. list: [{c, opts, right, ok: whether you got it}] · i: question shown · picked: the answer chosen (null before)
   · run: right answers in a row · z: the saved round (made on the first answer) · spent: seconds on each topic
   · beat: the challenge it is, if it's one, marks: how you did in it, and free: any they got right that didn't load, which count for both of you */
let Q = null, pools = {}, nth = 0;
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
const prio = id => ({1:0, 2:1, 0:2, 3:3})[S.conf[id] || 0];
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.6l4.4 4.4L19 7.4"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

/* the cards a quiz on sc ('mix', a subject key, 't:<topic>' or 'd:<topics>') can draw on. In a quiz on a whole subject, or
   on everything, a card you've never seen has to be one that would join your review as well, unless that leaves too few */
function quizPool(sc) {
  const all = poolFor(sc).filter(c => c.q && c.a); if (scIds(sc)) return all;
  const L = all.filter(c => !isNew(c) || joins(c)); return L.length >= 4 ? L : all.filter(forNow);
}
export const quizCards = sc => quizPool(sc).length;

/* due cards first, then ones you've seen (lowest ease first), then new ones from your weakest topics */
function pickCards(sc) {
  const ids = scIds(sc), pool = quizPool(sc);
  const due = shuffle(pool.filter(isDue));
  const seen = shuffle(pool.filter(c => !isNew(c) && !isDue(c))).sort((a, b) => (S.srs[a.id].e || 2.5) - (S.srs[b.id].e || 2.5));
  const nw = shuffle(pool.filter(isNew)).sort((a, b) => prio(a.topic) - prio(b.topic));
  let L = [...due, ...seen, ...nw];
  if (!ids || ids.length > 1) L = rr(L.slice(0, N * 4), sc === 'mix' ? c => c.k : c => c.topic);
  return L.slice(0, N);
}
const mixed = (a, out) => { const opts = shuffle([a, ...out]); return {opts, right:opts.indexOf(a)}; };
/* the card's own wrong answers if it has them; otherwise three other cards' answers: same topic first,
   then the same subject, closest in length (with a little chance) */
export function optionsFor(c) {
  const a = ans(c), own = wrongFor(c); if (own?.length === 3) return mixed(a, own);
  const used = new Set([norm(a)]), out = [];
  const take = list => { for (const x of list) { const k = norm(x); if (!k || used.has(k)) continue; used.add(k); out.push(x); if (out.length === 3) return; } };
  if (c.f) { const L = deck(c.topic).cards, i = L.findIndex(x => x.id === c.id); take(shuffle(L.map((x, j) => [x, Math.abs(j - i)]).filter(x => x[1]).sort((p, q) => p[1] - q[1]).slice(0, 5).map(x => ans(x[0])))); if (out.length === 3) return mixed(a, out); }   // the ones beside it in the deck are about the same thing
  const pool = pools[c.k] ||= allCards(c.k).filter(x => x.a);
  take(pool.filter(x => x.id !== c.id && !!x.s === !!c.s).map(x => [ans(x), (x.topic === c.topic ? 0 : 1e4) + Math.abs(ans(x).length - a.length) * (1 + Math.random() * .6)]).sort((p, q) => p[1] - q[1]).map(x => x[0]));
  if (out.length < 3) take(shuffle(allCards().filter(x => x.k !== c.k && x.a && !x.s)).map(ans));   // too few cards in this subject: borrow
  return mixed(a, out);
}
/* the wrong answers for a round's subjects, then the round, unless you've started another meanwhile */
export async function withWrong(ks, start) { const me = ++nth; await loadWrong([...new Set(ks)]); if (me === nth) { pools = {}; start(); } }
/* the options as buttons. Once you've picked one, the right one is ticked */
export const choices = (it, picked, k) => it.opts.map((o, j) => {
  const done = picked != null, st = !done ? '' : j === it.right ? 'right' : j === picked ? 'wrong' : 'dim';
  return `<button type="button" data-o="${j}" class="${st}"${done ? ' aria-disabled="true"' : ''}><span class="k">${st === 'right' ? TICK : st === 'wrong' ? CROSS : j + 1}</span><span>${show(o, k)}</span>${st === 'right' ? '<span class="sr"> (right answer)</span>' : st === 'wrong' ? '<span class="sr"> (your answer)</span>' : ''}</button>`;
}).join('');

export function startQuiz(sc, from) {
  const ids = scIds(sc);
  return withWrong(ids ? ids.map(id => topicRef(id)?.k) : sc === 'mix' ? KEYS : [sc], () => newRound(sc, from));
}
function newRound(sc, from) {
  const cards = pickCards(sc); if (!cards.length) return;
  Q = {sc, from:from || 'today', list:cards.map(c => ({c, ...optionsFor(c)})), i:0, picked:null, run:0, best:0, ok:0, miss:[], z:null, end:false, last:Date.now(), spent:{}};
  go('quiz'); render();
}
/* a friend's challenge. B.list: its questions. The cards you have in your own decks count as they usually do, and the others
   (far) are only for the game. So is all of it if you haven't set Swotbook up yet (guest) */
export function startBeat(B) {
  if (Q) spend(); nth++; pools = {};
  const guest = !S.prefs.course, has = new Set(B.list.map(x => x.c.k)), mine = new Map(KEYS.filter(k => has.has(k)).flatMap(k => allCards(k)).map(c => [c.id, c]));
  const list = shuffle(B.list.map(({c, w, at}) => { const m = mine.get(c.id); return {c:m || c, far:!m, at, ...mixed(ans(m || c), w)}; }));
  const one = f => { const s = new Set(list.map(f)); return s.size === 1 ? [...s][0] : ''; }, t = one(it => it.c.topic), k = one(it => it.c.k);
  Q = {sc:t ? 't:' + t : KEYS.includes(k) ? k : B.k || B.t ? '' : 'mix', beat:B, free:rights(B.marks) - B.list.filter(x => B.marks[x.at] === '1').length, guest, from:'today', list, i:0, picked:null, run:0, best:0, ok:0, miss:[], z:null, end:false, last:Date.now(), spent:guest ? null : {}};
  go('quiz'); render();
}
/* the time you spent adds itself to your week (not the weak-spot check: that isn't revision) */
function spend() { if (Q?.spent) { logTime(Q.spent, 'Quiz', 'quiz'); Q.spent = {}; } }

/* ---------- the weak-spot check ---------- */
const BROAD = /practice|practical|essay|^NEA|skills/i;   // catch-all topics that one question can't rate
const usable = id => !S.conf[id] && !nextYear(id) && !BROAD.test(topicRef(id).t) && deck(id).cards.some(c => !c.mine);
/* unrated topics with built-in cards: papers take turns within a subject, then subjects take turns;
   topics you said you haven't learned yet come last, and next year's aren't asked about */
export function checkTopics(sc = 'mix') {
  const per = (sc === 'mix' ? KEYS : [sc]).map((k, j) => {
    const L = shuffle(SUBJ[k].papers.flatMap(p => p.ids.filter(usable).map(id => ({id, p:p.p, j})))), later = x => notYet(x.id);
    return [...rr(L.filter(x => !later(x)), x => x.p), ...rr(L.filter(later), x => x.p)];
  });
  return rr(per.flat(), x => x.j).map(x => x.id);
}
/* a built-in card from the topic, short enough to read quickly */
function checkCard(id) {
  const cs = deck(id).cards.filter(c => !c.mine && c.q && c.a), short = cs.filter(c => ans(c).length <= 140 && c.q.length <= 180), L = short.length ? short : cs;
  return L[Math.floor(Math.random() * L.length)];
}
export const startCheck = (sc = 'mix', from) => withWrong(sc === 'mix' ? KEYS : [sc], () => newCheck(sc, from));
function newCheck(sc, from) {
  const ids = checkTopics(sc).slice(0, sc === 'mix' ? 12 : 10); if (!ids.length) return;
  Q = {sc, check:true, from:from || 'today', list:ids.map(id => { const c = checkCard(id); return {c, ...optionsFor(c)}; }), i:0, picked:null, run:0, best:0, ok:0, miss:[], nl:[], rated:{}, z:null, end:false};
  go('quiz'); render();
}
/* v: 2 amber (right), 1 red (wrong), 0 not learned yet */
function rateTopic(id, v) {
  if (S.conf[id]) return;
  Q.rated[id] = v;
  if (v) rate({[id]:v});
  else { S.prefs.later = {...S.prefs.later, [id]:T0()}; putPrefs(); }
}

/* a right answer on a due or new card: the next review is a bit further off, ease unchanged */
function nudge(c) { const o = {i:0, e:2.5, r:0, l:0, ...(S.srs[c.id] || {})}, i = o.i < 1 ? 1 : Math.max(o.i + 1, Math.round(o.i * 1.2)); return {...o, i, r:o.r + 1, d:iso(addDays(today(), i))}; }

/* o: the option picked, or -1 for "Not learned yet" in the weak-spot check */
function answer(o) {
  if (!Q || Q.end || Q.picked != null) return;
  const it = Q.list[Q.i], c = it.c, right = o === it.right, nl = o < 0, b = xpNow();
  it.ok = right;
  if (Q.spent) { Q.spent[c.topic] = (Q.spent[c.topic] || 0) + Math.min(60, (Date.now() - Q.last) / 1000); Q.last = Date.now(); }
  Q.picked = o; Q.run = right ? Q.run + 1 : 0; Q.best = Math.max(Q.best, Q.run);
  if (right) Q.ok++; else (nl ? Q.nl : Q.miss).push(it);
  if (!Q.guest) {
    if (!Q.z) { Q.z = {id:uid(), d:T0(), at:Date.now(), sc:Q.check ? 'check' : Q.sc || 'mix', n:0, ok:0, best:0, x:0, fin:false}; S.qz.push(Q.z); }
    const z = Q.z; z.n++; if (right) z.ok++; z.best = Q.best; z.x += quizXP(right, Q.run);
    if (Q.check) rateTopic(c.topic, right ? 2 : nl ? 0 : 1);   // the check only rates topics: one question isn't revision, so your plan still suggests them
    else if (!it.far) {
      if (!right) S.srs = {...S.srs, [c.id]:schedule(c, 1)};
      else if (isNew(c) || isDue(c)) S.srs = {...S.srs, [c.id]:nudge(c)};
      putSrs();
    }
    put('z-' + z.id, z);
  }
  render();
  gain(b, $('qzOpts')?.children[o]);
  emit('quiz-answer', {right, run:Q.run, check:Q.check, nl, at:Q.i + 1, of:Q.list.length});
}
function next() {
  if (!Q || Q.picked == null) return;
  if (Q.i + 1 < Q.list.length) { Q.i++; Q.picked = null; render(); toTop(); sfx('next'); return; }
  const z = Q.z, b = xpNow(), n = Q.list.length, B = Q.beat; let vs;
  if (z) { z.fin = true; if (n >= 5) z.x += roundXP(n, Q.ok); put('z-' + z.id, z); }
  if (B) { const m = [...B.marks]; for (const it of Q.list) m[it.at] = it.ok ? '1' : '0'; Q.marks = m.join(''); vs = Math.sign(rights(Q.marks) - rights(B.marks)); }
  if (Q.check && S.prefs.diag !== 'done') { S.prefs.diag = 'done'; putPrefs(); }
  Q.end = true; spend(); refresh(); render(); toTop();
  gain(b, $('qzScore'));
  if (n >= 5 && Q.ok === n || vs > 0) confetti($('qzScore'), 26);
  emit('quiz-end', {ok:Q.ok, n, check:Q.check, vs});
}

/* a new question starts at the top of the card, below the sticky tabs */
function toTop() { const y = $('qzBox').getBoundingClientRect().top + scrollY - topOffset() - 12; if (y < scrollY) window.scrollTo({top:Math.max(0, y)}); }
/* the check's results: each topic with the rating it was given */
function checkEnd() {
  const n = Q.list.length, z = Q.z, ids = Q.list.map(it => it.c.topic), by = v => ids.filter(id => Q.rated[id] === v);
  const red = by(1), amber = by(2), later = by(0);
  Q.next = red[0] ? 't:' + red[0] : buildQueue('mix').length ? 'mix' : '';
  const on = Q.from === 'today' ? nextButton() : '';
  const row = id => { const k = topicRef(id)?.k; return `<li><button type="button" class="ck-row" data-topic="${esc(id)}"><span class="dot ${CONF[Q.rated[id]]?.[1] || ''}" aria-hidden="true"></span><span class="ck-t"><b>${esc(topicLabel(id))}</b><span><span class="sw" style="--c:var(--${k})"></span>${esc(SUBJ[k]?.name || '')}</span></span></button></li>`; };
  const group = (L, h, p) => L.length ? `<div class="ck-group"><h4>${h}</h4>${p ? `<p class="note">${p}</p>` : ''}<ul class="ck-list">${L.map(row).join('')}</ul></div>` : '';
  return `<div class="qcard qz qzend ckend"><p class="qzeye">Weak-spot check done</p>
    <h2 id="qzScore">${red.length ? `${red.length} weak spot${red.length === 1 ? '' : 's'} found` : 'No weak spots found'}</h2>
    <p class="meta">${Q.ok} out of ${n} right · +${fmt(z?.x || 0)} XP</p>
    ${on}<div class="row">${Q.next && !on ? `<button type="button" id="ckStudy">${red.length ? 'Study your weakest topic' : 'Start review'}</button>` : ''}<button type="button" class="${Q.next || on ? 'ghost' : ''}" id="qzDone">Done</button></div>
    ${group(red, 'Weak spots: rated red', 'These come up first, in your plan and in your flashcards.')}
    ${group(amber, 'Right: rated amber', '')}
    ${group(later, 'Not learned yet: left unrated', 'These won’t be suggested for now.')}
    <p class="note">These ratings are a starting point. Change any of them on the topic’s page.</p></div>`;
}

function render() {
  const box = $('qzBox');
  if (Q.end && Q.check) {
    box.style.setProperty('--c', 'var(--amb)'); box.innerHTML = checkEnd(); (box.querySelector('.dp-next') || $('ckStudy') || $('qzDone')).focus({preventScroll:true});
    return;
  }
  if (Q.end && Q.beat) {
    box.style.setProperty('--c', 'var(--amb)'); box.innerHTML = `<div class="qcard qz qzend">${beatEnd(Q, Q.z ? fmt(Q.z.x) : '')}</div>`; readyLink(Q); $('qzScore').focus({preventScroll:true});
    return;
  }
  if (Q.end) {
    const n = Q.list.length, z = Q.z, on = Q.from === 'today' ? nextButton() : '', go1 = on.startsWith('<button'), one = /^[td]:([^,]+)$/.exec(Q.sc)?.[1];
    box.style.setProperty('--c', 'var(--amb)');
    box.innerHTML = `<div class="qcard qz qzend"><p class="qzeye">Round done</p><h2 id="qzScore">${Q.ok} out of ${n}</h2>
      <p class="meta">+${fmt(z?.x || 0)} XP${Q.best > 1 ? ` · longest run ${Q.best} in a row` : ''}${n >= 5 && Q.ok === n ? ' · every answer right' : ''}</p>
      ${on}<div class="row"><button type="button" class="${go1 ? 'ghost' : ''}" id="qzAgain">Another round</button><button type="button" class="ghost" id="qzDone">Done</button>${canSend(Q) ? beatButton() : ''}</div><p class="note" id="qzSaid" role="status"></p>
      ${greenAsk(one, n >= 5 && Q.ok / n >= .8)}${Q.miss.length ? `<div class="block"><h4>Look at these again</h4><p class="note" style="margin:0 0 6px">They’re in today’s flashcards, so you’ll practise remembering them, not just spotting them.</p><ul class="clist">${Q.miss.map(it => `<li><b>${show(it.c.q, it.c.k)}</b><br><span>${lines(short(it.c), it.c.k)}</span></li>`).join('')}</ul></div>` : ''}</div>`;
    if (canSend(Q)) readyLink(Q);
    (box.querySelector('.dp-next') || $('qzAgain')).focus({preventScroll:true});
    return;
  }
  const it = Q.list[Q.i], c = it.c, done = Q.picked != null, n = Q.list.length, right = done && Q.picked === it.right, them = Q.beat && rights(Q.beat.marks), col = `var(--${c.k || 'tint'})`;
  box.style.setProperty('--c', col);
  box.innerHTML = `<div class="sbar qzbar"><button type="button" class="ghost x sbx" id="qzEnd" aria-label="End ${Q.check ? 'check' : 'quiz'}">${CROSS}<span>End ${Q.check ? 'check' : 'quiz'}</span></button><span class="note sn qzn">${Q.i + 1} of ${n}${Q.beat ? `<span class="qzto"> · ${them} to beat</span>` : ''}</span>
      <span class="qzrun${Q.run >= 3 ? ' hot' : ''}" ${Q.run >= 2 ? '' : 'hidden'}>${icon('streak')}${Q.run}<span class="w"> in a row</span></span><div class="prog"><i style="--k:${(Q.i + (done ? 1 : 0)) / n}"></i></div></div>
    <div class="qcard qz">
      <div class="chip"><span class="sw" style="--c:${col}"></span><span>${place(c)}</span></div>
      <p class="q" id="qzQ">${show(c.q, c.k)}</p>
      <div class="qzopts" id="qzOpts" role="group" aria-labelledby="qzQ">${choices(it, Q.picked, c.k)}</div>
      ${Q.check && !done ? '<button type="button" class="ghost qznl" id="qzNL">Not learned yet</button>' : ''}
      ${done && c.s ? `<div class="qzwork"><b>Working</b><p>${show(c.a, c.k)}</p></div>` : ''}
      <div class="qzfoot"><p class="qzfb" role="status">${!done ? '' : Q.check ? checkFB(c, right) : right ? `<b>Right.</b> ${Q.beat && Q.ok + Q.free === them + 1 ? `That’s you past their ${them}.` : Q.guest ? '' : Q.run >= 3 ? `${Q.run} in a row, 3 XP each.` : Q.run === 2 ? 'One more in a row for 3 XP each.' : ''}` : `<b>Not this one.</b> The right answer is ticked.${Q.guest || it.far ? '' : ' It’s now in today’s flashcards.'}`}</p>
        ${done ? `<button type="button" id="qzNext">${Q.i + 1 < n ? 'Next' : 'See results'}</button>` : `<span class="note keys">${Q.check ? 'Keys 1 to 4 answer, N if you haven’t learned it yet.' : 'Keys 1 to 4 also answer.'}</span>`}</div>
    </div>`;
  if (done) $('qzNext').focus({preventScroll:true});
  else box.querySelector('[data-o="0"]')?.focus({preventScroll:true});
}
/* the subject and topic a question is on: in a challenge, it may not be one of yours */
const place = c => { const s = SUBJ[c.k]?.name || CATALOGUE[c.k]?.name || '', t = topicLabel(c.topic) || (Q.beat?.t !== s && Q.beat?.t) || ''; return [s, t].filter(Boolean).map(esc).join(' · '); };
/* what the check did with the topic */
function checkFB(c, right) {
  const v = Q.rated[c.topic], t = esc(topicLabel(c.topic));
  if (Q.picked < 0) return `<b>That’s fine.</b> The answer is ticked. ${v === 0 ? `${t} is left unrated for now.` : ''}`;
  if (right) return `<b>Right.</b> ${v === 2 ? `${t} is rated amber.` : ''}`;
  return `<b>Not this one.</b> The right answer is ticked. ${v === 1 ? `${t} is rated red, so its cards come up first.` : ''}`;
}
function leave() { const to = Q?.from || 'today'; go(to); }

export function initQuiz() {
  /* the quiz pane only opens with a round; leaving it ends the round (answers so far are kept) */
  setGuard(t => { if (t === 'quiz' && !Q) return 'today'; if (t !== 'quiz' && Q) { spend(); Q = null; refresh(); } return t; });
  addEventListener('pagehide', spend);
  setNavFor(t => t === 'quiz' ? Q?.from || 'today' : t);
  const box = $('qzBox');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !Q) return;
    if (b.dataset.o != null) answer(+b.dataset.o);
    else if (b.id === 'qzNL') answer(-1);
    else if (b.id === 'qzNext') next();
    else if (b.id === 'ckStudy' && Q.next) startSession(Q.next, Q.from);
    else if (b.dataset.topic) { openTopic(b.dataset.topic); go('subjects'); }
    else if (b.id === 'qzEnd' || b.id === 'qzDone') leave();
    else if (b.id === 'qzAgain') { const {sc, from} = Q; startQuiz(sc, from); }
    else if (b.id === 'qzBeat') sendBeat();
    else if (b.id === 'qzJoin') openPicker();
  });
  document.addEventListener('keydown', e => {
    if (!Q || Q.end || $('p-quiz').hidden || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = +e.key;
    if (Q.picked == null && k >= 1 && k <= Q.list[Q.i].opts.length) { e.preventDefault(); answer(k - 1); }
    else if (Q.picked == null && Q.check && e.key.toLowerCase() === 'n') { e.preventDefault(); answer(-1); }
  });
}
