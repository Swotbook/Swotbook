/* "Everything Swotbook can do": the grid button at the top opens a searchable list of every
   feature, each one a button that takes you straight to it. Press ? or Ctrl K to open it from
   anywhere. A dot on the button marks features you haven't looked at yet (S.prefs.seenFeat). */
import { $, esc } from '../util.js';
import { KEYS } from '../course.js';
import { S, putPrefs } from '../store.js';
import { allCards } from '../srs.js';
import { go } from '../router.js';
import { startCheck, checkTopics } from './quiz.js';
import { openImport, currentTopic } from './subjects.js';
import { reveal } from './flashcards.js';
import { buddyOn, summonBuddy } from './buddy.js';
import { configured, cloud } from '../sync/cloud.js';
import { openAccount } from './account.js';

const VERSION = 5;   // raise when new features are worth a dot on the button
const web = () => !window.claude;
/* [title, what it does, where it goes, when it shows] */
const LIST = () => [
  ['Plan your revision', [
    ['Next up', 'One topic picked for you, from your ratings, your exam dates and what you haven’t touched lately.', 'today'],
    ['Revision timetable', 'A week of sessions made from your free time, weakest topics and exam dates. Tick them off or add them to your calendar.', 'plan'],
    ['Focus timer', '15 to 60 minutes on one topic. It keeps going if you switch tabs and logs itself when it ends.', 'today'],
    ['Homework', 'Your homework list. Paste it in from Satchel One, Teams, Google Classroom or Class Charts, or import a calendar file.', 'homework'],
    ['Exam countdown', 'Every paper for your subjects with its date, and the days left.', 'exams'],
  ]],
  ['Learn it', [
    ['Flashcards', builtIn() ? `About ${builtIn().toLocaleString('en-GB')} built-in cards for your subjects, each coming back just before you’d forget it.` : 'Cards that come back just before you’d forget them.', 'cards'],
    ['Find any card', 'Search every question and answer in your decks.', 'find'],
    ['Your trickiest cards', 'The cards you forget most, in one review.', 'cards'],
    ['Quick quizzes', 'Rounds of 10 multiple-choice questions from your cards. Runs of right answers earn more XP.', 'cards'],
    ['Blurting', 'Write everything you remember about a topic, then tick off the key points you got.', 'subjects'],
    ['Weak-spot check', 'Twelve quick questions that rate your topics for you, so you know where to start.', 'check', () => checkTopics().length >= 4],
    ['Import cards', 'Paste a set from Quizlet, Anki, a spreadsheet or your notes, check it, and add it to a topic.', 'import'],
  ]],
  ['Practise for the exam', [
    ['Exam questions', 'Timed questions in the style of the real papers, marked point by point against a mark scheme.', 'questions'],
    ['Questions to retry', 'The questions you scored under 60% on, ready for another go.', 'retry'],
    ['Command words', 'What Explain, Evaluate, Compare and the rest are asking you to do.', 'words'],
    ['Add past paper questions', 'Copy in a real question and its mark scheme; it’s timed and marked the same way.', 'questions'],
  ]],
  ['With Claude', [
    ['Make cards with Claude', 'Turn your notes, or photos of them, into flashcards to check and add.', 'import', () => document.body.classList.contains('ai')],
    ['Explain this', 'On any flashcard, a short explanation of the answer.', 'cards', () => document.body.classList.contains('ai')],
    ['Mark it with Claude', 'Claude ticks the mark scheme points your answer earns, with a reason for each.', 'questions', () => document.body.classList.contains('ai')],
  ]],
  ['See your progress', [
    ['Confidence ratings', 'Red, amber or green for every topic on your specification.', 'subjects'],
    ['XP, levels and streaks', 'XP for every kind of revision, a daily goal, and a streak with rest days you earn.', 'progress'],
    ['Badges', '22 badges to earn.', 'progress'],
    ['Revision calendar', '15 weeks of revision at a glance.', 'progress'],
    ['Weekly hours', 'Hours on each subject this week, against your target.', 'today'],
    ['Past paper scores', 'Your marks on full papers, as percentages.', 'progress'],
  ]],
  ['Make it yours', [
    ['Study buddy', 'Pip lives in the bottom corner, cheers you on and reacts to every quiz answer and flashcard. Tap Pip for a one-card quiz, what to do next, or how you’re doing, worked out from your own revision.', 'buddy'],
    ['Appearance', 'Dark mode, accent colour, heading font and text size.', 'look'],
    ['Goals', 'Your daily XP goal, weekly hours, new cards a day and focus timer length.', 'goals'],
    ['Subjects and exam boards', 'Maths, Physics, Chemistry, Biology, Geography and Psychology, for AQA, Edexcel and OCR.', 'mysubj'],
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
const KEYS_HELP = [[[['?'], ['Ctrl', 'K']], 'Open this list'], [[['Esc']], 'Close it'], [[['Enter']], 'Show a flashcard’s answer'], [[['1–4']], 'Rate a flashcard, or pick a quiz answer'], [[['N']], 'Not learned yet, in the weak-spot check'], [[['Ctrl', 'Enter']], 'Finish an exam answer']];

/* where each feature lives: a tab, or a tab and a part of it */
const AT = {
  find: () => { go('cards'); reveal($('fcFind'), $('fcFind')); },
  check: () => startCheck('mix', 'today'),
  import: () => { openImport(currentTopic()); go('subjects'); reveal($('ciBox'), $('ciText')); },
  retry: () => { go('questions'); document.querySelector('#qbSt [data-qs="retry"]')?.click(); },
  words: () => { go('questions'); reveal($('cwBox')); },
  look: () => { go('prefs'); reveal(document.querySelector('#p-prefs .look')); },
  buddy: () => buddyOn() ? summonBuddy() : AT.look(),
  account: () => openAccount(cloud.email ? 'account' : 'signin'),
  goals: () => { go('prefs'); reveal($('goalSet')?.closest('.panel')); },
  mysubj: () => { go('prefs'); reveal($('mySubj')?.closest('.panel')); },
  backup: () => { go('prefs'); reveal($('bkCopy')?.closest('.panel')); },
};

function render(q = '') {
  const t = q.toLowerCase().trim(), hit = ([a, b]) => !t || (a + ' ' + b).toLowerCase().includes(t);
  const groups = LIST().map(([g, items]) => [g, items.filter(([, , , when]) => !when || when()).filter(hit)]).filter(([, items]) => items.length);
  $('featList').innerHTML = groups.length ? groups.map(([g, items]) => `<h3>${esc(g)}</h3><ul class="feat">${items.map(([a, b, to]) => `<li>${to ? `<button type="button" data-feat="${esc(to)}"><b>${esc(a)}</b><span>${esc(b)}</span></button>` : `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`}</li>`).join('')}</ul>`).join('')
    : `<p class="empty">Nothing matches “${esc(q)}”. Try cards, exam or timetable.</p>`;
}
export function openFeatures() {
  const d = $('featSheet'); if (d.open || !KEYS.length) return;
  $('featFind').value = ''; render(); d.showModal(); $('featFind').focus();
  if ((+S.prefs.seenFeat || 0) < VERSION) { S.prefs.seenFeat = VERSION; putPrefs(); }
  $('featBtn').classList.remove('new');
}
export function renderFeatBtn() { $('featBtn').classList.toggle('new', (+S.prefs.seenFeat || 0) < VERSION); }

export function initFeatures() {
  const d = $('featSheet');
  $('featKeys').innerHTML = KEYS_HELP.map(([ks, v]) => `<div><dt>${ks.map(c => c.map(k => `<kbd>${esc(k)}</kbd>`).join(' ')).join(' or ')}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('featBtn').addEventListener('click', openFeatures);
  $('featClose').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });   // a tap on the backdrop closes it
  $('featFind').addEventListener('input', e => render(e.target.value));
  $('featFind').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('featList').querySelector('[data-feat]')?.click(); } });
  $('featList').addEventListener('click', e => {
    const b = e.target.closest('[data-feat]'); if (!b) return;
    d.close(); const to = b.dataset.feat; (AT[to] || (() => go(to)))();
  });
  /* phones: More holds the sections that don't fit in the tab bar, Settings and this list */
  const m = $('moreSheet');
  document.querySelector('.nav-more').addEventListener('click', () => m.showModal());
  $('moreClose').addEventListener('click', () => m.close());
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-go]')) m.close();
    else if (e.target.closest('[data-more-feat]')) { m.close(); openFeatures(); }
  });
  document.addEventListener('keydown', e => {
    const typing = e.target.closest?.('input,textarea,select,[contenteditable]'), k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); d.open ? d.close() : openFeatures(); }
    else if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openFeatures(); }
  });
}
