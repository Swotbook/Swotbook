/* The site was at /Swotbook/ for a short while, and phones that opened it there kept a copy of the app. This takes
   that copy's place and steps aside, so the page here (which sends you to the new address) can open. Progress isn't
   touched: it belongs to swotbook.github.io as a whole, so the new address already has it. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(() => self.registration.unregister())));
