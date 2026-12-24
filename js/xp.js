/* Points (XP), levels, the daily goal, the streak and badges.
   All of it is worked out from what you've done: flashcards, quiz rounds, exam questions, focus timers,
   revision you log and homework you tick off. So it always matches your saved data, syncs with it, and
   counts revision done before points existed. The only things kept for it are your quiz rounds (S.qz),
   the goal you chose, and (in this browser) which badges you've already been shown. */
import { $, iso, parseISO, addDays, today, T0 } from './util.js';
import { SUBJ, KEYS, nextYear } from './course.js';
import { S } from './store.js';
import { allCards, learned } from './srs.js';
import { confetti, reduced, ring, forget, animateCounts } from './motion.js';
import { sfx, cheer } from './sound.js';
import { load, keep } from './local.js';
import { reached } from './journey.js';

export const fmt = n => Math.round(n).toLocaleString('en-GB');

/* ---------- earning XP (the same rules are listed on the Progress tab) ---------- */
export const RULES = [
  ['Flashcard', '1, or 2 if you knew it'],
  ['Quiz answer', '2 if right, 3 once you’re on a run of 3. Finishing a round adds 5, or 15 if you got every answer'],
  ['Quick practice', '6 for each question right first time, or 3 with a hint or on your second go'],
  ['Match game', '1 for each pair you get first time, up to 25 a day'],
  ['Exam question', '5 a minute while you work on it (up to 5 per mark), plus 2 for each mark you score'],
  ['Focus timer', '4 a minute'],
  ['Revision you log', '2 a minute'],
  ['Homework ticked off', '10'],
];
export const quizXP = (right, run) => right ? (run >= 3 ? 3 : 2) : 0;
/* v: 2 right first time, 1 with help, 0 not */
export const drillXP = v => [0, 3, 6][v] || 0;
/* Match is quick to repeat, so what it earns is capped each day */
export const matchLeft = () => Math.max(0, 25 - S.qz.reduce((a, z) => a + (z.g === 'match' && z.d === T0() ? +z.x || 0 : 0), 0));
export const roundXP = (n, ok) => n ? 5 + (ok === n ? 10 : 0) : 0;
/* time logged from a flashcard session or an exam question has already earned its XP there */
const sessXP = s => s.src ? 0 : Math.round((+s.mins || 0) * (s.kind === 'Focus timer' ? 4 : 2));
export const examXP = a => Math.round(Math.min(5 * (+a.m || 0), (+a.t || 0) / 12)) + 2 * (+a.s || 0);

/* XP on each day you earned some: {'2026-12-15': 140, ...} */
export function byDay() {
  const m = {}, add = (d, n) => { if (d && n > 0) m[d] = (m[d] || 0) + n; };
  for (const [d, s] of Object.entries(S.stats.days || {})) add(d, (+s.n || 0) + (+s.ok || 0));
  for (const s of S.sess) add(s.date, sessXP(s));
  /* an exam question counts once a day: your best go at it that day */
  const best = {};
  for (const a of S.exq) { const k = a.q + ' ' + a.d, x = examXP(a); if (!(best[k]?.x >= x)) best[k] = {d:a.d, x}; }
  Object.values(best).forEach(b => add(b.d, b.x));
  for (const h of S.hw) if (h.done && h.dd) add(h.dd, 10);
  for (const z of S.qz) add(z.d, +z.x || 0);
  return m;
}

/* The streak walks forward from your first day with XP (at most three years back). Each day with XP adds
   one. Every 7 days in a row earns a rest day, and you can keep 2: a day with no XP uses one up instead of
   ending the streak. Today counts once you've earned something; until then it doesn't break anything. */
export function streakOf(m) {
  const t = T0(), floor = iso(addDays(today(), -1100)), r = {n:0, best:0, bank:0, rest:[], on:false};
  let first = Object.keys(m).filter(d => m[d] > 0 && d <= t).sort()[0];
  if (!first) return r;
  if (first < floor) first = floor;
  const step = k => {
    if (m[k] > 0) { r.n++; if (r.n % 7 === 0) r.bank = Math.min(2, r.bank + 1); r.best = Math.max(r.best, r.n); }
    else if (r.n && r.bank) { r.bank--; r.rest.push(k); }
    else { r.n = 0; r.bank = 0; }
  };
  for (let d = parseISO(first); iso(d) < t; d = addDays(d, 1)) step(iso(d));
  if (m[t] > 0) { r.on = true; step(t); }
  return r;
}

