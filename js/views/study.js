/* A flashcard session: recall the answer (or type it), turn the card over, rate yourself; then a summary.
   A card you've never met isn't sprung on you. It's shown with its answer first ('see') and asked a few cards later.
   Learn takes a handful of new cards through three steps: read it, choose its answer out of four ('pick'), recall it.
   Reading and choosing don't count as reviews and earn no XP: only recalling does. */
import { $, esc, T0, emit } from '../util.js';
import { SUBJ } from '../course.js';
import { S, putSrs, putStats, refresh, topicLabel } from '../store.js';
import { buildQueue, recap, queueSize, schedule, isNew, dayStat, ivl, short, brief, deck, newCards, learnNext, batch } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { confetti, reduced, ring } from '../motion.js';
import { logTime } from './today.js';
import { nextButton } from './dayplan.js';
import { greenAsk } from './goals.js';
import { known } from '../prep.js';
import { withWrong, optionsFor, choices } from './quiz.js';
import { xpNow, gain } from '../xp.js';
import { explain, aiMsg } from '../ai.js';
import { sfx } from '../sound.js';
import { show, lines, aloud } from '../maths.js';
import { typed } from '../typed.js';
import { load, keep } from '../local.js';

let ss = null, lastSum = null, again = null;   // the session, what it was for, and what “Keep going” starts
const view = v => { $('lSess').hidden = v !== 'sess'; $('lDone').hidden = v !== 'done'; };

/* how you like to study, on this device: whether you type your answers (laptops do, phones don't, until you say),
   and whether you've found out about swiping */
const LK = 'swotbook-study';
let how = load(LK) || {};
const keepHow = o => { how = {...how, ...o}; keep(LK, how); };
const touch = () => matchMedia('(pointer:coarse)').matches;
const typing = () => how.type ? how.type === 'on' : !touch();

