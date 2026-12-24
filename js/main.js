/* Starts the page: wires up each tab, draws everything, then connects saved data. */
import { S, onRefresh, migrateKnown, connect, setAfterReplace, refresh, watchTabs, trouble, onTrouble } from './store.js';
import { KEYS } from './course.js';
import { go, initRouter, setGate, moved } from './router.js';
import { applyCourse } from './setup.js';
import { renderWelcome, initWelcome, changing } from './views/welcome.js';
import { animateCounts } from './motion.js';
import { initPaper } from './paper.js';
import { renderHeader, renderToday, topicOpts, initToday } from './views/today.js';
import { renderSubjects, initSubjects } from './views/subjects.js';
import { initStudy } from './views/study.js';
import { initExam, lastStarted, openQuestion } from './views/exam.js';
import { initQuiz } from './views/quiz.js';
import { initPractice } from './views/practice.js';
import { initFormulae } from './views/formulae.js';
import { initMatch } from './views/match.js';
import { initMock, mockOn, resumeMock } from './views/mock.js';
import { renderHw, initHomework } from './views/homework.js';
import { renderExams, initExams } from './views/exams.js';
import { initGoals } from './views/goals.js';
import { initBeat } from './views/beat.js';
import { renderProgress, initProgress } from './views/progress.js';
import { renderPrefs, initSettings } from './views/settings.js';
import { initOptions } from './views/options.js';
import { initYears } from './views/years.js';
import { renderCloud, initCloud } from './views/cloud.js';
import { initAccount } from './views/account.js';
import { renderTimer, initFocus } from './views/focus.js';
import { renderDay, initDay } from './views/dayplan.js';
import { $, T0 } from './util.js';
import { startCloud, cloud, onCloud, configured } from './sync/cloud.js';
import { bar, unbar } from './bar.js';
import { initXP, notice } from './xp.js';
import { initAI } from './ai.js';
import { applyLook, initLook, renderLook } from './look.js';
import { renderCards, initCards } from './views/flashcards.js';
import { renderQs, initQs } from './views/questionbank.js';
import { renderPlan, initPlan } from './views/timetable.js';
import { renderCal, initCal } from './views/calendar.js';
import { initAdd } from './views/add.js';
import { initLessons } from './views/lessons.js';
import { renderPrep, initPrep } from './views/prep.js';
import { renderFeatBtn, initFeatures } from './views/features.js';
import { renderBuddy, initBuddy } from './views/buddy.js';
import { initShared } from './views/shared.js';

/* inside another site's page (js/look-boot.js): go no further */
if (document.documentElement.hasAttribute('data-framed')) {
  document.body.innerHTML = '<main class="framed"><p>Swotbook opens in a tab of its own.</p><p><a href="./" target="_blank" rel="noopener">Open Swotbook</a></p></main>';
  await new Promise(() => {});
}
onRefresh(() => { if (!KEYS.length) return; renderHeader(); renderDay(); renderToday(); renderTimer(); renderPlan(); renderCal(); renderCards(); renderQs(); renderSubjects(); renderHw(); renderExams(); renderPrep(); renderProgress(); renderPrefs(); renderLook(); applyLook(); renderFeatBtn(); renderBuddy(); topicOpts(); renderCloud(); animateCounts(); });

/* no subjects chosen yet: every tab leads to the welcome screen */
setGate(t => S.prefs.course || t === 'quiz' ? t : 'welcome');   // a friend's challenge needs nothing set up
/* restoring a backup (or the Claude copy loading saved data) can change the subjects */
setAfterReplace(async () => { await applyCourse(); renderWelcome(); if (!S.prefs.course) go('welcome'); else if (!document.getElementById('p-welcome').hidden && !changing()) go('today'); });

initPaper(); initRouter(); initWelcome(); initDay(); initToday(); initSubjects(); initStudy(); initExam(); initQuiz(); initPractice(); initFormulae(); initMatch(); initMock(); initHomework(); initExams(); initGoals(); initProgress(); initSettings(); initOptions(); initYears(); initLook(); initCloud(); initAccount(); initFocus(); initCards(); initQs(); initPlan(); initAdd(); initLessons(); initCal(); initPrep(); initFeatures();
migrateKnown();
const h0 = location.hash.slice(1);
await applyCourse();
initXP(); watchTabs();
renderWelcome();
go(moved() ? document.body.dataset.tab : h0, false);
initBuddy(); initShared(); initBeat();
/* the page was closed, or a phone dropped the tab, part way through an answer: offer the way back to it */
const at = [mockOn(), lastStarted()].filter(x => x?.open && Date.now() - x.at < 72e5).sort((a, b) => b.at - a.at)[0];
if (at) notice(at.id ? 'You were part way through a question.' : 'You were part way through a mini mock.', () => at.id ? openQuestion(at.id, at.from, true) : resumeMock('questions'), 'Carry on');
/* this browser isn't keeping your progress: say so, and what would */
function saving() {
  if (!trouble) return unbar('save');
  const out = configured && !cloud.email, acc = out ? [['Sign in', () => document.getElementById('acctBtn').click()]] : [];
  bar('save', (trouble === 'full' ? 'This device has no room left to save your progress' : 'This browser isn’t saving your progress, so it goes when you close the page. You may be in a private window') + (window.claude ? '.' : out ? '. Sign in, and it’s kept in your account instead.' : cloud.email ? ', but it’s still backing up to your account.' : '.'), acc);
}
onTrouble(saving); onCloud(saving); saving();
connect().catch(() => {});
initAI().then(() => { if (document.body.classList.contains('ai-img') && KEYS.length) refresh(); }).catch(() => {});
startCloud().catch(() => {});
/* ask the browser not to clear what's saved here when the device runs short of room. Firefox stops to ask you, so it's left out */
if (S.prefs.course && !window.claude && !navigator.userAgent.includes('Firefox/')) navigator.storage?.persist?.().catch(() => {});
/* left open: the page moves on with the time. A new day redraws everything. Later the same day it's only Today, as its
   greeting, lessons and recap go by the clock (every half hour, and never while you've got a list open in it) */
const half = () => Math.floor(Date.now() / 18e5);
let shown = T0(), part = half();
const moveOn = () => {
  if (document.hidden || shown === T0() && (part === half() || !KEYS.length || document.activeElement?.matches('#dayPlan select'))) return;
  part = half();
  if (shown === T0()) { renderDay(); renderToday(); } else { shown = T0(); $('sDate').value = shown; refresh(); }
};
document.addEventListener('visibilitychange', moveOn); addEventListener('focus', moveOn); setInterval(moveOn, 60000);
/* a sign-in link opened in a tab that was already showing the site: reload so it can be read */
window.addEventListener('hashchange', () => { if (/access_token=|error_description=/.test(location.hash)) location.reload(); });

/* keep the site's files on the device so it opens at once, and with no internet (sw.js). When a new version has
   finished downloading: if you've only just opened the site it reloads straight into it, otherwise it offers to */
if ('serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const sw = navigator.serviceWorker, had = !!sw.controller;
  let touched = false, done = false, checked = Date.now();
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(ev, () => { touched = true; }, {once:true, passive:true, capture:true});
  sw.register('sw.js').then(reg => {
    /* an app left open on a phone for days still hears about new versions */
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - checked > 36e5) { checked = Date.now(); reg.update().catch(() => {}); } });
  }).catch(() => {});
  sw.addEventListener('controllerchange', () => {
    if (!had || done) return;   // the very first visit: nothing to update
    done = true;
    if (!touched) location.reload(); else notice('There’s a new version of Swotbook.', () => location.reload(), 'Update');
  });
}
