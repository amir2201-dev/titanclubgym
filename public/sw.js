// Service worker minimal : il rend le site installable comme une app.
// Il ne garde rien en mémoire : chaque page vient toujours du réseau, donc toujours à jour.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
