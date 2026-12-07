const CACHE = "suivi-ENQ-POR-N1-01-V1";
const ASSETS = ["./", "./index.html", "./manifest.json", "../icons/icon-192.png", "../icons/icon-512.png"];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Réseau d'abord : si une connexion est disponible, l'agent voit toujours
  // la dernière version publiée dès qu'il ouvre l'application. Le cache ne
  // sert que de secours quand il n'y a pas de réseau (ou qu'il est coupé).
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((resp) => {
      if (resp && resp.status === 200) {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return resp;
    }).catch(() => caches.match(e.request))
  );
});
