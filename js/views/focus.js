/* Today's "Next up" card and the focus timer.
   Next up suggests one topic to revise. It weighs how you rated each topic, how soon that subject's
   first exam (or mock) is, which subject has had least time this week, flashcards due, and how long it is
   since you last touched the topic. Until you've done (or skipped) the weak-spot check, the card
   offers that instead.
   The focus timer counts down, keeps going when you switch tabs or reload (it is kept in this
   browser), and adds itself to the week chart when it ends. */
import { $, esc, iso, parseISO, addDays, T0, dayDiff, topOffset, emit } from '../util.js';
import { SUBJ, KEYS, ALL_TOPICS, topicRef } from '../course.js';
import { S, refresh, setStatus, topicLabel, putPrefs } from '../store.js';
import { deck, isDue, isNew } from '../srs.js';
import { weekSums, examList } from '../derive.js';
import { bankReady, loadBank, questionsFor, bestOf, clock } from '../questions.js';
import { confetti, reduced } from '../motion.js';
import { go } from '../router.js';
import { startSession } from './study.js';
import { startQuiz, startCheck, checkTopics } from './quiz.js';
import { openQuestion } from './exam.js';
import { openTopic } from './subjects.js';
import { logSession } from './today.js';
import { xpNow, gain } from '../xp.js';
import { sfx, ambient, AMBIENT } from '../sound.js';

const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const inDays = n => n === 0 ? 'is today' : n === 1 ? 'is tomorrow' : `is in ${n} days`;
const ago = n => n >= 14 ? Math.round(n / 7) + ' weeks ago' : n + ' days ago';
export const focusMins = () => +S.prefs.focusMins || 25;

/* ---------- what to revise next ---------- */
/* the last day each topic was touched: logged sessions and exam questions */
function touched() {
  const m = {}, see = (id, d) => { if (id && d && !(m[id] >= d)) m[id] = d; };
  S.sess.forEach(s => see(s.topic, s.date));
  S.exq.forEach(a => see(a.topic, a.d));
  return m;
}
/* the last flashcard review in a topic: its next review date, less the gap it was given */
const lastCard = cs => cs.reduce((b, c) => { const s = S.srs[c.id]; if (!s?.d) return b; const r = iso(addDays(parseISO(s.d), -(s.i || 0))); return r > b ? r : b; }, '');
const CW = {1:[6, 'rated red'], 2:[4, 'rated amber'], 0:[3, 'not started yet'], 3:[0, '']};

/* off: days from now, for the timetable, which weighs each day as it will look then */
export function suggestions(off = 0) {
  if (!KEYS.length) return [];
  const t = touched(), w = weekSums(), soon = {};
  for (const e of examList()) if (e.d) { const n = dayDiff(e.d) - off; if (n >= 0 && !(soon[e.k]?.n <= n)) soon[e.k] = {n, p:e.p.split(':')[0]}; }
  for (const v of S.ev) if (v.t === 'mock' && SUBJ[v.k]) { const n = dayDiff(v.d) - off; if (n >= 0 && !(soon[v.k]?.n <= n)) soon[v.k] = {n, p:'Your mock'}; }   // a mock counts like an exam
  const first = Object.keys(soon).sort((a, b) => soon[a].n - soon[b].n)[0];
  const low = KEYS.length > 1 && w.all ? KEYS.slice().sort((a, b) => w.sum[a] - w.sum[b])[0] : null;
  return ALL_TOPICS.map((id, order) => {
    const k = topicRef(id).k, cs = deck(id).cards, due = cs.filter(isDue).length, why = [];
    const add = (n, s) => { if (n) why.push([n, s]); };
    add(...(S.conf[id] ? CW[S.conf[id]] : S.prefs.later?.[id] ? [0, ''] : CW[0]));   // not learned yet: wait
    const x = soon[k];
    if (x && x.n <= 60) add(3 - x.n / 20 + (k === first ? 1 : 0), `${x.p} ${inDays(x.n)}`);
    else if (k === first) add(1, 'your first exam');
    if (k === low) add(1.5, 'least revised this week');
    if (due) add(Math.min(2, due / 4), `${plural(due, 'flashcard')} due`);
    const last = [t[id] || '', lastCard(cs)].sort().pop();
    if (last) { const n = off - dayDiff(last); if (n <= 1) add(-5, ''); else if (n <= 3) add(-2, ''); else if (n >= 10) add(n >= 21 ? 1.5 : .75, `last revised ${ago(n)}`); }
    return {id, k, order, score:why.reduce((a, [n]) => a + n, 0), why:why.filter(([n, s]) => s && n > .5).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1])};
  }).sort((a, b) => b.score - a.score || a.order - b.order);
}