/* sc: what to study (see scIds in srs.js); from: the tab to return to; most: stop after this many cards */
export function startSession(sc, from, most) {
  let q = buildQueue(sc, most); if (!q.length) return;
  if (most) q = q.slice(0, most);
  begin(q, {from:from || 'today', sc, most});
}
/* a few cards on what you did in class today */
export function startRecap(ids, from) { const q = recap(ids); if (q.length) begin(q, {from, sc:'d:' + ids.join(','), most:q.length}); }
/* the next few new cards of a deck, each one read, chosen, then recalled */
export const startLearn = (sc, from) => withWrong(newCards(sc).map(c => c.k), () => { const q = learnNext(sc); if (q.length) begin(q, {from:from || 'cards', sc, learn:true}); });
/* o: {from, sc, most, learn}, kept for the finish screen */
function begin(q, o) {
  spend(); ss = {q, of:q.length, learn:!!o.learn, step:{}, pick:null, seen:new Set, ok:0, n:0, miss:[], spent:{}, all:0, last:Date.now(), x0:xpNow().total, rev:false, typed:'', undo:null};
  /* practice questions are asked straight away, except in Learn, where the first look is a worked example */
  if (o.learn || S.prefs.meet !== 'off') for (const c of q) if (isNew(c) && (o.learn || !c.s)) ss.step[c.id] = 'see';
  ss.work = left(); lastSum = o; view('sess'); go('study'); renderCard();
}
/* what happens to a card next: 'see', 'pick' or 'ask' */
const stepOf = c => ss.step[c.id] || 'ask';
/* steps still to go, for the progress bar */
const left = () => ss.q.reduce((n, c) => n + ({see:ss.learn ? 3 : 2, pick:2, ask:1})[stepOf(c)], 0);
/* is the answer side showing? */
const backUp = () => !!ss && (ss.rev || stepOf(ss.q[0]) === 'see');
/* what there is to do with one deck, the most useful first: [button, what it does] */
export function deckSteps(id, from) {
  const due = queueSize('r:' + id).due, nw = batch(newCards('t:' + id).length), L = [];
  if (due) L.push([`Review ${due} due`, () => startSession('r:' + id, from)]);
  if (nw) L.push([due ? `Learn ${nw} new` : `Learn ${nw} new card${nw === 1 ? '' : 's'}`, () => startLearn('d:' + id, from)]);
  if (!L.length && deck(id).cards.length) L.push(['Practise', () => startSession('d:' + id, from)]);
  return L;
}
/* a leading quote mark hangs into the margin so the words line up with the text below */
const hung = (t, k) => { const h = show(t, k), m = /^[“‘«]/.exec(h); return m ? `<span class="hang">${m[0]}</span>${h.slice(1)}` : h; };
/* an answer with several points keeps them apart */
const inLines = (t, k) => t.includes('\n') ? t.split(/\n+/).filter(l => l.trim()).map(l => `<span class="ln">${hung(l.trim(), k)}</span>`).join('') : hung(t, k);
/* the card's height follows whichever face is showing */
const fitCard = () => { if (!$('sFlip').hidden) $('sCard').style.height = $(backUp() ? 'sAns' : 'sFront').offsetHeight + 'px'; };
/* Explain this (Claude copy only): streams a short explanation under the answer */
let exCtl = null;
async function explainCard() {
  const c = ss?.q[0]; if (!c || !backUp()) return;
  if (exCtl) { exCtl.abort(); return; }
  const ctl = exCtl = new AbortController(), b = $('sExplain'), out = $('sExp'), here = () => ss?.q[0] === c && backUp();
  b.textContent = 'Stop'; out.hidden = false; out.textContent = 'Thinking…';
  try { await explain({subject:SUBJ[c.k].name, topic:topicLabel(c.topic), q:c.q, a:c.a, typed:ss.typed, signal:ctl.signal, onText:({text}) => { if (here()) out.textContent = text; }}); }
  catch (e) { if (here()) { const m = aiMsg(e); out.textContent = [e.text, m].filter(Boolean).join('\n\n'); out.hidden = !out.textContent; } }
  finally { if (exCtl === ctl) { exCtl = null; b.textContent = 'Explain this'; } }
}

/* read aloud: the question on the front, the answer on the back, in a British voice where there is one */
const voice = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
function hush() { if (voice) speechSynthesis.cancel(); document.querySelectorAll('.sayit.on').forEach(b => b.classList.remove('on')); }
function speak(text, b) {
  if (!voice) return;
  const was = b.classList.contains('on'); hush(); if (was) return;
  const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find(x => /^en[-_]GB/i.test(x.lang));
  u.lang = 'en-GB'; if (v) u.voice = v;
  u.onend = u.onerror = () => b.classList.remove('on');
  b.classList.add('on'); speechSynthesis.speak(u);
}

