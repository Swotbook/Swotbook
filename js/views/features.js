/* Search: the search bar at the top of the sidebar (the magnifier on a phone, or Ctrl K, / or ? anywhere) finds
   topics, flashcards, exam questions and every tool in Swotbook, each one a button that takes you straight to it.
   With nothing typed it offers quick starts and the tools, grouped. The arrow keys move through the results. */
import { $, esc, T0, parseISO, plain } from '../util.js';
import { KEYS, SUBJ, topicRef, topicGroups } from '../course.js';
import { S, topicLabel } from '../store.js';
import { allCards, queueSize, optionTopics, short } from '../srs.js';
import { hasBank, loadBank, bankReady, questionsFor, placeOf } from '../questions.js';
import { openQuestion } from './exam.js';
import { openQuestions, openPapers } from './questionbank.js';
import { openMock } from './mock.js';
import { practiceTopics, quickStart } from './practice.js';
import { hasPractice } from '../practice.js';
import { openFormulae, hasFormulae, formulaeReady, loadFormulae, findFormulae, formula } from './formulae.js';
import { startSession } from './study.js';
import { suggestions, startFocus, focusMins } from './focus.js';
import { go, popUp, popDown } from '../router.js';
import { startCheck, checkTopics, startQuiz } from './quiz.js';
import { openTopic } from './subjects.js';
import { reveal, openCards } from './flashcards.js';
import { buddyOn, summonBuddy } from './buddy.js';
import { configured, cloud } from '../sync/cloud.js';
import { openAccount } from './account.js';
import { openAdd } from './add.js';
import { openGoals } from './goals.js';
import { openLessons } from './lessons.js';
import { hasAim } from '../journey.js';
import { openItem } from './prep.js';
import { openDates } from './filldates.js';
import { openOptions } from './welcome.js';
import { EV, evName, evEnd } from '../events.js';
import { show } from '../maths.js';