/* ---------- the focus timer ---------- */
/* F: {k, topic, mins, start, day, paused (when it was paused, or null), away (ms spent paused)} */
const FK = 'swotbook-focus';
let F = null;
try { F = JSON.parse(localStorage.getItem(FK) || 'null'); if (F && !(F.start > 0 && F.mins > 0 && F.k)) F = null; } catch (e) { F = null; }
const saveF = () => { try { if (F) localStorage.setItem(FK, JSON.stringify(F)); else localStorage.removeItem(FK); } catch (e) {} };
const elapsed = () => F ? (F.paused || Date.now()) - F.start - (F.away || 0) : 0;
const left = () => F ? F.mins * 60000 - elapsed() : 0;
export const focusOn = () => !!F;

/* a bell at the end (it rings even if you're on another tab), and a buzz on a phone */
function chime() {
  try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([120, 80, 120]); } catch (e) {}
  sfx('bell', true);
}
/* focus sounds (S.prefs.fsnd): rain, brown noise or a fire, only while the timer is running */
const fsnd = () => AMBIENT[S.prefs.fsnd] ? S.prefs.fsnd : '';
const sndPick = () => `<div class="nx-snd"><span id="fSndL">Sounds</span><div class="seg" role="group" aria-labelledby="fSndL">${[['', 'Off'], ...Object.entries(AMBIENT)].map(([k, l]) => `<button type="button" data-nx="snd" data-v="${k}" aria-pressed="${fsnd() === k}">${l}</button>`).join('')}</div></div>`;

let iv = 0, nIdx = 0, done = null, cur = null, armed = 0, title = '';
const navH = topOffset;
const name = (k, id) => (topicRef(id) && topicLabel(id)) || SUBJ[k]?.name || 'Revision';

export function startFocus(k, topic, mins) {
  F = {k, topic, mins:+mins || focusMins(), start:Date.now(), day:T0(), paused:null, away:0}; done = null;
  saveF(); run(); refresh(); setStatus(`Focus timer started: ${F.mins} min on ${name(k, topic)}.`);
}
function run() { clearInterval(iv); iv = F ? setInterval(tick, 500) : 0; tick(); }
function finish(full) {
  if (!F) return;
  const f = F, mins = full ? f.mins : Math.round(elapsed() / 60000);
  F = null; saveF(); run();
  const b = xpNow();
  if (mins >= 1 && KEYS.includes(f.k)) {
    logSession({subj:f.k, topic:topicRef(f.topic) ? f.topic : '', mins, date:f.day, kind:'Focus timer'});
    setStatus(`Logged ${mins} min of ${SUBJ[f.k].name}.`);
    if (full) chime();
  }
  done = {k:f.k, topic:f.topic, mins:mins >= 1 && KEYS.includes(f.k) ? mins : 0};
  refresh();
  const h = $('nextBox')?.querySelector('h3');
  if (full && done.mins && h && h.getClientRects().length && !reduced()) confetti(h, 16);
  gain(b, h?.getClientRects().length ? h : $('focusPill'));
  if (done.mins) emit('focus-done', {mins:done.mins, full});
}
function cancel() { F = null; saveF(); run(); refresh(); setStatus('Focus timer cancelled. Nothing was logged.'); }
function pause() {
  if (!F) return;
  if (F.paused) { F.away = (F.away || 0) + Date.now() - F.paused; F.paused = null; } else F.paused = Date.now();
  saveF(); renderNext(); tick();
}

