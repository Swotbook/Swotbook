/* Today's plan: the few things worth doing today, in order. Each one ticks itself off as you do it, and when you
   finish one the next is a tap away (nextButton, on the finish screens).
   - How did it go: a test or a mock you haven't said about yet (js/prep.js).
   - Get ready for a test, a mock or an exam in the next three days, in place of the topic below. On the day it's a quick look
     over the cards you find hardest, and on the morning of an exam or a mock that, your flashcards and homework are all there is.
     Once you've sat your last exam there's no plan at all.
   - Make your first deck: only if you've said you'd rather use your own (or there are no ready-made ones for your subjects).
   - Find your weak spots: the first time only. Until it's done (or put off) the plan is just that and your flashcards,
     because the rest is chosen from your ratings.
   - Recap today's lessons, on a school day once it's over (your lessons are in js/lessons.js): five cards on what you did in
     each. They count towards today's flashcards.
   - Flashcards: all of today's new cards, and due ones up to dayCards() in all, so a few days off never leaves you with a
     mountain.
   - A topic: today's sessions from your calendar's plan or, without one, the topic that needs you most (focus.js).
     A day your calendar leaves free stays free.
   - One exam question, on that topic when there is one. At a weekend there's time for something longer, so once a weekend it's
     a mini mock instead or, in the ten weeks before an exam, a past paper. A paper you've timed is there until you've marked it.
   - Homework due today or tomorrow, or up to a week late.
   What was chosen for today is kept on this device (localStorage 'swotbook-today') so it doesn't change under you.
   Whether each thing is done is worked out from your saved data, so it's right on every device you use. */
import { $, esc, nb, T0, dayDiff, iso, addDays, today, emit } from '../util.js';
import { SUBJ, KEYS, topicRef, topicIds, topicGroups, nextYear, splitByYear, yearNow } from '../course.js';
import { examList } from '../derive.js';
import { seriesOf, seriesName, papersOf, short, minsOf, goes, unmarked, pct, paperName } from '../papers.js';
import { S, put, putPrefs, refresh, topicLabel } from '../store.js';
import { ahead, known, weakest, minsToday, testedOn, toAsk, allOver, resultOf, CLOSE } from '../prep.js';
import { evName } from '../events.js';
import { queueSize, newADay, dayCards, dealt, dayStat, allCards, cardMins, deck, isDue, isNew, recap, hasCards, overToday } from '../srs.js';
import { hasBank, bankReady, loadBank, findQuestion, topicOf, pickQuestion, timeFor } from '../questions.js';
import { go, onEnter } from '../router.js';
import { confetti, reduced } from '../motion.js';
import { summary, xpNow, gain, notice } from '../xp.js';
import { suggestions, startFocus, focusOn, focusMins, timing } from './focus.js';
import { startSession, startRecap, deckSteps } from './study.js';
import { startQuiz, startCheck, checkTopics, quizCards } from './quiz.js';
import { startPractice } from './practice.js';
import { canPractise } from '../practice.js';
import { openQuestion, started } from './exam.js';
import { mockOn, resumeMock, openMock, mockFor } from './mock.js';
import { openPapers } from './questionbank.js';
import { openTopic } from './subjects.js';
import { openCards } from './flashcards.js';
import { openOptions, openPicker } from './welcome.js';
import { openPrep, later as askLater, dontAsk } from './prep.js';
import { openAdd } from './add.js';
import { logSession } from './today.js';
import { unset } from './options.js';
import { todayPlan, hasPlan, done as worked, tickSession, moveBlock, swapBlock } from './timetable.js';
import { common } from '../local.js';
import { sfx } from '../sound.js';
import { lessonsOn, periodsOf } from '../lessons.js';

const TK = 'swotbook-today', HW = 4, LATE = -7;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const long = m => m < 90 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
/* day: what was chosen for today. n: flashcards to do · per: how many new ones a day that was for · own: how many cards you'd made by then · t: the topic · x: topics you added · q: the exam question ·
   not, nq: topics and questions you passed over · no: tests you've said you'll choose the topics of another day · rec: 0 when you don't want a recap of today's lessons · big: a mini mock {k} or a past paper {k, e, y} for the weekend, small: you'd rather have one question · open: you've seen it with something left to do · fin: you finished it.
   sel: the row you opened · sg: your topics in order of need, worked out once each time the plan is */
let day = null, sel = '', sg = null, waiting = false;
const failed = new Set();   // subjects whose questions couldn't load (offline)
const K = common(TK), save = () => K.set(day);
function read() {
  const o = K.get();
  return {n:0, t:'', x:[], q:'', not:[], nq:[], no:[], ...(o?.d === T0() ? o : {}), d:T0()};
}
const sugg = () => sg ||= suggestions();
const reviewed = () => +dayStat(T0()).n || 0;
/* your calendar's plan has nothing on today: a day off */
const dayOff = () => hasPlan() && !todayPlan().length;
/* tests, mocks and exams in the next three days, soonest first. The first two are in the plan */
const close = () => ahead(CLOSE);
/* today's topics: your calendar's sessions, or the one chosen for you (unless there's something to get ready for), and any you added */
const topics = () => [...(hasPlan() ? todayPlan().map(b => b.t) : close().some(p => p.set) ? [] : [day.t]), ...day.x].filter(id => topicRef(id));

