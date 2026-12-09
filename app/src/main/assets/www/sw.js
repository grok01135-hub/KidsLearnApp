/* Offline cache for the browser / iOS home-screen install (the Android app does not use this). */
const CACHE = "playlearn-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "css/style.css", "js/data.js", "js/core.js",
  "js/screens1.js", "js/screens2.js", "js/main.js", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
