// Format: JJJJMMTT.Laufnummer (bei weiteren Änderungen am selben Tag erhöhen).
const VERSION = "20261219.7";
const CACHE_PREFIX = "klapsentouren-cache-";
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/expenses.js",
  "./js/recurrence.js",
  "./js/lokale.js",
  "./js/recipes.js",
  "./js/seasonal-effects.js",
];

const OPTIONAL_ASSETS = [
  "./README.md",
  "./images/stauder.webp",
  "./logo.png",
  "./favicon.ico",
  "./favicon-32x32.png",
  "./apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./avatars/Daniel.webp",
  "./avatars/Daniela.webp",
  "./avatars/Peter.webp",
  "./avatars/Simone.webp",
  "./avatars/Tanja.webp",
  "./avatars/Thorsten.webp",
  "./images/rezepte/Backen.webp",
  "./images/rezepte/Beilagen.webp",
  "./images/rezepte/Brot.webp",
  "./images/rezepte/Burger.webp",
  "./images/rezepte/Cocktails.webp",
  "./images/rezepte/Dessert.webp",
  "./images/rezepte/Dips.webp",
  "./images/rezepte/Dutch.webp",
  "./images/rezepte/Fisch.webp",
  "./images/rezepte/Fleisch.webp",
  "./images/rezepte/Salat.webp",
  "./images/rezepte/Saucen.webp",
  "./images/rezepte/Snack.webp",
  "./images/rezepte/Steak.webp",
  "./images/rezepte/Suppe.webp",
  "https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[SW] Pre-caching core assets...");
        // Lokale Dateien beim Anlegen einer neuen Cache-Version frisch laden.
        const freshRequest = (url) =>
          url.startsWith("./") ? new Request(url, { cache: "reload" }) : url;
        return cache.addAll(CORE_ASSETS.map(freshRequest)).then(() =>
          Promise.all(OPTIONAL_ASSETS.map((url) =>
            cache.add(freshRequest(url)).catch((err) => {
              console.warn("[SW] Optional asset could not be pre-cached:", url, err);
            }),
          )),
        );
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) {
              console.log("[SW] Deleting old cache:", key);
              return caches.delete(key);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Exclude Firebase Firestore network and googleapis requests from cache
  if (
    url.hostname.includes("firestore.googleapis.com") ||
    url.hostname.includes("firebase") ||
    url.hostname.includes("identitytoolkit") ||
    url.hostname.includes("securetoken")
  ) {
    return;
  }

  // Network-First strategy for app assets (HTML, JS, CSS, PNG, WEBP, JSON) so updates are always immediate
  if (
    event.request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".webp") ||
    url.pathname.endsWith(".json")
  ) {
    event.respondWith(
      fetch(event.request, url.origin === self.location.origin ? { cache: "no-cache" } : undefined)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request)),
    );
    return;
  }

  // Cache-First with Network Fallback for external CDN scripts / fonts
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches
          .open(CACHE_NAME)
          .then((cache) => cache.put(event.request, responseToCache));
        return networkResponse;
      });
    }),
  );
});

// Web Push Event Handling (Server-seitige Hintergrund-Mitteilungen)
self.addEventListener("push", (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { body: event.data.text() };
    }
  }

  const title = data.title || "Klapsentouren 📅";
  const options = {
    body: data.body || "Es gibt Neuigkeiten in deiner Tour-Gruppe!",
    icon: data.icon || "logo.png",
    badge: data.badge || "icons/icon-192.png",
    vibrate: data.vibrate || [200, 100, 200],
    tag: data.tag || "klapsencal-notification",
    renotify: true,
    actions: Array.isArray(data.actions) ? data.actions : [],
    data: {
      url: data.url || "./index.html",
      mapsQuery: data.mapsQuery || "",
      actionType: data.actionType || "",
      dateOfArrival: Date.now(),
      primaryKey: data.id || "1",
    },
  };

  if (data.image) {
    options.image = data.image;
  }

  event.waitUntil(self.registration.showNotification(title, options));
});

// Notification Click & Action Buttons Handling
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  let targetUrl = notifData.url || "./index.html";

  // Spezielle Aktionsbuttons
  if (event.action === "open_maps" && notifData.mapsQuery) {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(notifData.mapsQuery)}`;
    event.waitUntil(clients.openWindow(mapsUrl));
    return;
  }

  if (event.action === "open_event") {
    targetUrl = "./index.html#termine";
  } else if (event.action === "prost") {
    targetUrl = "./index.html#stauder?prost=1";
  } else if (event.action === "open_stauder") {
    targetUrl = "./index.html#stauder";
  } else if (event.action === "open_kasse") {
    targetUrl = "./index.html#kasse";
  } else if (event.action === "open_tasks") {
    targetUrl = "./index.html#aufgaben";
  }

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes("index.html") && "focus" in client) {
            return client.navigate(targetUrl).then((navigatedClient) =>
              navigatedClient ? navigatedClient.focus() : clients.openWindow(targetUrl),
            );
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      }),
  );
});
