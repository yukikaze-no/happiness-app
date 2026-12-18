// 幸福度管理 PWA Service Worker（プロトタイプ）
// 方針: アプリ本体はキャッシュ優先でオフライン起動可能に。
// 将来の実データAPIはネットワーク優先にし、古い健康データを表示しない。
const CACHE = "kofukudo-proto-v1";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // 将来のAPI（/api/ 配下）はネットワーク優先。失敗時はキャッシュに落とさずエラーにする
  if (url.pathname.includes("/api/")) {
    e.respondWith(fetch(e.request));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }))
  );
});