/* turns the card to its front or back without the turning animation, so an answer never flashes past */
function turn(back) { const f = $('sFlip'); f.classList.add('snap'); f.classList.toggle('flipped', back); void f.offsetWidth; f.classList.remove('snap'); }
const slide = el => { if (!reduced()) el.animate([{opacity:0, transform:'translateX(28px)'}, {opacity:1, transform:'none'}], {duration:280, easing:'cubic-bezier(.2,.7,.3,1)'}); };
/* fresh: this is the next card, not the same one drawn again */
function renderCard(fresh) {
  const c = ss.q[0], st = stepOf(c), see = st === 'see', back = ss.rev || see, flip = $('sFlip');
  hush();
  exCtl?.abort(); exCtl = null; $('sExplain').textContent = 'Explain this'; $('sExp').hidden = true; $('sExp').textContent = '';
  $('sProg').style.setProperty('--k', 1 - left() / ss.work);
  $('sLeft').textContent = ss.q.length + ' left';
  const chip = `<span class="sw" style="--c:var(--${c.k})"></span><span>${esc(SUBJ[c.k].name)} · ${esc(topicLabel(c.topic))}${isNew(c) ? ' · <b>new</b>' : ''}</span>`;
  const pk = st === 'pick'; flip.hidden = pk; $('sPick').hidden = !pk; $('sHint').hidden = st !== 'ask'; $('sUndo').hidden = !ss.undo;
  if (pk) { $('sSwipe').hidden = true; return renderPick(c, chip, fresh); }
  $('sPick').innerHTML = '';
  $('sChip').innerHTML = $('sChip2').innerHTML = chip;
  $('sQ').innerHTML = $('sQ2').innerHTML = hung(c.q, c.k); $('sQ').classList.toggle('long', c.q.length > 130);
  $('sFront').inert = back; $('sAns').inert = !back;
  const ty = typing(); $('sType').hidden = !ty; $('sFront').classList.toggle('tap', !ty); $('sTypeT').textContent = ty ? 'Don’t type' : 'Type my answer';
  $('sSwipe').hidden = !ss.rev || !touch() || !!how.swiped;
  if (back) {
    $('sYours').hidden = !ss.typed.trim(); $('sYours').innerHTML = 'You wrote: ' + typed(ss.typed, c.k);
    /* the answer in a few words, big enough to stick; a practice question's working waits behind a tap */
    const a = brief(c), more = c.f ? c.a.slice(a.length).trim() : ''; $('sA').innerHTML = inLines(a, c.k) + (more ? `<span class="ln s-more">${lines(more, c.k)}</span>` : ''); $('sA').classList.toggle('short', a.length <= 90);
    $('sAns').classList.toggle('mid', a.length <= 90 && !ss.typed.trim());   // like the front, unless there's your own answer to compare it with
    $('sWork').hidden = !c.s; $('sWork').open = see; $('sWorkP').innerHTML = c.s ? show(c.a, c.k) : '';
    [1, 2, 3, 4].forEach(g => { $('r' + g).querySelector('small').textContent = ivl(schedule(c, g).i); });
  }
  /* a new card shows its answer straight away, with Next where the ratings go */
  flip.classList.toggle('see', see); $('sMet').hidden = !see; $('sHow').hidden = $('sRate').hidden = see; $('sMetTip').hidden = !see || (how.met || 0) >= 3;
  if (see || !ss.rev) { turn(see); if (fresh) slide(flip); } else { flip.classList.add('flipped'); sfx('flip'); }
  if (see) $('sNext').focus({preventScroll:true});
  else if (ss.rev) $('r3').focus({preventScroll:true});
  else { $('sIn').value = ss.typed; setTimeout(() => $(ty ? 'sIn' : 'sReveal').focus({preventScroll:true}), 0); }
  fitCard();
}
function reveal() { if (!ss || ss.rev || stepOf(ss.q[0]) !== 'ask') return; ss.typed = $('sIn').value; ss.rev = true; renderCard(); }

