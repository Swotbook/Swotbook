/* Pip, the study buddy: a small character that pops up from the corner to cheer you on (daily goal,
   level, streak, badges, a run of right answers, a finished session or timer) and to give you a nudge
   when something is due. Tap Pip, by your stats or when it pops up, for a suggestion or a study tip.
   - Other parts of the app report moments with emit() in util.js: a 'swot' event on document.
   - XP celebrations reach Pip through setSpeaker() in xp.js and appear in Pip's bubble, not a toast.
   - Settings > Appearance turns Pip off (S.prefs.buddy = 'off'); the toasts then come back.
   - What Pip has already said today is kept on this device only (localStorage 'swotbook-buddy').
   - In a quiz or a flashcard session a small Pip sits in the bar at the top and reacts to every answer
     (quiz-answer and card-rated events), so the big one doesn't pop up for each.
   - With animations off, Pip still appears and speaks, but doesn't move. */
import { $, esc, dayDiff, T0 } from '../util.js';
import { S, putPrefs, topicLabel } from '../store.js';
import { SUBJ, KEYS } from '../course.js';
import { go, onEnter } from '../router.js';
import { nextExam } from '../derive.js';
import { reduced } from '../motion.js';
import { summary, setSpeaker } from '../xp.js';
import { queueSize } from '../srs.js';
import { startSession } from './study.js';
import { startQuiz } from './quiz.js';
import { suggestions, startFocus, focusOn, focusMins } from './focus.js';
import { todayPlan } from './timetable.js';

/* drawn on a 120 x 120 grid; the moods (data-mood) show and hide the eyes and mouths in style.css */
const star = 'M0-7 1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z';
export const PIP_SVG = `<svg class="bd-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
<g class="bd-spark"><g transform="translate(14 34)"><path d="${star}"/></g><g transform="translate(106 28)"><path d="${star}"/></g><g transform="translate(97 7) scale(.65)"><path d="${star}"/></g></g>
<g class="bd-z"><text x="92" y="36">z</text><text x="101" y="22">z</text></g>
<g class="bd-jump">
<ellipse class="bd-foot" cx="45" cy="106" rx="11" ry="6"/><ellipse class="bd-foot" cx="75" cy="106" rx="11" ry="6"/>
<path class="bd-arm l" d="M25 66q-12 4-12 16"/><path class="bd-arm r" d="M95 66q12 4 12 16"/>
<g class="bd-tuft"><path d="M60 18C58 10 62 4 70 3C69 10 65 14 60 18Z"/><path d="M60 18C57 12 53 10 48 11C50 15 55 17 60 18Z"/></g>
<path class="bd-body" d="M60 16C84 16 99 35 101 62C103 90 89 106 60 106C31 106 17 90 19 62C21 35 36 16 60 16Z"/>
<ellipse class="bd-belly" cx="60" cy="86" rx="24" ry="14"/>
<ellipse class="bd-cheek" cx="35" cy="72" rx="6.5" ry="3.8"/><ellipse class="bd-cheek" cx="85" cy="72" rx="6.5" ry="3.8"/>
<g class="bd-open"><ellipse class="bd-white" cx="46" cy="58" rx="9.5" ry="11"/><ellipse class="bd-white" cx="74" cy="58" rx="9.5" ry="11"/>
<g class="bd-pupils"><circle cx="47" cy="60" r="5.4"/><circle cx="75" cy="60" r="5.4"/><circle class="bd-glint" cx="49.2" cy="57.6" r="1.8"/><circle class="bd-glint" cx="77.2" cy="57.6" r="1.8"/></g></g>
<path class="bd-happy" d="M38 61q8-10 16 0M66 61q8-10 16 0"/>
<path class="bd-sleep" d="M39 59q7 5 14 0M67 59q7 5 14 0"/>
<path class="bd-m-smile" d="M52 75q8 7 16 0"/>
<g class="bd-m-open"><path d="M49 72q11 16 22 0z"/><path class="bd-tongue" d="M55 79q5 5 10 0q-5-2-10 0z"/></g>
<ellipse class="bd-m-o" cx="60" cy="77" rx="4.6" ry="5.6"/>
<path class="bd-m-flat" d="M54 77q6 2 12 0"/>
<path class="bd-m-wob" d="M50 78q5-4.5 10 0t10 0"/>
<path class="bd-drop" d="M100 27c-2.6 4.2-4.6 7-4.6 9.4a4.6 4.6 0 0 0 9.2 0c0-2.4-2-5.2-4.6-9.4z"/>
</g></svg>`;
const SVG = PIP_SVG;
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/* short, true and useful: how memory and exams actually work */
const TIPS = [
  'Testing yourself beats rereading. Close the book, write down everything you remember, then check.',
  'Spread it out. Three 20-minute goes over a week stick better than one hour tonight.',
  'Mix your topics. Switching between them feels harder, and that’s why it works.',
  'Explain it out loud as if to a Year 9. The bits you stumble on are the bits to revise.',
  'Mark past paper answers against the mark scheme. Examiners reward the exact points it lists.',
  'The first word of an exam question tells you what to do. “Explain” needs a reason, so use “because”.',
  'Put your phone in another room. Even face down on the desk, it pulls at your attention.',
  'Work for 25 minutes, then take 5 away from the screen. Your focus resets.',
  'Start with the topic you’ve been avoiding. It’s usually the one worth the most marks.',
  'Sleep is when memories stick. Revising late into the night costs more than it gains.',
  'Draw it. A diagram next to your notes gives your memory two ways in.',
  'Highlighting feels productive but barely helps. Turn your notes into questions instead.',
  'Getting it wrong while practising is good: the correction is what you remember.',
  'A ten-minute walk before revising wakes your brain up.',
  'Read the examiner’s report for your paper. It lists the mistakes most students make.',
];
/* what the small Pip in a quiz or flashcard session says: short, so it fits beside it */
const SAY = {
  right:['Nice!', 'Yes!', 'Spot on!', 'Correct!', 'Good one!', 'You know it!'],
  wrong:['Not quite.', 'Not this time.', 'You’ll get it.', 'Next one’s yours.'],
  check:['Good to know.', 'That’s fine.', 'Noted!'],
  1:['It’ll come back.', 'Still learning.', 'See it again soon.'],
  2:['Getting there.', 'Nearly there.', 'Keep going.'],
  3:['Nice!', 'Got it!', 'Good one!', 'Yes!'],
  4:['Easy!', 'Brilliant!', 'Nailed it!', 'Too easy!'],
};
const pick = a => a[Math.floor(Math.random() * a.length)];

