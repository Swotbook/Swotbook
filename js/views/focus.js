/* What to revise next, and the focus timer.
   suggestions() puts your topics in order of need. It weighs how you rated each topic, whether it's on a class test this
   week, how soon it could next come up in an exam (or mock), whether it's one of this week's topics and how far its subject is
   from the grade you're aiming for (js/journey.js), which subject has had least time this week, flashcards due, and how long it
   is since you last touched it. A topic no paper still to come can ask about is left out (js/prep.js).
   Today's plan (dayplan.js), the calendar's plan, search and your buddy use it.
   The focus timer sits at the top of Today. It counts down, keeps going when you switch tabs or reload (it is
   kept in this browser), and adds itself to your week when it ends. After a full one it offers a 5-minute break,
   which isn't logged. A past paper (js/views/papers.js) is timed the same way, and what it logs is waiting for its mark. */
import { $, esc, iso, parseISO, addDays, today, T0, dayDiff, topOffset, emit } from '../util.js';
import { SUBJ, KEYS, planTopics, topicRef } from '../course.js';
import { S, refresh, setStatus, topicLabel, putPrefs, put } from '../store.js';
import { deck, isDue } from '../srs.js';
import { weekSums } from '../derive.js';
import { clock } from '../questions.js';
import { confetti, reduced } from '../motion.js';
import { go } from '../router.js';
import { openTopic } from './subjects.js';
import { openPapers } from './questionbank.js';
import { logSession } from './today.js';
import { paperName, paperOf, short, lostOn } from '../papers.js';
import { testedOn, askedOn, gone } from '../prep.js';
import { mondayOf, toGo, isGreen } from '../journey.js';
import { xpNow, gain, notice } from '../xp.js';
import { sfx, ambient, AMBIENT } from '../sound.js';
import { common } from '../local.js';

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

/* off: days from now, for the calendar's plan, which weighs each day as it will look then */
export function suggestions(off = 0) {
  if (!KEYS.length) return [];
  const t = touched(), w = weekSums(), lost = lostOn(), tests = testedOn(off), next = askedOn(off), over = gone(off), near = {}, W = S.prefs.week, week = W?.d === mondayOf(addDays(today(), off)) ? new Set(W.t) : null, far = Object.fromEntries(KEYS.map(k => [k, toGo(k)]));
  for (const [id, x] of Object.entries(next)) { const k = topicRef(id)?.k; if (k && !(near[k] <= x.n)) near[k] = x.n; }
  const first = Object.keys(near).sort((a, b) => near[a] - near[b])[0];
  const low = KEYS.length > 1 && w.all ? KEYS.slice().sort((a, b) => w.sum[a] - w.sum[b])[0] : null;
  return planTopics().filter(id => !over.has(id)).map((id, order) => {
    const k = topicRef(id).k, cs = deck(id).cards, due = cs.filter(isDue).length, why = [];
    const add = (n, s) => { if (n) why.push([n, s]); };
    add(...(S.conf[id] ? CW[S.conf[id]] : S.prefs.later?.[id] ? [0, ''] : CW[0]));   // not learned yet: wait
    const x = next[id], y = tests[id];
    if (y) add(9 - y.n, `${y.t} ${inDays(y.n)}`);
    if (x && x.n <= 60) add(3 - x.n / 20 + (k === first ? 1 : 0), y?.n === x.n ? '' : `${x.p} ${inDays(x.n)}`);
    else if (k === first) add(1, 'your first exam');
    if (week?.has(id) && !isGreen(id)) add(2.5, 'one of this week’s topics');
    if (far[k]) add(Math.min(2, far[k]) * .6, far[k] > 1 ? `${far[k]} grades to go` : '');
    if (k === low) add(1.5, 'least revised this week');
    if (due) add(Math.min(2, due / 4), `${plural(due, 'flashcard')} due`);
    /* raw: it cost you marks, and you haven't been back to it since */
    const last = [t[id] || '', lastCard(cs)].sort().pop(), P = lost[id], raw = P && !(last > P.date);
    if (P) add(raw ? 7 : 1, !raw ? '' : `cost you marks in ${P.pp?.e ? short(paperOf(P.pp.e) || {p:'a past paper'}) : P.ev && P.pp?.n ? `your ${P.pp.n}` : P.pp?.n || 'a past paper'}`);
    if (last) { const n = off - dayDiff(last); if (n <= 1) add(raw && n ? 0 : y && n ? -2 : -5, ''); else if (n <= 3) add(raw ? 0 : y ? -1 : -2, ''); else if (n >= 10) add(n >= 21 ? 1.5 : .75, `last revised ${ago(n)}`); }
    return {id, k, order, score:why.reduce((a, [n]) => a + n, 0), why:why.filter(([n, s]) => s && n > .5).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1])};
  }).sort((a, b) => b.score - a.score || a.order - b.order);
}

