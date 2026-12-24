/* Pip, the study buddy. Pip lives in the bottom corner of the screen (above the tab bar on a phone, or on top of
   the focus timer while it runs), peeking over the edge: blinking, glancing about, following the pointer, and
   dozing off if you leave the page alone for a while. Pip jumps up to say something worth saying: hello and the
   most useful thing to do first, a celebration (daily goal, level, streak, badge), the end of a round or a timer.
   Tap Pip for a menu:
   - Quiz me: one flashcard in the bubble, due cards first. Your answer counts as a review.
   - What should I do next?: the most useful thing to do now, with a button to start it.
   - How am I doing?: facts worked out from your own data: this week against last, memory by subject, topics still
     red for your next exam, days revised, cards due, quiz accuracy, a subject left alone.
   - Ask me a question (only in the copy that runs inside Claude): a quick answer from Claude.
   - Choose your buddy: Pip the sprout, Biscuit the cat or Fig the dragon, and how grown up they are. A buddy grows
     from a baby to wise with a growth point for each day you've revised and one more for each day of your best streak.
   In a quiz or a flashcard session Pip leaves the corner; a small Pip at the end of the bar reacts to every answer.
   Pick Pip up and let go: it drops to the floor (from up high, under a parachute), looks round for its corner and walks
   home on its own feet. Tap it on the way and it stops to see what you want.
   The body and its animation are in js/pip.js. Moments reach Pip as 'swot' events (emit() in util.js), and XP
   celebrations through setSpeaker() in xp.js. Settings > Appearance turns Pip off (S.prefs.buddy = 'off'); the
   toasts then come back. What Pip has said today is kept on this device only (localStorage 'swotbook-buddy'). */
import { $, esc, dayDiff, T0, iso, addDays, today, parseISO } from '../util.js';
import { S, putPrefs, topicLabel, refresh } from '../store.js';
import { SUBJ, KEYS, topicRef, myTopics } from '../course.js';
import { go, onEnter } from '../router.js';
import { nextExam } from '../derive.js';
import { reduced } from '../motion.js';
import { summary, setSpeaker, fmt } from '../xp.js';
import { queueSize, allCards, deck, isDue, isNew, joins, hardest, ivl, short } from '../srs.js';
import { startSession, recordReview } from './study.js';
import { startQuiz } from './quiz.js';
import { startFocus, focusMins, ticking } from './focus.js';
import { missed } from './timetable.js';
import { items, upLabel, long } from './dayplan.js';
import { openCalendar } from './calendar.js';
import { openPrep } from './prep.js';
import { ahead, known } from '../prep.js';
import { hasAim, thisWeek, toGo, mondayOf } from '../journey.js';
import { upcoming, evName } from '../events.js';
import { makePip, OUTFITS, PETS, STAGES, FOOT, portrait, paintPortraits } from '../pip.js';
import { askPip, aiMsg } from '../ai.js';
import { sfx } from '../sound.js';
import { show as maths, aloud } from '../maths.js';
import { load, keep as store } from '../local.js';