const BK = 'swotbook-buddy';
let mem = {};
try { mem = JSON.parse(localStorage.getItem(BK)) || {}; } catch (e) { mem = {}; }
const keep = () => { try { localStorage.setItem(BK, JSON.stringify(mem)); } catch (e) {} };
const onceToday = k => { if (mem[k] === T0()) return false; mem[k] = T0(); keep(); return true; };

export const buddyOn = () => S.prefs.buddy !== 'off';
const setupScreen = () => document.body.classList.contains('setup');
/* a dialog is open, a timed exam question is running, or you're typing: nudges can wait */
const busy = () => !!document.querySelector('dialog[open]') || (!$('p-exam').hidden && !$('xBox').querySelector('.xres'))
  || !!document.activeElement?.matches?.('input:not([type=checkbox]):not([type=radio]),textarea,select');

let box, big, bubble, live, mini, shown = null, queue = [], timer = 0, outT = 0, idea = 0;
const when = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function setMood(el, mood) {
  if (!el) return;
  el.dataset.mood = ''; void el.getBoundingClientRect();   // restart the mood's animation if it's the same one again
  el.dataset.mood = mood || 'idle';
  if (mood === 'think' || mood === 'oops') el.querySelector('.bd-pupils').style.transform = '';
}
function hop(el) {
  if (!el || reduced()) return;
  el.classList.remove('hop'); void el.getBoundingClientRect(); el.classList.add('hop');
}

/* m: {t: a bold first line, d: the rest, lines: [more lines], mood, acts: [[label, fn, main]], prio, ttl}
   prio: 1 a nudge or tip, 2 a moment (a round done), 3 a celebration (goal, level, badge) */
