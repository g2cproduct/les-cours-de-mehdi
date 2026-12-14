// Service worker : l'appli s'ouvre sans réseau.
// - Le contenu (contenu/*.json) : on prend la version en ligne si possible, sinon celle gardée.
//   Ainsi, une modification des réglages arrive dès que le téléphone a du réseau.
// - Le reste (pages, styles, code, police, icônes) : on sert la version gardée tout de suite,
//   et on la met à jour en arrière-plan pour la prochaine ouverture.
const CACHE = "en-route-v5";
const FICHIERS = [
  "./", "index.html", "manifest.webmanifest",
  "css/tokens.css", "css/app.css",
  "js/app.js", "js/donnees.js", "js/progression.js", "js/doux.js", "js/voix.js", "js/lu.js", "js/texte.js", "js/icones.js", "js/lire.js", "js/carte.js", "js/decors.js", "js/sections.js",
  "fonts/atkinson-400.woff2", "fonts/atkinson-700.woff2",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png",
  "contenu/reglages.json", "contenu/mots.json", "contenu/sujets.json", "contenu/phrases.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((cles) => Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const estContenu = new URL(req.url).pathname.includes("/contenu/");
  e.respondWith(estContenu ? reseauDabord(req) : cacheDabord(req, e));
});

async function reseauDabord(req) {
  const cache = await caches.open(CACHE);
  try {
    // Au plus 4 secondes d'attente : avec un mauvais réseau, on ouvre avec la version gardée.
    const rep = await fetch(req, { cache: "no-cache", signal: AbortSignal.timeout?.(4000) });
    if (rep.ok) cache.put(req, rep.clone());
    return rep;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) ?? Response.error();
  }
}

async function cacheDabord(req, e) {
  const cache = await caches.open(CACHE);
  const garde = await cache.match(req, { ignoreSearch: true });
  const enLigne = fetch(req).then((rep) => { if (rep.ok) cache.put(req, rep.clone()); return rep; });
  if (garde) { e.waitUntil(enLigne.catch(() => {})); return garde; }
  try { return await enLigne; }
  catch { return req.mode === "navigate" ? (await cache.match("index.html")) ?? Response.error() : Response.error(); }
}
