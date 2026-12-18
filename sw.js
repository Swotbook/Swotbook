/* Keeps the site's own files on the device so the dashboard opens with no internet.
   Online: always fetch the latest file and update the copy. Offline: use the copy.
   Requests to Supabase (your data) are never cached here. */
const CACHE = 'revision-v31';
const FILES = [
  './', 'index.html', 'css/style.css',
  'js/main.js', 'js/util.js', 'js/boards.js', 'js/course.js', 'js/setup.js', 'js/store.js', 'js/srs.js', 'js/derive.js', 'js/router.js', 'js/motion.js', 'js/pip.js', 'js/sound.js', 'js/paper.js', 'js/config.js',
  'js/data/cards-maths.js', 'js/data/cards-physics.js', 'js/data/cards-geography.js', 'js/data/cards-chemistry.js',
  'js/data/cards-biology.js', 'js/data/cards-psychology.js', 'js/data/specs.js',
  'js/questions.js', 'js/data/questions-maths.js', 'js/data/questions-physics.js', 'js/data/questions-geography.js',
  'js/data/questions-chemistry.js', 'js/data/questions-biology.js', 'js/data/questions-psychology.js',
  'js/sync/items.js', 'js/sync/cloud.js', 'js/views/account.js',
  'js/views/today.js', 'js/views/subjects.js', 'js/views/study.js', 'js/views/homework.js', 'js/views/importer.js',
  'js/views/exams.js', 'js/views/progress.js', 'js/views/settings.js', 'js/views/cloud.js', 'js/views/welcome.js', 'js/views/exam.js', 'js/views/focus.js', 'js/views/quiz.js', 'js/xp.js', 'js/parsecards.js', 'js/ai.js', 'js/look.js', 'js/look-boot.js', 'js/views/flashcards.js', 'js/views/maker.js', 'js/ocr.js', 'js/views/questionbank.js', 'js/views/timetable.js', 'js/views/calendar.js', 'js/events.js', 'js/views/features.js', 'js/views/buddy.js',
  'img/icon.svg', 'img/apple-touch-icon.png', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-maskable.png', 'manifest.json'
];
/* other sites whose files are worth keeping: the pinned Supabase library and the fonts */
const KEEP = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
  else if (KEEP.includes(url.hostname)) e.respondWith(cacheFirst(req));
});
async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 5000))]);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, {ignoreSearch:true}) || (req.mode === 'navigate' && await cache.match('index.html'));
    if (hit) return hit;
    throw err;
  }
}
async function cacheFirst(req) {
  const cache = await caches.open(CACHE), hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}
