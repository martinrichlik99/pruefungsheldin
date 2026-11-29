// Bei jedem Update VERSION hochzählen – sonst erscheint der Update-Hinweis nicht
const VERSION = "pruefungsheldin-1";
const ASSETS = ["./", "icons/icon.svg", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(a => new Request(a, {cache: "reload"})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("pruefungsheldin-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Netz zuerst, Cache nur als Offline-Ersatz
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(antwort => {
    if(antwort.ok){
      const kopie = antwort.clone();
      e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, kopie)));
    }
    return antwort;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(treffer => treffer ?? Response.error())));
});
