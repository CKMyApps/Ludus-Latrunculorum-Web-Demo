// CK My Apps – Ludus-Latrunculorum-Web-Demo: public, static, offline game assets only.
const PREFIX = "ckmyapps-pwa-ludus-latrunculorum-web-demo-";
const CACHE = PREFIX + "v1";
const BASE = self.registration.scope;
const FILES = [
  "./",
  "./app.js",
  "./engine.js",
  "./icons/apple-touch-icon.png",
  "./icons/eagle.png",
  "./icons/favicon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./style.css"
];
const ALLOW = new Set(FILES.map(path => new URL(path, BASE).href));

self.addEventListener("install", event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll([...ALLOW].map(url =>
    new Request(url, {cache:"reload", credentials:"omit"})
  ))).then(() => self.skipWaiting())
));
self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(PREFIX) && /^v\d+$/.test(key.slice(PREFIX.length)) && key !== CACHE
  ).map(key => caches.delete(key)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", event => {
  const req = event.request;
  // Never handle APIs, analytics, PayPal, query-bearing URLs, POSTs, other
  // CK My Apps games, or anything beyond the explicit public shell.
  if (req.method !== "GET" || !ALLOW.has(req.url) || req.headers.has("Authorization") || req.headers.has("Range")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req, {cache:"no-cache", credentials:"omit"});
      if (response.ok && response.type !== "opaque" && !response.redirected) {
        try { await cache.put(req, response.clone()); } catch {}
      }
      return response;
    } catch (error) {
      const saved = await cache.match(req);
      if (saved) return saved;
      throw error;
    }
  })());
});