/* ---------- choosing ---------- */
function choose(first) {
  if (day?.d !== T0()) { day = read(); sel = ''; } else if (K.get()?.d === T0()) day = K.get();   // another tab may have changed it
  const was = JSON.stringify(day);
  /* cards you make during the day join today's */
  const own = S.my.length, more = own - (day.own ?? own); day.own = own; if (day.n && more > 0) day.n = Math.min(dayCards(), day.n + more);
  /* the day's flashcards, worked out again if you change how many new ones you want */
  if (!day.n || (day.per && day.per !== newADay())) { const q = queueSize('mix'), n = q.due + q.nw; if (n) day.n = Math.min(dayCards(), n + reviewed()); }
  day.per = newADay();
  if (day.t && (!topicRef(day.t) || nextYear(day.t))) day.t = '';      // gone with its subject or board, or put off until next year
  if (!day.t && !first && !hasPlan() && !close().some(p => p.set)) {
    /* something you've already worked on today (perhaps on another device), or what needs you most */
    const had = S.sess.filter(s => s.date === T0() && topicRef(s.topic) && worked(T0(), {t:s.topic, m:focusMins()})).pop();
    day.t = had?.topic || nextTopic() || '';
  }
  if (JSON.stringify(day) !== was) save();
}
function nextTopic() {
  const L = sugg().filter(s => s.id !== day.t && !day.x.includes(s.id)), later = S.prefs.later || {};
  const f = L.find(s => !day.not.includes(s.id) && !later[s.id]) || L.find(s => !day.not.includes(s.id));
  if (f) return f.id;
  day.not = [];   // you've been through them all: start again from the top
  return L[0]?.id;
}
/* is this topic's question bank here? If not it's fetched, and the plan is drawn again when it arrives */
const fetchBank = k => { if (!waiting) { waiting = true; loadBank(k).then(() => { waiting = false; if (!bankReady(k)) failed.add(k); renderDay(); }); } };
function ready(id) {
  const k = topicRef(id)?.k; if (!k || bankReady(k) || failed.has(k)) return true;
  fetchBank(k); return false;
}
/* today's exam question: one you haven't tried on today's topic, or on the next topic that has one */
function question() {
  if (day.q) { if (!ready(topicOf(day.q))) return null; const q = findQuestion(day.q); if (q) return q; }
  for (const id of new Set([...topics(), ...sugg().map(s => s.id)])) {
    if (!ready(id)) return null;
    const q = pickQuestion(id, day.nq); if (q) { day.q = q.id; save(); return q; }
  }
  day.q = '';
  if (day.nq.length) { day.nq = []; return question(); }
  return null;
}

/* ---------- something longer, at the weekend ---------- */
const SOON = 70, SAVE = 28;   // days before an exam: when past papers start, and when to use the newest ones
/* the days you've done a mini mock or a paper on */
const longOnes = k => [...S.qz.filter(z => z.g === 'mock' && (!k || z.k === k)).map(z => z.d), ...S.sess.filter(s => s.pp && (!k || s.subj === k)).map(s => s.date)];
/* the next paper to do for an exam: the older ones first, and the newest three kept for the last few weeks */
function nextPaper(e, n) {
  const L = seriesOf(e.k).filter(y => y !== 's'), left = L.filter(y => !goes(e.id, y).length && !unmarked(e.id, y)), old = left.filter(y => L.indexOf(y) > 2);
  return (n > SAVE ? old.at(-1) || left.at(-1) : left[0]) || (goes(e.id, 's').length ? '' : 's');
}
function bigOne() {
  const big = day.big; if (big) return SUBJ[big.k] ? big : null;
  const w = today().getDay(); if (day.small || w && w !== 6 || longOnes().some(d => dayDiff(d) > -4 && dayDiff(d) <= 0)) return null;
  /* the exam that's soonest, if it's close and it has papers you haven't done */
  const X = examList().map(e => ({e, n:e.d ? dayDiff(e.d) : -1})).filter(x => x.n > 0 && x.n <= SOON && papersOf(x.e.k).some(p => p.id === x.e.id) && !(splitByYear(x.e.k) && yearNow() === 1)).sort((a, b) => a.n - b.n);
  for (const {e, n} of X) { const y = nextPaper(e, n); if (y) { day.big = {k:e.k, e:e.id, y}; save(); return day.big; } }
  if (S.exq.length < 3) return null;   // a few single questions come first
  /* otherwise a mini mock: in the subject with an exam or a mock in the next three weeks, or the one that's waited longest for one */
  const soon = k => Math.min(99, ...examList().filter(e => e.k === k && e.d).map(e => dayDiff(e.d)).concat(S.ev.filter(v => v.t === 'mock' && v.k === k).map(v => dayDiff(v.d))).filter(n => n > 0 && n <= 21)), last = k => longOnes(k).sort().pop() || '';
  for (const k of KEYS.filter(hasBank).sort((a, b) => soon(a) - soon(b) || last(a).localeCompare(last(b)))) {
    if (!bankReady(k) && !failed.has(k)) { fetchBank(k); return undefined; }   // it's on its way: ask again then
    if (bankReady(k) && mockFor(k)) { day.big = {k}; save(); return day.big; }
  }
  return null;
}
const oneQuestion = () => { day.big = null; day.small = 1; sel = 'exam'; save(); renderDay(); };
function bigItem(b) {
  const s = esc(SUBJ[b.k].name), one = ['Just one question', oneQuestion];
  if (b.e) {
    const e = papersOf(b.k).find(x => x.id === b.e), m = e && minsOf(e, b.y, S.prefs.timer === 'extra'), n = e && dayDiff(examList().find(x => x.id === e.id)?.d || T0()); if (!e) return null;
    if (hasBank(b.k) && !bankReady(b.k) && !failed.has(b.k)) fetchBank(b.k);   // for the mini mock you could do instead
    return {id:'pp', k:b.k, t:'Past paper', b:`${SUBJ[b.k].name} ${short(e)}, ${seriesName(b.y)}`, m, done:false, run:timing(b), s:`${s} ${esc(short(e))}, ${seriesName(b.y)}${n > 0 ? ` · ${plural(n, 'day')} to go` : ''}`,
      go:['Open the paper', () => openPapers({k:b.k, e:b.e, y:b.y})], more:[...(hasBank(b.k) && bankReady(b.k) && mockFor(b.k) ? [['Mini mock instead', () => { day.big = {k:b.k}; sel = 'mm'; save(); renderDay(); }]] : []), one]};
  }
  const x = bankReady(b.k) && mockFor(b.k); if (!x) return null;
  return {id:'mm', k:b.k, t:'Mini mock', b:`${SUBJ[b.k].name} · ${x.n} marks`, m:x.m, done:false, s:`${s} · ${x.n} marks on topics you’ve started`, go:['Set it up', () => openMock(b.k, 'today', x.scope)], more:[one]};
}