/* ---------- the focus timer ---------- */
/* F: {k, topic, mins, start, day, paused (when it was paused, or null), away (ms spent paused), brk (a break), pp (the past
   paper being timed)} */
const FK = 'swotbook-focus';
const T = common(FK), whole = f => f && f.start > 0 && f.mins > 0 && f.k ? f : null;
let F = whole(T.get());
const saveF = () => { T.set(F); mine = true; };
/* every open tab shows the same timer: true if another one has started, paused or ended it. The rain or fire only plays in
   the one you used last (mine) */
let mine = true;
function fresh() { const f = whole(T.get()); if (f === F) return false; F = f; mine = false; return true; }
const elapsed = () => F ? (F.paused || Date.now()) - F.start - (F.away || 0) : 0;
const left = () => F ? F.mins * 60000 - elapsed() : 0;
/* is the timer running? With a topic: is it running on that topic? A break doesn't count */
export const ticking = () => !!F && !F.brk && !F.paused;
export const focusOn = topic => !!F && !F.brk && (topic === undefined || F.topic === topic);
/* is it timing this past paper? */
export const timing = pp => !!F?.pp && F.pp.e === pp.e && F.pp.y === pp.y;

/* a bell at the end (it rings even if you're on another tab), and a buzz on a phone */
function chime() {
  try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([120, 80, 120]); } catch (e) {}
  sfx('bell');
}
/* focus sounds (S.prefs.fsnd): rain, waves, a fire or brown noise, only while the timer is running */
const fsnd = () => AMBIENT[S.prefs.fsnd] ? S.prefs.fsnd : '';
const sndPick = () => `<div class="nx-snd"><span aria-hidden="true">Sounds</span><div class="seg" role="group" aria-label="Sounds">${[['', 'Off'], ...Object.entries(AMBIENT)].map(([k, l]) => `<button type="button" data-nx="snd" data-v="${k}" aria-pressed="${fsnd() === k}">${l}</button>`).join('')}</div></div>`;

const BREAK = 5;
/* done: the timer that just ended, {k, topic, pp, mins it logged, len it was set to, full, at}, shown until you close it */
let iv = 0, done = null, armed = 0, title = '';
const navH = topOffset;
const name = x => x.pp ? paperName(x) : (topicRef(x.topic) && topicLabel(x.topic)) || SUBJ[x.k]?.name || 'Revision';