/* level n starts at 50·n·(n−1) XP: 100 for level 2, 300 for 3, 600 for 4, 1,000 for 5 */
export const levelOf = x => Math.max(1, Math.floor((1 + Math.sqrt(1 + .08 * Math.max(0, x))) / 2));
export const levelAt = n => 50 * n * (n - 1);
export const goal = () => +S.prefs.goal || 100;
export function summary() {
  const m = byDay(), total = Object.values(m).reduce((a, b) => a + b, 0), lv = levelOf(total);
  return {m, total, today:m[T0()] || 0, lv, from:levelAt(lv), to:levelAt(lv + 1), st:streakOf(m)};
}
/* take this before saving something that earns XP, then hand it to gain() */
export const xpNow = () => { const s = summary(); return {total:s.total, today:s.today, lv:s.lv, on:s.st.on, bank:s.st.bank}; };

/* ---------- icons (24px, drawn in currentColor) ---------- */
export const ICON = {
  ok:'<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m6 12.5 4 4 8-9"/>',
  cal:'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></g>',
  streak:'<path fill="currentColor" d="M12 2.5c.9 3.6 5.6 6 5.6 11.6a5.6 5.6 0 0 1-11.2 0c0-3 1.5-4.9 3-6.1.1 2 .9 3.3 2.1 3.9-.6-3.4-.3-6.6.5-9.4z"/>',
  goal:'<g fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/></g><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
  cards:'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="8" width="13" height="13" rx="2"/><path d="M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3"/></g>',
  quiz:'<path fill="currentColor" d="M13.5 2 4.5 13.5h6.2L9.6 22l9.4-12.2h-6.4z"/>',
  exam:'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20.5l1-4.6L16.2 4.7a2.2 2.2 0 0 1 3.1 3.1L8.1 19z"/><path d="M14.3 6.6l3.1 3.1"/></g>',
  focus:'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.2M9.5 2.8h5"/></g>',
  topics:'<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M5 12.6l4.4 4.4L19 7.4"/>',
  hw:'<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="4" width="15" height="17" rx="2"/><path d="M9 3v2.5h6V3M8.5 12.5l2.3 2.3 4.7-4.6"/></g>',
  level:'<path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z"/>',
  rest:'<path fill="currentColor" d="M20.3 14.6A8.6 8.6 0 0 1 9.4 3.7a8.6 8.6 0 1 0 10.9 10.9z"/>',
};
export const icon = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ''}</svg>`;

/* ---------- badges ---------- */
const COL = {streak:'var(--amb)', goal:'var(--ge)', cards:'var(--ma)', quiz:'var(--ch)', exam:'var(--ph)', focus:'var(--ps)', topics:'var(--bi)', hw:'hsl(205 70% 78%)'};
/* [id, name, what it's for, kind, target, how far you are, how to show that] */
const hours = v => Math.floor(v / 60) + 'h';
const BADGES = [
  ['streak3', 'Hat-trick', 'Revise 3 days in a row', 'streak', 3, c => c.best],
  ['streak7', 'Full week', 'Revise 7 days in a row', 'streak', 7, c => c.best],
  ['streak14', 'Fortnight', 'Revise 14 days in a row', 'streak', 14, c => c.best],
  ['streak30', 'Month strong', 'Revise 30 days in a row', 'streak', 30, c => c.best],
  ['streak100', 'Centurion', 'Revise 100 days in a row', 'streak', 100, c => c.best],
  ['goal1', 'On target', 'Reach your daily goal', 'goal', 1, c => c.goalDays],
  ['goal10', 'Regular', 'Reach your daily goal on 10 days', 'goal', 10, c => c.goalDays],
  ['goal50', 'Machine', 'Reach your daily goal on 50 days', 'goal', 50, c => c.goalDays],
  ['cards100', 'Card sharp', 'Review 100 flashcards', 'cards', 100, c => c.reviews],
  ['cards1000', 'Deck master', 'Review 1,000 flashcards', 'cards', 1000, c => c.reviews],
  ['learned50', 'Locked in', 'Learn 50 flashcards', 'cards', 50, c => c.learned],
  ['quiz1', 'Clean sweep', 'Get every answer right in a quiz round', 'quiz', 1, c => c.perfect],
  ['quiz25', 'Quizzer', 'Finish 25 quiz rounds', 'quiz', 25, c => c.rounds],
  ['exam1', 'Pens down', 'Mark your first exam question', 'exam', 1, c => c.marked],
  ['examFull', 'Full marks', 'Full marks on a question worth 4 or more', 'exam', 1, c => c.full],
  ['exam25', 'Examiner', 'Mark 25 different exam questions', 'exam', 25, c => c.marked],
  ['mock1', 'Dress rehearsal', 'Finish a mini mock paper', 'exam', 1, c => c.mocks],
  ['focus1', 'In the zone', 'Finish a focus timer', 'focus', 1, c => c.focusN],
  ['focus10', 'Deep work', 'Spend 10 hours on the focus timer', 'focus', 600, c => c.focusMins, hours],
  ['green1', 'Going green', 'Rate a topic green', 'topics', 1, c => c.green],
  ['mapped', 'Mapped out', 'Rate every topic in one subject', 'topics', 1, c => c.mapped],
  ['allGreen', 'Nailed it', 'Every topic in a subject rated green', 'topics', 1, c => c.allGreen],
  ['grade1', 'Made the grade', 'Reach a grade you’re aiming for', 'goal', 1, c => c.grade],
  ['hw10', 'On it', 'Tick off 10 homework tasks', 'hw', 10, c => c.hw],
];
function counts(s) {
  const g = goal(), lists = KEYS.map(k => SUBJ[k].papers.flatMap(p => p.ids).filter(id => !nextYear(id))).filter(L => L.length), focus = S.sess.filter(x => x.kind === 'Focus timer');
  return {
    best:s.st.best, goalDays:Object.values(s.m).filter(x => x >= g).length,
    reviews:Object.values(S.stats.days || {}).reduce((a, d) => a + (+d.n || 0), 0), learned:allCards().filter(learned).length,
    perfect:S.qz.filter(z => z.fin && z.g !== 'drill' && z.n >= 5 && z.ok === z.n).length, rounds:S.qz.filter(z => z.fin && z.g !== 'drill').length, mocks:S.qz.filter(z => z.g === 'mock').length,
    marked:new Set(S.exq.map(a => a.q)).size, full:S.exq.filter(a => a.m >= 4 && a.s >= a.m).length,
    focusN:focus.length, focusMins:focus.reduce((a, x) => a + (+x.mins || 0), 0),
    green:Object.values(S.conf).filter(v => v === 3).length,
    mapped:lists.filter(L => L.every(id => S.conf[id])).length, allGreen:lists.filter(L => L.every(id => S.conf[id] === 3)).length,
    grade:KEYS.filter(reached).length, hw:S.hw.filter(h => h.done).length,
  };
}
/* once earned, a badge stays, even if (say) a topic is later rated amber again */
const SEEN = 'swotbook-badges';
let seen = null;
const saveSeen = () => keep(SEEN, [...seen]);
export function badges(s = summary()) {
  const c = counts(s);
  return BADGES.map(([id, name, what, kind, target, get, show]) => {
    const v = Math.max(0, get(c) || 0), got = v >= target || !!seen?.has(id);
    return {id, name, what, kind, target, v:Math.min(v, target), got, show:show || (x => fmt(x))};
  });
}
/* a badge is a sticker with a scalloped edge */
const SCALLOP = Array.from({length:16}, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${(26 * Math.cos(a)).toFixed(2)}" cy="${(26 * Math.sin(a)).toFixed(2)}" r="5.4"/>`; }).join('');
export function sticker(b) {
  const c = COL[b.kind] || 'var(--amb)';
  return b.got ? `<svg class="stk" viewBox="-33 -33 66 66" aria-hidden="true"><g fill="${c}"><circle r="26.5"/>${SCALLOP}</g><circle r="21.5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><g transform="scale(1.3) translate(-12 -12)" color="var(--deep)">${ICON[b.kind]}</g></svg>`
    : `<svg class="stk off" viewBox="-33 -33 66 66" aria-hidden="true"><circle r="28" fill="none" stroke="hsl(221 25% 78%)" stroke-width="2" stroke-dasharray="4 4"/><g transform="scale(1.3) translate(-12 -12)" color="hsl(221 20% 72%)">${ICON[b.kind]}</g></svg>`;
}

