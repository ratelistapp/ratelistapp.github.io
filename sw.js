/* Rate List: बिना नेट के खुलने वाली फ़ाइल */
const C = "ratelist-v1";
const LIB = (u) => (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) || u.hostname === "cdn.sheetjs.com" || u.hostname === "cdn.jsdelivr.net";
const keep = (req, res) => { if (res && (res.ok || res.type === "opaque")) { const cp = res.clone(); caches.open(C).then((c) => c.put(req, cp)); } return res; };

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    e.respondWith((async () => {
      const old = await caches.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? await caches.match("./") : null);
      const net = fetch(req, { cache: "no-cache" }).then((r) => keep(req, r));
      if (!old) return net;
      const slow = new Promise((ok) => setTimeout(() => ok(old), 4000));
      return Promise.race([net.catch(() => old), slow]);
    })());
    return;
  }
  if (LIB(u)) e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => keep(req, r))));
});
