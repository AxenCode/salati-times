/* Service Worker: تخزين الملفات محليًا ليعمل الموقع بدون إنترنت */
const CACHE = "salati-v8";
const ASSETS = ["./", "index.html", "style.css", "app.js", "manifest.json", "icon.svg"];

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

/* الملفات المحلية: الكاش أولًا ثم الشبكة. الباقي (الخطوط): شبكة مع احتياط الكاش */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.url.endsWith(".mobileconfig")) return; /* ملف التعريف من الشبكة مباشرة */
  const same = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (same && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match("index.html")))
  );
});

/* عند الضغط على الإشعار: افتح الموقع أو ركّز عليه */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) if ("focus" in c) return c.focus();
      return clients.openWindow("./");
    })
  );
});