/* ---------- tests, mocks and exams ---------- */
const DAYS = ['today', 'tomorrow'], inDays = n => DAYS[n] || `in ${n} days`, cap = s => s[0].toUpperCase() + s.slice(1);
const theirs = p => p.c === 'ex' ? p.t : 'your ' + p.t.replace(/^(?:Mock exam|Class test)$/, m => m.toLowerCase());
/* get ready for one of them. Done once you've put in half the time, or ticked it because you worked on it somewhere else */
function prepItem(p) {
  const n = dayDiff(p.d), c = known(p.ids), k = p.k, bare = !topicIds(k).length, on = p.c === 'ex' ? p.t : cap(theirs(p)), see = ['See what’s on it', () => openPrep(p.id, 'today')], base = {id:'prep-' + p.id, k, ic:'prep', prep:p};
  if (!p.set && p.c === 'test') return day.no?.includes(p.id) ? null : {...base, t:`What’s on ${theirs(p)}?`, b:cap(inDays(n)), s:`It’s ${inDays(n)}. ${bare ? `Make a deck for ${esc(SUBJ[k].name)}, and` : 'Choose its topics, and'} Swotbook will get you ready for it.`, m:0, done:false,
    go:bare ? ['Make a deck', () => openCards('new')] : ['Choose its topics', () => openAdd({id:p.id, at:'tp'})], more:[['Not today', () => { day.no = [...(day.no || []), p.id]; save(); renderDay(); }]]};
  const spent = minsToday(k, p.ids), m = n ? focusMins() : 5, left = c.n - c.l;
  if (!n) return {...base, t:'Quick look over', b:`${on} today`, s:`${esc(on)} is ${{AM:'this morning', PM:'this afternoon'}[p.at] || (/^\d/.test(p.at) ? 'today at ' + esc(p.at) : 'today')}. Go over the cards you find hardest, then you’re ready. Good luck!`, m, done:spent >= 3, note:'Done',
    go:c.n ? ['Start', () => startSession('l:' + weakest(p.ids).join(','), 'today', 15)] : see, more:c.n ? [see] : []};
  return {...base, t:`Get ready for ${theirs(p)}`, b:cap(inDays(n)), s:[cap(inDays(n)), c.n && (left ? `${c.l} of ${plural(c.n, 'flashcard')} known` : 'you know all its flashcards')].filter(Boolean).join(' · '), m, done:spent >= m / 2, note:`${Math.round(spent)} min`,
    tick:(on, el) => tickPrep(p, m, on, el), go:['Get ready', () => openPrep(p.id, 'today')], more:[]};
}
/* ticking it logs the time against its subject; unticking takes that back */
function tickPrep(p, m, on, el) {
  if (on) { const b = xpNow(); logSession({subj:p.k, topic:'', mins:m, kind:'Revision', via:'prep'}); gain(b, el); refresh(); emit('plan-tick'); return; }
  const s = S.sess.filter(x => x.via === 'prep' && x.date === T0() && x.subj === p.k).pop();
  if (s) { S.sess = S.sess.filter(x => x !== s); put('s-' + s.id, null); refresh(); return; }
  if (el) el.checked = true; notice('This one counts as done because you’ve worked on it today.');
}
/* how one went, from the day after: its mark, or not yet */
function askItem(v) {
  const n = evName(v).replace(/^(?:Mock exam|Class test)$/, m => m.toLowerCase()), half = resultOf(v.id);
  return {id:'ask-' + v.id, k:v.k, ic:'ask', ask:true, t:half ? `Got your mark for ${n}?` : `How did your ${n} go?`, b:'Add your mark', s:half ? 'Add it to see how you’re doing.' : 'Add your mark, and any topics that went badly. They’ll come up first in your plan.', m:0, done:false,
    go:['Add your mark', () => openPrep(v.id, 'today')], more:[['Not back yet', () => { const d = askLater(v.id); refresh(); notice(`OK. Swotbook will ask again on ${d}.`); }], ['Skip', () => dontAsk(v.id)]]};
}

