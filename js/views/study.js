/* A flashcard session: type an answer, reveal, rate yourself; then a summary. */
import { $, esc, T0, emit } from '../util.js';
import { SUBJ, topicRef } from '../course.js';
import { S, putSrs, putStats, refresh, label, topicLabel } from '../store.js';
import { buildQueue, schedule, isNew, dayStat, ivl, short } from '../srs.js';
import { go, setGuard, setNavFor } from '../router.js';
import { openTopic } from './subjects.js';
import { confetti, reduced } from '../motion.js';
import { logSession } from './today.js';
import { xpNow, gain } from '../xp.js';
import { explain, aiMsg } from '../ai.js';
import { sfx } from '../sound.js';

let ss = null, lastSum = null;
const view = v => { $('lSess').hidden = v !== 'sess'; $('lDone').hidden = v !== 'done'; };

/* sc: 'mix', a subject key or 't:<topic>'; from: the tab to return to */
export function startSession(sc, from) {
  const q = buildQueue(sc); if (!q.length) return;
  ss = {q, total:q.length, seen:new Set, ok:0, n:0, again:{}, topics:{}, start:Date.now(), rev:false, typed:''};
  lastSum = {from:from || 'today'}; view('sess'); go('study'); renderCard();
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
  if (!ss.rev) {
    if (flip.classList.contains('flipped')) {
      /* next card: turn back over instantly (so the new answer never shows) and slide the new card in */
      flip.classList.add('snap'); flip.classList.remove('flipped'); void flip.offsetWidth; flip.classList.remove('snap');
      if (!reduced()) $('sCard').animate([{opacity:0, transform:'translateX(28px)'}, {opacity:1, transform:'none'}], {duration:280, easing:'cubic-bezier(.2,.7,.3,1)'});
    }
    $('sIn').value = ss.typed; setTimeout(() => $('sIn').focus({preventScroll:true}), 0);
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
  const c = ss.q.shift();
  if (g >= 3) confetti($('r' + g), g === 4 ? 18 : 12);
  recordReview(c, g, $('r' + g));
  emit('card-rated', {g});
  if (!ss.seen.has(c.id)) { ss.seen.add(c.id); ss.n++; if (g >= 3) ss.ok++; }
  ss.topics[c.topic] = (ss.topics[c.topic] || 0) + 1;
  if (g === 1) { ss.again[c.topic] = (ss.again[c.topic] || 0) + 1; ss.q.splice(Math.min(3 + Math.floor(Math.random() * 3), ss.q.length), 0, c); }
  ss.rev = false; ss.typed = '';
  if (ss.q.length) renderCard(); else endSession();
}
function endSession() {
  hush();
  if (!ss) return;
  const mins = Math.max(1, Math.round((Date.now() - ss.start) / 60000));
  const top = Object.entries(ss.topics).sort((a, b) => b[1] - a[1])[0];
  lastSum = {...lastSum, mins, topic:top?.[0], logged:false};
  const weak = Object.entries(ss.again).sort((a, b) => b[1] - a[1]).slice(0, 4);
  $('dTitle').textContent = ss.n ? `${ss.n} cards, ${Math.round(ss.ok / ss.n * 100)}% remembered first time` : 'Session ended';
  $('dWeak').innerHTML = weak.length ? '<h4 style="margin-top:18px">Look at these again</h4><ul class="clist">' + weak.map(([id, n]) => { const r = topicRef(id); return `<li><button type="button" class="ghost x" data-open="${id}">${esc(SUBJ[r.k].name)} · ${esc(label(r.k, r.t))}</button><em>${n} forgotten</em></li>`; }).join('') + '</ul><p class="note">Blurt these topics, then try a few exam questions on them.</p>' : '<p class="note">No cards forgotten. Nice work.</p>';
  $('dLog').disabled = !top; $('dLog').textContent = top ? `Add ${mins} min to your revision chart` : 'Add to chart';
  const n = ss.n, pct = n ? Math.round(ss.ok / n * 100) : 0;
  ss = null; view('done'); refresh();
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
    if (!ss.rev && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); reveal(); }
    else if (ss.rev && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); rate(+e.key); }
  });
  $('sEnd').addEventListener('click', endSession);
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