const web = () => !window.claude;
/* [title, what it does, where it goes, when it shows] */
const LIST = () => [
  ['Plan your revision', [
    ['Goal grades', 'Set a target grade for each subject and add the ones you’re getting now, from a mock, a test or your predicted grades. See how far there is to go.', 'aims'],
    ['Today’s plan', 'A short list for the day: flashcards, a topic, an exam question and any homework due, with a mini mock or a past paper at the weekend. It ticks itself off as you go.', 'today'],
    ['Revision calendar', 'Your month at a glance: exams, mocks, deadlines, homework, and the revision planned and done each day.', 'plan'],
    ['Revision plan', 'One, two or four weeks of sessions made from your free time, weakest topics and exam dates. It works around busy days and holidays.', 'plan'],
    ['Add homework', 'Its subject, what it is and the day it’s due. It shows up in today’s plan when it’s nearly time.', 'addhw'],
    ['Add a class test', 'Say the day and the topics it’s on. Swotbook gets you ready for it, then asks how it went.', 'addtest'],
    ['Add a mock, a deadline or a busy day', 'Coursework, school holidays and days away go on your calendar too. Your plan works around them.', 'addev'],
    ['Add to your phone’s calendar', 'Save your plan, exams, mocks and homework as a calendar file for Google, Apple or Outlook calendars.', 'plan', web],
    ['Focus timer', '15 to 60 minutes on one topic, then a five-minute break. It keeps going if you switch tabs and logs itself when it ends.', 'today'],
    ['Log revision', 'Add something you did away from Swotbook, with its marks if it was a past paper.', 'log'],
    ['Your lessons', 'Tap in your school timetable once. Homework is then due at your next lesson, and Today shows tomorrow’s lessons and has a quick recap of today’s.', 'lessons'],
    ['Homework list', 'Everything you’ve got to hand in. Paste it in from Satchel One, Teams, Google Classroom or Class Charts, or import a calendar file.', 'homework'],
    ['Your journey', 'A timeline from now to results day: this week’s topics, your tests and mocks, how far to have got by the end of each month, and every exam.', 'exams'],
    ['Exam countdown', 'Every paper for your subjects with its date, and the days left.', 'exams'],
    ['Fill in dates from a timetable', 'Choose the PDF or a photo of your exam or mock timetable, or paste it. Your dates fill themselves in for you to check.', 'dates'],
  ]],
  ['Make your own', [
    ['Make a deck', 'Your own flashcards for any subject, even one that isn’t listed. Type them one after another, or paste a set from Quizlet, Anki or a spreadsheet.', 'newdeck'],
    ['Make cards from your notes', 'Scan a photo of your notes, choose a PDF or paste them, check the cards it finds, and save them as a deck. The notes stay with it.', 'make'],
    ['Notes and cards from a YouTube video', 'Paste a video’s link, make notes on it with the times in, and turn them into flashcards.', 'video'],
    ['Share a deck', web() ? 'Send a friend a link to one of your decks, and they get their own copy. Open a deck you made and tap Share.' : 'Copy the cards in one of your decks to send to a friend, who can paste them into Swotbook or Quizlet. Open a deck you made and tap Share.', 'cards'],
  ]],
  ['Learn it', [
    ['Flashcards', builtIn() ? `About ${builtIn().toLocaleString('en-GB')} built-in cards for your subjects, a deck for every topic, along with your own. Each card comes back just before you’d forget it.` : 'Your own decks, with cards that come back just before you’d forget them.', 'cards'],
    ['Learn new cards', 'Meet about eight new cards at a time: read each one, pick its answer, then recall it.', 'cards'],
    ['Study the decks you pick', 'Open a deck to study just that, or tap Pick several to put a few together.', 'cards'],
    ['Match game', 'Pair five questions with their answers against the clock, and beat your best time. Open any deck and tap Match.', 'cards'],
    ['Quick 10', 'Ten cards, about two minutes, for the bus or a break.', 'ten', () => queueSize('mix').due + queueSize('mix').nw > 0],
    ['Cover the answers', 'In any deck, hide the answers and tap to check yourself.', 'cards'],
    ['Find a deck or card', 'Search every deck, question and answer.', 'find'],
    ['Your trickiest cards', 'The cards you forget most, in one review.', 'cards'],
    ['Quick quizzes', 'Rounds of 10 multiple-choice questions from your cards. Runs of right answers earn more XP.', 'cards'],
    ['Challenge a friend', 'Finish a quiz, then send a friend the same questions and see if they can beat your score. They don’t need an account.', 'quiz', web],
    ['Blurting', 'Write everything you remember about a topic, then tick off the key points you got.', 'subjects'],
    ['Weak-spot check', 'Twelve quick questions that rate your topics for you, so you know where to start.', 'check', () => checkTopics().length >= 4],
  ]],
  ['Practise for the exam', [
    ['Quick practice', 'Short questions with new numbers each time, for Maths, Physics, Chemistry and Biology. Type your answer and it’s marked straight away, with the working to follow if you’re stuck.', 'drill', () => KEYS.some(k => hasPractice(k) && practiceTopics(k).length)],
    ['Formula sheet', 'All the formulae for Maths and the sciences, with the ones your exam gives you marked. Open it from any question, and make flashcards of the ones to learn.', 'formulae', () => KEYS.some(hasFormulae)],
    ['Exam questions', 'Timed questions on every topic, in the style of the real papers, marked point by point against a mark scheme. It picks the next one for you.', 'questions'],
    ['Look back at an answer', 'Every answer you’ve given, with the points you got and missed. Turn the ones you missed into a flashcard with one tap.', 'questions'],
    ['Answer on paper', 'The question and the clock stay on the screen while you write on paper, as in the exam. Maths starts that way, and you can choose it for any subject.', 'questions'],
    ['Past papers', 'Every real paper for your exam boards. Time yourself, add your mark, and say which topics cost you marks so your plan brings them back.', 'papers'],
    ['Mini mock paper', 'A short paper from your own topics, 20 to 60 marks against the clock, marked question by question, then what to revise next.', 'mock'],
    ['Questions to retry', 'The questions you scored under 60% on, ready for another go.', 'retry'],
    ['Command words', 'What Explain, Evaluate, Compare and the rest are asking you to do.', 'words'],
    ['Add a past paper question', 'Copy in a real question and its mark scheme. It’s timed and marked the same way.', 'questions'],
  ]],
  ['With Claude', [
    ['Make cards with Claude', 'Turn your notes, or photos of them, into flashcards to check and add.', 'make', () => document.body.classList.contains('ai')],
    ['Explain this', 'On any flashcard, a short explanation of the answer.', 'cards', () => document.body.classList.contains('ai')],
    ['Mark it with Claude', 'Claude ticks the mark scheme points your answer earns, with a reason for each. It can do a whole mini mock too.', 'questions', () => document.body.classList.contains('ai')],
    ['Mark a photo of your working', 'Answer on paper, take a photo, and Claude reads your writing and marks it. The photo isn’t kept.', 'questions', () => document.body.classList.contains('ai-img')],
  ]],
  ['See your progress', [
    ['Confidence ratings', 'Red, amber or green for every topic on your specification.', 'subjects'],
    ['XP, levels and streaks', 'XP for every kind of revision, a daily goal, and a streak with rest days you earn.', 'progress'],
    ['Badges', '24 badges to earn.', 'progress'],
    ['Revision history', 'Your last 15 weeks of revision, day by day.', 'progress'],
    ['Weekly hours', 'Hours on each subject, week by week, against your target.', 'progress'],
    ['Flashcards coming back', 'How many cards are due each day for the next week.', 'progress'],
    ['Past paper scores', 'Your marks paper by paper, and how they’re changing.', 'papers'],
  ]],
  ['Make it yours', [
    ['Study buddy', 'Your buddy lives in the bottom corner, cheers you on and reacts to every answer. Tap it for a one-card quiz, what to do next, or how you’re doing. Pick it up and let go: it drops to the floor, by parachute from high up, and walks home.', 'buddy'],
    ['Choose your buddy', 'Pip the sprout, Biscuit the cat or Fig the dragon. Your buddy grows from a baby to wise as you revise, faster on a streak.', 'pet'],
    ['Buddy outfits', 'Level up to unlock a graduation cap, glasses, headphones and more for your buddy.', 'wear'],
    ['Sounds', 'Little sounds that follow how you’re doing: runs of right answers climb, and so do your marks. Turn them off in Settings.', 'look'],
    ['Appearance', 'Dark mode, accent colour, heading font and text size.', 'look'],
    ['Targets and timers', 'Your daily XP goal, weekly hours, new cards a day and focus timer length.', 'goals'],
    ['Subjects and exam boards', 'Maths, Physics, Chemistry, Biology, Geography and Psychology, for AQA, Edexcel and OCR, or add your own: History, Economics, anything.', 'mysubj'],
    ['Your options', 'Coasts or glaciers, Astrophysics or Electronics: say which ones your school teaches, and your cards and questions match.', 'opts', () => optionTopics().length > 0],
  ]],
  ['Your data', [
    ['Works offline', 'Opens with no internet once you’ve visited, and installs like an app.', 'prefs', web],
    ['Backup', 'Copy your progress to move it to another phone or laptop.', 'backup'],
    ['Account and sync', 'Sign in to back up your progress and carry on from your phone, laptop or a school computer.', 'account', () => configured],
    ['No account', 'Nothing to sign up for. Your progress stays in this browser.', '', () => web() && !configured],
  ]],
];
const builtIn = () => Math.round(allCards().filter(c => !c.mine).length / 10) * 10;
/* [key combinations, what they do] */
const KEYS_HELP = [[[['Ctrl', 'K'], ['/']], 'Search'], [[['↑'], ['↓']], 'Move through the results'], [[['Esc']], 'Close it'], [[['Enter']], 'Show a flashcard’s answer'], [[['1–4']], 'Rate a flashcard, or pick a quiz answer'], [[['N']], 'Not learned yet, in the weak-spot check'], [[['Ctrl', 'Enter']], 'Finish an exam answer']];