/* every half second: the clock, the bar, the tab title, and the floating timer on other tabs */
function tick() {
  const pill = $('focusPill');
  ambient(F && !F.paused ? fsnd() : '');
  if (!F) { pill.hidden = true; if (title) { document.title = title; title = ''; } return; }
  const l = left();
  if (l <= 0 && !F.paused) return finish(true);
  const txt = clock(l / 1000), k = Math.min(1, elapsed() / (F.mins * 60000));
  const c = $('fClock'); if (c) c.textContent = txt;
  $('fTrack')?.style.setProperty('--k', k.toFixed(4));
  const box = $('nextBox'), r = box.getBoundingClientRect(), seen = !box.hidden && r.height > 0 && r.bottom > navH() && r.top < innerHeight;
  pill.hidden = seen || document.body.classList.contains('setup');
  if (!pill.hidden) {
    pill.style.setProperty('--c', `var(--${F.k})`); pill.classList.toggle('paused', !!F.paused);
    pill.querySelector('b').textContent = txt; pill.querySelector('span').textContent = F.paused ? 'Paused' : name(F.k, F.topic);
    pill.setAttribute('aria-label', `Focus timer${F.paused ? ', paused' : ''}: ${txt} left on ${name(F.k, F.topic)}. Open Today.`);
  }
  title ||= document.title;
  document.title = (F.paused ? 'Paused' : txt) + ' · Swotbook';
}

/* ---------- the card ---------- */
export function renderNext() {
  const box = $('nextBox'); if (!box) return;
  if (!KEYS.length) { box.hidden = true; return; }
  if (F && !iv) iv = setInterval(tick, 500);   // the first tick ends a timer that ran out while the page was closed
  box.hidden = false;
  if (F) {
    box.style.setProperty('--c', `var(--${F.k})`); box.dataset.state = F.paused ? 'pause' : 'run';
    box.innerHTML = `<div class="nx-main"><p class="nx-eye">${F.paused ? 'Paused' : 'Focusing on'}</p>
      <h3>${topicRef(F.topic) ? `<button type="button" class="nx-topic" data-nx="open">${esc(name(F.k, F.topic))}</button>` : esc(name(F.k, F.topic))}</h3>
      <p class="nx-why"><span class="sw"></span>${esc(SUBJ[F.k]?.name || '')} · ${F.mins} min, added to your week when it ends</p></div>
      <div class="nx-run"><div class="nx-time"><span class="nx-clock" id="fClock" role="timer">${clock(left() / 1000)}</span><span class="xtrack" aria-hidden="true"><i id="fTrack" style="--k:${Math.min(1, elapsed() / (F.mins * 60000)).toFixed(4)}"></i></span></div>
      <div class="nx-acts"><button type="button" data-nx="pause">${F.paused ? 'Resume' : 'Pause'}</button><button type="button" class="ghost" data-nx="finish">Finish now</button><button type="button" class="ghost" data-nx="cancel">Cancel</button></div>${sndPick()}</div>`;
    return;
  }
  if (done) {
    box.style.setProperty('--c', `var(--${done.k})`); box.dataset.state = 'done';
    box.innerHTML = done.mins ? `<div class="nx-main"><p class="nx-eye">Nice work</p><h3>${done.mins} min on ${esc(name(done.k, done.topic))}</h3>
      <p class="nx-why"><span class="sw"></span>${esc(SUBJ[done.k]?.name || '')} · added to this week’s chart</p></div>
      <div class="nx-acts"><button type="button" data-nx="again">Go again</button><button type="button" class="ghost" data-nx="next">Next topic</button></div>`
      : `<div class="nx-main"><p class="nx-eye">Stopped</p><h3>Under a minute</h3><p class="nx-why">Too short to add to your chart.</p></div>
      <div class="nx-acts"><button type="button" data-nx="again">Start again</button><button type="button" class="ghost" data-nx="next">Next topic</button></div>`;
    return;
  }
  const ck = S.prefs.diag ? 0 : Math.min(12, checkTopics().length);
  if (ck >= 4) {
    box.style.setProperty('--c', 'var(--amb)'); box.dataset.state = 'check';
    box.innerHTML = `<div class="nx-main"><p class="nx-eye">Start here</p><h3>Find your weak spots</h3>
      <p class="nx-why">${ck} quick questions across your subjects, about ${Math.max(2, Math.round(ck / 4))} minutes. Each one rates a topic for you, so Next up and your flashcards start where you need them most.</p></div>
      <div class="nx-acts"><button type="button" data-nx="check">Start the check</button><button type="button" class="nx-skip" data-nx="nocheck">Not now</button></div>`;
    return;
  }
  const L = suggestions(); if (!L.length) { box.hidden = true; return; }
  const s = cur = L[nIdx % L.length], k = s.k;
  const all = deck(s.id).cards, cards = all.filter(c => isDue(c) || isNew(c)).length;
  let q = null;
  if (bankReady(k)) { const qs = questionsFor(s.id), r = x => { const b = bestOf(x.id); return b ? b.s / b.m : -1; }; q = qs.find(x => !bestOf(x.id)) || qs.slice().sort((a, b) => r(a) - r(b))[0] || null; }
  else loadBank(k).then(() => { if (bankReady(k) && !F && !done && cur === s) renderNext(); });
  box.style.setProperty('--c', `var(--${k})`); box.dataset.state = 'idle';
  box.innerHTML = `<div class="nx-main"><p class="nx-eye">Next up</p>
    <h3><button type="button" class="nx-topic" data-nx="open">${esc(topicLabel(s.id))}</button></h3>
    <p class="nx-why"><span class="sw"></span>${[SUBJ[k].name, ...s.why].map(esc).join(' · ')}</p></div>
    <div class="nx-acts"><button type="button" data-nx="focus">Focus for ${focusMins()} min</button>${all.length >= 3 ? '<button type="button" class="ghost" data-nx="quiz">Quiz</button>' : ''}${cards ? '<button type="button" class="ghost" data-nx="cards">Flashcards</button>' : ''}${q ? `<button type="button" class="ghost" data-nx="exam" data-q="${esc(q.id)}">Exam question</button>` : ''}${L.length > 1 ? '<button type="button" class="ghost nx-skip" data-nx="skip">Something else</button>' : ''}</div>`;
}