/* ---------- today's lessons ---------- */
const AFTER = 15;   // school's over by then
/* the topic a class is on: what you said last time (S.prefs.now), so you only say when it changes */
const nowOn = k => { const id = S.prefs.now?.[k]; return id && topicRef(id)?.k === k && hasCards(id) ? id : ''; };
function recapItem() {
  if (day.rec === 0 || new Date().getHours() < AFTER) return null;
  const ks = [...new Set((lessonsOn(T0()) || []).map(x => x.k))].filter(k => k && topicIds(k).some(hasCards)); if (!ks.length) return null;
  const T = ks.map(nowOn).filter(Boolean), q = T.length ? recap(T) : [], nw = q.filter(isNew).length, D = T.filter(canPractise), did = id => overToday(id) || S.qz.some(z => z.g === 'drill' && z.d === T0() && z.n > 2 && String(z.sc).split(',').includes(id));
  return {id:'rec', t:'Recap today’s lessons', b:ks.map(k => SUBJ[k].name).join(', '), s:T.length < ks.length ? 'Choose what you did in each one, then do a few quick cards on it' : 'A few cards on each, while it’s fresh', m:q.length ? cardMins(q.length - nw, nw) : 5, done:T.length > 0 && T.every(did), note:'Done', body:() => recapBody(ks),
    go:['Start', () => {
      if (T.length) return startRecap(T, 'today');
      sel = 'rec'; go('today'); renderDay(); $('dayPlan').querySelector('[data-dpr]')?.focus(); notice('Choose what you did in one of them first.');
    }], more:[...(D.length ? [['Quick practice', () => startPractice({ids:D, from:'today'})]] : []), ['Not today', () => { day.rec = 0; save(); renderDay(); }]]};
}
const recapBody = ks => `<div class="dp-rec">${ks.map(k => { const id = nowOn(k); return `<label style="--c:var(--${k})"><span><i class="sw"></i>${esc(SUBJ[k].name)}</span><select data-dpr="${esc(k)}"><option value="">${id ? 'Skip this one' : 'What did you do?'}</option>${topicGroups(k).map(g => [g, g.ids.filter(hasCards)]).filter(([, L]) => L.length).map(([g, L]) => `<optgroup label="${esc(g.p)}">${L.map(x => `<option value="${esc(x)}"${x === id ? ' selected' : ''}>${esc(topicLabel(x))}</option>`).join('')}</optgroup>`).join('')}</select></label>`; }).join('')}</div>`;
function setNow(k, id) {
  const N = {...S.prefs.now}; if (id) N[k] = id; else delete N[k];
  if (Object.keys(N).length) S.prefs.now = N; else delete S.prefs.now;
  if (id && S.prefs.later?.[id]) { S.prefs.later = {...S.prefs.later}; delete S.prefs.later[id]; }   // you've been taught it now
  sel = 'rec'; putPrefs(); refresh();
}

/* ---------- the plan ---------- */
/* each thing to do: {id, t title, b a few words about it, s more (html), body what goes under that (html, made when it's open), m minutes, k subject, done, note (once done),
   go [button, what it does], more [[button, what it does]], tick (one you can tick yourself), ic its icon, topic, hw, run,
   prep (what it gets you ready for), ask (a question for you, not something to do)} */