function say(m) {
  if (!buddyOn() || setupScreen() || !box) return false;
  const p = m.prio ?? 1;
  if (shown && p < shown.prio) { if (p >= 2 && queue.length < 2) queue.push(m); return true; }
  show(m); return true;
}
function show(m) {
  const fresh = box.hidden || box.classList.contains('out');
  shown = {...m, prio:m.prio ?? 1};
  clearTimeout(timer); clearTimeout(outT);
  const lines = [...(m.d ? [m.d] : []), ...(m.lines || [])];
  bubble.querySelector('.bd-text').innerHTML = (m.t ? `<p><b>${esc(m.t)}</b>${lines.length ? ' ' + esc(lines[0]) : ''}</p>` : `<p>${esc(lines[0] || '')}</p>`)
    + lines.slice(1).map(l => `<p>${esc(l)}</p>`).join('');
  bubble.querySelector('.bd-acts').innerHTML = (m.acts || []).map(([l, , main], i) => `<button type="button" class="x${main ? '' : ' ghost'}" data-a="${i}">${esc(l)}</button>`).join('');
  live.textContent = [m.t, ...lines].filter(Boolean).join(' ');
  setMood(big, m.mood);
  if (fresh) {
    box.hidden = false; box.classList.remove('out', 'in'); void box.offsetWidth; box.classList.add('in');
    document.body.classList.add('bd-out');
  } else { hop(big); bubble.classList.remove('again'); void bubble.offsetWidth; bubble.classList.add('again'); }
  arm(m.ttl ?? (m.acts?.length ? 12000 : 6000));
}
function arm(ms) { clearTimeout(timer); timer = setTimeout(hide, ms); }
export function hideBuddy() { hide(); }
/* the feature list's "Study buddy" button */
export function summonBuddy() { if (buddyOn()) { hop(mini); tap(true); } }
function hide() {
  clearTimeout(timer);
  if (!box || box.hidden || box.classList.contains('out')) return;
  shown = null;
  const done = () => {
    box.hidden = true; box.classList.remove('in', 'out'); document.body.classList.remove('bd-out');
    if (queue.length) outT = setTimeout(() => { const m = queue.shift(); if (m) say(m); }, 450);
  };
  if (reduced()) return done();
  box.classList.remove('in'); box.classList.add('out'); outT = setTimeout(done, 300);
}

