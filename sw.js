const CACHE_NAME = 'aktif-yasam-v1';
const ASSETS = [
  './index.html',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});

// Bildirim gönderme
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./index.html'));
});

// Push bildirimleri
self.addEventListener('push', (e) => {
  const data = e.data ? e.data.json() : { title: 'AktifYaşam', body: 'Aktivite zamanı!' };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './manifest.json',
      badge: './manifest.json',
      vibrate: [200, 100, 200]
    })
  );
});

// Günlük hatırlatıcı
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SCHEDULE_REMINDER') {
    const { time, message } = e.data;
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    const target = new Date(now);
    target.setHours(hours, minutes, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = target - now;
    setTimeout(() => {
      self.registration.showNotification('⚡ AktifYaşam Hatırlatıcı', {
        body: message || 'Bugünkü aktivitelerini tamamladın mı?',
        icon: './manifest.json',
        vibrate: [300, 100, 300, 100, 300]
      });
    }, delay);
  }
});