export function items() {
  if (!KEYS.length) return [];
  sg = null;
  const cn = S.prefs.diag ? 0 : Math.min(12, checkTopics().length), first = cn >= 4;
  choose(first);
  if (allOver()) return homework().slice(0, HW).map(hwItem);
  const L = [], d = T0(), ck = S.qz.find(z => z.sc === 'check' && z.d === d && z.fin), P = close(), big_ = P.some(p => p.c !== 'test' && dayDiff(p.d) <= 0);   // big_: the morning of an exam or a mock
  const plan = todayPlan(), covers = p => plan.some(b => p.ids.includes(b.t));
  toAsk().slice(0, 1).forEach(v => L.push(askItem(v)));
  P.slice(0, 2).filter(p => !dayDiff(p.d) || !hasPlan() || !dayOff() && !covers(p)).map(prepItem).forEach(x => x && L.push(x));
  const op = S.prefs.opts ? [] : unset(), ok = [...new Set(op.map(o => SUBJ[o.k].name))];
  if (op.length) L.push({id:'opts', t:'Choose your options', b:ok.join(', '), m:1, done:false,
    s:`Schools pick one option for ${op.length === 1 ? `part of ${ok[0]}` : `parts of ${ok.join(' and ')}`}. Choose yours to get its flashcards and questions.`,
    go:['Choose', () => openOptions('today')], more:[['Not now', () => { S.prefs.opts = 'later'; putPrefs(); refresh(); }]]});
  if (!S.my.length && (S.prefs.ready === 'off' || !KEYS.some(k => SUBJ[k].papers.length))) L.push({id:'make', t:'Make your first deck', b:'Type it, or use your notes', m:5, done:false,
    s:'Type a few cards on whatever you did in class today, or make them from your notes or a YouTube video.', go:['New deck', () => openCards('new')], more:[['Use my notes', () => openCards('notes')], ['Use a video', () => openCards('video')]]});
  const check = () => L.push({id:'check', t:'Find your weak spots', b:'Rates your topics for you', m:Math.max(2, Math.round(cn / 4)), done:!first, note:ck ? `${ck.ok} of ${ck.n} right` : '',
    s:`${cn} quick questions across your subjects, about ${Math.max(2, Math.round(cn / 4))} min. Each one rates a topic, so your plan starts where you need it most.`,
    go:['Start the check', () => startCheck('mix', 'today')], more:[['Not now', () => { S.prefs.diag = 'skip'; putPrefs(); refresh(); }]]});
  const mine = S.prefs.ready === 'off';   // you'd rather use your own decks: they come before a check on the ready-made topics
  if ((first && !big_ || ck) && !mine) check();
  /* not the night before a test, which has enough to do */
  const rec = !first && !big_ && !dayOff() && !P.some(p => p.set && dayDiff(p.d) <= 1) && recapItem(); if (rec) L.push(rec);
  const q = queueSize('mix'), r = reviewed(), n = Math.min(q.due + q.nw, Math.max(0, day.n - r));
  if (n || (day.n && r)) {
    const {due, nw} = dealt(n, q.due, q.nw), b = [due && `${due} due`, nw && `${nw} new`].filter(Boolean).join(', ');
    L.push({id:'cards', t:n ? plural(n, 'flashcard') : 'Flashcards', b, s:b + (r ? ` · ${r} done already` : ''), m:cardMins(due, nw), done:!n, note:`${Math.min(r, day.n)} done`,
      go:['Start', () => startSession('mix', 'today', n)], more:quizCards('mix') >= 4 ? [['Quick quiz', () => startQuiz('mix', 'today')]] : []});
  }
  if ((first && !big_ || ck) && mine) check();
  const mk = mockOn(), mz = S.qz.filter(z => z.g === 'mock' && z.d === d && SUBJ[z.k]).sort((x, y) => y.at - x.at)[0];
  if (!first && !big_) {
    const why = Object.fromEntries(sugg().map(s => [s.id, s.why])), T = testedOn(), forIt = id => T[id] ? [`${T[id].t} ${inDays(T[id].n)}`] : [];
    const topic = (id, t, m, done, about, more, at) => { const k = topicRef(t).k; L.push({id, k, topic:t, t:topicLabel(t), b:SUBJ[k].name, m, at, done, s:[SUBJ[k].name, ...about].map(esc).join(' · '), note:`${m} min`, run:focusOn(t), more,
      tick:(on, el) => tickSession(d, {k, t, m, at}, on, el), go:[`Focus for ${m} min`, () => { sel = ''; startFocus(k, t, m); go('today'); scrollTo({top:0}); }]}); };
    const cards = t => deck(t).cards.some(c => isDue(c) || isNew(c)) ? [deckSteps(t, 'today')[0]] : [], drill = t => canPractise(t) ? [['Quick practice', () => startPractice({ids:[t], from:'today'})]] : [];
    const pick = (id, t) => topic(id, t, focusMins(), worked(d, {t, m:focusMins()}), why[t] || [], [...drill(t), ...cards(t), ['Something else', () => swapTopic(id)]]);
    plan.forEach((b, j) => { if (topicRef(b.t)) topic('s' + j, b.t, b.m, b.done, [`planned for ${b.at}`, ...forIt(b.t)], [...drill(b.t), ['Move to tomorrow', () => moveBlock(d, j)], ['Swap topic', () => swapBlock(d, j)]], b.at); });
    if (!hasPlan() && day.t && (!P.some(p => p.set) || worked(d, {t:day.t, m:focusMins()}))) pick('t', day.t);
    day.x.forEach((t, j) => { if (topicRef(t)) pick('x' + j, t); });
    const a = S.exq.filter(x => x.d === d && topicRef(x.topic)).sort((x, y) => (y.q === day.q) - (x.q === day.q) || y.at - x.at)[0], pd = S.sess.filter(s => s.pp && s.date === d && SUBJ[s.subj]), big = a || mk || mz || pd.length || dayOff() ? null : bigOne(), bx = big && bigItem(big), xq = a || bx || big === undefined || pd.length || dayOff() ? null : question();
    /* a paper you've timed and not marked, from the last week */
    const um = S.sess.filter(s => s.pp?.e && !(s.outOf > 0) && dayDiff(s.date) > -7 && SUBJ[s.subj] && unmarked(s.pp.e, s.pp.y) === s).pop();
    if (um) L.push({id:'pm', k:um.subj, t:'Mark your past paper', b:`${SUBJ[um.subj].name} ${paperName(um)}`, s:`${esc(SUBJ[um.subj].name)} ${esc(paperName(um))}`, m:15, done:false, go:['Add your mark', () => openPapers({k:um.subj, e:um.pp.e, y:um.pp.y})], more:[]});
    for (const s of pd) if (s.outOf > 0) L.push({id:'pp-' + s.id, k:s.subj, t:'Past paper', b:`${SUBJ[s.subj].name} ${paperName(s)}`, m:0, done:true, note:`${pct(s)}%`});
    if (mk || mz || pd.length && !a) ;   // a mini mock or a past paper is today's exam practice
    else if (bx) L.push(bx);
    else if (a) L.push({id:'exam', k:a.k, t:'Exam question', b:topicLabel(a.topic), m:0, done:true, note:`${a.s}/${a.m} marks`});
    else if (xq) L.push({id:'exam', k:xq.k, t:'Exam question', b:`${topicLabel(xq.topic)} · ${nb(plural(xq.m, 'mark'))}`, m:Math.round(timeFor(xq.k, xq.m) / 60) + 1, done:false,
      s:`${esc(topicLabel(xq.topic))} · ${plural(xq.m, 'mark')}`, go:started(xq.id) ? ['Carry on', () => openQuestion(xq.id, 'today', true)] : ['Try the question', () => openQuestion(xq.id, 'today')], more:[['Another one', swapQuestion], ['Mini mock', () => openMock(xq.k, 'today')]]});
    else if (waiting) L.push({id:'exam', t:'Exam question', b:'Finding one for you', s:'', m:0, done:false, wait:true, more:[]});
  }
  if (mk) L.push({id:'mock', k:mk.k, t:'Finish your mini mock', b:`${mk.name} · ${mk.text.toLowerCase()}`, s:`${esc(mk.name)} · ${esc(mk.text.toLowerCase())}`, m:mk.m, done:false, go:['Carry on', () => resumeMock('today')], more:[]});
  if (mz) L.push({id:'mock-' + mz.id, k:mz.k, t:'Mini mock', b:SUBJ[mz.k].name, m:0, done:true, note:`${mz.s}/${mz.m} marks`});
  homework().slice(0, HW).forEach(h => L.push(hwItem(h)));
  return L;
}
function hwItem(h) {
  const n = dayDiff(h.due), k = SUBJ[h.subj] ? h.subj : '', what = k ? SUBJ[k].name + ' homework' : 'Homework';
  return {id:'h-' + h.id, hw:h, k, t:h.title, b:what, s:esc(what), m:0, done:!!h.done, note:'Done', late:n < 0,
    due:n < 0 ? `${plural(-n, 'day')} late` : (n === 0 ? 'Due today' : 'Due tomorrow') + (k && periodsOf(h.due, k) ? `, ${periodsOf(h.due, k).split(' and ')[0]}` : ''), tick:(on, el) => tickHw(h, on, el), go:['Mark as done', el => tickHw(h, true, el)],
    more:[...(k && !focusOn() ? [[`Focus for ${focusMins()} min`, () => { startFocus(k, '', focusMins()); scrollTo({top:0}); }]] : []), ['Change it', () => openAdd({id:h.id})], ['All homework', () => go('homework')]]};
}
/* what's in the plan from your homework list, including what you've ticked off today */
const homework = () => S.hw.filter(h => { const n = dayDiff(h.due); return n <= 1 && n >= LATE && (!h.done || h.dd === T0()); }).sort((x, y) => x.due.localeCompare(y.due));