/* ---------- meeting a new card ---------- */
/* how long this card took, up to a minute and a half (you may have put the phone down) */
function clock(c) { const s = Math.min(90, (Date.now() - ss.last) / 1000); ss.last = Date.now(); ss.all += s; ss.spent[c.topic] = (ss.spent[c.topic] || 0) + s; }
/* the card at the top comes back n cards later, for its next step */
function later(step, n) {
  const c = ss.q.shift(); clock(c); ss.step[c.id] = step; ss.q.splice(Math.min(n, ss.q.length), 0, c);
  Object.assign(ss, {pick:null, undo:null, rev:false, typed:''}); renderCard(true); sfx('next');
}
const seeing = () => !!ss && !ss.rev && stepOf(ss.q[0]) === 'see';
function met() { if (!seeing()) return; keepHow({met:(how.met || 0) + 1}); later(ss.learn ? 'pick' : 'ask', 3); }
/* choosing its answer out of four */
function renderPick(c, chip, fresh) {
  const p = ss.pick ||= {...optionsFor(c), got:null}, done = p.got != null, box = $('sPick');
  turn(false); box.style.setProperty('--c', `var(--${c.k})`);
  box.innerHTML = `<div class="chip">${chip}</div><p class="q" id="spQ">${show(c.q, c.k)}</p><div class="qzopts" role="group" aria-labelledby="spQ">${choices(p, p.got, c.k)}</div>
    ${done && c.s ? `<div class="qzwork"><b>Working</b><p>${show(c.a, c.k)}</p></div>` : ''}
    <div class="qzfoot"><p class="qzfb" role="status">${!done ? '' : p.got === p.right ? '<b>Right.</b> Next time, from memory.' : '<b>Not this one.</b> The right answer is ticked. You’ll get another go.'}</p>${done ? '<button type="button" id="spNext">Next</button>' : '<span class="note keys">Keys 1 to 4 also answer.</span>'}</div>`;
  if (fresh) slide(box);
  (done ? $('spNext') : box.querySelector('[data-o]')).focus({preventScroll:true});
}
function choose(o) { const p = ss?.pick; if (!p || p.got != null || !p.opts[o]) return; p.got = o; emit('learn-pick', {right:o === p.right}); renderCard(); }
function chosen() { const p = ss?.pick; if (p?.got == null) return; const right = p.got === p.right; later(right ? 'ask' : 'pick', right ? 3 : 2); }
/* saves one rating of a flashcard: its next review, today's numbers and the XP (Pip's "Quiz me" uses it too) */
export function recordReview(c, g, at) {
  const wasNew = isNew(c), b = xpNow();
  S.srs = {...S.srs, [c.id]:schedule(c, g)};
  const d = T0(), st = {...dayStat(d)}; st.n++; if (g >= 3) st.ok++; if (wasNew) st.nw++;
  S.stats = {days:{...S.stats.days, [d]:st}}; putSrs(); putStats(); gain(b, at);
}
/* on a new card, “I know this one” rates it Easy without asking (it still comes back in a few days to check) */
function rate(g) {
  const see = seeing(); if (!ss || !(ss.rev || see)) return;
  const d = T0(), c = ss.q[0], b = $(see ? 'sKnow' : 'r' + g);
  ss.undo = {c, q:[...ss.q], step:{...ss.step}, rev:!see, srs:S.srs[c.id], d, day:S.stats.days[d], seen:new Set(ss.seen), n:ss.n, ok:ss.ok, miss:[...ss.miss]};
  ss.q.shift(); delete ss.step[c.id];
  if (g >= 3) confetti(b, g === 4 ? 18 : 12);
  recordReview(c, g, b);
  if (!ss.seen.has(c.id)) { ss.seen.add(c.id); ss.n++; if (g >= 3) ss.ok++; }
  emit('card-rated', {g, at:ss.n, of:ss.of});
  clock(c);
  if (g === 1) { if (!ss.miss.includes(c)) ss.miss.push(c); ss.q.splice(Math.min(3 + Math.floor(Math.random() * 3), ss.q.length), 0, c); }
  ss.rev = false; ss.typed = '';
  if (ss.q.length) renderCard(true); else endSession();
}
/* pressed the wrong button: the card comes back, answer showing, as if you hadn't rated it */
function undo() {
  const u = ss?.undo; if (!u) return;
  const m = {...S.srs}; if (u.srs) m[u.c.id] = u.srs; else delete m[u.c.id]; S.srs = m;
  const days = {...S.stats.days}; if (u.day) days[u.d] = u.day; else delete days[u.d]; S.stats = {days};
  putSrs(); putStats();
  Object.assign(ss, {q:u.q, step:u.step, pick:null, seen:u.seen, n:u.n, ok:u.ok, miss:u.miss, undo:null, rev:u.rev, typed:''});
  renderCard(); refresh();
}