/* where each tool lives: a tab, or a tab and a part of it */
const AT = {
  find: () => { go('cards'); reveal($('fcFind'), $('fcFind')); },
  ten: () => startSession('mix', 'cards', 10),
  addhw: () => openAdd({t:'hw', kinds:'some'}),
  lessons: () => openLessons(),
  addtest: () => openAdd({t:'test', kinds:'some'}),
  addev: () => openAdd({t:'mock', kinds:'all'}),
  dates: () => openDates(),
  aims: () => { go('exams'); if (!hasAim()) openGoals(); },
  opts: () => openOptions(document.body.dataset.tab),
  check: () => startCheck('mix', 'today'),
  quiz: () => startQuiz('mix', 'today'),
  newdeck: () => openCards('new'),
  make: () => openCards('notes'),
  video: () => openCards('video'),
  log: () => { go('today'); $('logBox').open = true; reveal($('logBox'), $('sSubj')); },
  drill: () => quickStart(),
  formulae: () => openFormulae(),
  mock: () => openMock(),
  retry: () => openQuestions({st:'retry'}),
  papers: () => openPapers(),
  words: () => { openQuestions(); $('cwBox').open = true; reveal($('cwBox')); },
  look: () => { go('prefs'); reveal(document.querySelector('#p-prefs .look')); },
  buddy: () => buddyOn() ? summonBuddy() : AT.look(),
  wear: () => buddyOn() ? summonBuddy('wear') : AT.look(),
  pet: () => buddyOn() ? summonBuddy('pet') : AT.look(),
  account: () => openAccount(cloud.email ? 'account' : 'signin'),
  goals: () => { go('prefs'); reveal($('goalSet')?.closest('.fold')); },
  mysubj: () => { go('prefs'); reveal($('mySubj')?.closest('.fold')); },
  backup: () => { go('prefs'); reveal($('bkCopy')?.closest('.fold')); },
};
const ICON = {
  topic:'<path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3Z"/><path d="M5 16.5a3 3 0 0 1 3-3h11"/>',
  card:'<rect x="3.5" y="6" width="14" height="13" rx="2"/><path d="M7 3.5h11a2.5 2.5 0 0 1 2.5 2.5v10"/>',
  q:'<path d="M7 3.5h7l4.5 4.5v12.5H7Z"/><path d="M14 3.5V8h4.5M10 13h5M10 16.5h5"/>',
  tool:'<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>',
  go:'<path d="M8 5.5v13l10-6.5Z"/>',
  sum:'<path d="M17.5 7.5V5h-11l6 7-6 7h11v-2.5"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
/* the words you typed, marked in a piece of text; long text is cut down around the first one */
function mark(text, words, max = 120, k = '') {
  let t = String(text || '').replace(/\s+/g, ' ').trim();
  const m0 = words.length ? reOf(words[0]).exec(t) : null, at = m0 ? m0.index : -1;
  if (t.length > max) { const a = Math.max(0, Math.min(at - 30, t.length - max)); t = (a ? '…' : '') + t.slice(a, a + max).trim() + (a + max < t.length ? '…' : ''); }
  if (k) t = show(t, k); else t = esc(t);
  if (!words.length) return t;
  /* the pieces come in threes: text, what's just before the word (nothing, or a space or bracket), the word */
  const re = new RegExp(`${EDGE}(${words.map(like).join('|')})`, 'giu');
  return t.split(/(<[^>]*>|&[#\w]+;)/).map((x, j) => j % 2 ? x : x.split(re).map((p, i) => i % 3 === 2 ? `<mark>${p}</mark>` : p).join('')).join('');   // not inside a tag
}
/* every word you typed starts a word in the text: "xp" finds XP, not "expansion". On the page CO2 is CO₂ and s-1 is s⁻¹, so its numbers and signs match those too */
const EDGE = '(^|[^\\p{L}\\p{N}]|\\p{N}(?=\\p{L}))';
const like = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, d => `[${d}${'₀₁₂₃₄₅₆₇₈₉'[d]}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]}]`).replace(/\\\+/g, '[+⁺]').replace(/-/g, '[-−–⁻]');
const reOf = w => new RegExp(EDGE + like(w), 'iu');
let res = [];
const has = (text, words) => { const t = plain(text); return res.every(r => r.test(t)); };
const row = (kind, act, title, sub, extra = '') => `<li><button type="button" class="sr-row" data-act="${esc(act)}"${extra}><span class="sr-ic">${ic(kind)}</span><span class="sr-t"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</span></button></li>`;
const group = (name, rows, more) => rows.length ? `<h3>${esc(name)}${more ? ` <small>${esc(more)}</small>` : ''}</h3><ul class="sr-list">${rows.join('')}</ul>` : '';
let acts = [];   // what each result does, by its index
const act = f => { acts.push(f); return String(acts.length - 1); };

/* with nothing typed: quick starts, then every tool */
function home() {
  const q = queueSize('mix'), n = q.due + q.nw, top = suggestions()[0], tools = LIST().map(([g, items]) => [g, items.filter(([, , to, when]) => to && (!when || when()))]).filter(([, i]) => i.length);
  const quick = [
    n ? row('go', act(() => startSession('mix', 'today')), 'Review flashcards', `${n} to study`) : '',
    row('go', act(() => startQuiz('mix', 'today')), 'Quick quiz', '10 questions from your cards'),
    top ? row('go', act(() => { go('today'); startFocus(top.k, top.id, focusMins()); }), `Focus on ${esc(topicLabel(top.id))}`, `${focusMins()} minutes, ${esc(SUBJ[top.k]?.name || '')}`) : '',
  ].filter(Boolean);
  return group('Start something', quick) + tools.map(([g, items]) => `<h3>${esc(g)}</h3><div class="sr-chips">${items.map(([a, b, to]) => `<button type="button" class="sr-chip" data-act="${act(AT[to] || (() => go(to)))}" title="${esc(b)}">${esc(a)}</button>`).join('')}</div>`).join('');
}
/* with something typed: topics, flashcards, exam questions and tools that match every word */
function results(words, raw) {
  const ids = [...KEYS, 'own'].flatMap(k => topicGroups(k).flatMap(p => p.ids)), mine = id => !!topicRef(id).own;
  const topics = ids.filter(id => has(topicLabel(id) + ' ' + SUBJ[topicRef(id).k].name, words)).sort((a, b) => mine(b) - mine(a)).slice(0, 6)
    .map(id => { const k = topicRef(id).k, own = mine(id); return row(own ? 'card' : 'topic', act(() => { if (own) openCards(id); else { openTopic(id); go('subjects'); } }), mark(topicLabel(id), words), esc(SUBJ[k].name) + (own ? ' · your deck' : topicRef(id).y ? ` · Year ${topicRef(id).y}` : ''), ` style="--c:var(--${k})"`); });
  const forms = raw.length > 2 ? findFormulae(t => has(t, words)) : [], fRows = forms.slice(0, 4).map(x => row('sum', act(() => openFormulae(x.id ? {k:x.k, g:x.id} : {k:x.k})), x.r ? mark(x.r[0], words, 90, x.k) : x.id ? mark(x.t, words) : `${esc(SUBJ[x.k].name)} formulae`, x.r ? formula(x.k, x.r) : `${x.id ? esc(SUBJ[x.k].name) + ' · ' : ''}${x.n} formula${x.n === 1 ? '' : 'e'}`, ` style="--c:var(--${x.k})"`));
  const cards = allCards().filter(c => c.q && has(c.q + ' ' + c.a, words));
  const cardRows = cards.slice(0, 5).map(c => row('card', act(() => { go('cards'); const f = $('fcFind'); f.value = raw; f.dispatchEvent(new Event('input')); reveal(f); }), mark(c.q, words, 90, c.k), mark(short(c), words, 90, c.k), ` style="--c:var(--${c.k})"`));
  const qs = [];
  for (const k of KEYS) if (!hasBank(k) || bankReady(k)) for (const id of topicGroups(k).flatMap(p => p.ids)) for (const x of questionsFor(id)) if (has(x.q, words)) qs.push(x);
  const qRows = qs.slice(0, 5).map(x => row('q', act(() => openQuestion(x.id, 'questions')), mark(x.q, words, 110, x.k), `${esc(SUBJ[x.k].name)} · ${esc(placeOf(x))} · ${x.m} mark${x.m === 1 ? '' : 's'}`, ` style="--c:var(--${x.k})"`));
  const tools = LIST().flatMap(([, items]) => items).filter(([a, b, to, when]) => to && (!when || when()) && has(a + ' ' + b, words)).sort((x, y) => has(y[0], words) - has(x[0], words)).slice(0, 6)   // what it's called counts for more than what it does
    .map(([a, b, to]) => row('tool', act(AT[to] || (() => go(to))), mark(a, words), mark(b, words, 90)));
  const hws = S.hw.filter(h => !h.done && has(h.title + ' homework ' + (SUBJ[h.subj]?.name || ''), words)).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4)
    .map(h => row('tool', act(() => openAdd({id:h.id})), mark(h.title, words), esc(['Homework', 'due ' + parseISO(h.due).toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'})].join(' · ')), SUBJ[h.subj] ? ` style="--c:var(--${h.subj})"` : ''));
  const evs = S.ev.filter(v => EV[v.t] && has(evName(v) + ' ' + EV[v.t].n + ' ' + (SUBJ[v.k]?.name || ''), words)).sort((a, b) => (evEnd(a) < T0()) - (evEnd(b) < T0()) || a.d.localeCompare(b.d)).slice(0, 4)
    .map(v => row('tool', act(() => openItem(v.id)), mark(evName(v), words), esc([EV[v.t].n, parseISO(v.d).toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'})].join(' · ')), SUBJ[v.k] ? ` style="--c:var(--${v.k})"` : ''));
  const out = group(topics.length && ids.some(mine) ? 'Topics and decks' : 'Topics', topics) + group('Formulae', fRows, forms.length > 4 ? `${forms.length} found` : '') + group('Homework', hws) + group('On your calendar', evs) + group('Flashcards', cardRows, cards.length > 5 ? `${cards.length} found` : '') + group('Exam questions', qRows, qs.length > 5 ? `${qs.length} found` : '') + group('Tools', tools);
  return out || `<p class="empty">Nothing matches “${esc(raw)}”. Try a topic, like “moments” or “cell”, or a word from a question.</p>`;
}
function render(raw = '') {
  acts = [];
  const words = plain(raw).split(/\s+/).filter(Boolean);
  res = words.map(reOf);
  $('featList').innerHTML = words.length ? results(words, raw.trim()) : home();
  $('featKeysBox').hidden = !!words.length;
  /* the question banks and the formulae load on the first search; the results fill in when they arrive */
  if (words.length) { const wait = [...KEYS.filter(k => hasBank(k) && !bankReady(k)).map(k => loadBank(k)), ...(formulaeReady() || !KEYS.some(hasFormulae) ? [] : [loadFormulae()])]; if (wait.length) Promise.all(wait).then(() => { if ($('featSheet').open && $('featFind').value === raw) render(raw); }); }
}
export function openFeatures() {
  const d = $('featSheet'); if (d.open || !KEYS.length) return;
  $('featFind').value = ''; render(); popUp(d); $('featFind').focus();
}
export function renderFeatBtn() {}

export function initFeatures() {
  const d = $('featSheet');
  $('featKeys').innerHTML = KEYS_HELP.map(([ks, v]) => `<div><dt>${ks.map(c => c.map(k => `<kbd>${esc(k)}</kbd>`).join(' ')).join(' or ')}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('featBtn').addEventListener('click', openFeatures);
  $('findBar').addEventListener('click', openFeatures);
  $('featClose').addEventListener('click', () => popDown(d));
  d.addEventListener('click', e => { if (e.target === d) popDown(d); });   // a tap on the backdrop closes it
  let tm = 0;
  $('featFind').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => render(e.target.value), 90); });
  /* Enter opens the first result; the arrow keys move through them */
  d.addEventListener('keydown', e => {
    const all = [...$('featList').querySelectorAll('[data-act]')], i = all.indexOf(document.activeElement);
    if (e.key === 'Enter' && e.target === $('featFind')) { e.preventDefault(); clearTimeout(tm); render($('featFind').value); $('featList').querySelector('[data-act]')?.click(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!all.length) return;
      e.preventDefault();
      const j = e.key === 'ArrowDown' ? (i < 0 ? 0 : Math.min(all.length - 1, i + 1)) : i <= 0 ? -1 : i - 1;
      (j < 0 ? $('featFind') : all[j]).focus();
    }
  });
  $('featList').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const f = acts[+b.dataset.act]; popDown(d); f?.();
  });
  /* phones: More holds the sections that don't fit in the tab bar, Settings and search */
  const m = $('moreSheet');
  document.querySelector('.nav-more').addEventListener('click', () => popUp(m));
  $('moreClose').addEventListener('click', () => popDown(m));
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-go]')) popDown(m);
    else if (e.target.closest('[data-more-feat]')) { popDown(m); openFeatures(); }
  });
  document.addEventListener('keydown', e => {
    const typing = e.target.closest?.('input,textarea,select,[contenteditable]'), k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); if (d.open) popDown(d); else if (!document.querySelector('dialog[open]')) openFeatures(); }
    else if ((e.key === '?' || e.key === '/') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) { e.preventDefault(); openFeatures(); }
  });
}