/* ---------- celebrations ---------- */
let tbox = null, speaker = null;
/* the study buddy, while it's on, says the celebrations instead of a toast: it returns true when it has */
export const setSpeaker = f => { speaker = f; };
/* one at a time, so they don't pile up over the page. One with others waiting behind it goes sooner */
const queue = []; let up = null;
export function toast(text, kind = 'goal') { if (!tbox) return; queue.push([text, kind]); if (up) up.end(); else nextToast(); }
function nextToast() {
  if (!queue.length) return;
  const [text, kind] = queue.shift(), t = document.createElement('div'), t0 = Date.now(); let tm = 0;
  t.className = 'toast'; t.style.setProperty('--c', COL[kind] || 'var(--amb)');
  t.innerHTML = `<span class="ti">${icon(kind)}</span><span></span>`; t.lastChild.textContent = text;
  tbox.append(t);
  const end = () => { if (t.classList.contains('out')) return; clearTimeout(tm); tm = setTimeout(() => { t.classList.add('out'); setTimeout(() => { t.remove(); up = null; nextToast(); }, 320); }, Math.max(0, (queue.length ? 2600 : 4600) - (Date.now() - t0))); };
  up = {end}; end();
}
/* a short message about a change you made, with Undo when it can be taken back (or another button) */
export function notice(text, undo, label = 'Undo') {
  if (!tbox) return;
  const t = document.createElement('div'); t.className = 'toast notice'; t.style.setProperty('--c', 'var(--mint)');
  t.innerHTML = `<span class="ti">${icon('ok')}</span><span></span>${undo ? `<button type="button" class="t-undo">${label}</button>` : ''}`; t.children[1].textContent = text;
  if (undo) t.querySelector('.t-undo').addEventListener('click', () => { if (label === 'Undo') sfx('back'); undo(); t.remove(); });
  [...tbox.querySelectorAll('.notice')].forEach(x => x.remove());   // one at a time
  tbox.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, undo ? (label === 'Undo' ? 7000 : 20000) : 4000);
}
/* "+12 XP" floats up from whatever earned it */
function floatXP(n, at) {
  if (reduced() || !at?.getBoundingClientRect) return;
  const r = at.getBoundingClientRect(); if (!r.width && !r.height) return;
  const el = document.createElement('div'); el.className = 'xpf'; el.setAttribute('aria-hidden', 'true'); el.textContent = `+${n} XP`;
  el.style.left = r.left + r.width / 2 + 'px'; el.style.top = r.top + 'px';
  document.body.append(el);
  el.animate([{transform:'translate(-50%,-20%) scale(.8)', opacity:0}, {transform:'translate(-50%,-110%) scale(1)', opacity:1, offset:.25}, {transform:'translate(-50%,-260%)', opacity:0}],
    {duration:1200, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'}).onfinish = () => el.remove();
}
const onScreen = el => { const r = el?.getBoundingClientRect(); return !!r && r.width > 0 && r.bottom > 0 && r.top < innerHeight; };

/* says what's worth celebrating, [[kind, words, 'badge' if it's one], …]: your study buddy does, or toasts while it's off or you're part way through something */
export function celebrate(msgs) {
  if (!msgs.length) return;
  cheer(['level', 'badge', 'goal', 'streak'].find(s => msgs.some(([k, , b]) => (b || k) === s)) || 'goal');
  if (speaker?.(msgs)) return;
  msgs.forEach(([k, t]) => toast(t, k));
}
/* call after saving something that earned XP, with xpNow() from just before, and the button pressed. more: anything else to celebrate */
export function gain(b, at, more = []) {
  const s = summary(), n = s.total - b.total;
  renderXPHeader(s); animateCounts(document.querySelector('.side .kpis'));
  if (n <= 0) return celebrate(more);
  floatXP(n, at);
  const g = goal(), msgs = [...more];
  if (b.today < g && s.today >= g) { msgs.push(['goal', `Daily goal done: ${fmt(s.today)} XP today.`]); confetti(onScreen($('kRingSvg')) ? $('kRingSvg') : at, 24); }
  if (s.lv > b.lv) msgs.push(['level', `Level ${s.lv}! ${fmt(s.total)} XP so far.`]);
  if (!b.on && s.st.on) {
    const y = iso(addDays(today(), -1));
    msgs.push(['streak', s.st.n === 1 ? 'Streak started. Revise tomorrow to make it 2 days.' : `${s.st.n} days in a row${s.st.rest.includes(y) ? ', with a rest day for yesterday' : ''}. See you tomorrow.`]);
  }
  if (s.st.bank > b.bank) msgs.push(['rest', 'Rest day earned: if you miss a day, it keeps your streak going.']);
  if (seen) {
    for (const id of load(SEEN) || []) seen.add(id);   // another tab may have said so already
    const fresh = badges(s).filter(x => x.got && !seen.has(x.id));
    fresh.forEach(x => seen.add(x.id)); if (fresh.length) saveSeen();
    if (fresh.length === 1) msgs.push([fresh[0].kind, `New badge: ${fresh[0].name}. ${fresh[0].what}.`, 'badge']);
    else if (fresh.length) { const n = fresh.map(x => x.name), more = n.length > 3 ? [n.length - 2 + ' more'] : n.splice(-1); msgs.push([fresh[0].kind, `${fresh.length} new badges: ${n.slice(0, 2).join(', ')} and ${more[0]}.`, 'badge']); }
  }
  celebrate(msgs);
}

/* ---------- the header: today's XP against your goal, and your streak ---------- */
let ringNow = [0, false];
function setRing(pct, met) {
  ringNow = [pct, met]; const box = $('kRingSvg'); if (!box) return;
  /* drawn once, then only its value changes, so it sweeps smoothly */
  if (!box.firstChild) { box.innerHTML = ring(0, 'hdr'); requestAnimationFrame(() => requestAnimationFrame(() => setRing(...ringNow))); return; }
  box.querySelector('.val').style.setProperty('--p', Math.max(0, Math.min(100, pct)).toFixed(1)); box.firstChild.classList.toggle('met', !!met);
}
export function renderXPHeader(s = summary()) {
  const g = goal(), met = s.today >= g, st = s.st;
  forget($('kXP')); forget($('kStreak'));
  $('kXP').textContent = fmt(s.today) + ' XP';
  $('kXPSub').textContent = met ? 'daily goal done' : `of ${fmt(g)} today`;
  setRing(s.today / g * 100, met);
  $('kRing').setAttribute('aria-label', `${fmt(s.today)} XP today. Daily goal ${fmt(g)} XP${met ? ', done' : ''}.`);
  $('kStreak').textContent = st.n + (st.n === 1 ? ' day' : ' days');
  $('kStreakSub').textContent = st.on ? 'streak, safe today' : st.n ? 'streak: revise today' : 'start a streak today';
  $('kStreakBox').classList.toggle('lit', st.on);
}

/* run once the course is loaded: badges already earned count as seen, so the first visit isn't a flood */
export function initXP() {
  tbox = document.createElement('div'); tbox.className = 'toasts'; tbox.setAttribute('role', 'status'); tbox.setAttribute('aria-live', 'polite');
  document.body.append(tbox);
  const v = load(SEEN); if (Array.isArray(v)) seen = new Set(v);
  if (!seen) {
    seen = new Set; const got = KEYS.length ? badges().filter(b => b.got) : [];
    got.forEach(b => seen.add(b.id)); saveSeen();
    if (got.length) setTimeout(() => toast(`You’ve already earned ${got.length} badge${got.length === 1 ? '' : 's'} from your revision so far. See ${got.length === 1 ? 'it' : 'them'} in Progress.`, 'level'), 1200);
  }
}
