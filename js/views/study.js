/* A flashcard session: type an answer, reveal, rate yourself; then a summary. */
import { $, esc, T0, emit } from '../util.js';
import { SUBJ, topicRef } from '../course.js';
import { S, putSrs, putStats, refresh, label, topicLabel } from '../store.js';
import { buildQueue, queueSize, schedule, isNew, dayStat, ivl, short } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { openTopic } from './subjects.js';
import { confetti, reduced } from '../motion.js';
import { logSession } from './today.js';
import { xpNow, gain } from '../xp.js';
import { explain, aiMsg } from '../ai.js';
import { sfx } from '../sound.js';

let ss = null, lastSum = null;
const view = v => { $('lSess').hidden = v !== 'sess'; $('lDone').hidden = v !== 'done'; };

/* how you like to study, on this device: whether you type your answers (laptops do, phones don't, until you say),
   and whether you've found out about swiping */
const LK = 'swotbook-study';
let how = {}; try { how = JSON.parse(localStorage.getItem(LK)) || {}; } catch (e) {}
const keepHow = o => { how = {...how, ...o}; try { localStorage.setItem(LK, JSON.stringify(how)); } catch (e) {} };
const touch = () => matchMedia('(pointer:coarse)').matches;
const typing = () => how.type ? how.type === 'on' : !touch();

