/* Starts the page: wires up each tab, draws everything, then connects saved data. */
import { S, onRefresh, migrateKnown, connect, setAfterReplace, refresh } from './store.js';
import { KEYS } from './course.js';
import { go, initRouter, setGate } from './router.js';
import { applyCourse } from './setup.js';
import { renderWelcome, initWelcome } from './views/welcome.js';
import { animateCounts } from './motion.js';
import { initPaper } from './paper.js';
import { renderHeader, renderToday, topicOpts, initToday } from './views/today.js';
import { renderSubjects, initSubjects } from './views/subjects.js';
import { initStudy } from './views/study.js';
import { initExam } from './views/exam.js';
import { initQuiz } from './views/quiz.js';
import { renderHw, initHomework } from './views/homework.js';
import { renderExams, initExams } from './views/exams.js';
import { renderProgress, initProgress } from './views/progress.js';
import { renderPrefs, initSettings } from './views/settings.js';
import { renderCloud, initCloud } from './views/cloud.js';
import { initAccount } from './views/account.js';
import { renderNext, initFocus } from './views/focus.js';
import { startCloud } from './sync/cloud.js';
import { initXP } from './xp.js';
import { initAI } from './ai.js';
import { applyLook, initLook, renderLook } from './look.js';
import { renderCards, initCards } from './views/flashcards.js';
import { renderQs, initQs } from './views/questionbank.js';
import { renderPlan, initPlan } from './views/timetable.js';
import { renderCal, initCal } from './views/calendar.js';
import { renderFeatBtn, initFeatures } from './views/features.js';
import { renderBuddy, initBuddy } from './views/buddy.js';

onRefresh(() => { if (!KEYS.length) return; renderHeader(); renderToday(); renderNext(); renderPlan(); renderCal(); renderCards(); renderQs(); renderSubjects(); renderHw(); renderExams(); renderProgress(); renderPrefs(); renderLook(); applyLook(); renderFeatBtn(); renderBuddy(); topicOpts(); renderCloud(); animateCounts(); });

/* no subjects chosen yet: every tab leads to the welcome screen */
setGate(t => S.prefs.course ? t : 'welcome');
/* restoring a backup (or the Claude copy loading saved data) can change the subjects */
setAfterReplace(async () => { await applyCourse(); renderWelcome(); if (!S.prefs.course) go('welcome'); else if (!document.getElementById('p-welcome').hidden) go('today'); });

initPaper(); initRouter(); initWelcome(); initToday(); initSubjects(); initStudy(); initExam(); initQuiz(); initHomework(); initExams(); initProgress(); initSettings(); initLook(); initCloud(); initAccount(); initFocus(); initCards(); initQs(); initPlan(); initCal(); initFeatures();
migrateKnown();
const h0 = location.hash.slice(1);
await applyCourse();
initXP();
renderWelcome();
go(h0, false);
initBuddy();
connect().catch(() => {});
initAI().then(() => { if (document.body.classList.contains('ai-img') && KEYS.length) refresh(); }).catch(() => {});
startCloud().catch(() => {});
/* a sign-in link opened in a tab that was already showing the site: reload so it can be read */
window.addEventListener('hashchange', () => { if (/access_token=|error_description=/.test(location.hash)) location.reload(); });

/* keep the site's files on the device so it opens with no internet */
if ('serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
