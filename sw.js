/* Rotations ENAFOR — service worker : fonctionnement hors ligne */
const CACHE = "enafor-tools-web-1.1.4-r2";
const FICHIERS = [
  "./",
  "./index.html",
  "./confidentialite.html",
  "./manifest.webmanifest",
  "./icone-180.png",
  "./icone-192.png",
  "./icone-512.png",
  "./icone-maskable-512.png",
  "./icone-mono-512.png",
  "./polices.css",
  "./guides/guide-fr.html",
  "./guides/guide-en.html",
  "./guides/guide-ar.html",
  "./guides/guide-kab.html",
  "./polices/barlow-condensed-500.woff2",
  "./polices/barlow-condensed-600.woff2",
  "./polices/barlow-condensed-700.woff2",
  "./polices/ibm-plex-sans-400.woff2",
  "./polices/ibm-plex-sans-500.woff2",
  "./polices/ibm-plex-sans-600.woff2",
  "./polices/ibm-plex-mono-400.woff2",
  "./polices/ibm-plex-mono-500.woff2",
  "./polices/ibm-plex-mono-600.woff2",
  "./polices/amiri-400.woff2",
  "./polices/amiri-700.woff2",
  "./polices/noto-kufi-arabic-600.woff2",
  "./polices/noto-kufi-arabic-700.woff2",
  "./polices/ibm-plex-sans-arabic-400.woff2",
  "./polices/ibm-plex-sans-arabic-500.woff2",
  "./polices/ibm-plex-sans-arabic-600.woff2",
  "./polices/ibm-plex-sans-arabic-700.woff2",
  "./polices/noto-sans-400.woff2",
  "./polices/noto-sans-600.woff2",
  "./polices/noto-sans-700.woff2",
  "./polices/noto-sans-tifinagh-400.woff2"
];

/* addAll() echoue en bloc si un seul fichier manque : on met en cache
   un par un, pour qu'un fichier absent ne prive pas l'application
   de tout son fonctionnement hors ligne. */
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(
        FICHIERS.map((f) => c.add(f).catch(() => {}))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* La page et le manifeste sont servis depuis le cache — donc instantanés et
   disponibles hors ligne — puis rafraîchis en arriere-plan. Sans cela, une
   version déployée ne parviendrait jamais à quelqu'un qui a déjà ouvert
   l'application : le cache la servirait indéfiniment. Le reste (polices,
   icônes) ne change pas d'une version à l'autre : cache d'abord. */
function estPage(req) {
  if (req.mode === "navigate") return true;
  const u = new URL(req.url);
  return u.pathname.endsWith("/") ||
         u.pathname.endsWith("/index.html") ||
         u.pathname.endsWith("/confidentialite.html") ||
         u.pathname.endsWith("/manifest.webmanifest") ||
         u.pathname.indexOf("/guides/") !== -1;
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  if (estPage(e.request)) {
    e.respondWith(
      caches.open(CACHE).then((c) =>
        c.match(e.request).then((rep) => {
          const reseau = fetch(e.request).then((r) => {
            if (r && r.ok) c.put(e.request, r.clone()).catch(() => {});
            return r;
          }).catch(() => null);
          return rep || reseau.then((r) => r || caches.match("./index.html"));
        })
      )
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((rep) => {
      if (rep) return rep;
      return fetch(e.request).then((reseau) => {
        const copie = reseau.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copie)).catch(() => {});
        return reseau;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
