// =====================================================================
// Service Worker اختصاصی وب‌اپ «ذهن‌یار» برای اجرای آفلاین و تاب‌آوری در قطعی اینترنت
// این فایل را دقیقاً کنار index.html در مخزن گیت‌هاب قرار دهید
// =====================================================================

const CACHE_NAME = 'zehnyar-offline-v1';
const CORE_ASSETS = ['./', './index.html'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// استراتژی Network-First برای فایل‌های اپ؛ درخواست‌های API سرور Supabase کش نمی‌شوند
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url || '';
  if (url.includes('supabase.co')) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached => cached || caches.match('./index.html'))
      )
  );
});
