/* AquaTerra World service worker.
 * Pages: network first, so residents always get the live world; an offline
 * page only when there is no connection. Hashed build files (/assets/*) are
 * immutable, so they are cached on first use. Game data and APIs are never
 * cached: the world must show real, current state. */
const VERSION = "aq-sw-3";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll([OFFLINE, "/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.open(VERSION).then((c) =>
        c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; })),
      ),
    );
  }
});

/* Browser push (server/push/webpush.sql): the server sends an empty push; the text waits in the
 * resident's inbox on the server, read here by this browser's own subscription endpoint. */
const PUSH_ENDPOINT = "https://n8n.aibyteconsult.com/webhook/aquaterra-push";

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    let items = [];
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        const res = await fetch(PUSH_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify({ action: "push_inbox", token: sub.endpoint }),
        });
        const j = await res.json();
        if (j && Array.isArray(j.items)) items = j.items;
      }
    } catch (e) {
      items = [];
    }
    // A push must always show something (browsers require it).
    if (!items.length) items = [{ id: 0, title: "AquaTerra World", body: "Something new is happening in the world.", path: "/world" }];
    await Promise.all(items.map((m) => self.registration.showNotification(String(m.title || "AquaTerra World"), {
      body: String(m.body || ""),
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "aq-" + m.id,
      data: { path: typeof m.path === "string" && m.path.startsWith("/") ? m.path : "/world" },
    })));
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.path) || "/world", self.location.origin).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (new URL(c.url).origin === self.location.origin && "focus" in c) {
        await c.focus();
        if ("navigate" in c) await c.navigate(url).catch(() => undefined);
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
