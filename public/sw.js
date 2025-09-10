
const CACHE_NAME = 'sih-cache-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

self.addEventListener('sync', (event) => {
  console.log('Background sync event fired:', event.tag);
  if (event.tag === 'sync-registration' || event.tag === 'sync-emergency') {
    event.waitUntil(handleSync(event.tag));
  }
});


async function handleSync(tag) {
  const clientList = await self.clients.matchAll({
    includeUncontrolled: true,
    type: 'window',
  });

  if (clientList.length > 0) {
    const client = clientList[0];
    client.postMessage({ type: 'sync', tag: tag });
  } else {
    console.log('No clients to sync with.');
  }
}
