/* Keeps the site's own files on the device, so it opens at once and works with no internet.
   Each release is one complete set of files: a new one downloads in the background, and only replaces the old one
   when every file has arrived, so you never get a mix of two versions. Change CACHE with every release.
   Requests to Supabase (your data) are never cached here. */
const CACHE = 'revision-v46', LIBS = 'swotbook-libs';
const FILES = [
  './', 'index.html', 'css/style.css', 'Swotbook/',
  'js/main.js', 'js/util.js', 'js/local.js', 'js/merge.js', 'js/clean.js', 'js/bar.js', 'js/boards.js', 'js/course.js', 'js/setup.js', 'js/store.js', 'js/srs.js', 'js/derive.js', 'js/router.js', 'js/motion.js', 'js/pip.js', 'js/sound.js', 'js/paper.js', 'js/config.js',
  'js/data/cards-maths.js', 'js/data/cards-physics.js', 'js/data/cards-geography.js', 'js/data/cards-chemistry.js',
  'js/data/cards-biology.js', 'js/data/cards-psychology.js', 'js/data/specs.js',
  'js/wrong.js', 'js/data/wrong-physics.js', 'js/data/wrong-geography.js', 'js/data/wrong-chemistry.js', 'js/data/wrong-biology.js', 'js/data/wrong-psychology.js', 'js/data/lend-questions.js',
  'js/calc.js', 'js/gen.js', 'js/practice.js', 'js/views/practice.js', 'js/data/practice-maths.js', 'js/data/practice-physics.js', 'js/data/practice-chemistry.js', 'js/data/practice-biology.js', 'js/data/formulae.js', 'js/views/formulae.js',
  'js/maths.js', 'js/typed.js', 'js/questions.js', 'js/papers.js', 'js/prep.js', 'js/data/questions-maths.js', 'js/data/questions-physics.js', 'js/data/questions-geography.js',
  'js/data/questions-chemistry.js', 'js/data/questions-biology.js', 'js/data/questions-psychology.js',
  'js/sync/items.js', 'js/sync/cloud.js', 'js/lib/supabase.js', 'js/views/account.js',
  'js/views/today.js', 'js/views/dayplan.js', 'js/views/subjects.js', 'js/views/study.js', 'js/views/homework.js', 'js/views/lookback.js', 'js/share.js', 'js/views/shared.js', 'js/views/importer.js', 'js/views/lessons.js',
  'js/journey.js', 'js/views/goals.js', 'js/views/exams.js', 'js/views/prep.js', 'js/views/add.js', 'js/views/filldates.js', 'js/views/progress.js', 'js/views/settings.js', 'js/views/cloud.js', 'js/views/welcome.js', 'js/views/exam.js', 'js/views/focus.js', 'js/views/quiz.js', 'js/views/beat.js', 'js/views/match.js', 'js/views/mock.js', 'js/views/options.js', 'js/views/years.js', 'js/xp.js', 'js/parsecards.js', 'js/decks.js', 'js/notes.js', 'js/ai.js', 'js/look.js', 'js/look-boot.js', 'js/views/flashcards.js', 'js/views/deckpage.js', 'js/views/maker.js', 'js/views/video.js', 'js/ocr.js', 'js/tidyphoto.js', 'js/readpdf.js', 'js/files.js', 'js/whichdeck.js', 'js/layout.js', 'js/lessons.js', 'js/examdates.js', 'js/views/questionbank.js', 'js/views/papers.js', 'js/views/timetable.js', 'js/views/calendar.js', 'js/events.js', 'js/views/features.js', 'js/views/buddy.js',
  'js/pet/shape.js', 'js/pet/gl.js', 'js/pet/puppet.js', 'js/pet/models.js', 'js/pet/colours.js', 'js/pet/kit.js', 'js/pet/walk.js',
  'img/logo.png', 'img/apple-touch-icon.png', 'img/icon-192.png', 'manifest.json'
];
/* other sites whose files are worth keeping: the fonts, and the pinned readers for PDFs and photos */
const KEEP = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(own(req));
  else if (KEEP.includes(url.hostname)) e.respondWith(lib(req));
});
/* the site's own files: this release's copy; anything not in it comes from the network */
async function own(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, {ignoreSearch:true});
  if (hit) return hit;
  try { return await fetch(req); }
  catch (err) { const home = req.mode === 'navigate' && await cache.match('index.html'); if (home) return home; throw err; }
}
/* pinned files from other sites: kept between releases */
async function lib(req) {
  const cache = await caches.open(LIBS), hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}