/* pp: the past paper it's for, if it is one. A timer that was already running is logged first, so its time isn't lost */
export function startFocus(k, topic, mins, pp) {
  fresh(); if (F && !F.brk) log(F, Math.round(elapsed() / 60000));
  F = {k, topic, mins:+mins || focusMins(), start:Date.now(), day:T0(), paused:null, away:0, ...(pp ? {pp} : {})}; done = null;
  saveF(); run(); refresh(); setStatus(`Focus timer started: ${F.mins} min on ${name(F)}.`); emit('focus'); sfx('start');
}
/* named after when it started, so two tabs can't add the same one twice */
function log(f, mins) { if (mins >= 1 && KEYS.includes(f.k)) return logSession({id:'f' + f.start.toString(36), subj:f.k, topic:topicRef(f.topic) ? f.topic : '', mins, date:f.day, kind:'Focus timer', ...(f.pp ? {pp:f.pp} : {})}); }
/* stopped by accident: the time it logged comes back off, and the clock carries on from there */
export function carryOn(s, len) {
  fresh(); if (F && !F.brk) log(F, Math.round(elapsed() / 60000));
  S.sess = S.sess.filter(x => x !== s); put('s-' + s.id, null);
  F = {k:s.subj, topic:s.topic || '', mins:len, start:Date.now() - s.mins * 60000, day:T0(), paused:null, away:0, ...(s.pp ? {pp:s.pp} : {})}; done = null;
  saveF(); run(); refresh(); emit('focus'); sfx('start');
}
function startBreak() { F = {k:done?.k || KEYS[0], topic:'', mins:BREAK, start:Date.now(), day:T0(), paused:null, away:0, brk:1}; done = null; saveF(); run(); refresh(); emit('focus', {brk:true}); sfx('start'); }
function run() { clearInterval(iv); iv = F ? setInterval(tick, 500) : 0; tick(); }
function finish(full) {
  if (fresh()) { run(); refresh(); } if (!F) return;
  const f = F, mins = full ? f.mins : Math.round(elapsed() / 60000);
  F = null; saveF(); run(); emit('focus');
  if (f.brk) { refresh(); if (full) { chime(); emit('break-done'); if (!$('p-today').hidden) return; notice('Break’s over.', () => go('today'), 'Back to Today'); } return; }
  const b = xpNow(), ok = !!log(f, mins);
  if (ok) { setStatus(`Logged ${mins} min of ${SUBJ[f.k].name}.`); if (full) chime(); else sfx('done'); }
  done = {k:f.k, topic:f.topic, pp:f.pp, mins:ok ? mins : 0, len:f.mins, full, at:Date.now()};
  refresh();
  const h = $('nextBox')?.querySelector('h3');
  if (full && ok && h && h.getClientRects().length && !reduced()) confetti(h, 16);
  gain(b, h?.getClientRects().length ? h : $('focusPill'));
  if (!ok) return;
  emit('focus-done', {mins, full, paper:!!f.pp});
  /* a paper's mark comes next: say so, unless its own page is open and asking already */
  if (f.pp && full && !$('fP')?.getClientRects().length && $('p-today').hidden) notice(`Time’s up on ${paperName(f)}.`, () => openPapers({k:f.k, ...f.pp}), 'Add your mark');
}
function cancel() { F = null; saveF(); run(); refresh(); emit('focus'); sfx('off'); setStatus('Focus timer cancelled. Nothing was logged.'); }
function pause() {
  fresh(); if (!F) return refresh();
  if (F.paused) { F.away = (F.away || 0) + Date.now() - F.paused; F.paused = null; } else F.paused = Date.now();
  saveF(); refresh(); tick(); emit('focus'); sfx(F.paused ? 'pause' : 'start');
}

/* every half second: the clock, the bar, the tab title, and the floating timer on other tabs */
function tick() {
  if (fresh()) { run(); refresh(); return; }
  const pill = $('focusPill');
  ambient(mine && F && !F.paused && !F.brk ? fsnd() : '');
  if (!F) { pill.hidden = true; if (title) { document.title = title; title = ''; } return; }
  const l = left();
  if (l <= 0 && !F.paused) return finish(true);
  const txt = clock(l / 1000), what = F.brk ? 'Break' : name(F); let seen = false;
  /* the clock shows on Today, and on a past paper's own page */
  for (const c of document.querySelectorAll('.nx-clock')) {
    c.textContent = txt; c.parentNode.querySelector('i').style.setProperty('--k', share());
    const r = c.getBoundingClientRect(); seen ||= r.height > 0 && r.bottom > navH() && r.top < innerHeight;
  }
  pill.hidden = seen || document.body.classList.contains('setup');
  if (!pill.hidden) {
    pill.style.setProperty('--c', `var(--${F.k})`); pill.classList.toggle('paused', !!F.paused);
    pill.querySelector('b').textContent = txt; pill.querySelector('span').textContent = F.paused ? 'Paused' : what;
    pill.setAttribute('aria-label', F.brk ? `Break: ${txt} left. Open Today.` : `Focus timer${F.paused ? ', paused' : ''}: ${txt} left on ${what}. ${F.pp ? 'Open it.' : 'Open Today.'}`);
  }
  title ||= document.title;
  document.title = (F.paused ? 'Paused' : txt) + ' · Swotbook';
}