/* ---------- the small Pip in a quiz or flashcard session ---------- */
let coachQ = null, coachS = null;
function makeCoach() {
  const el = document.createElement('span'); el.className = 'coach'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span class="coach-say"></span><span class="bd bd-coach" data-mood="idle">${SVG}</span>`;
  const c = {el, pip:el.querySelector('.bd-coach'), say:el.querySelector('.coach-say'), t:0};
  c.pip.addEventListener('animationend', e => { if (e.animationName === 'bd-jump') c.pip.classList.remove('hop'); });
  return c;
}
/* a face, a hop (or a wobble) and a word or two, then back to watching */
function cheer(c, mood, text) {
  if (!c || !buddyOn()) return;
  setMood(c.pip, mood);
  if (mood === 'happy') hop(c.pip);
  c.say.textContent = text; c.say.classList.remove('on'); void c.say.offsetWidth; c.say.classList.add('on');
  clearTimeout(c.t); c.t = setTimeout(() => calm(c), 2600);
}
function calm(c) { clearTimeout(c.t); c.say.classList.remove('on'); setMood(c.pip, 'idle'); }

/* ---------- what Pip suggests: the most useful thing first ---------- */
function ideas() {
  if (!KEYS.length) return [];
  const out = [], s = summary(), h = new Date().getHours();
  if (s.st.n >= 2 && !s.st.on && h >= 18) out.push({t:`Keep your ${s.st.n}-day streak.`, d:'It ends at midnight, and a quick quiz is enough.', mood:'think', acts:[['Quick quiz', () => startQuiz('mix', 'today'), 1]]});
  const nx = nextExam(), dn = nx ? dayDiff(nx.d) : 99;
  if (nx && dn <= 14) out.push({t:`${SUBJ[nx.k].name} ${nx.p.split(':')[0]} is ${when(dn)}.`, d:'Timed exam questions are the best practice now.', mood:'wow', acts:[['Exam questions', () => go('questions'), 1]]});
  const q = queueSize('mix'), n = q.due + q.nw;
  if (n) out.push({t:`${n} flashcard${n === 1 ? '' : 's'} to review today.`, d:`That’s about ${Math.max(1, Math.round(n / 5))} min.`, mood:'hi', acts:[['Start review', () => startSession('mix', 'today'), 1]]});
  const nb = todayPlan().find(b => !b.done);
  if (nb && !focusOn()) out.push({t:`Next on your timetable: ${topicLabel(nb.t)}.`, d:nb.at ? `At ${nb.at}, for ${nb.m} min.` : `${nb.m} min.`, mood:'hi', acts:[['Start it', () => { startFocus(nb.k, nb.t, nb.m); go('today'); }, 1]]});
  const sg = suggestions()[0];
  if (sg && !focusOn()) out.push({t:`How about ${topicLabel(sg.id)}?`, d:sg.why.length ? cap(sg.why.join(', ')) + '.' : '', mood:'think', acts:[[`Focus for ${focusMins()} min`, () => { startFocus(sg.k, sg.id, focusMins()); go('today'); }, 1]]});
  return out;
}
function tip() {
  const i = (+mem.tip || 0) % TIPS.length; mem.tip = i + 1; keep();
  return {t:'Tip:', d:TIPS[i], mood:'think', acts:[['Another tip', () => { show(tip()); return true; }]]};
}
/* a tap on Pip: the first time, the most useful thing; each tap after that, the next idea, then tips */
function tap(fromMini) {
  if (!buddyOn()) return;
  if (fromMini || !shown) idea = 0;
  const list = ideas(), m = idea < list.length ? list[idea] : tip();
  idea++;
  show({...m, prio:1, ttl:14000});
}

/* the first visit of the day: hello, and the most useful thing to do */
function greet() {
  if (!buddyOn() || !box || setupScreen() || busy() || $('p-today').hidden || shown) return;
  if (!mem.intro) {
    mem.intro = 1; mem.greet = T0(); keep();
    return say({t:'Hi, I’m Pip!', d:'I’ll cheer you on and give you a nudge when something’s due. Tap me any time for a tip.', mood:'hi', prio:2, ttl:15000,
      acts:[['Give me a tip', () => { show(tip()); return true; }, 1], ['Thanks', () => {}]]});
  }
  const h = new Date().getHours();
  if ((h >= 23 || h < 5) && onceToday('late')) return say({t:'It’s late.', d:'Sleep is when today’s revision sticks. A good night beats an hour of cramming.', mood:'sleepy', ttl:9000});
  if (!onceToday('greet')) return;
  const first = ideas()[0], hi = h < 12 ? 'Morning!' : h < 17 ? 'Afternoon!' : 'Evening!';
  say(first ? {...first, t:hi, d:`${first.t} ${first.d}`.trim(), mood:first.mood === 'think' ? 'think' : 'hi'} : {t:hi, d:'Ready when you are.', mood:'hi'});
}

/* ---------- moments the rest of the app reports ---------- */
function react(e) {
  const m = e.detail || {};
  if (!buddyOn()) return;
  if (m.kind === 'quiz-answer') {
    if (m.right) cheer(coachQ, !m.check && m.run >= 5 && m.run % 5 === 0 ? 'cheer' : 'happy', !m.check && m.run >= 3 ? `${m.run} in a row!` : pick(SAY.right));
    else if (m.check) cheer(coachQ, 'think', pick(SAY.check));
    else cheer(coachQ, 'oops', pick(SAY.wrong));
  } else if (m.kind === 'card-rated') {
    cheer(coachS, {1:'oops', 2:'think', 3:'happy', 4:'cheer'}[m.g], pick(SAY[m.g]));
  } else if (m.kind === 'quiz-end') {
    if (m.check) say({t:'Thanks!', d:'Next up now knows where to start.', mood:'happy', prio:2});
    else if (m.n >= 5 && m.ok === m.n) say({t:'Every answer right!', d:`${m.n} out of ${m.n}.`, mood:'cheer', prio:2});
    else if (m.n >= 5 && m.ok / m.n >= .7) say({t:'Nice round.', d:`${m.ok} out of ${m.n}. The ones you missed come back sooner.`, mood:'happy', prio:2});
    else if (m.n >= 5) say({t:'Tough round.', d:'The ones you missed come back sooner, and that’s how they stick.', mood:'think', prio:2});
  } else if (m.kind === 'cards-done') {
    if (m.n >= 5) say(m.pct >= 80 ? {t:`${m.n} cards done.`, d:`${m.pct}% right first time. Your memory’s in good shape.`, mood:'happy', prio:2}
      : {t:`${m.n} cards done.`, d:'The tricky ones will come back soon, so they stick.', mood:'happy', prio:2});
  } else if (m.kind === 'exam-marked') {
    say(m.pct >= 70 ? {t:`${m.pct}%.`, d:'That’s a strong answer.', mood:'cheer', prio:2}
      : m.pct >= 40 ? {t:`${m.pct}%.`, d:'Read the mark scheme for the points you missed. Next time they’re yours.', mood:'happy', prio:2}
      : {t:'Tricky one.', d:'Read the mark scheme, then try it again in a few days. It’ll go better.', mood:'think', prio:2});
  } else if (m.kind === 'focus-done') {
    if (m.full) say({t:`${m.mins} minutes of focus.`, d:'Take a five-minute break away from the screen.', mood:'cheer', prio:2});
  } else if (m.kind === 'plan-tick') {
    const p = todayPlan(), n = p.filter(b => b.done).length, nb = p.find(b => !b.done);
    if (!p.length) return;
    if (!nb) say({t:'That’s today’s timetable done!', d:'Enjoy the rest of your day.', mood:'cheer', prio:2});
    else say({t:`${n} of ${p.length} done today.`, d:`Next: ${topicLabel(nb.t)}.`, mood:'happy', prio:1, ttl:4500});
  }
}

/* the pupils follow the mouse, a little */
let raf = 0, px = 0, py = 0;
function look() {
  raf = 0;
  for (const el of [big, mini, coachQ?.pip, coachS?.pip]) {
    if (!el || el.dataset.mood === 'think' || el.dataset.mood === 'oops') continue;
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .48), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 2.8;
    el.querySelector('.bd-pupils').style.transform = `translate(${(dx / d * k).toFixed(2)}px,${(dy / d * k).toFixed(2)}px)`;
  }
}

export function renderBuddy() {
  if (!box) return;
  const on = buddyOn();
  mini.hidden = coachQ.el.hidden = coachS.el.hidden = !on; $('lBuddy').checked = on;
  if (!on) hide();
}

export function initBuddy() {
  mini = $('buddyMini'); mini.innerHTML = SVG; setMood(mini, 'idle');
  box = document.createElement('div'); box.className = 'buddy'; box.hidden = true;
  box.innerHTML = `<div class="bd-bubble"><div class="bd-text"></div><div class="bd-acts"></div><button type="button" class="bd-x" aria-label="Close">${X}</button></div>
    <button type="button" class="bd bd-big" data-mood="idle" aria-label="Pip, your study buddy: tap for another idea">${SVG}</button>`;
  live = document.createElement('p'); live.className = 'sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  document.body.append(box, live);
  big = box.querySelector('.bd-big'); bubble = box.querySelector('.bd-bubble');
  /* the session coaches: the flashcard bar stays put; the quiz redraws its bar, so Pip moves into each new one */
  coachS = makeCoach(); coachQ = makeCoach();
  $('lSess').querySelector('.sbar').append(coachS.el);
  new MutationObserver(() => {
    const bar = $('qzBox').querySelector('.qzbar');
    if (bar && coachQ.el.parentNode !== bar) bar.append(coachQ.el);
    if (!$('qzNext')) calm(coachQ);
  }).observe($('qzBox'), {childList:true});

  mini.addEventListener('click', () => { hop(mini); tap(true); });
  big.addEventListener('click', () => tap(false));
  for (const el of [big, mini]) el.addEventListener('animationend', e => { if (e.animationName === 'bd-jump') el.classList.remove('hop'); });
  bubble.querySelector('.bd-x').addEventListener('click', hide);
  bubble.querySelector('.bd-acts').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'), a = shown?.acts?.[+b?.dataset.a]; if (!a) return;
    if (a[1]() !== true) hide();
  });
  /* it waits while you're reading it */
  box.addEventListener('pointerenter', () => clearTimeout(timer));
  box.addEventListener('pointerleave', () => { if (shown) arm(4000); });
  box.addEventListener('focusin', () => clearTimeout(timer));
  box.addEventListener('focusout', e => { if (shown && !box.contains(e.relatedTarget)) arm(4000); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && shown && !document.querySelector('dialog[open]')) hide(); });
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced() || !buddyOn()) return;
    px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look);
  }, {passive:true});
  document.addEventListener('swot', react);
  setSpeaker(msgs => buddyOn() && !setupScreen() && say({lines:msgs.slice(0, 3).map(([, t]) => t), mood:msgs.some(([k]) => k !== 'streak' && k !== 'rest') ? 'cheer' : 'happy', prio:3, ttl:7000}));
  $('lBuddy').addEventListener('change', e => {
    S.prefs.buddy = e.target.checked ? 'on' : 'off'; putPrefs(); renderBuddy();
    if (e.target.checked) show({t:'Hello again!', d:'Tap me any time for a tip.', mood:'hi', ttl:5000});
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(greet, 900); });
  onEnter('today', () => setTimeout(greet, 700));
  renderBuddy();
  setTimeout(greet, 1600);
}
