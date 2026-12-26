// Gjør at appen åpner uten nett. Viser den lagrede versjonen med en gang og
// henter en ny i bakgrunnen, så endringer kommer neste gang appen åpnes.
const LAGER = 'birken-app-v1';
const FILER = [
  './', 'manifest.webmanifest',
  'fonter/barlow-400.woff2', 'fonter/barlow-500.woff2', 'fonter/barlow-600.woff2',
  'fonter/barlow-condensed-600.woff2', 'fonter/barlow-condensed-700.woff2',
  'ikoner/ikon-180.png', 'ikoner/ikon-192.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER)
    .then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(navn => Promise.all(navn.filter(n => n.startsWith('birken-app-') && n !== LAGER).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const nokkel = request.mode === 'navigate' ? self.registration.scope : request.url;
  e.respondWith(caches.open(LAGER).then(async lager => {
    const lagret = await lager.match(nokkel);
    const fersk = fetch(nokkel, { cache: 'no-cache' }).then(async svar => {
      if (svar.ok) await lager.put(nokkel, svar.clone());
      return svar;
    });
    if (!lagret) return fersk;
    e.waitUntil(fersk.catch(() => {}));
    return lagret;
  }));
});