/* sc: 'mix', a subject key or 't:<topic>'; from: the tab to return to; most: stop after this many cards */
export function startSession(sc, from, most) {
  let q = buildQueue(sc); if (!q.length) return;
  if (most) q = q.slice(0, most);
  ss = {q, total:q.length, seen:new Set, ok:0, n:0, again:{}, topics:{}, start:Date.now(), rev:false, typed:'', undo:null};
  lastSum = {from:from || 'today', sc, most}; view('sess'); go('study'); renderCard();
}
/* a leading quote mark hangs into the margin so the words line up with the text below */
const hung = t => { const m = /^["'“‘«]/.exec(t); return m ? `<span class="hang">${esc(m[0])}</span>${esc(t.slice(1))}` : esc(t); };
/* the card's height follows whichever face is showing */
const fitCard = () => { const f = $(ss?.rev ? 'sAns' : 'sFront'); $('sCard').style.height = f.offsetHeight + 'px'; };
/* Explain this (Claude copy only): streams a short explanation under the answer */
let exCtl = null;
async function explainCard() {
  const c = ss?.q[0]; if (!c || !ss.rev) return;
  if (exCtl) { exCtl.abort(); return; }
  const ctl = exCtl = new AbortController(), b = $('sExplain'), out = $('sExp'), here = () => ss?.q[0] === c && ss.rev;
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
  const u = new SpeechSynthesisUtterance(String(text).replace(/[_^*]/g, ' ')), v = speechSynthesis.getVoices().find(x => /^en[-_]GB/i.test(x.lang));
  u.lang = 'en-GB'; if (v) u.voice = v;
  u.onend = u.onerror = () => b.classList.remove('on');
  b.classList.add('on'); speechSynthesis.speak(u);
}

function renderCard() {
  const c = ss.q[0], flip = $('sFlip');
  hush();
  exCtl?.abort(); exCtl = null; $('sExplain').textContent = 'Explain this'; $('sExp').hidden = true; $('sExp').textContent = '';
  $('sProg').style.setProperty('--k', (ss.total - new Set(ss.q.map(x => x.id)).size) / ss.total);
  $('sLeft').textContent = ss.q.length + ' left';
  $('sChip').innerHTML = $('sChip2').innerHTML = `<span class="sw" style="--c:var(--${c.k})"></span><span>${SUBJ[c.k].name} · ${esc(topicLabel(c.topic))}${isNew(c) ? ' · <b>new</b>' : ''}</span>`;
  $('sQ').innerHTML = $('sQ2').innerHTML = hung(c.q);
  $('sFront').inert = ss.rev; $('sAns').inert = !ss.rev;
  const ty = typing(); $('sType').hidden = !ty; $('sFront').classList.toggle('tap', !ty); $('sTypeT').textContent = ty ? 'Don’t type' : 'Type my answer';
  $('sUndo').hidden = !ss.undo; $('sSwipe').hidden = !ss.rev || !touch() || !!how.swiped;
  if (!ss.rev) {
    if (flip.classList.contains('flipped')) {
      /* next card: turn back over instantly (so the new answer never shows) and slide the new card in */
      flip.classList.add('snap'); flip.classList.remove('flipped'); void flip.offsetWidth; flip.classList.remove('snap');
      if (!reduced()) $('sCard').animate([{opacity:0, transform:'translateX(28px)'}, {opacity:1, transform:'none'}], {duration:280, easing:'cubic-bezier(.2,.7,.3,1)'});
    }
    $('sIn').value = ss.typed; setTimeout(() => $(ty ? 'sIn' : 'sReveal').focus({preventScroll:true}), 0);
  } else {
    $('sYours').hidden = !ss.typed.trim(); $('sYours').textContent = 'You wrote: ' + ss.typed;
    /* the answer in a few words, big enough to stick; a practice question's working waits behind a tap */
    const a = short(c); $('sA').innerHTML = hung(a); $('sA').classList.toggle('short', a.length <= 90);
    $('sWork').hidden = !c.s; $('sWork').open = false; $('sWorkP').textContent = c.s ? c.a : '';
    [1, 2, 3, 4].forEach(g => { $('r' + g).querySelector('small').textContent = ivl(schedule(c, g).i); });
    flip.classList.add('flipped'); sfx('flip');
    $('r3').focus({preventScroll:true});
  }
  fitCard();
}
function reveal() { if (!ss || ss.rev) return; ss.typed = $('sIn').value; ss.rev = true; renderCard(); }
/* saves one rating of a flashcard: its next review, today's numbers and the XP (Pip's "Quiz me" uses it too) */
export function recordReview(c, g, at) {
  const wasNew = isNew(c), b = xpNow();
  S.srs = {...S.srs, [c.id]:schedule(c, g)};
  const d = T0(), st = {...dayStat(d)}; st.n++; if (g >= 3) st.ok++; if (wasNew) st.nw++;
  S.stats = {days:{...S.stats.days, [d]:st}}; putSrs(); putStats(); gain(b, at);
}
function rate(g) {
  if (!ss || !ss.rev) return;
  const d = T0(), c = ss.q[0];
  ss.undo = {c, q:[...ss.q], srs:S.srs[c.id], d, day:S.stats.days[d], seen:new Set(ss.seen), n:ss.n, ok:ss.ok, topics:{...ss.topics}, again:{...ss.again}};
  ss.q.shift();
  if (g >= 3) confetti($('r' + g), g === 4 ? 18 : 12);
  recordReview(c, g, $('r' + g));
  emit('card-rated', {g});
  if (!ss.seen.has(c.id)) { ss.seen.add(c.id); ss.n++; if (g >= 3) ss.ok++; }
  ss.topics[c.topic] = (ss.topics[c.topic] || 0) + 1;
  if (g === 1) { ss.again[c.topic] = (ss.again[c.topic] || 0) + 1; ss.q.splice(Math.min(3 + Math.floor(Math.random() * 3), ss.q.length), 0, c); }
  ss.rev = false; ss.typed = '';
  if (ss.q.length) renderCard(); else endSession();
}
/* pressed the wrong button: the card comes back, answer showing, as if you hadn't rated it */
function undo() {
  const u = ss?.undo; if (!u) return;
  const m = {...S.srs}; if (u.srs) m[u.c.id] = u.srs; else delete m[u.c.id]; S.srs = m;
  const days = {...S.stats.days}; if (u.day) days[u.d] = u.day; else delete days[u.d]; S.stats = {days};
  putSrs(); putStats();
  Object.assign(ss, {q:u.q, seen:u.seen, n:u.n, ok:u.ok, topics:u.topics, again:u.again, undo:null, rev:true, typed:''});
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

function endSession() {
  hush();
  if (!ss) return;
  const mins = Math.max(1, Math.round((Date.now() - ss.start) / 60000));
  const top = Object.entries(ss.topics).sort((a, b) => b[1] - a[1])[0];
  lastSum = {...lastSum, mins, topic:top?.[0], logged:false};
  const weak = Object.entries(ss.again).sort((a, b) => b[1] - a[1]).slice(0, 4);
  $('dTitle').textContent = ss.n ? `${ss.n} card${ss.n === 1 ? '' : 's'}, ${Math.round(ss.ok / ss.n * 100)}% remembered first time` : 'Session ended';
  $('dWeak').innerHTML = weak.length ? '<h4 style="margin-top:18px">Look at these again</h4><ul class="clist">' + weak.map(([id, n]) => { const r = topicRef(id); return `<li><button type="button" class="ghost x" data-open="${id}">${esc(SUBJ[r.k].name)} · ${esc(label(r.k, r.t))}</button><em>${n} forgotten</em></li>`; }).join('') + '</ul><p class="note">Blurt these topics, then try a few exam questions on them.</p>' : '<p class="note">No cards forgotten. Nice work.</p>';
  $('dLog').disabled = !top; $('dLog').textContent = top ? `Add ${mins} min to your revision chart` : 'Add to chart';
  const n = ss.n, pct = n ? Math.round(ss.ok / n * 100) : 0;
  ss = null; view('done'); refresh();
  const q = queueSize(lastSum.sc), left = q.due + q.nw, next = Math.min(left, lastSum.most || 10);
  $('dMore').hidden = !left; $('dMore').textContent = `Keep going · ${next} more`; lastSum.next = next;
  window.scrollTo({top:0, behavior:'instant'});
  emit('cards-done', {n, pct});
}

export function initStudy() {
  /* the study pane only opens with a session or its summary; leaving it ends the session */
  setGuard(t => { if (t === 'study' && !ss && $('lDone').hidden) return 'today'; if (t !== 'study') ss = null; return t; });
  setNavFor(t => t === 'study' ? lastSum?.from || 'today' : t);
  $('sReveal').addEventListener('click', reveal);
  $('sExplain').addEventListener('click', explainCard);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (ss) fitCard(); }); ro.observe($('sFront')); ro.observe($('sAns')); }
  $('sIn').addEventListener('input', e => { if (ss) ss.typed = e.target.value; });
  $('sIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); reveal(); } });
  document.querySelector('.rate').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) rate(+b.dataset.g); });
  document.addEventListener('keydown', e => {
    if (!ss || $('p-study').hidden || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    if (ss.undo && (e.key === 'u' || (e.key === 'z' && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); undo(); }
    else if (!ss.rev && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('#sEnd,#sUndo,#sTypeT,.sayit')) { e.preventDefault(); reveal(); }
    else if (ss.rev && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); rate(+e.key); }
  });
  $('sEnd').addEventListener('click', endSession);
  $('sUndo').addEventListener('click', undo);
  $('dMore').addEventListener('click', () => startSession(lastSum.sc, lastSum.from, lastSum.next));
  $('sTypeT').addEventListener('click', () => { keepHow({type:typing() ? 'off' : 'on'}); if (ss) renderCard(); });
  /* not typing: tap anywhere on the card to turn it over */
  $('sFront').addEventListener('click', e => { if (!typing() && !e.target.closest('button,a,textarea')) reveal(); });
  initSwipe();
  $('sSay').hidden = $('sSay2').hidden = !voice;
  $('sSay').addEventListener('click', e => ss && speak(ss.q[0].q, e.currentTarget));
  $('sSay2').addEventListener('click', e => ss && speak(short(ss.q[0]), e.currentTarget));
  $('sWork').addEventListener('toggle', fitCard);
  $('dBack').addEventListener('click', () => { view('sess'); go(lastSum?.from || 'today'); });
  $('dLog').addEventListener('click', () => {
    if (!lastSum?.topic || lastSum.logged) return;
    logSession({subj:topicRef(lastSum.topic).k, topic:lastSum.topic, mins:lastSum.mins, kind:'Flashcards', src:'cards'});
    lastSum.logged = true; $('dLog').disabled = true; $('dLog').textContent = 'Added to your chart'; refresh();
  });
  $('dWeak').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (!b) return; view('sess'); go('subjects'); openTopic(b.dataset.open); });
}
