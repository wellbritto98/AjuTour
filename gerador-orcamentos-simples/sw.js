/* PWA offline cache (cache-first, versionado) */
const CACHE_VERSION = "gos-v1";
const CACHE_NAME = `gos-cache-${CACHE_VERSION}`;

const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./src/app.js",
  "./src/router.js",
  "./src/storage.js",
  "./src/utils.js",
  "./src/calcs.js",
  "./src/pdf.js",
  "./src/ui.js",
  "./assets/vendor/jspdf.umd.min.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const res = await fetch(request);
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, res.clone());
        return res;
      } catch (e) {
        // fallback mínimo
        return cached || new Response("Offline", { status: 503, statusText: "Offline" });
      }
    })()
  );
});