/* ---------- the timer at the top of Today: there while it's running, and just after ---------- */
const share = () => Math.min(1, elapsed() / (F.mins * 60000)).toFixed(4);
/* the clock and its buttons, for Today and for a past paper's page. You don't pause an exam, so on a paper finishing comes first */
const PAUSE = c => `<button type="button"${c && ` class="${c}"`} data-nx="pause">${F.paused ? 'Resume' : 'Pause'}</button>`;
export const timerRun = () => !F ? '' : `<div class="nx-run"><div class="nx-time"><span class="nx-clock" role="timer">${clock(left() / 1000)}</span><span class="xtrack" aria-hidden="true"><i style="--k:${share()}"></i></span></div>
      <div class="nx-acts${F.pp ? ' pp' : ''}">${F.brk ? '<button type="button" class="ghost" data-nx="finish">End break</button>' : F.pp && !F.paused ? `<button type="button" data-nx="finish">Finish and mark</button>${PAUSE('ghost')}` : `${PAUSE('')}<button type="button" class="ghost" data-nx="finish">${F.pp ? 'Finish and mark' : 'Finish'}</button>`}${F.brk ? '' : '<button type="button" class="ghost" data-nx="cancel">Cancel</button>'}</div>${F.brk ? '' : sndPick()}</div>`;
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
export function renderTimer() {
  const box = $('nextBox'); if (!box) return;
  if (F && !iv) iv = setInterval(tick, 500);   // the first tick ends a timer that ran out while the page was closed
  if (done && Date.now() - done.at > 12e5) done = null;
  box.hidden = !KEYS.length || !(F || done); if (box.hidden) { box.innerHTML = ''; return; }
  const at = F || done, {k, topic, pp} = at, sub = SUBJ[k]?.name || '';
  box.style.setProperty('--c', `var(--${k})`);
  if (F) {
    box.dataset.state = F.paused ? 'pause' : F.brk ? 'break' : 'run';
    box.innerHTML = `<div class="nx-main"><p class="nx-eye">${F.brk ? 'On a break' : F.paused ? 'Paused' : 'Focusing on'}</p>
      <h3>${F.brk ? `${BREAK} minutes off` : pp || topicRef(topic) ? `<button type="button" class="nx-topic" data-nx="open">${esc(name(at))}</button>` : esc(name(at))}</h3>
      <p class="nx-why">${F.brk ? 'Stand up, get a drink, look out of the window.' : `<span class="sw"></span>${esc(sub)} · ${F.mins} min`}</p></div>
      ${timerRun()}`;
    return;
  }
  box.dataset.state = 'done';
  box.innerHTML = `<button type="button" class="hicon nx-x" data-nx="close" aria-label="Close">${X}</button><div class="nx-main"><p class="nx-eye">${done.mins ? 'Nice work' : 'Stopped'}</p>
    <h3>${done.mins ? `${done.mins} min on ${esc(name(done))}` : 'Under a minute'}</h3>
    <p class="nx-why">${done.mins ? `<span class="sw"></span>Added to your ${esc(sub)} time this week` : 'Too short to count, so nothing was added.'}</p></div>
    <div class="nx-acts">${pp && done.mins ? '<button type="button" data-nx="open">Add your mark</button>' : ''}${done.full ? `<button type="button"${pp ? ' class="ghost"' : ''} data-nx="break">${BREAK} minute break</button>` : ''}${pp && done.mins ? '' : `<button type="button" class="ghost" data-nx="again">${done.mins ? 'Go again' : 'Start again'}</button>`}</div>`;
}

export function initFocus() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-nx]'); if (!b) return;
    const a = b.dataset.nx, at = F || done, topic = at?.topic, k = at?.k, pane = b.closest('.pane');
    if (a === 'open') { if (at?.pp) openPapers({k, ...at.pp}); else { openTopic(topic); go('subjects'); } }
    else if (a === 'pause') { pause(); pane.querySelector('[data-nx=pause]')?.focus({preventScroll:true}); }
    else if (a === 'finish') finish(false);
    else if (a === 'snd') { S.prefs.fsnd = b.dataset.v || 'off'; putPrefs(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); tick(); }
    else if (a === 'cancel') {
      if (Date.now() - armed < 4000) { armed = 0; cancel(); return; }
      armed = Date.now(); b.textContent = 'Tap again to cancel';
      setTimeout(() => { if (b.isConnected) b.textContent = 'Cancel'; }, 4000);
    }
    else if (a === 'break') startBreak();
    else if (a === 'again') startFocus(k, topic, done?.len, done?.pp);
    else if (a === 'close') { done = null; renderTimer(); }
  });
  $('focusPill').addEventListener('click', () => {
    if (F?.pp) return openPapers({k:F.k, ...F.pp});
    go('today');
    const y = $('nextBox').getBoundingClientRect().top + scrollY - navH() - 16;
    if (y > 0) window.scrollTo({top:y});
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  addEventListener('storage', e => { if (e.key === FK) tick(); });
  addEventListener('scroll', () => { if (F) tick(); }, {passive:true});
}