function swapTopic(id) {
  const x = +id.slice(1), was = id === 't' ? day.t : day.x[x]; sg = null;
  day.not.push(was); const to = nextTopic(); if (!to) return;
  if (id === 't') day.t = to; else day.x[x] = to;
  if (day.q && topicOf(day.q) === was) day.q = '';   // the exam question follows the topic
  sel = id; save(); renderDay(); sfx('next');
  /* a topic you haven't been taught yet can wait until you say so */
  if (!S.conf[was] && !S.prefs.later?.[was]) notice(`Swapped. Not learned ${topicLabel(was)} yet?`, () => { S.prefs.later = {...S.prefs.later, [was]:T0()}; putPrefs(); refresh(); notice('OK. It won’t be suggested for now.'); }, 'Not yet');
}
function swapQuestion() { day.nq.push(day.q); day.q = ''; sel = 'exam'; sg = null; save(); renderDay(); sfx('next'); }
/* everything's done and you want more: the next topic joins the plan */
function addTopic() { sg = null; const id = nextTopic(); if (!id) return; day.x.push(id); sel = 'x' + (day.x.length - 1); save(); renderDay(); }
function tickHw(h, on, el) {
  const b = xpNow(); h.done = on; if (on) h.dd = T0(); else delete h.dd;
  put('h-' + h.id, h); if (!on) return refresh();
  gain(b, el); const li = el?.closest?.('li'); if (!li || reduced()) return refresh();
  li.classList.add('tick'); confetti(li.querySelector('.dp-c'), 12); setTimeout(refresh, 320);
}