export function initFocus() {
  $('nextBox').addEventListener('click', e => {
    const b = e.target.closest('[data-nx]'); if (!b) return;
    const a = b.dataset.nx, topic = F?.topic || done?.topic || cur?.id, k = F?.k || done?.k || cur?.k;
    if (a === 'check') { startCheck('mix', 'today'); return; }
    if (a === 'nocheck') { S.prefs.diag = 'skip'; putPrefs(); renderNext(); $('nextBox').querySelector('button')?.focus(); return; }
    if (a === 'open') { openTopic(topic); go('subjects'); }
    else if (a === 'focus' && cur) startFocus(cur.k, cur.id);
    else if (a === 'cards' && cur) startSession('t:' + cur.id, 'today');
    else if (a === 'quiz' && cur) startQuiz('t:' + cur.id, 'today');
    else if (a === 'exam') openQuestion(b.dataset.q, 'today');
    else if (a === 'skip') { nIdx++; renderNext(); $('nextBox').querySelector('[data-nx=skip]')?.focus(); }
    else if (a === 'pause') { pause(); $('nextBox').querySelector('[data-nx=pause]')?.focus(); }
    else if (a === 'finish') finish(false);
    else if (a === 'snd') { S.prefs.fsnd = b.dataset.v || 'off'; putPrefs(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); tick(); }
    else if (a === 'cancel') {
      if (Date.now() - armed < 4000) { armed = 0; cancel(); return; }
      armed = Date.now(); b.textContent = 'Tap again to cancel';
      setTimeout(() => { if (b.isConnected) b.textContent = 'Cancel'; }, 4000);
    }
    else if (a === 'again' && topicRef(topic)) startFocus(k, topic);
    else if (a === 'again') { done = null; renderNext(); }
    else if (a === 'next') { done = null; nIdx++; renderNext(); }
  });
  $('focusPill').addEventListener('click', () => {
    go('today');
    const y = $('nextBox').getBoundingClientRect().top + scrollY - navH() - 16;
    if (y > 0) window.scrollTo({top:y});
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  addEventListener('scroll', () => { if (F) tick(); }, {passive:true});
}
