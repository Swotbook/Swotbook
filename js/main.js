/* Starts the page: wires up each tab, draws everything, then connects saved data. */
import { onRefresh, refresh, migrateKnown, connect } from './store.js';
import { go, initRouter } from './router.js';
import { animateCounts } from './motion.js';
import { renderHeader, renderToday, topicOpts, initToday } from './views/today.js';
import { renderSubjects, initSubjects } from './views/subjects.js';
import { initStudy } from './views/study.js';
import { renderHw, initHomework } from './views/homework.js';
import { renderExams, initExams } from './views/exams.js';
import { renderProgress, initProgress } from './views/progress.js';
import { renderPrefs, initSettings } from './views/settings.js';
import { renderCloud, initCloud } from './views/cloud.js';
import { startCloud } from './sync/cloud.js';

onRefresh(() => { renderHeader(); renderToday(); renderSubjects(); renderHw(); renderExams(); renderProgress(); renderPrefs(); topicOpts(); renderCloud(); animateCounts(); });

initRouter(); initToday(); initSubjects(); initStudy(); initHomework(); initExams(); initProgress(); initSettings(); initCloud();
migrateKnown();
const h0 = location.hash.slice(1);
refresh();
go(h0, false);
connect().catch(() => {});
startCloud().catch(() => {});
/* a sign-in link opened in a tab that was already showing the site: reload so it can be read */
window.addEventListener('hashchange', () => { if (/access_token=|error_description=/.test(location.hash)) location.reload(); });

/* keep the site's files on the device so it opens with no internet */
if ('serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