/* the next thing to start: what the finish screens offer, and what your buddy suggests */
export const nextUp = () => items().find(x => !x.done && !x.hw && !x.run && !x.wait && !x.ask) || null;
export const upLabel = x => x.id === 'exam' ? 'Exam question on ' + topicLabel(topicOf(day.q)) : x.id === 'mm' ? `${SUBJ[x.k].name} mini mock` : x.id === 'pp' ? x.b : x.topic ? `${x.m} min on ${x.t}` : x.t;
/* a wide button that carries you on to it, or a line to say there's nothing left */
export function nextButton() {
  const L = items(), x = L.find(y => !y.done && !y.hw && !y.run && !y.wait && !y.ask);
  if (!x) return L.length && L.every(y => y.done) ? '<p class="dp-fin"><b>That’s everything for today.</b> Your plan is done.</p>' : '';
  return `<button type="button" class="dp-next" data-dpn="${esc(x.id)}"><span><small>Next today</small><b>${esc(upLabel(x))}</b></span>${x.topic || !x.m ? '' : `<em>${long(x.m)}</em>`}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg></button>`;
}
const startNext = id => { const x = items().find(y => y.id === id && !y.done && y.go) || nextUp(); if (x) x.go[1](); else go('today'); };

/* ---------- drawing it ---------- */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TICK = svg('<path d="m6.5 12.5 3.8 3.8 7.2-8"/>'), CHEV = `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
const IC = {make:svg('<path d="M12 6v12M6 12h12"/>'), opts:svg('<path d="M4 7.5h9M18.5 7.5H20M4 16.5h1.5M11 16.5h9"/><circle cx="15.8" cy="7.5" r="2.6"/><circle cx="8.2" cy="16.5" r="2.6"/>'), check:svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>'), cards:svg('<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/>'),
  exam:svg('<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/>'), mock:svg('<path d="M15 3.5H9.5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V7z"/><path d="M15 3.5V7h3.5M11 11h4M11 14h3M5 8v10.5a2 2 0 0 0 2 2h8"/>'), run:svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M9.5 2.5h5"/>')};
IC.mm = IC.pp = IC.pm = IC.mock;
IC.rec = svg('<rect x="4" y="4.5" width="16" height="11" rx="1.8"/><path d="M8 8.5h8M8 11.5h5M12 15.5V18M8.5 20.5l3.5-3 3.5 3"/>');
IC.prep = svg('<path d="M6 20.5V4M6 5h11.5l-2.2 3.8 2.2 3.7H6"/>'); IC.ask = svg('<circle cx="12" cy="12" r="8.2"/><path d="M9.8 9.8a2.3 2.3 0 1 1 3.3 2.1c-.8.4-1.1.9-1.1 1.7M12 16.4v.1"/>');
/* the things you tick have an empty circle; the ones that tick themselves show what they are until they're done */
const mark = x => x.tick && !x.run ? `<label class="dp-c"><input type="checkbox" data-dpt="${esc(x.id)}"${x.done ? ' checked' : ''}><i>${TICK}</i><span class="sr">${x.done ? 'Done' : 'Mark as done'}: ${esc(x.t)}</span></label>`
  : x.done ? `<span class="dp-c ok"><i>${TICK}</i><span class="sr">Done: </span></span>` : `<span class="dp-c ic">${IC[x.run ? 'run' : x.ic || x.id]}</span>`;
function row(x, open, fresh) {
  const sw = x.k ? '<span class="sw"></span>' : '', st = x.k ? ` style="--c:var(--${x.k})"` : '', due = x.due ? `<b class="${x.late ? 'late' : 'soon'}">${esc(x.due)}</b>` : '';
  if (x.done) return `<li class="dp-i done"${st}>${mark(x)}<p class="dp-t"><b>${esc(x.t)}</b>${x.id === 'exam' || /^(?:mock|pp)-/.test(x.id) || x.prep && !dayDiff(x.prep.d) ? `<span>${sw}${esc(x.b)}</span>` : ''}</p><em>${esc(x.note)}</em></li>`;
  if (!open) return `<li class="dp-i"${st}>${mark(x)}<button type="button" class="dp-row" data-dpo="${esc(x.id)}" aria-expanded="false"${x.wait ? ' disabled' : ''}><span class="dp-t"><b>${esc(x.t)}</b><span>${sw}${esc(x.b)}</span></span><em>${x.run ? 'Timer running' : due || esc(x.at || '') || (x.m ? long(x.m) : '')}</em>${CHEV}</button></li>`;
  return `<li class="dp-i on${fresh ? ' fresh' : ''}"${st}>${mark(x)}<div class="dp-t"><h3>${x.topic ? `<button type="button" class="dp-topic" data-dpl="${esc(x.topic)}">${esc(x.t)}</button>` : esc(x.t)}</h3>
    <p>${sw}${x.s}${due ? ' · ' + due : x.m && !x.topic && !['check', 'opts', 'make'].includes(x.id) ? `\u00a0· about ${long(x.m)}` : ''}</p>${x.body ? x.body() : ''}
    <div class="row">${x.run ? '' : `<button type="button" data-dps="${esc(x.id)}">${esc(x.go[0])}</button>`}${x.more.map(([l], i) => `<button type="button" class="ghost" data-dpm="${esc(x.id)}" data-i="${i}">${esc(l)}</button>`).join('')}</div></div></li>`;
}

let list = [], shown = '', was = '';   // what's drawn: the plan, its html and the open row
export function renderDay() {
  const box = $('dayPlan'); if (!box || !KEYS.length) return;
  /* "How did it go?" is a question, not something to do, so it isn't counted */
  const L = list = items(), T = L.filter(x => !x.ask), n = T.length, done = T.filter(x => x.done).length, over = allOver(), all = n > 0 && done === n && !over, mins = L.reduce((a, x) => a + (x.done || x.run ? 0 : x.m), 0);
  const h = new Date().getHours(), about = mins ? `about ${long(mins)}${L.some(x => x.hw && !x.done) ? ' plus homework' : ''}` : '';
  $('dpHi').textContent = h < 5 ? 'Still up?' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  $('dpSub').textContent = over && done === n ? 'Your exams are over.' : !n ? 'Nothing on your list today.' : all ? 'Everything on today’s list is done.' : done ? `${done} of ${n} done${about ? `, ${about} to go` : ''}` : `${plural(n, 'thing')} to do today${about ? `, ${about}` : ''}`;
  $('dpBar').innerHTML = T.map((x, i) => `<i${i < done ? ' class="ok"' : ''}></i>`).join('');
  $('dpBar').hidden = n < 2; $('dpBar').setAttribute('aria-label', `${done} of ${n} done`);
  if (sel && !L.some(x => x.id === sel && !x.done && !(x.id === 'pp' && x.run))) sel = '';
  const cur = sel || (focusOn() ? '' : (L.find(x => !x.done && !x.hw && !x.wait) || L.find(x => !x.done && !x.wait))?.id) || '', more = homework().length - HW;
  const html = open => (over ? ending() : all ? finished() : !n ? empty() : '') + (L.length ? `<ol class="dp">${L.map(x => row(x, x.id === cur, open)).join('')}</ol>` : '')
    + (more > 0 ? `<p class="dp-more"><button type="button" class="ghost x" data-go="homework">${more} more due soon in Homework</button></p>` : '');
  const now = html(false);
  if (now !== shown || !box.firstChild) {
    /* the keyboard stays where it was: on the same button, or the open row's main one */
    const f = box.contains(document.activeElement) ? document.activeElement.dataset : null, k = f && ['dpt', 'dps', 'dpm', 'dpo', 'dpl', 'dpx', 'dpr'].find(a => f[a] != null);
    box.innerHTML = was && cur && cur !== was ? html(true) : now; shown = now;
    if (f && !(k === 'dpr' && matchMedia('(pointer: coarse)').matches)) (k && box.querySelector(`[data-${k}="${CSS.escape(f[k])}"]${f.i ? `[data-i="${f.i}"]` : ''}`) || box.querySelector('[data-dps]') || box.querySelector('button'))?.focus({preventScroll:true});
  }
  was = cur;
  if (n && !all && !day.open) { day.open = 1; save(); }
  if (all && day.open && !day.fin && !$('p-today').hidden) { day.fin = 1; save(); celebrate(); }
}
/* the last thing is ticked off */
function celebrate() {
  setTimeout(() => { const t = $('dayPlan')?.querySelector('.dp-end h3'); if (t?.getClientRects().length) confetti(t, 26); emit('day-done'); }, 350);
}
const extra = first => `<div class="row"><button type="button" class="ghost" data-dpx="topic">${first}</button>${quizCards('mix') >= 4 ? '<button type="button" class="ghost" data-dpx="quiz">Quick quiz</button>' : ''}</div>`;
function finished() {
  const t = iso(addDays(today(), 1)), n = allCards().filter(c => S.srs[c.id] && S.srs[c.id].d <= t && !isDue(c)).length, st = summary().st;
  const s = [n ? `${plural(n, 'flashcard')} come${n === 1 ? 's' : ''} back tomorrow.` : '', st.n > 1 ? `Your streak is safe at ${st.n} days.` : ''].filter(Boolean).join(' ');
  return `<div class="dp-end"><h3>That’s today done</h3><p>${esc(s || 'Come back tomorrow for the next one.')}</p>${extra('One more topic')}</div>`;
}
const empty = () => `<div class="dp-end"><h3>${dayOff() ? 'A day off' : 'All caught up'}</h3><p>${dayOff() ? 'Your calendar has no revision planned today.' : 'Nothing is due.'}</p>${extra('Work on a topic')}</div>`;

/* you've sat your last exam */
const ending = () => `<div class="dp-end"><h3>That was your last exam</h3><p>Well done for getting here. Your plan is over, so put your feet up. Results come out in August.</p><div class="row"><button type="button" class="ghost" data-dpx="year">Carrying on next year?</button></div></div>`;

export function initDay() {
  const box = $('dayPlan'), find = id => list.find(x => x.id === id);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const D = b.dataset;
    if (D.dps) find(D.dps)?.go[1](b);
    else if (D.dpm) find(D.dpm)?.more[+D.i]?.[1](b);
    else if (D.dpo) { sel = D.dpo; renderDay(); }
    else if (D.dpl) { openTopic(D.dpl); go('subjects'); }
    else if (D.dpx === 'topic') addTopic();
    else if (D.dpx === 'quiz') startQuiz('mix', 'today');
    else if (D.dpx === 'year') openPicker('today');
  });
  box.addEventListener('change', e => { if (e.target.dataset.dpr) return setNow(e.target.dataset.dpr, e.target.value); const x = find(e.target.dataset.dpt); if (x) x.tick(e.target.checked, e.target); });
  /* the Next button, wherever it is */
  document.addEventListener('click', e => { const b = e.target.closest('[data-dpn]'); if (b) startNext(b.dataset.dpn); });
  onEnter('today', renderDay);
  addEventListener('online', () => { failed.clear(); renderDay(); });
}