/* swiping the answer: right for Got it, left for Forgot. The card follows your finger and springs back if you change your mind */
function initSwipe() {
  const el = $('sFlip'); let g = null, swiped = -1e4;
  const set = (x, ms) => { el.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.8,.3,1)` : 'none'; el.style.transform = x ? `translateX(${x}px) rotate(${x * .03}deg)` : ''; el.style.setProperty('--y', Math.min(1, Math.max(0, x / 90))); el.style.setProperty('--n', Math.min(1, Math.max(0, -x / 90))); };
  el.addEventListener('pointerdown', e => { if (!ss?.rev || e.pointerType === 'mouse' || !e.isPrimary || g) return; g = {id:e.pointerId, x:e.clientX, y:e.clientY, on:false, v:0, lx:e.clientX, lt:e.timeStamp}; });
  el.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 10) return; g.on = true; g.x = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (err) {} return; }
    const dt = e.timeStamp - g.lt; if (dt > 0) { g.v = .6 * g.v + .4 * (e.clientX - g.lx) / dt; g.lx = e.clientX; g.lt = e.timeStamp; }
    set(dx, 0);
  });
  const end = e => {
    if (!g || e.pointerId !== g.id) return;
    const s = g, dx = e.clientX - s.x; g = null; if (!s.on) return;
    swiped = performance.now();
    const go = e.type === 'pointerup' && (Math.abs(dx) > 90 || (Math.abs(dx) > 30 && Math.abs(s.v) > .5 && s.v * dx > 0));
    if (!go) return set(0, 260);
    keepHow({swiped:1});
    const card = ss.q[0], done = () => { set(0, 0); if (ss?.rev && ss.q[0] === card) rate(dx > 0 ? 3 : 1); };
    if (reduced()) return done();
    set(Math.sign(dx) * innerWidth * 1.1, 200); setTimeout(done, 190);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('click', e => { if (performance.now() - swiped < 250) { e.stopPropagation(); e.preventDefault(); } }, true);   // the end of a swipe isn't a tap
}

/* the time you spent adds itself to your week, also when you leave part-way through */
function spend() { if (ss) { logTime(ss.spent, 'Flashcards', 'cards'); ss.spent = {}; } }
/* the end: how many you remembered, the next thing in today's plan (if you came from Today), and the ones you forgot */
function endSession() {
  hush();
  if (!ss) return;
  const {n, ok, miss, learn} = ss, from = lastSum?.from || 'today', sc = lastSum.sc;
  if (!n) { spend(); ss = null; view('sess'); go(from); return; }   // nothing rated: straight back
  const mins = Math.round(ss.all / 60), xp = xpNow().total - ss.x0, pct = Math.round(ok / n * 100);
  spend(); ss = null; view('done'); refresh();
  $('dRing').innerHTML = ring(pct, pct >= 80 ? 'met' : '') + `<b>${pct}%</b>`;
  $('dTitle').textContent = `${n} ${learn ? 'new ' : ''}card${n === 1 ? '' : 's'} done`;
  $('dSub').textContent = `${ok === n ? n > 1 ? 'You knew every one' : 'You knew it' : `You knew ${ok} of them first time`}${mins ? ` · ${mins} min` : ''} · +${xp} XP`;
  const next = from === 'today' ? nextButton() : ''; $('dNext').innerHTML = next;
  const one = /^\w:([^,]+)$/.exec(sc)?.[1], k1 = one && known([one]);
  $('dWeak').innerHTML = greenAsk(one, k1?.n > 0 && k1.l / k1.n >= .8 && pct >= 80) + (miss.length ? `<h4>The ${miss.length === 1 ? 'one' : miss.length} you forgot</h4><ul class="clist">${miss.slice(0, 8).map(c => `<li><b>${show(c.q, c.k)}</b><br><span>${lines(short(c), c.k)}</span></li>`).join('')}</ul>${miss.length > 8 ? `<p class="note">And ${miss.length - 8} more. They’ll all come back soon.</p>` : ''}` : '');
  /* more of the same; once a deck's new cards or reviews are done, its (other) new cards */
  const deckOnly = learn || sc.startsWith('r:'), ids = 'd:' + sc.slice(2), q = queueSize(sc), go1 = next.startsWith('<button');
  const nw = deckOnly ? batch(newCards(ids).length) : 0, more = deckOnly ? nw : Math.min(q.due + q.nw, lastSum.most || 10, 20);
  again = deckOnly ? () => startLearn(ids, from) : () => startSession(sc, from, more);
  $('dMore').hidden = !more; $('dMore').textContent = deckOnly ? `Learn ${more} ${learn ? 'more' : `new card${more === 1 ? '' : 's'}`}` : `Keep going · ${more} more`; $('dMore').classList.toggle('ghost', from === 'today');
  $('dBack').classList.toggle('ghost', go1 || (from !== 'today' && !!more)); $('dBack').textContent = from === 'today' && !go1 ? 'Back to Today' : 'Done';
  window.scrollTo({top:0, behavior:'instant'}); $('dTitle').focus({preventScroll:true});
  emit('cards-done', {n, pct, today:from === 'today'});
}

export function initStudy() {
  /* the study pane only opens with a session or its summary; leaving it ends the session */
  setGuard(t => { if (t === 'study' && !ss && $('lDone').hidden) return 'today'; if (t !== 'study' && ss) { spend(); ss = null; refresh(); } return t; });
  addEventListener('pagehide', spend);
  setNavFor(t => t === 'study' ? lastSum?.from || 'today' : t);
  $('sReveal').addEventListener('click', reveal);
  $('sExplain').addEventListener('click', explainCard);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (ss) fitCard(); }); ro.observe($('sFront')); ro.observe($('sAns')); }
  $('sIn').addEventListener('input', e => { if (ss) ss.typed = e.target.value; });
  $('sIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); reveal(); } });
  document.querySelector('.rate').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) rate(+b.dataset.g); });
  document.addEventListener('keydown', e => {
    if (!ss || $('p-study').hidden || document.querySelector('dialog[open]') || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    if (ss.undo && (e.key === 'u' || (e.key === 'z' && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); undo(); }
    else if (ss.pick) { if (['1', '2', '3', '4'].includes(e.key) && ss.pick.got == null) { e.preventDefault(); choose(e.key - 1); } }
    else if (seeing()) { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,summary')) { e.preventDefault(); met(); } }
    else if (!ss.rev && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('#sEnd,#sUndo,#sTypeT,.sayit')) { e.preventDefault(); reveal(); }
    else if (ss.rev && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); rate(+e.key); }
  });
  $('sEnd').addEventListener('click', endSession);
  $('sUndo').addEventListener('click', undo);
  $('dMore').addEventListener('click', () => again?.());
  $('sNext').addEventListener('click', met);
  $('sKnow').addEventListener('click', () => rate(4));
  $('sPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'spNext') chosen(); else if (b.dataset.o != null) choose(+b.dataset.o); });
  $('sTypeT').addEventListener('click', () => { keepHow({type:typing() ? 'off' : 'on'}); if (ss) renderCard(); });
  /* not typing: tap anywhere on the card to turn it over */
  $('sFront').addEventListener('click', e => { if (!typing() && !e.target.closest('button,a,textarea')) reveal(); });
  initSwipe();
  $('sSay').hidden = $('sSay2').hidden = !voice;
  $('sSay').addEventListener('click', e => ss && speak(aloud(ss.q[0].q, ss.q[0].k), e.currentTarget));
  $('sSay2').addEventListener('click', e => ss && speak(aloud(short(ss.q[0]), ss.q[0].k), e.currentTarget));
  $('sWork').addEventListener('toggle', fitCard);
  $('dBack').addEventListener('click', () => { view('sess'); go(lastSum?.from || 'today'); });
}