const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const MENU = [
  ['quiz', 'Quiz me', '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.8 10.2a2.2 2.2 0 1 1 3.1 2c-.6.3-.9.8-.9 1.4v.3M12 16.7v.1"/>'],
  ['next', 'What should I do next?', '<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'],
  ['stats', 'How am I doing?', '<path d="M5 20v-7M12 20V5M19 20v-10"/>'],
  ['pet', 'Choose your buddy', '<path d="M7.5 10.5a2 2 0 1 1 0-.01M16.5 10.5a2 2 0 1 1 0-.01M4.5 7.5C5 5 6.5 4 8 4.5M19.5 7.5C19 5 17.5 4 16 4.5M8 15.5c1.2 1.5 2.5 2 4 2s2.8-.5 4-2"/><path d="M12 21c-5 0-8.5-3.2-8.5-8S7 4 12 4s8.5 4 8.5 9-3.5 8-8.5 8Z"/>'],
  ['wear', 'Dress me up', '<path d="M12 7.5a2 2 0 1 1 2-2M12 7.5v1.3L3.6 15a1.6 1.6 0 0 0 1 2.9h14.8a1.6 1.6 0 0 0 1-2.9L12 8.8"/>'],
  ['ask', 'Ask me a question', '<path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l1.1-4.4A7.5 7.5 0 1 1 20 12.5Z"/>'],
];
/* what the small Pip in a quiz or flashcard session says: short, so it fits beside it */
const SAY = {
  right:['Nice!', 'Yes!', 'Spot on!', 'Correct!', 'Good one!', 'You know it!'],
  wrong:['Not quite.', 'Unlucky.', 'You’ll get it.', 'Next time!'],
  check:['Good to know.', 'That’s fine.', 'Noted!'],
  1:['It’ll stick soon.', 'Still learning.', 'Back in a bit.'],
  2:['Getting there.', 'Nearly there.', 'Keep going.'],
  3:['Nice!', 'Got it!', 'Good one!', 'Yes!'],
  4:['Easy!', 'Brilliant!', 'Nailed it!', 'Too easy!'],
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const when = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + 's'}`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const hm = m => { m = Math.round(m); const h = Math.round(m / 6) / 10; return m < 60 ? `${m} min` : `${h} hour${h === 1 ? '' : 's'}`; };
const ago = n => iso(addDays(today(), -n));

const BK = 'swotbook-buddy';
let mem = {};
mem = load(BK) || {};
const keep = () => store(BK, mem);
const onceToday = k => { if (mem[k] === T0()) return false; mem[k] = T0(); keep(); return true; };

export const buddyOn = () => S.prefs.buddy !== 'off';
const setupScreen = () => document.body.classList.contains('setup');
const quizBar = () => !$('p-quiz').hidden ? $('qzBox').querySelector('.qzbar') : !$('p-practice').hidden ? $('ptBox').querySelector('.qzbar') : null;   // the bar of a quiz, or of quick practice
const sessionOn = () => !!quizBar() || (!$('p-study').hidden && !$('lSess').hidden) || (!$('p-match').hidden && !$('mtBox').querySelector('.mt-end'));
const examOn = () => (!$('p-exam').hidden && !$('xBox').querySelector('.xres,.xlook')) || (!$('p-mock').hidden && !!$('mmBox').querySelector('.mm-steps'));
/* Pip keeps out of the way of the setup screen, a session (the small Pip is there) and a timed exam question */
const canShow = () => buddyOn() && !setupScreen() && !sessionOn() && !examOn();
/* a dialog is open, a timed exam question is running, or you're typing: a hello can wait */
const busy = () => !!document.querySelector('dialog[open]') || examOn() || !!document.activeElement?.matches?.('input:not([type=checkbox]):not([type=radio]),textarea,select');

/* how far down Pip sits, in Pip units: out of sight, ducked (only the leaves or ears), peeking (eyes over the edge, paws holding
   on to it), curious, standing on it (with a book while the focus timer runs) */
const Y = {hide:140, low:93, peek:45, hover:30, up:0, held:0, read:0};
let dock, bub, inner, me, live, rig, pos = 'hide', cur = null, queue = [], timer = 0, hideT = 0, hoverT = 0, peekT = 0, placeT = 0;
let typing = 0, typed = null, taps = [], qz = null, askCtl = null, pressed = false, ready = false, drag = null, dragged = 0;
/* flying: in the air after being let go. away: on its feet, but not in its corner. outing counts them, so a timer left from
   an earlier one can't touch the next */
let fly = 0, flying = false, away = false, outing = 0, homeT = 0;
/* keys: the last thing you did was a key that moves around the page. Only then does the focus follow the bubble:
   after a tap, a focus moved by script shows a focus ring (on an iPhone, a green ring round Pip that stays) */
let keys = false;
const NAV = new Set(['Tab', 'Escape', 'Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);
const kbFocus = el => { if (keys && el) el.focus({preventScroll:true}); };

/* ---------- where Pip is ---------- */
function setPos(p, how) {
  if (p === pos) return;
  const book = p === 'read'; if (book || pos === 'read') { rig.carryThing(book ? 'book' : null).rest(book ? 'read' : 'idle'); if (book || rig.mood === 'read') rig.feel(book ? 'read' : 'idle'); }
  pos = p; dock.dataset.pos = p;
  clearTimeout(hideT);
  if (p === 'hide') hideT = setTimeout(() => { if (pos === 'hide') dock.hidden = true; }, 800);
  else dock.hidden = false;
  rig.place(yAt(p), how);
}
/* a younger (smaller) buddy has its eyes lower down, so it comes up a little further to peek */
const yAt = p => Y[p] - (p === 'peek' || p === 'hover' || p === 'low' ? rig.low : 0);
/* is there a button or link behind Pip that you'd want to tap? (Wide rows don't count: there's plenty left to tap.) */
const TAPS = 'a[href],button,input,select,textarea,summary,label';
function inWay(tall = .43) {
  const st = dock.querySelector('.pip-stage').getBoundingClientRect(), h = st.height * tall, r = {left:st.left + st.width * .16, right:st.right - st.width * .16, top:st.bottom - h, bottom:st.bottom}, hit = new Set();
  for (const x of [.08, .36, .64, .92]) for (const y of [.12, .5, .88]) { const el = document.elementsFromPoint(r.left + (r.right - r.left) * x, r.top + h * y).find(e => !dock.contains(e))?.closest(TAPS); if (el) hit.add(el); }
  return [...hit].some(el => { const b = el.getBoundingClientRect(), w = Math.min(b.right, r.right) - Math.max(b.left, r.left), t = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top); return w > 0 && t > 0 && w * t > b.width * b.height * .22; });
}
/* while the focus timer runs, your buddy sits up with a book and reads too. On a phone, where there's less room, it waits
   until you've stopped scrolling */
let moved = -1e5;
const roomy = () => innerWidth >= 900, readsNow = () => ticking() && (roomy() || performance.now() - moved > 4000) && !inWay(.9);
/* back in the corner: reading, peeking, or ducked if that would cover something you'd tap. (Not while you're holding it or
   it's on its way down: a message closing then would put it straight back) */
function rest() {
  if (drag || flying) return;
  if (away) return goHome();
  if (off.x || off.y) shift(0, 0);
  dock.hidden = false; setPos(readsNow() ? 'read' : inWay() ? 'low' : 'peek');
  if (ticking() && pos !== 'read') lookUnder(4200);
}
let wayT = 0;
const lookUnder = (ms = 200) => { clearTimeout(wayT); wayT = setTimeout(() => { if ((pos === 'peek' || pos === 'low' || pos === 'read') && !cur && !drag && !flying) rest(); }, ms); };
/* the line Pip sits on is the tab bar's top edge on a phone. The bar's height changes (an iPhone adds room for the home
   bar when Safari hides its own, larger text makes it taller), so it's measured: worked out by hand, Pip can float above it */
function ledge() {
  const nav = document.querySelector('.nav'); if (!nav) return;
  /* its style's height, not its size on screen: larger text (Settings) zooms the page, and Pip's place is zoomed with it */
  const fit = () => { const c = getComputedStyle(nav); if (c.position === 'fixed' && parseFloat(c.height)) document.body.style.setProperty('--bar', c.height); else document.body.style.removeProperty('--bar'); };
  fit(); addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(nav, {box:'border-box'});
}
/* called whenever the screen changes: out of the way, or back in the corner */
function place() {
  if (!dock) return; popUp();
  if (!ready || drag || flying) return;
  if (!canShow()) { if (cur) close(true); if (away) vanish(); setPos('hide'); return; }
  if (away) { if (!cur && queue.length) flush(); return; }
  if (pos !== 'hide') { if (!cur && queue.length) flush(); else lookUnder(60); return; }
  if (queue.length) return flush();
  rest();
  if (!reduced() && pos === 'peek') { rig.feel('curious', 1500); setTimeout(() => { if (pos === 'peek' && !cur) rig.do('glance'); }, 500); }
}
/* now and then, while peeking: duck down and pop back up, or have a look around */
function idlePeek() {
  clearTimeout(peekT);
  peekT = setTimeout(() => {
    if (pos === 'peek' && !cur && !rig.asleep && !document.hidden && !reduced()) {
      const r = Math.random();
      if (r < .4) { rig.place(yAt('peek') + 20); setTimeout(() => { if (pos === 'peek' && !cur) rig.place(yAt('peek'), 'hop'); }, 1100); }
      else if (r < .8) { rig.place(yAt('hover')); rig.feel('curious', 1900).do('glance'); setTimeout(() => { if (pos === 'peek' && !cur) rig.place(yAt('peek')); }, 2000); }
      else rig.do('shake');
    }
    idlePeek();
  }, rnd(18000, 36000));
}

/* ---------- the bubble ---------- */
/* m: {t: a bold first line, d: the rest of it, lines: more lines, html: anything else (a card, a list),
       acts: [[label, fn, main]] (fn returns true to keep the bubble open), mood, act: what Pip does (or a list),
       prio: 1 a nudge, 2 a moment, 3 a celebration, ttl, mode: 'say', or menu/quiz/stats/next/ask while you use those,
       mine: you opened it, so the first control gets the focus if you're using the keyboard} */
function show(m) {
  if (!dock || !canShow()) return false;
  clearTimeout(timer); stopType();
  if (m.mode !== 'ask') { askCtl?.abort(); askCtl = null; }
  const fresh = !cur;
  cur = {...m, mode:m.mode || 'say', prio:m.prio ?? 1, at:performance.now()}; bub.classList.toggle('say', cur.mode === 'say' && !m.html);
  const paras = [[m.t || '', m.d || ''], ...(m.lines || []).map(l => ['', l])].filter(([a, b]) => a || b);
  inner.innerHTML = paras.map(() => '<p class="pip-line"><b></b><span></span></p>').join('') + (m.html || '') + '<div class="pip-acts"></div>';
  const segs = [];
  inner.querySelectorAll('.pip-line').forEach((p, i) => { const [a, b] = paras[i]; segs.push([p.firstChild, a], [p.lastChild, (a && b ? ' ' : '') + b]); });
  setActs(m.acts); paintPortraits(inner);
  if (away) pause();
  dock.hidden = bub.hidden = false; me.setAttribute('aria-expanded', 'true'); document.body.classList.add('pip-open'); aim();   // aim measures the two of them, so they have to be on the page
  if (!reduced()) { bub.classList.remove('in', 'again', 'out'); void bub.offsetWidth; bub.classList.add(fresh ? 'in' : 'again'); }
  rig.poke(); rig.feel(m.mood || 'smile');
  /* from the corner Pip jumps up first, then does the rest once it has landed */
  const acts = [].concat(m.act || []), moves = () => acts.forEach(a => rig.do(a));
  if (pos === 'up') moves(); else { setPos('up', 'hop'); if (acts.length) setTimeout(() => { if (cur) moves(); }, 620); }
  if (fresh) sfx('pop');
  type(segs);
  live.textContent = paras.map(p => p.filter(Boolean).join(' ')).join(' ') + (m.say ? ' ' + m.say : '');
  if (m.mine) setTimeout(() => { if (cur?.mode === m.mode) kbFocus(inner.querySelector('input,[data-m],.pip-acts button')); }, 40);
  arm(m.ttl ?? (cur.mode === 'say' ? (m.acts?.length ? 12000 : 6500) + 35 * live.textContent.length : 45000));
  return true;
}
function setActs(list) {
  cur.acts = list || [];
  inner.querySelector('.pip-acts').innerHTML = cur.acts.map(([l, , main], i) => `<button type="button" class="x${main ? '' : ' ghost'}" data-a="${i}">${esc(l)}</button>`).join('');
}
/* Pip's first line again, typed out as Pip says it */
function line(text, mood) {
  const p = inner.querySelector('.pip-line'); if (!p) return;
  p.innerHTML = '<b></b><span></span>';
  type([[p.lastChild, text]]);
  if (mood) rig.feel(mood);
  live.textContent = text;
}
/* the words appear as Pip says them; the whole text is laid out from the start, so nothing jumps */
function type(segs) {
  stopType();
  const total = segs.reduce((a, x) => a + x[1].length, 0);
  const fill = k => { let left = k; for (const [el, s] of segs) { const n = clamp(left, 0, s.length); el.innerHTML = n >= s.length ? esc(s) : `${esc(s.slice(0, n))}<span class="pip-ghost">${esc(s.slice(n))}</span>`; left -= s.length; } };
  if (reduced() || !total) return fill(total);
  const per = clamp(1000 / total, 8, 22), t0 = performance.now();
  let at = -1;
  typed = {fill, total};
  rig.talk(total * per + 120);
  const tick = () => {
    const k = Math.min(total, Math.floor((performance.now() - t0) / per) + 1);
    if (k !== at) { at = k; fill(k); }
    if (k < total) typing = requestAnimationFrame(tick); else { typing = 0; typed = null; }
  };
  fill(0); typing = requestAnimationFrame(tick);
}
function stopType(finish) {
  if (typing) cancelAnimationFrame(typing);
  if (typed && finish) { typed.fill(typed.total); rig.talk(0); }
  typing = 0; typed = null;
}
function arm(ms) { clearTimeout(timer); timer = setTimeout(() => close(), ms); }
function close(quick) {
  clearTimeout(timer); stopType(); askCtl?.abort(); askCtl = null; qz = null;
  if (!cur) return;
  const back = bub.contains(document.activeElement);
  cur = null;
  me.setAttribute('aria-expanded', 'false'); document.body.classList.remove('pip-open');
  if (quick || reduced()) bub.hidden = true;
  else { bub.classList.remove('in', 'again'); bub.classList.add('out'); setTimeout(() => { if (!cur) bub.hidden = true; bub.classList.remove('out'); }, 180); }
  rig.talk(0).feel('idle');
  if (canShow()) rest();
  if (back) { if (keys && !dock.hidden) me.focus({preventScroll:true}); else document.activeElement.blur(); }
  if (queue.length) setTimeout(flush, 700);
}
/* a word about a round (tab) that had to wait isn't said once you've gone somewhere else */
function flush() { if (cur || !canShow()) return; let m = queue.shift(); while (m?.tab && m.tab !== document.body.dataset.tab) m = queue.shift(); if (m) show(m); }

/* something Pip wants to say by itself */
function say(m) {
  if (!buddyOn() || !dock) return false;
  const p = m.prio ?? 1;
  if (!canShow() || drag || flying) { if (p >= 2) { queue.push(m); queue.splice(0, queue.length - 3); } return p >= 2; }
  if (cur && cur.mode !== 'say') {
    /* you're using Pip: a celebration joins in below, anything else waits */
    if (p === 3) {
      const at = inner.querySelector('.pip-acts');
      for (const l of [m.t, ...(m.lines || [])].filter(Boolean)) at.insertAdjacentHTML('beforebegin', `<p class="pip-cele">${esc(l)}</p>`);
      rig.feel('cheer', 1600); for (const a of [].concat(m.act || [])) rig.do(a);
      live.textContent = [m.t, ...(m.lines || [])].filter(Boolean).join(' ');
    } else if (p >= 2) queue.push(m);
    return true;
  }
  if (cur && p < cur.prio) { if (p >= 2) queue.push(m); return true; }
  return show(m);
}

/* ---------- the menu ---------- */
const back = () => { menu(true); return true; };
function menu(mine) {
  qz = null;
  const q = queueSize('mix'), n = q.due + q.nw, ask = document.body.classList.contains('ai');
  show({mode:'menu', mine, mood:'smile', t:pick(['What shall we do?', 'Hello! What do you fancy?', 'Need a hand?']),
    d:n ? `${plural(n, 'flashcard')} ${n === 1 ? 'is' : 'are'} waiting for you.` : '',
    html:`<div class="pip-menu">${MENU.filter(([k]) => k !== 'ask' || ask).map(([k, l, i]) => `<button type="button" data-m="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><span>${l}</span></button>`).join('')}</div>`});
}
function choose(k) {
  if (k === 'quiz') quizMe(true);
  else if (k === 'next') nextView(true, 0);
  else if (k === 'stats') statsView(true, 0);
  else if (k === 'wear') wardrobe(true);
  else if (k === 'pet') petView(true);
  else if (k === 'ask') askView();
}

/* ---------- Choose your buddy, and growing up ---------- */
const petKey = () => PETS[S.prefs.pet] ? S.prefs.pet : 'pip';
export const petName = () => PETS[petKey()].name;
const IS = {baby:'a baby', kid:'a little one', teen:'a teen', grown:'a grown-up', wise:'wise'};
/* a growth point for every day you've revised, and one more for every day of your best streak; it never goes down */
function growth(s = summary()) {
  const pts = Object.values(s.m).filter(v => v > 0).length + s.st.best;
  let i = 0; STAGES.forEach((st, j) => { if (pts >= st.at) i = j; });
  return {pts, i, st:STAGES[i], next:STAGES[i + 1] || null};
}
const rigs = () => [rig, coachQ?.rig, coachS?.rig].filter(Boolean);
function petView(mine) {
  const g = growth(), k = petKey(), n = g.next ? g.next.at - g.pts : 0, w = outfit();
  const span = g.next ? g.next.at - g.st.at : 1, got = g.next ? g.pts - g.st.at : 1;
  const stages = STAGES.map((st, i) => `<li class="${i === g.i ? 'on' : i > g.i ? 'lock' : ''}"${i === g.i ? ' aria-current="step"' : ''}><span class="pip-por" aria-hidden="true">${portrait({species:k, stage:i, mood:i === g.i ? 'smile' : 'idle', wear:i === g.i ? w : null})}</span><small>${i > g.i ? `${st.at} points` : esc(st.name)}</small></li>`).join('');
  const pets = Object.entries(PETS).map(([id, P]) => `<button type="button" class="pip-pet${id === k ? ' on' : ''}" data-pet="${id}" aria-pressed="${id === k}"><span class="pip-por" aria-hidden="true">${portrait({species:id, stage:g.i, mood:'smile'})}</span><span>${esc(P.name)}</span><small>${esc(P.kind)}</small></button>`).join('');
  show({mode:'pet', mine, mood:'proud', t:`${petName()} is ${IS[g.st.id]}.`,
    d:g.next ? `${plural(n, 'more growth point')} to grow into ${IS[g.next.id]}.` : 'All grown up. Every day you revise still counts.',
    html:`<ol class="pip-stages" aria-label="Growing up">${stages}</ol>
      <div class="pip-gbar" role="progressbar" aria-label="Growth to the next stage" aria-valuemin="0" aria-valuemax="${span}" aria-valuenow="${Math.min(got, span)}"><i style="width:${Math.round(Math.min(1, got / span) * 100)}%"></i></div>
      <p class="pip-how">${g.pts} growth ${g.pts === 1 ? 'point' : 'points'}. Each day you revise adds one, and each day of your best streak adds one more.</p>
      <p class="pip-sub">Choose your buddy</p><div class="pip-pets">${pets}</div>`,
    acts:[['Back', back]]});
}
function choosePet(k) {
  if (!PETS[k]) return;
  if (k === petKey()) { line(`That’s me, ${PETS[k].name}!`, 'happy'); rig.do('hop'); sfx('tap'); return; }
  S.prefs.pet = k; putPrefs();
  for (const r of rigs()) r.species(k);
  label();
  petView(true);
  line(`Hi, I’m ${PETS[k].name}!`, 'hi'); rig.do('wave'); rig.do('sparkle');
  sfx('pop');
}
/* the buddy's name in the labels a screen reader reads */
function label() { if (!dock) return; const n = petName(); me.setAttribute('aria-label', `${n}, your study buddy`); bub.setAttribute('aria-label', n); }

/* ---------- Dress me up: outfits, one more every level or two ---------- */
const level = () => summary().lv;
/* what Pip wears: your choice, if your level has unlocked it */
const outfit = () => { const w = OUTFITS[S.prefs.pip]; return w && level() >= w.lv ? S.prefs.pip : null; };
/* an outfit that unlocked since Pip last mentioned one */
function newOutfit() {
  const lv = level(), got = Object.keys(OUTFITS).filter(k => OUTFITS[k].lv <= lv), fresh = got.filter(k => !(mem.wore || []).includes(k));
  mem.wore = got; keep();
  return fresh.at(-1) || null;
}
function wardrobe(mine) {
  const lv = level(), now = outfit();
  const tiles = [['', {name:'Nothing', lv:1}], ...Object.entries(OUTFITS)].map(([k, w]) => {
    const open = lv >= w.lv;
    return `<button type="button" class="pip-fit${(now || '') === k ? ' on' : ''}" data-fit="${k}" aria-pressed="${(now || '') === k}"${open ? '' : ' aria-disabled="true"'}>
      <span class="pip-por" aria-hidden="true">${portrait({species:petKey(), stage:growth().i, mood:open ? 'smile' : 'idle', wear:k || null})}</span>
      <span>${esc(w.name)}</span><small>${open ? (now || '') === k ? 'Wearing' : '' : `Level ${w.lv}`}</small></button>`;
  }).join('');
  const locked = Object.values(OUTFITS).filter(w => w.lv > lv).length;
  show({mode:'wear', mine, mood:'proud', t:'What shall I wear?', d:locked ? `You’re on level ${lv}. Level up to unlock ${plural(locked, 'more outfit')}.` : 'You’ve unlocked everything!',
    html:`<div class="pip-fits">${tiles}</div>`, acts:[['Back', back]]});
}
function tryOn(k) {
  const w = OUTFITS[k], lv = level();
  if (w && lv < w.lv) { line(`That one unlocks at level ${w.lv}. ${w.lv - lv === 1 ? 'Nearly there!' : 'Keep revising and it’s yours.'}`, 'think'); rig.do('ask'); sfx('tap'); return; }
  S.prefs.pip = k || 'none'; putPrefs();
  for (const r of rigs()) r.wear(k || null);
  inner.querySelector(`[data-fit="${k}"]`)?.removeAttribute('aria-disabled');
  inner.querySelectorAll('[data-fit]').forEach(b => { const on = b.dataset.fit === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const sm = b.querySelector('small'); if (!b.hasAttribute('aria-disabled')) sm.textContent = on ? 'Wearing' : ''; });
  line(k ? pick(['Looking sharp!', 'How do I look?', 'Ooh, I like it!', 'Very swotty.']) : 'Back to basics.', k ? 'happy' : 'smile');
  rig.do(k ? 'hop' : 'nod'); if (k) rig.do('sparkle');
  sfx(k ? 'pop' : 'tap');
}

/* ---------- Quiz me: one card, right here ---------- */
function pickCard() {
  const all = allCards().filter(c => c.q && c.a), one = L => { const f = L.filter(c => c.id !== mem.lastQ); return (f.length ? f : L)[Math.floor(Math.random() * (f.length || L.length))]; };
  let L = all.filter(isDue); if (L.length) return {c:one(L), kind:'due'};
  L = hardest().filter(c => c.q && c.a).slice(0, 12); if (L.length) return {c:one(L), kind:'hard'};
  L = all.filter(c => !isNew(c)); if (L.length) return {c:one(L), kind:'seen'};
  L = all.filter(c => isNew(c) && joins(c)); if (L.length) return {c:one(L), kind:'nw'};
  return null;
}
function quizMe(mine) {
  const p = pickCard();
  if (!p) return show({mode:'quiz', mine, mood:'think', t:'No flashcards here yet.', d:'Add some of your own on a topic’s page, and I’ll quiz you on them.', acts:[['Back', back]]});
  qz = p; mem.lastQ = p.c.id; keep();
  const c = p.c, lead = {due:'This one’s due today.', hard:'One you’ve found tricky.', seen:'Do you still know this one?', nw:'Here’s a new one.'}[p.kind];
  show({mode:'quiz', mine, mood:'curious', t:lead, say:aloud(c.q, c.k),
    html:`<div class="pip-card" style="--c:var(--${c.k})"><p class="pip-chip">${esc(SUBJ[c.k]?.name || '')} · ${esc(topicLabel(c.topic))}</p><p class="pip-q">${maths(c.q, c.k)}</p><p class="pip-a" hidden>${maths(short(c), c.k)}</p></div>`,
    acts:[['Show answer', reveal, 1], ['Skip', () => { quizMe(true); return true; }], ['Back', back]]});
  rig.see(inner.querySelector('.pip-card'), 2600);
}
function reveal() {
  if (!qz) return true;
  const a = inner.querySelector('.pip-a'), kb = keys && bub.contains(document.activeElement);
  a.hidden = false;
  setActs([['Got it', () => rate(true), 1], ['Not yet', () => rate(false)]]);
  rig.feel('wow', 650).see(a, 2000);
  live.textContent = 'Answer: ' + aloud(short(qz.c), qz.c.k) + '. Did you get it?';
  if (kb) inner.querySelector('.pip-acts button')?.focus({preventScroll:true});
  return true;
}
function rate(ok) {
  if (!qz) return true;
  const {c, kind} = qz, at = inner.querySelector('.pip-acts button'), counts = kind === 'due' || kind === 'nw';
  qz = null;
  let text;
  if (ok) {
    if (counts) { recordReview(c, 3, at); text = `Nice! You’ll see it again in ${ivl(S.srs[c.id]?.i || 1)}.`; }
    else text = pick(['Nice, it stuck!', 'You know that one.', 'Spot on. That one’s yours.']);
    rig.feel('happy', 1700).do('hop').do('sparkle');
  } else {
    recordReview(c, 1, at);
    text = 'No worries. It’ll come back later today, and that’s how it sticks.';
    rig.feel('oops', 1300).do('nod');
  }
  refresh();
  line(text);
  setActs([['Another', () => { quizMe(true); return true; }, 1], ['Done', () => {}]]);
  if (bub.contains(document.activeElement) || document.activeElement === document.body) kbFocus(inner.querySelector('.pip-acts button'));
  arm(45000);
  return true;
}

/* ---------- What should I do next? ---------- */
/* 'Find your weak spots' reads better in the middle of a sentence as 'find your weak spots'; '20 min on Waves' stays as it is */
const lower = s => s.replace(/^(Find|Exam)/, m => m.toLowerCase()).replace(/^exam/, 'an exam');
/* "Biology test" as "Your Biology test", and a plain "Mock exam" as "Your mock" */
const yours = t => 'Your ' + t.replace(/^Mock exam$/, 'mock').replace(/^Class test$/, 'class test');
function ideas() {
  if (!KEYS.length) return [];
  const out = [], s = summary(), h = new Date().getHours();
  if (s.st.n >= 2 && !s.st.on && h >= 18) out.push({t:`Keep your ${s.st.n}-day streak going.`, d:'It ends at midnight, and one quick quiz is enough.', mood:'think', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1]]});
  const nx = nextExam(), dn = nx ? dayDiff(nx.d) : 99;
  if (nx && dn <= 14) out.push({t:`${SUBJ[nx.k].name} ${nx.p.split(':')[0]} is ${when(dn)}.`, d:'Timed exam questions are the best practice now.', mood:'wow', acts:[['Exam questions', () => go('questions'), 1]]});
  /* a class test, a mock or a deadline this week */
  const p = ahead(7).find(x => x.v), dp = p ? dayDiff(p.d) : 99, due = upcoming(7).find(v => v.t === 'due'), dd = due ? Math.max(0, dayDiff(due.d)) : 99;
  if (p && !(nx && dn <= dp)) { const c = known(p.ids); out.push({t:`${yours(p.t)} is ${when(dp)}.`, d:!dp ? 'A quick look over and you’re ready. Good luck!' : !p.set && p.c === 'test' ? 'Tell me what’s on it and I’ll get you ready for it.' : c.n ? `You know ${c.l} of its ${plural(c.n, 'flashcard')}.` : 'Timed exam questions are the best practice for it.', mood:dp <= 2 ? 'wow' : 'think', acts:[['Get ready', () => openPrep(p.id, 'today'), 1]]}); }
  if (due) out.push({t:`${evName(due)} is due ${when(dd)}.`, d:'Leave yourself time to finish it.', mood:'think', acts:[['See it', () => openCalendar(due.d), 1]]});
  /* what's left in today's plan, in order */
  const L = items(), left = L.filter(x => !x.done && !x.hw && !x.run && !x.wait && !x.prep && !x.ask);
  left.forEach((x, i) => out.push({t:i ? `Or ${lower(upLabel(x))}.` : `Next today: ${lower(upLabel(x))}.`, d:x.at ? `Planned for ${x.at}.` : x.topic ? '' : `About ${long(x.m)}.`, mood:i ? 'curious' : 'smile', acts:[[x.go[0], () => x.go[1](), 1]]}));
  if (!left.length && L.length && !out.length) out.push({t:'You’ve done today’s plan.', d:'Fancy one more?', mood:'proud', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1]]});
  return out;
}
function nextView(mine, i) {
  const list = ideas();
  if (!list.length) return show({mode:'next', mine, mood:'smile', t:'Nothing urgent right now.', d:'A quick quiz keeps it all fresh.', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1], ['Back', back]]});
  const m = list[i % list.length];
  show({...m, mode:'next', mine, acts:[...m.acts, ...(list.length > 1 ? [['Something else', () => { nextView(true, i + 1); return true; }]] : []), ['Back', back]]});
}

/* ---------- How am I doing? Facts from your own data, the most telling first ---------- */
/* the topics that come up on an exam: its paper's, or in Maths every part that's on that paper */
const paperNo = p => +/\d+/.exec(p)?.[0] || 0;
const paperIds = e => { const n = paperNo(e.p); return n ? [...new Set(SUBJ[e.k].papers.filter(g => g.on ? g.on.includes(n) : paperNo(g.p) === n).flatMap(g => g.ids))] : []; };
const canReview = id => deck(id).cards.some(c => isDue(c) || isNew(c));
const reviseTopic = id => [`Revise ${topicLabel(id)}`, () => { if (canReview(id)) startSession('t:' + id, 'today'); else { startFocus(topicRef(id)?.k || KEYS[0], id, focusMins()); go('today'); } }];
function insights() {
  if (!KEYS.length) return [];
  const out = [], s = summary(), days = S.stats.days || {}, cards = allCards(), name = k => esc(SUBJ[k].name);
  const minsIn = (a, b) => S.sess.reduce((t, x) => { const d = -dayDiff(x.date); return d >= a && d <= b ? t + (+x.mins || 0) : t; }, 0);
  const cardsIn = (a, b) => { let n = 0; for (let i = a; i <= b; i++) n += +days[ago(i)]?.n || 0; return n; };
  /* this week against last week */
  const mw = minsIn(0, 6), ml = minsIn(7, 13), cw = cardsIn(0, 6), cl = cardsIn(7, 13);
  if (mw || ml) out.push(mw > ml ? {score:62, mood:'proud', html:`You’ve logged <b>${hm(mw)}</b> of revision this week${ml ? `, <b>${hm(mw - ml)} more</b> than last week` : ''}.`}
    : !mw ? {score:44, html:`No revision logged yet this week. Last week you did <b>${hm(ml)}</b>.`}
    : {score:50, html:`<b>${hm(mw)}</b> of revision logged this week, against <b>${hm(ml)}</b> last week.`});
  const q = queueSize('mix');
  if (cw || cl) out.push({score:cw ? 56 : 38, mood:cw > cl && cl ? 'proud' : undefined,
    html:cw ? `You’ve reviewed <b>${plural(cw, 'flashcard')}</b> this week${cl ? cw > cl ? `, up from <b>${cl}</b> last week` : ` (<b>${cl}</b> last week)` : ''}.` : `No flashcards yet this week. Last week you did <b>${cl}</b>.`,
    act:q.due + q.nw ? ['Review now', () => startSession('mix', 'today')] : null});
  /* days revised in the last fortnight, and the streak */
  let d14 = 0; for (let i = 0; i < 14; i++) if (s.m[ago(i)] > 0) d14++;
  if (d14) out.push({score:d14 >= 10 ? 66 : 48, mood:d14 >= 10 ? 'proud' : undefined, html:`You’ve revised on <b>${d14} of the last 14 days</b>${s.st.n >= 2 ? `, and you’re on a <b>${s.st.n}-day streak</b>` : ''}.`});
  /* memory by subject: how often a card that came up was remembered */
  const per = {}; for (const c of cards) { const x = S.srs[c.id]; if (x) { const m = per[c.k] ||= {k:c.k, r:0, l:0}; m.r += x.r || 0; m.l += x.l || 0; } }
  const memo = Object.values(per).filter(x => x.r >= 8).map(x => ({...x, p:pct(x.r - x.l, x.r)})).sort((a, b) => b.p - a.p);
  if (memo.length >= 2 && memo[0].p - memo.at(-1).p >= 5) {
    const hi = memo[0], lo = memo.at(-1), more = queueSize(lo.k);
    out.push({score:64, html:`Your memory is strongest in <b>${name(hi.k)}</b> (<b>${hi.p}%</b> of cards remembered when they came up) and weakest in <b>${name(lo.k)}</b> (<b>${lo.p}%</b>).`,
      act:[`Practise ${SUBJ[lo.k].name}`, () => more.due + more.nw ? startSession(lo.k, 'today') : startQuiz(lo.k, 'today')]});
  } else if (memo.length) out.push({score:50, html:`When your ${name(memo[0].k)} flashcards come up, you remember <b>${memo[0].p}%</b> of them.`});
  /* topic ratings */
  const conf = KEYS.map(k => { const ids = [...new Set(myTopics(k))], c = {k, red:ids.filter(id => S.conf[id] === 1), green:ids.filter(id => S.conf[id] === 3).length, all:ids.length}; return c; });
  const G = conf.reduce((a, c) => a + c.green, 0), R = conf.reduce((a, c) => a + c.red.length, 0), A = conf.reduce((a, c) => a + c.all, 0);
  if (G + R) {
    const w = [...conf].sort((a, b) => b.red.length - a.red.length)[0];
    const where = R === 1 ? ` (${esc(topicLabel(w.red[0]))})` : w.red.length === R ? `, all in ${name(w.k)}` : w.red.length > R / 2 ? `, most of them in ${name(w.k)}` : '';
    out.push({score:R ? 57 : 45, mood:G > R * 2 ? 'proud' : undefined, html:`<b>${G} of your ${A} topics</b> ${G === 1 ? 'is' : 'are'} green${R ? `, and <b>${R}</b> ${R === 1 ? 'is' : 'are'} still red${where}` : ''}.`, act:R ? reviseTopic(w.red[0]) : null});
  }
  /* the grades you're aiming for, and this week's topics on the way to them */
  const wk = hasAim() && thisWeek(), one = KEYS.filter(k => toGo(k) === 1);
  if (wk?.n && wk.kind === 'topics') out.push(wk.got >= wk.n ? {score:66, mood:'proud', html:`You’ve turned <b>${wk.n === 1 ? 'this week’s topic' : `all ${wk.n} of this week’s topics`}</b> green.`} : {score:58, html:`<b>${wk.got} of this week’s ${plural(wk.n, 'topic')}</b> ${wk.got === 1 ? 'is' : 'are'} green so far.`, act:['See them', () => go('exams')]});
  if (one.length) out.push({score:53, html:`You’re <b>one grade</b> from your goal in ${one.map(name).join(one.length > 2 ? ', ' : ' and ')}.`});
  /* the next exam, and what's still red on it */
  const nx = nextExam();
  if (nx) {
    const dn = dayDiff(nx.d), ids = paperIds(nx), red = ids.filter(id => S.conf[id] === 1), unr = ids.filter(id => !S.conf[id]);
    const tail = !ids.length ? '' : red.length ? ` <b>${plural(red.length, 'topic')}</b> on it ${red.length === 1 ? 'is' : 'are'} still red${red.length <= 2 ? `: ${red.map(id => esc(topicLabel(id))).join(' and ')}` : ''}.`
      : unr.length ? ` You haven’t rated <b>${plural(unr.length, 'topic')}</b> on it yet.` : ' None of its topics are red.';
    out.push({score:dn <= 30 ? 72 : 46, mood:dn <= 14 ? 'wow' : undefined, html:`<b>${name(nx.k)} ${esc(nx.p.split(':')[0])}</b> is ${when(dn)}.${tail}`,
      act:red.length ? reviseTopic(red[0]) : dn <= 21 ? ['Exam questions', () => go('questions')] : null});
  }
  /* tests and mocks coming up, and planned sessions you missed */
  const mk = ahead(21).find(x => x.v);
  if (mk) { const dm = dayDiff(mk.d), c = known(mk.ids); out.push({score:dm <= 7 ? 70 : 50, mood:dm <= 3 ? 'wow' : undefined, html:`<b>${esc(yours(mk.t))}</b> is ${when(dm)}${c.n && mk.set ? `. You know <b>${c.l} of its ${plural(c.n, 'flashcard')}</b>` : ''}.`, act:['Get ready', () => openPrep(mk.id, 'today')]}); }
  const ms = missed().filter(([d]) => dayDiff(d) >= -7).length;
  if (ms) out.push({score:52, html:`You missed <b>${plural(ms, 'planned session')}</b> this week. Make a new plan and they’ll come back first.`, act:['Calendar', () => go('plan')]});
  /* cards due today and tomorrow */
  const tom = iso(addDays(today(), 1)), dt = cards.filter(c => S.srs[c.id]?.d === tom).length;
  if (q.due) out.push({score:60, html:`<b>${plural(q.due, 'flashcard')}</b> ${q.due === 1 ? 'is' : 'are'} due today${dt ? `, and <b>${dt}</b> more tomorrow` : ''}.`, act:['Review now', () => startSession('mix', 'today')]});
  else if (dt) out.push({score:40, html:`Nothing’s due today. <b>${plural(dt, 'flashcard')}</b> ${dt === 1 ? 'comes' : 'come'} back tomorrow.`});
  /* quiz accuracy, this fortnight against the one before */
  const rounds = (a, b) => S.qz.filter(z => z.n && z.sc !== 'check' && !z.g && -dayDiff(z.d) >= a && -dayDiff(z.d) <= b);
  const acc = L => pct(L.reduce((t, z) => t + (+z.ok || 0), 0), L.reduce((t, z) => t + (+z.n || 0), 0)), r1 = rounds(0, 13), r2 = rounds(14, 27);
  if (r1.length >= 2) {
    const a1 = acc(r1), a2 = r2.length >= 2 ? acc(r2) : null;
    out.push({score:54, mood:a2 != null && a1 > a2 ? 'proud' : undefined, html:`Your quiz accuracy over the last fortnight is <b>${a1}%</b>, across <b>${r1.length} rounds</b>${a2 == null || a1 === a2 ? '' : a1 > a2 ? `, up from <b>${a2}%</b>` : `, down from <b>${a2}%</b>`}.`});
  }
  /* a subject left alone: the last day you logged it, reviewed one of its cards or quizzed on it */
  if (KEYS.length > 1) {
    const lastBy = {}, saw = (k, d) => { if (k in SUBJ && d && !(lastBy[k] >= d)) lastBy[k] = d; };
    for (const x of S.sess) saw(x.subj, x.date);
    for (const z of S.qz) saw(z.g === 'mock' || z.g === 'drill' ? z.k : z.sc, z.d);
    for (const c of cards) { const x = S.srs[c.id]; if (x?.d) saw(c.k, iso(addDays(parseISO(x.d), -(x.i || 0)))); }
    const seen = KEYS.filter(k => lastBy[k]), k = KEYS.slice().sort((a, b) => (lastBy[a] || '').localeCompare(lastBy[b] || ''))[0];
    const gap = lastBy[k] ? -dayDiff(lastBy[k]) : null, more = queueSize(k), go2 = [`Quiz on ${SUBJ[k].name}`, () => more.due ? startSession(k, 'today') : startQuiz(k, 'today')];
    if (gap == null && seen.length) out.push({score:55, html:`You haven’t revised any <b>${name(k)}</b> here yet.`, act:go2});
    else if (gap >= 6 && seen.some(o => o !== k && -dayDiff(lastBy[o]) <= 2)) out.push({score:63, mood:'think', html:`You haven’t revised <b>${name(k)}</b> for <b>${gap} days</b>.`, act:go2});
  }
  /* exam answers this month */
  const xs = S.exq.filter(a => +a.m && -dayDiff(a.d) <= 30);
  if (xs.length >= 2) out.push({score:47, html:`Your exam answers this month average <b>${pct(xs.reduce((t, a) => t + (+a.s || 0), 0), xs.reduce((t, a) => t + (+a.m || 0), 0))}%</b> of the marks, over <b>${plural(xs.length, 'question')}</b>.`});
  if (s.total) out.push({score:30, html:`You’re on <b>level ${s.lv}</b>, <b>${fmt(s.to - s.total)} XP</b> from level ${s.lv + 1}.`});
  return out.sort((a, b) => b.score - a.score);
}
function statsView(mine, from) {
  const all = insights();
  if (!all.length) return show({mode:'stats', mine, mood:'curious', t:'I don’t know much about you yet.', d:'Do a quick quiz or some flashcards, and I’ll tell you how it’s going.', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1], ['Back', back]]});
  const page = all.slice(from, from + 3), act = page.find(f => f.act)?.act, more = from + 3 < all.length;
  show({mode:'stats', mine, mood:page.find(f => f.mood)?.mood || 'smile', t:from ? 'And there’s more:' : 'Here’s what I’ve noticed.',
    say:page.map(f => f.html.replace(/<[^>]+>/g, '')).join(' '),
    html:`<ul class="pip-facts">${page.map(f => `<li>${f.html}</li>`).join('')}</ul>`,
    acts:[...(act ? [[act[0], act[1], 1]] : []), ...(more ? [['More', () => { statsView(true, from + 3); return true; }]] : []), ['Back', back]]});
}

/* ---------- Ask me (the copy inside Claude only) ---------- */
function askView() {
  show({mode:'ask', mood:'curious', t:'Ask me about anything you’re revising.', d:'I’ll keep it short.',
    html:'<form class="pip-ask"><label class="sr" for="pipAsk">Your question</label><input id="pipAsk" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Type a question"><button type="submit" class="x">Ask</button></form><p class="pip-ans" hidden></p>',
    acts:[['Back', back]]});
  setTimeout(() => { if (keys || !matchMedia('(pointer:coarse)').matches) $('pipAsk')?.focus({preventScroll:true}); }, 60);
}
async function ask(text) {
  askCtl?.abort();
  const ctl = askCtl = new AbortController(), out = inner.querySelector('.pip-ans'), mine = () => askCtl === ctl && cur?.mode === 'ask';
  out.hidden = false; out.textContent = 'Thinking…'; rig.feel('think').do('ask'); arm(120000);
  let said = 0;
  try {
    await askPip({question:text, subjects:KEYS.map(k => SUBJ[k].name + (SUBJ[k].board ? ` (${SUBJ[k].board})` : '')).join(', '), signal:ctl.signal, name:petName(), kind:PETS[petKey()].kind,
      onText:({text:t}) => { if (!mine()) return; out.textContent = t; if (t.length > said + 24) { said = t.length; rig.feel('smile').talk(700); } }});
    if (mine()) { rig.feel('happy', 1500).do('nod'); live.textContent = out.textContent; }
  } catch (e) {
    if (mine()) { const m = aiMsg(e); out.textContent = m; out.hidden = !m; rig.feel('oops', 1500); }
  } finally { if (askCtl === ctl) askCtl = null; }
}

/* ---------- picking Pip up: it hangs from your finger; let go, and it drops to the floor and walks home ----------
   What a drag, a fall or a walk needs to know about the page is measured once, as it starts. After that each frame only
   writes one transform, which the graphics card can move by itself: asking the page for its layout on every frame is what
   makes moving something stutter. */
/* larger text (Settings) zooms the page. where() says where something is in pixels on the screen: under zoom, some
   browsers answer in the page's own pixels instead */
const zoom = () => parseFloat(document.documentElement.style.zoom) || 1;
function where(el) {
  const r = el.getBoundingClientRect(), z = zoom(), own = el.offsetWidth, k = z !== 1 && own && Math.abs(r.width - own) < Math.abs(r.width - own * z) ? z : 1;
  return {left:r.left * k, top:r.top * k, right:r.right * k, bottom:r.bottom * k, width:r.width * k, height:r.height * k};
}
/* the bubble stays on screen and its tail points at Pip */
function aim() {
  if (!dock || bub.hidden) return;
  const d = where(dock), z = zoom(), mid = d.left + d.width / 2, w = bub.offsetWidth * z;
  const right = clamp(d.right, Math.min(innerWidth - 8, w + 8), innerWidth - 8);
  bub.style.right = `${Math.round((d.right - right) / z)}px`;
  bub.style.setProperty('--tail', `${Math.round(clamp((right - mid) / z - 6, 14, bub.offsetWidth - 26))}px`);
}
/* off: how far Pip is from its corner. geo: that corner (left, top), Pip's size there (w, h; u is one of its units), the
   window (W, H) and the page's zoom (z). Pip's corner is on the floor (the bottom of the screen, or the top of the tab bar on
   a phone), or on top of the focus timer while that's running: then drop is how far the floor is below it, and edge is
   where the timer's left end is */
const off = {x:0, y:0};
let geo = null;
function measure() {
  const d = where(dock);
  geo = {left:d.left - off.x, top:d.top - off.y, w:d.width, h:d.height, u:d.height / 120, W:innerWidth, H:innerHeight, z:zoom(), dpr:window.devicePixelRatio || 1, drop:0, edge:0};
  const pill = $('focusPill');
  if (pill && !pill.hidden && pill.offsetWidth) {
    const p = where(pill), nav = document.querySelector('.nav'), bar = nav && getComputedStyle(nav).position === 'fixed' && nav.offsetHeight ? where(nav).top : innerHeight, foot = geo.top + geo.h;
    if (Math.abs(p.top - foot) < 14 && bar - foot > 12) { geo.drop = bar - foot; geo.edge = p.left - geo.left - geo.w / 2; }
  }
  return geo;
}
/* the floor under a place, from its corner's height down */
const floorAt = x => geo.drop && x < geo.edge ? geo.drop : 0;
/* moved by transform, to a fraction of a pixel, so slow drifts don't judder */
function shift(x, y) {
  const {z, dpr} = geo, r = v => Math.round(v / z * dpr) / dpr;
  off.x = x; off.y = y; dock.style.transform = x || y ? `translate3d(${r(x)}px,${r(y)}px,0)` : '';
}
/* picked up (or caught in mid-air): Pip comes out of its spot and hangs from where you hold it */
function grab(e) {
  const {left, top, u} = measure(), by = rig.s.by.x, sl = left + off.x, st = top + off.y;
  if (cur) close(true);
  if (pos === 'read') rig.carryThing(null).rest('idle');
  clearTimeout(hoverT); clearTimeout(homeT); cancelAnimationFrame(fly); fly = 0; flying = away = false; outing++; rig.chute(false).halt();
  drag = {id:e.pointerId, x0:e.clientX - off.x, y0:e.clientY + by * u - off.y, dx:off.x, dy:off.y || by * u, v:[[performance.now(), e.clientX, e.clientY]], ends:[[e.clientX, 0], [e.clientY, 0]], turns:[], shook:-1e9, vx:0, vy:0, t:0};
  dock.classList.remove('go'); dock.classList.add('held');
  pos = 'held'; dock.dataset.pos = 'held'; dock.hidden = false;
  const sc = rig.sc;      // where you took hold, kept on the body (smaller while it's young)
  rig.place(0, 'snap').hold([clamp((e.clientX - sl) / u - rig.s.bx.x, 60 - 30 * sc, 60 + 30 * sc), clamp((e.clientY - st) / u - by, FOOT - 100 * sc, FOOT - 46 * sc)]).feel('wow', 700);
  move(e);
  sfx('lift');
}
function move(e) {
  const g = drag, {left, top, w, W} = geo;
  g.dx = clamp(e.clientX - g.x0, -left, W - left - w);
  g.dy = clamp(e.clientY - g.y0, -top, Math.max(0, g.dy));
  shift(g.dx, g.dy);
  const now = performance.now(); g.v.push([now, e.clientX, e.clientY]); while (g.v.length > 2 && now - g.v[0][0] > 110) g.v.shift();
  const [t0, x0, y0] = g.v[0], dt = Math.max(16, now - t0) / 1000;
  g.vx = (e.clientX - x0) / dt; g.vy = (e.clientY - y0) / dt;
  rig.carry(g.vx);
  /* held still: it stops trailing behind, and letting go now isn't a throw */
  clearTimeout(g.t); g.t = setTimeout(() => { g.vx = g.vy = 0; if (drag === g) rig.carry(0); }, 90);
  /* shaken (back and forth, seven times in a second and a half), Pip gets worried, and it's dizzy if you let go soon after */
  [e.clientX, e.clientY].forEach((v, i) => {
    const E = g.ends[i], d = v - E[0];
    if (d * E[1] >= 0 && E[1]) E[0] = v; else if (Math.abs(d) > 36) { if (E[1]) g.turns.push(now); E[0] = v; E[1] = Math.sign(d); }
  });
  g.turns = g.turns.filter(t => now - t < 1500);
  if (g.turns.length >= 7) { if (now - g.shook > 1800) rig.feel('oops', 1800).do('sweat'); g.shook = now; }
}
/* let go: it drops. From high up a parachute opens and it floats down; then it's on its feet, a way from home */
function drop() {
  const g = drag; drag = null; dragged = Date.now(); clearTimeout(g.t);
  rig.hold(null).carry(0);
  dock.classList.remove('held');
  let x = g.dx, y = g.dy; const dizzy = performance.now() - g.shook < 1500;
  if (reduced() || Math.hypot(x, y) < 6 && !geo.drop) return arrive(0, dizzy);
  dock.classList.add('go');
  const {left, top, w, h:H, u, W} = geo, minX = -left, maxX = W - left - w, high = floorAt(x) - y > H * 1.4;
  /* the canopy opens once there's room for all of it under the top of the screen (178 units above the feet), and the
     further there is to go, the faster it comes down */
  const room = -top + Math.max(0, (178 * rig.sc - FOOT) * u) + 4, sink = clamp((floorAt(x) - y) / 3, 150, 230);
  let vx = clamp(g.vx, -1500, 1500), vy = clamp(g.vy, -1500, 1500), open = false, last = performance.now();
  const t0 = last;
  flying = true; outing++;
  rig.feel(dizzy ? 'oops' : 'wow', 900);
  const step = now => {
    const dt = clamp((now - last) / 1000, .001, .04), t = (now - t0) / 1000; last = now;
    if (!open) {
      vy += 2300 * dt; vx *= Math.pow(high ? .4 : .75, dt);
      if (high && t > .2 && vy > -60 && y >= room) { open = true; rig.chute(true).feel(dizzy ? 'oops' : 'happy', 1200); sfx('chute'); }
    } else {
      vy += (sink - vy) * (1 - Math.pow(.015, dt));
      vx *= Math.pow(.22, dt);
      rig.fly(clamp(vx * .04 + 9 * Math.sin(t * 2.4), -20, 20)).peer([clamp(vx / 160, -.5, .5), .75]);      // it looks where it's going to land
    }
    x += vx * dt; y += vy * dt;
    if (x < minX) { x = minX; vx = Math.abs(vx) * .4; } else if (x > maxX) { x = maxX; vx = -Math.abs(vx) * .4; }
    if (y < -top) { y = -top; vy = Math.max(0, vy); }
    const f = floorAt(x);
    if (y >= f && vy > 0) { shift(x, f); return land(vy, vx, dizzy); }
    shift(x, y); fly = requestAnimationFrame(step);
  };
  fly = requestAnimationFrame(step);
}
/* down: its knees bend, it skids if it was thrown, and once it has got its bearings it looks for its corner and sets off */
function land(vy, vx, dizzy) {
  const {u} = geo, n = outing, mine = () => away && outing === n && !cur, open = rig.chuteOn, x0 = off.x, dir = off.x > 0 ? -1 : 1;
  cancelAnimationFrame(fly); fly = 0; flying = false; away = true;
  rig.chute(false).flap(0).fly(0).peer(null).thud(vy / u * (open ? .8 : 1));
  pos = 'up'; dock.dataset.pos = 'up'; sfx('land');
  if (Math.abs(vx) > 60 && !open) skid(vx);
  if (dizzy) { rig.feel('oops', 2300).do('dizzy'); sfx('bonk'); }
  else rig.feel(open ? 'happy' : 'squish', open ? 700 : 230);
  clearTimeout(homeT);
  if (Math.abs(x0) < 14 && !off.y) return void (homeT = setTimeout(() => { if (mine()) goHome(); }, dizzy ? 2300 : 380));
  const t = dizzy ? 2300 : 480;
  if (!dizzy) setTimeout(() => { if (mine()) rig.feel('curious').peer([-.8 * dir, .1]); }, t - 200);
  setTimeout(() => { if (mine()) rig.feel('smile').peer([.9 * dir, .1]); }, t + 330);
  homeT = setTimeout(() => { if (mine()) goHome(); }, t + 720);
}
/* thrown along the floor: it slides to a stop */
function skid(vx) {
  const {left, W, w} = geo, n = outing; let last = performance.now(), v = clamp(vx, -700, 700), x = off.x;
  const step = now => {
    if (outing !== n || !away || drag || rig.trip) return;
    const dt = clamp((now - last) / 1000, .001, .04); last = now;
    const was = v; v -= Math.sign(v) * 2600 * dt; if (was * v <= 0) return;
    x = clamp(x + v * dt, -left, W - left - w); if (floorAt(x) !== off.y) return;
    shift(x, off.y); requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* home on foot. While the focus timer is running, its corner is on top of it: along the floor to the timer, a jump up onto
   its end, and then the rest of the way */
function goHome() {
  clearTimeout(homeT); if (!away || drag || flying) return;
  const n = outing, mine = f => () => { if (outing === n && away && !cur) f(); };
  if (rig.trip) { rig.trip.then = mine(goHome); return; }        // still stopping: it sets off again after that
  measure(); dock.hidden = false; dock.classList.add('go');
  const {u, w, edge} = geo, x0 = off.x, y0 = off.y, on = (x, y) => shift(x0 + x * u, y0 - y * u), step = () => sfx('step');
  rig.peer(null); if (rig.mood !== 'smile') rig.feel('smile');
  if (y0 > 1) {
    const foot = edge - w * .3;
    if (Math.abs(x0 - foot) > 8 && x0 < foot) return void rig.walk((foot - x0) / u, {on, step, stay:true, then:mine(goHome)});
    const up = clamp(edge + w * .32, x0 + 20, Math.max(x0 + 20, 0));
    return void rig.spring((up - x0) / u, y0 / u, {on, then:mine(() => { sfx('land'); homeT = setTimeout(mine(goHome), 160); })});
  }
  if (Math.abs(x0) < 3) return arrive(0);
  rig.walk(-x0 / u, {on, step, then:mine(() => arrive(0))});
}
/* its corner has moved while it was out: it's still in the same place on the screen, on the floor */
function stay() {
  const x = geo.left + off.x; rig.halt(); measure();
  off.x = clamp(x, 0, geo.W - geo.w) - geo.left; shift(off.x, floorAt(off.x));
  if (!cur) { clearTimeout(homeT); homeT = setTimeout(goHome, 200); }
}
/* you've tapped it on its way, or it has something to say: it stops, turns to you, and carries on once you're done */
function pause() {
  clearTimeout(homeT); rig.peer(null);
  if (rig.trip) rig.stop(() => aim());
}
/* back in its corner, settling down */
function arrive(v, dizzy) {
  const n = ++outing;
  cancelAnimationFrame(fly); fly = 0; flying = away = false; dock.classList.remove('go'); clearTimeout(homeT);
  shift(0, 0);
  if (rig.lift) { rig.chute(false).flap(0).fly(0).thud(v / geo.u); sfx('land'); }
  rig.halt().peer(null);
  pos = 'up'; dock.dataset.pos = 'up';
  if (dizzy) { rig.feel('oops', 2400).do('dizzy'); sfx('bonk'); say({t:'Whoa…', d:'Everything’s spinning.', mood:'oops', ttl:3000}); }
  else { rig.feel('happy', 1100); if (Math.random() < .3) rig.do('heart'); }
  homeT = setTimeout(() => { if (!cur && pos === 'up' && !drag && !flying && !away && outing === n) { if (canShow()) rest(); else setPos('hide'); place(); } }, dizzy ? 3300 : 1000);
}
/* gone from wherever it was (a quiz has started, say): next time, it's in its corner */
function vanish() {
  const n = ++outing; away = false; dock.classList.remove('go'); clearTimeout(homeT); rig.halt().peer(null);
  setTimeout(() => { if (outing === n && !drag && !flying) shift(0, 0); }, 800);
}

/* ---------- tapping Pip ---------- */
function tap(e) {
  if (!canShow() || drag || flying || Date.now() - dragged < 400) return;      // (on its way home, a tap stops it and opens its menu there)
  const now = Date.now();
  taps = taps.filter(t => now - t < 2400); taps.push(now);
  rig.poke();
  if (taps.length >= 6) { taps = []; sfx('bonk'); return show({mode:'say', t:'Whoa…', d:'Everything’s spinning.', mood:'oops', act:'dizzy', ttl:3600}); }
  if (taps.filter(t => now - t < 1500).length >= 3) { sfx('giggle'); return show({mode:'say', t:pick(['Hehe!', 'Ha! Stop it!', 'That tickles!']), mood:'giggle', act:['giggle', 'heart'], ttl:2800}); }
  if (cur && cur.mode !== 'say') return close();
  menu(true);
}
export function summonBuddy(v) { if (!buddyOn()) return; place(); if (v === 'wear') wardrobe(true); else if (v === 'pet') petView(true); else menu(true); }

/* ---------- the first visit of the day: hello. What to do is on the page already, so Pip only adds what isn't ---------- */
function greet() {
  if (!buddyOn() || !dock || !canShow() || busy() || $('p-today').hidden || cur || drag || flying || document.hidden) return;
  if (!mem.intro) {
    mem.intro = 1; mem.greet = T0(); keep();
    return say({t:`Hi, I’m ${petName()}!`, d:'I live down here. Tap me any time for a quick quiz, what to do next, or how you’re doing.', mood:'hi', act:'wave', prio:2, ttl:16000,
      acts:[['Show me', () => { menu(true); return true; }, 1], ['Later', () => {}]]});
  }
  const h = new Date().getHours();
  if ((h >= 23 || h < 5) && onceToday('late')) return say({t:'It’s late.', d:'Sleep is when today’s revision sticks. A good night beats an hour of cramming.', mood:'sleepy', ttl:9000});
  if (!onceToday('greet')) return;
  const s = summary(), w = hasAim() && mem.week !== mondayOf() && thisWeek();
  if (s.st.n >= 2 && !s.st.on && h >= 18) return say({t:`Keep your ${s.st.n}-day streak going.`, d:'It ends at midnight, and one quick quiz is enough.', mood:'think', act:'wave', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1]]});
  if (w?.n) {
    mem.week = mondayOf(); keep();
    if (w.got < w.n && (new Date().getDay() + 6) % 7 < 3) return say({t:`New week: ${w.kind === 'papers' ? plural(w.n, 'past paper') + ' to do' : plural(w.n, 'topic') + ' to turn green'}.`, d:'They’re on the way to the grades you want.', mood:'happy', act:'wave', ttl:12000, acts:[['Show me', () => go('exams'), 1], ['Later', () => {}]]});
  }
  say({t:pick(['Hello again!', 'Ready when you are.', 'Good to see you!']), mood:'hi', act:'wave', ttl:2600});
}

/* ---------- the small Pip in a quiz or flashcard session ---------- */
let coachQ = null, coachS = null;
function makeCoach() {
  const el = document.createElement('span'); el.className = 'coach'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="coach-say"></span>';
  const r = makePip({room:true, ledge:true, over:true, y:Y.hide, fidgets:['glance', 'blink', 'tilt', 'tap'], wear:outfit(), species:petKey(), stage:growth().i}); el.append(r.el);
  return {el, rig:r, say:el.firstChild, t:0};
}
/* it goes in the bar above the card, and up it pops when a round starts */
const seat = (c, bar) => { if (bar && c.el.parentNode !== bar) bar.append(c.el); (bar || c.el.parentNode)?.classList.toggle('has-pet', buddyOn()); };
const coachY = c => 38 - c.rig.low;
let watching = null;
function popUp() {
  const c = buddyOn() ? liveCoach() : null; if (c === watching) return;
  watching = c; since = 9; runC = 0; if (c) { c.rig.place(Y.hide, 'snap'); setTimeout(() => { if (watching === c) c.rig.place(coachY(c), 'hop'); }, 260); }
}
/* a face and a move for every answer, then back to watching. A word or two only now and then, or it turns into noise: on the
   first answer, on a run or at halfway, and otherwise every fourth time */
let since = 9, runC = 0;   // answers since it last said something · flashcards known in a row
const now = L => { if (since < 3) { since++; return ''; } since = 0; return pick(L); };
const big = m => { const s = !m.check && m.run >= 3 && (m.run === 3 || m.run % 5 === 0) ? `${m.run} in a row!` : m.of >= 8 && m.at === Math.ceil(m.of / 2) ? 'Halfway there!' : ''; if (s) since = 0; return s; };
function cheer(c, mood, text, ...acts) {
  if (!c || !buddyOn()) return;
  c.rig.feel(mood, 1900); acts.forEach(a => c.rig.do(a));
  c.say.classList.remove('on'); if (text) { c.say.textContent = text; void c.say.offsetWidth; c.say.classList.add('on'); }
  clearTimeout(c.t); c.t = setTimeout(() => calm(c), 2600);
}
function calm(c) { clearTimeout(c.t); c.say.classList.remove('on'); c.rig.feel('idle'); }
const liveCoach = () => quizBar() ? coachQ : !$('p-study').hidden && !$('lSess').hidden ? coachS : null;

/* ---------- moments the rest of the app reports ---------- */
/* On a phone the words sit over the bottom of the page. When there are buttons there, a face and a move say it instead: the
   page has the result on it already */
function crowded() {
  if (roomy()) return false;
  const nav = document.querySelector('.nav'), z = zoom(), foot = innerHeight - (nav && getComputedStyle(nav).position === 'fixed' ? where(nav).height : 0) - 90 * z;
  return [...document.querySelectorAll('.pane:not([hidden]) :is(button,a[href],input,summary)')].some(e => { const r = where(e); return r.width && r.top < foot - 6 && r.bottom > foot - 100 * z && r.right > innerWidth - 340 * z; });
}
const tell = m => { m.tab = document.body.dataset.tab; if (!crowded()) return say(m); setTimeout(() => { if (cur || pos === 'hide' || !buddyOn()) return; rig.feel(m.mood, 1900); for (const a of [].concat(m.act || [])) rig.do(a); }, 700); };
function react(e) {
  const m = e.detail || {};
  if (!buddyOn()) return;
  if (m.kind === 'quiz-answer') {
    if (m.right && !m.check && m.run >= 5 && m.run % 5 === 0) cheer(coachQ, 'cheer', big(m), m.run >= 10 ? 'flip' : 'jump', 'sparkle');
    else if (m.right) cheer(coachQ, 'happy', big(m) || now(SAY.right), 'hop');
    else if (m.check) cheer(coachQ, 'think', now(SAY.check), 'nod');
    else cheer(coachQ, 'oops', now(SAY.wrong), 'wobble', 'sweat');
  } else if (m.kind === 'drill-answer') {
    if (m.right) cheer(coachQ, m.run >= 5 && m.run % 5 === 0 ? 'cheer' : 'happy', big({...m, of:0}) || now(SAY.right), m.run >= 5 && m.run % 5 === 0 ? 'jump' : 'hop');
    else if (m.shown) cheer(coachQ, 'think', now(SAY.check), 'nod');
    else if (m.soft) cheer(coachQ, 'think', '', 'nod');
    else cheer(coachQ, 'oops', now(SAY.wrong), 'wobble', 'sweat');
  } else if (m.kind === 'drill-end') {
    if (m.n >= 5 && m.ok === m.n) tell({t:'All of them!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:4000});
    else tell({t:m.ok / m.n >= .6 ? 'Good practice.' : 'The ones you missed come up again soon.', mood:m.ok / m.n >= .6 ? 'happy' : 'proud', act:m.ok / m.n >= .6 ? 'hop' : 'nod', prio:2, ttl:4000});
  } else if (m.kind === 'learn-pick') {
    if (m.right) cheer(coachS, 'happy', now(SAY.right), 'hop'); else cheer(coachS, 'oops', now(SAY.wrong), 'wobble', 'sweat');
  } else if (m.kind === 'card-rated') {
    const r = {1:['oops', 'wobble', 'sweat'], 2:['think', 'nod'], 3:['happy', 'hop'], 4:['cheer', 'jump', 'sparkle']}[m.g];
    runC = m.g >= 3 ? runC + 1 : 0; if (r) cheer(coachS, r[0], (m.g > 1 && big({...m, run:runC})) || now(SAY[m.g]), ...r.slice(1));
  } else if (m.kind === 'quiz-end') {
    /* the score is on the page, so Pip only reacts to it */
    if (m.check) tell({t:'Thanks! Now I know where to start you.', mood:'happy', act:'hop', prio:2, ttl:4000});
    else if (m.vs != null) tell(m.vs > 0 ? {t:'You beat them!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:4000} : m.vs ? {t:'They got this one. Rematch?', mood:'proud', act:'nod', prio:2, ttl:4000} : {t:'Dead level!', mood:'happy', act:'hop', prio:2, ttl:4000});
    else if (m.n >= 5 && m.ok === m.n) tell({t:'Every answer right!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:4000});
    else if (m.n >= 5) tell({t:m.ok / m.n >= .7 ? 'Nice round.' : 'The ones you missed come back sooner. That’s how they stick.', mood:m.ok / m.n >= .7 ? 'happy' : 'proud', act:m.ok / m.n >= .7 ? 'hop' : 'nod', prio:2, ttl:4000});
  } else if (m.kind === 'cards-done') {
    if (m.n >= 5) tell(m.pct >= 80 ? {t:'Your memory’s in good shape.', mood:'happy', act:['hop', 'sparkle'], prio:2, ttl:4000} : {t:'The tricky ones come back soon. That’s how they stick.', mood:'smile', act:'nod', prio:2, ttl:4000});
  } else if (m.kind === 'match-done') {
    if (m.best) tell({t:'Your fastest yet!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:4000});
    else if (!m.slips) tell({t:'Not one slip!', mood:'happy', act:'hop', prio:2, ttl:4000});
  } else if (m.kind === 'exam-marked') {
    tell(m.pct >= 70 ? {t:'That’s a strong answer.', mood:'cheer', act:['jump', 'sparkle'], prio:2, ttl:4000}
      : m.pct >= 40 ? {t:'Learn the points you missed, and next time they’re yours.', mood:'smile', act:'nod', prio:2, ttl:5000}
      : {t:'Tricky one.', d:'Learn the points you missed, then try it again in a few days. It’ll go better.', mood:'proud', act:'nod', prio:2});
  } else if (m.kind === 'mock-done' && m.test) {
    tell(m.pct >= 70 ? {t:'That’s a great mark!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:5000}
      : {t:'Thanks for telling me.', d:'The topics that went badly come up first in your plan now. Next time they’re yours.', mood:'proud', act:'hop', prio:2});
  } else if (m.kind === 'mock-done') {
    tell(m.pct >= 70 ? {t:'A whole paper, and a strong one!', mood:'cheer', act:['flip', 'sparkle'], prio:2, ttl:5000}
      : {t:'You finished a whole paper.', d:'The topics to look at next are on the page. That’s exactly what mocks are for.', mood:'proud', act:'hop', prio:2});
  } else if (m.kind === 'focus') {
    lookUnder(m.brk ? 1500 : 250); if (m.brk && !cur && pos !== 'hide') rig.do('stretch');
  } else if (m.kind === 'focus-done') {
    if (m.full) say({t:'Nice work. Have five minutes away from the screen.', mood:'cheer', act:['jump', 'sparkle'], prio:2, ttl:5000});
  } else if (m.kind === 'goals-set') {
    mem.week = mondayOf(); keep();
    say({t:'Now I know where we’re going.', d:'Each week has a few topics to get you there, and they come up first in your plan.', mood:'cheer', act:['jump', 'sparkle'], prio:2, ttl:7000});
  } else if (m.kind === 'day-done') {
    say({t:'You did it!', d:'Go and enjoy the rest of your day.', mood:'cheer', act:['flip', 'sparkle'], prio:2});
  } else if (m.kind === 'ev-add' && m.t === 'test') {
    /* its notice offers the next step, so this is only a word */
    if (m.tp) say({t:m.n > 7 ? 'Plenty of time. We’ve got this.' : 'We’ve got this.', d:m.plan ? 'I’ve put its topics in your plan.' : m.n > 7 ? 'Its topics come up first in the week before.' : 'Its topics come first in your plan now.', mood:'happy', act:'hop', prio:1, ttl:4500});
  } else if (m.kind === 'ev-add' && m.t === 'mock') {
    const subj = SUBJ[m.k]?.name;
    say({t:`Good luck in your ${m.name.replace(/^Mock exam$/, 'mock')}!`, d:m.plan && subj ? `I’ve put more ${subj} in your plan before it.` : m.n > 3 ? 'Timed exam questions are the best practice for it.' : 'You’ve got this.', mood:'cheer', act:'hop', prio:2});
  } else if (m.kind === 'dates-in') {
    say(m.mock ? {t:`${m.n === 1 ? 'One mock' : m.n + ' mocks'} in the calendar!`, d:m.plan ? 'I’ve planned your revision around them.' : 'Make a plan on this page and I’ll build up to them.', mood:'cheer', act:'hop', prio:2}
      : {t:m.all ? 'Every exam has a date now.' : 'Exam dates saved!', d:m.days > 1 ? `Your first one is in ${m.days} days. We’ve got this.` : 'You’ve got this.', mood:'cheer', act:'hop', prio:2});
  } else if (m.kind === 'card-made') {
    /* your own cards: a nod for each one, and a word when there's a fair few */
    const n = S.my.length, at = [1, 10, 25, 50, 100, 250, 500].filter(x => n - m.add < x && n >= x).pop();
    if (at && innerWidth < 900) rig.feel('cheer', 1700).do('hop').do('sparkle');   // on a phone, words would cover what you're writing
    else if (at === 1 && n === 1) say({t:'Your first card!', d:'A few more and you’ve got a deck.', mood:'cheer', act:['hop', 'sparkle'], prio:1, ttl:3500});
    else if (at) say({t:`That’s ${at === n ? n : 'over ' + at} cards of your own!`, mood:'cheer', act:['jump', 'sparkle'], prio:1, ttl:3500});
    else if (!cur && pos !== 'hide') rig.feel('happy', 900).do('nod');
  } else if (m.kind === 'plan-tick') {
    if (items().some(x => !x.done && !x.ask)) say({t:pick(['Nice one.', 'One down.', 'Good work.']), mood:'happy', act:'hop', prio:1, ttl:2600});   // the last one is 'day-done'
  }
}

export function renderBuddy() {
  if (!dock) return;
  const on = buddyOn();
  coachQ.el.hidden = coachS.el.hidden = !on; for (const c of [coachQ, coachS]) seat(c); $('lBuddy').checked = on; $('lSound').checked = S.prefs.sound !== 'off';
  const w = outfit(), k = petKey(), g = growth(); dock.style.setProperty('--sc', g.st.sc);
  for (const r of rigs()) { if (r.pet !== k) r.species(k); if (r.outfit !== w) r.wear(w); if (r.stage !== g.i) r.grow(g.i); }
  label();
  if (pos === 'peek' || pos === 'hover' || pos === 'low') rig.place(yAt(pos));
  if (watching) watching.rig.place(coachY(watching));
  /* grown up a stage since last time: say so (a jump of more than one is old progress arriving from another device) */
  if (mem.stage == null || g.i < mem.stage || g.i > mem.stage + 1) { mem.stage = g.i; keep(); }
  else if (g.i > mem.stage) {
    mem.stage = g.i; keep();
    say({t:'I’ve grown up!', d:`I’m ${IS[g.st.id]} now. ${g.next ? 'Keep revising and I’ll keep growing.' : 'All that revising has made me wise.'}`,
      mood:'cheer', act:['flip', 'sparkle'], prio:3, ttl:9000, acts:[['Have a look', () => { petView(true); return true; }, 1]]});
  }
  if (!on) { close(true); if (away) vanish(); setPos('hide'); }
  place();
}

export function initBuddy() {
  dock = document.createElement('div'); dock.className = 'pip-dock'; dock.hidden = true;
  dock.innerHTML = `<section class="pip-bub" aria-label="Pip" hidden><button type="button" class="pip-x" aria-label="Close">${X}</button><div class="pip-in"></div></section>
    <button type="button" class="pip-me" aria-label="Pip, your study buddy" aria-expanded="false"><span class="pip-stage"></span><span class="pip-hit"></span></button>`;
  live = document.createElement('p'); live.className = 'sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  document.body.append(dock, live);
  bub = dock.querySelector('.pip-bub'); inner = dock.querySelector('.pip-in'); me = dock.querySelector('.pip-me');
  rig = makePip({doze:true, room:true, ledge:true, over:true, flies:true, y:Y.hide, fidgets:['glance', 'blink', 'tilt', 'shake', 'tap', 'chin', 'yawn'], wear:outfit(), species:petKey(), stage:growth().i});
  dock.querySelector('.pip-stage').append(rig.el);

  /* a press squashes Pip (then its menu opens, or it giggles if you keep tapping); moving a little further picks it up.
     From the press on, it listens to the whole window: a quick flick can be off the pet before the browser has tied it to the pointer */
  let down = null;
  const start = e => {
    try { me.setPointerCapture(e.pointerId); } catch (err) {}
    for (const t of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(t, follow, true);
  };
  const unpress = () => {
    down = null; if (!pressed) return; pressed = false; rig.squeeze(false).feel(cur ? 'smile' : 'idle');
    if (away && !cur) { clearTimeout(homeT); homeT = setTimeout(() => { if (!cur) goHome(); }, 700); }
  };
  const letGo = () => { for (const t of ['pointermove', 'pointerup', 'pointercancel']) removeEventListener(t, follow, true); if (drag) drop(); unpress(); };
  const follow = e => {
    if (e.pointerId !== (drag || down)?.id) return;
    if (e.type !== 'pointermove' || e.pointerType === 'mouse' && !(e.buttons & 1)) return letGo();      // (the button came up outside the window)
    if (drag) return move(e);
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) { pressed = false; rig.squeeze(false); down = null; grab(e); }
  };
  me.addEventListener('pointerdown', e => {
    if (e.button > 0 || !canShow() || drag || down) return;
    if (flying) { grab(e); return start(e); }   // caught in mid-air
    pressed = true; down = {id:e.pointerId, x:e.clientX, y:e.clientY}; rig.poke(); rig.squeeze(true).feel('squish'); sfx('squeak');
    if (away) pause();      // it stops for you
    start(e);
  });
  addEventListener('blur', () => { if (drag || down) letGo(); });
  addEventListener('resize', () => {
    if (drag || flying) measure();
    else if (away && innerWidth !== geo.W) stay();      // the phone was turned round, say
    aim();
  });
  /* the focus timer has come or gone, so its corner has moved: it stays where it is, and heads for the new one */
  new MutationObserver(() => { if (drag || flying) measure(); else if (away) stay(); }).observe($('focusPill'), {attributes:true, attributeFilter:['hidden']});
  /* when the page stops moving or something on it opens, see what's behind Pip now */
  addEventListener('scroll', () => { moved = performance.now(); if (pos === 'read' && !roomy()) setPos('peek'); lookUnder(); }, {passive:true}); addEventListener('resize', () => lookUnder()); document.addEventListener('click', () => lookUnder(350));
  me.addEventListener('focus', () => { if (pos === 'low' && keys) { clearTimeout(wayT); setPos('peek'); } }); me.addEventListener('blur', () => lookUnder());
  me.addEventListener('click', tap);
  /* the mouse over Pip: a curious look up */
  me.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || drag || flying) return; clearTimeout(hoverT); if (pos === 'peek' && !cur) { setPos('hover'); rig.poke(); rig.feel('curious'); } else if (pos === 'read' && !cur) { rig.poke(); rig.feel('smile', 1700); } });
  me.addEventListener('pointerleave', () => {
    clearTimeout(hoverT); if (down) return;
    hoverT = setTimeout(() => { if (pos === 'hover' && !cur && !drag) { rest(); if (!rig.asleep) rig.feel('idle'); } }, 400);
  });
  bub.addEventListener('click', e => {
    if (typed) stopType(true);
    const b = e.target.closest('button'); if (!b || !cur) return;
    if (b.classList.contains('pip-x')) return close();
    if ('fit' in b.dataset) return tryOn(b.dataset.fit);
    if (b.dataset.pet) return choosePet(b.dataset.pet);
    if (b.dataset.m) return choose(b.dataset.m);
    const a = cur.acts?.[+b.dataset.a]; if (!a) return;
    if (a[1](b) !== true) close();
  });
  bub.addEventListener('submit', e => { e.preventDefault(); const v = $('pipAsk')?.value.trim(); if (v) ask(v); });
  /* it waits while you're pointing at it (a bubble that opened under a mouse that hasn't moved doesn't count) */
  let over = null;
  bub.addEventListener('pointerenter', e => { over = {x:e.clientX, y:e.clientY}; });
  bub.addEventListener('pointermove', e => { if (over && Math.hypot(e.clientX - over.x, e.clientY - over.y) > 6) { over = null; clearTimeout(timer); } });
  bub.addEventListener('pointerleave', () => { if (cur) arm(cur.mode === 'say' ? 4000 : 45000); });
  bub.addEventListener('focusin', () => clearTimeout(timer));
  bub.addEventListener('focusout', e => { if (cur && !dock.contains(e.relatedTarget)) arm(cur.mode === 'say' ? 4000 : 45000); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur && !document.querySelector('dialog[open]')) close(); });
  /* how you're getting about: keys that move around, or a tap or click (typing in a box doesn't count) */
  document.addEventListener('keydown', e => { if (NAV.has(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'Tab' || e.key === 'Escape' || !e.target.closest?.('input,textarea,select,[contenteditable]'))) keys = true; }, true);
  document.addEventListener('pointerdown', () => { keys = false; }, true);
  /* a click elsewhere closes the menu and what you opened from it. When Pip has said something, getting on with things
     (a click, or typing) closes it as soon as there's been time to read it: it could be covering what you want next */
  const onWith = e => {
    if (!cur || dock.contains(e.target)) return;
    const left = cur.mode === 'say' ? (cur.prio > 2 ? 2600 : 1800) - (performance.now() - cur.at) : 0;
    if (left > 0) arm(left); else close();
  };
  document.addEventListener('pointerdown', onWith, true); document.addEventListener('input', e => { if (cur?.mode === 'say') onWith(e); }, true);

  /* the session coaches: the flashcard bar stays put; the quiz redraws its bar, so Pip moves into each new one */
  coachS = makeCoach(); coachQ = makeCoach();
  seat(coachS, $('lSess').querySelector('.sbar'));
  new MutationObserver(() => {
    seat(coachQ, $('qzBox').querySelector('.qzbar'));
    if (!$('qzNext')) calm(coachQ);
  }).observe($('qzBox'), {childList:true});
  new MutationObserver(() => { seat(coachQ, $('ptBox').querySelector('.qzbar')); if (!$('ptNext')) calm(coachQ); }).observe($('ptBox'), {childList:true});
  $('sIn').addEventListener('input', () => coachS.rig.see($('sIn'), 1500));
  /* it lets go of the card while the card turns over, then reads the answer */
  let turned = false;
  new MutationObserver(() => { const f = $('sFlip').classList, on = f.contains('flipped'); if (on === turned) return; turned = on; if (on) { if (!f.contains('snap')) coachS.rig.do('hop', {h:36}); coachS.rig.see($('sA'), 2200); } }).observe($('sFlip'), {attributes:true, attributeFilter:['class']});

  /* out of the way during a session, a timed question or the setup screen, and back in the corner after */
  let tab = document.body.dataset.tab;
  const later = () => {
    if (tab !== document.body.dataset.tab) { tab = document.body.dataset.tab; if (cur?.mode === 'say') { if (cur.prio < 3) close(); else arm(Math.max(0, 2600 - (performance.now() - cur.at))); } }   // a tip for the last tab doesn’t follow you to the next, and big news doesn’t for long
    clearTimeout(placeT); placeT = setTimeout(place, 60);
  };
  const mo = new MutationObserver(later);
  for (const id of ['p-quiz', 'p-practice', 'p-study', 'lSess', 'p-exam', 'p-mock', 'p-today']) mo.observe($(id), {attributes:true, attributeFilter:['hidden']});
  mo.observe($('qzBox'), {childList:true}); mo.observe($('ptBox'), {childList:true}); mo.observe($('xBox'), {childList:true}); mo.observe($('mmBox'), {childList:true}); mo.observe($('mtBox'), {childList:true});
  mo.observe(document.body, {attributes:true, attributeFilter:['class', 'data-tab']});

  document.addEventListener('swot', react);
  setSpeaker(msgs => {
    if (!buddyOn() || setupScreen()) return false;
    const ks = msgs.map(([k]) => k), move = ks.includes('level') ? 'flip' : ks.some(k => k !== 'streak' && k !== 'rest') ? 'jump' : 'hop';
    /* in a session the toast says it, and the small Pip celebrates */
    if (!canShow()) { const c = liveCoach(); if (c) c.rig.feel('cheer', 1700).do(move).do('sparkle'); return false; }
    const [first, ...more] = msgs.slice(0, 3).map(([, t]) => t), fit = ks.includes('level') && newOutfit();
    if (fit) more.push(`I’ve got a new outfit: ${OUTFITS[fit].name}! Tap me, then Dress me up.`);
    return say({t:first, lines:more, mood:'cheer', act:[move, 'sparkle'], prio:3, ttl:8000});
  });
  $('lSound').addEventListener('change', e => { S.prefs.sound = e.target.checked ? 'on' : 'off'; putPrefs(); sfx('right'); });
  $('lBuddy').addEventListener('change', e => {
    S.prefs.buddy = e.target.checked ? 'on' : 'off'; putPrefs(); renderBuddy();
    if (e.target.checked) setTimeout(() => say({t:'Hello again!', d:'Tap me any time.', mood:'hi', act:'wave', ttl:5000}), 500);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(greet, 900); });
  onEnter('today', () => setTimeout(greet, 900));
  if ('x' in mem) { delete mem.x; keep(); }
  ledge();
  renderBuddy();
  idlePeek();
  setTimeout(() => { ready = true; place(); }, 1200);
  setTimeout(greet, 2400);
}
