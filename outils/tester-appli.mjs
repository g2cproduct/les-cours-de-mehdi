// Test de bout en bout de l'appli, au format iPhone : node outils/tester-appli.mjs [dossier-captures]
// Lance un petit serveur local, puis vérifie les parcours principaux, le hors-ligne et l'effet des réglages.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const CAPTURES = process.argv[2];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
// Servi sous /les-cours-de-mehdi/, comme sur GitHub Pages.
const serveur = createServer(async (req, res) => {
  const chemin = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/les-cours-de-mehdi\//, "/");
  const f = normalize(join(RACINE, chemin.endsWith("/") ? chemin + "index.html" : chemin));
  if (!f.startsWith(RACINE)) return res.writeHead(403).end();
  try { res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(await readFile(f)); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const URL_APPLI = `http://localhost:${serveur.address().port}/les-cours-de-mehdi/`;

const navigateur = await chromium.launch();
let echecs = 0;
const verifier = (ok, msg) => { console.log(`${ok ? "✔" : "✘"} ${msg}`); if (!ok) echecs++; };
async function nouvellePage({ reglages, progression } = {}) {
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (reglages) await ctx.route("**/contenu/reglages.json", async (r) => {
    const base = JSON.parse(await readFile(join(RACINE, "contenu/reglages.json"), "utf8"));
    r.fulfill({ json: reglages(base) });
  });
  if (progression) await ctx.addInitScript((p) => localStorage.setItem("lcm.progression", JSON.stringify(p)), progression);
  const page = await ctx.newPage();
  page.erreurs = [];
  page.on("pageerror", (e) => page.erreurs.push(e.message));
  page.on("console", (m) => m.type() === "error" && page.erreurs.push(m.text()));
  return { ctx, page };
}
const capture = async (page, nom) => { if (!CAPTURES) return; await page.waitForTimeout(400); await page.screenshot({ path: `${CAPTURES}/${nom}.png` }); };
const titre = (page) => page.locator("h1").innerText();
const cliquer = (page, texte) => page.getByRole("button", { name: texte, exact: true }).click();

// 1. Premier lancement, séance complète
{
  const { ctx, page } = await nouvellePage();
  await page.goto(URL_APPLI);
  await page.waitForSelector(".carte");
  await page.evaluate(() => document.fonts.ready);
  verifier((await titre(page)).includes("Prêt à prendre la route"), "accueil au premier lancement");
  await capture(page, "1-accueil");
  await cliquer(page, "C'est parti");
  verifier((await titre(page)) === "On fait quoi ?", "menu avec Lire, Écrire, Ma progression");
  await capture(page, "2-menu");
  await cliquer(page, "Lire");
  verifier((await page.locator(".tag").innerText()).includes("exercice 1 sur 6"), "séance de 6 exercices (réglage par défaut)");
  await capture(page, "3-exercice");
  for (let i = 0; i < 5; i++) await cliquer(page, "Suivant");
  await cliquer(page, "Terminer");
  verifier((await page.locator(".gros-km").innerText()).replace(/\s/g, "") === "+80km", "fin de séance : +80 km (6 × 10 + 20)");
  await capture(page, "4-fin");
  await cliquer(page, "Pause");
  await cliquer(page, "Retour à l'accueil");
  verifier((await page.locator(".km").innerText()).includes("80"), "accueil : 80 km enregistrés");
  await page.reload(); await page.waitForSelector(".carte");
  verifier((await page.locator(".km").innerText()).includes("80"), "progression gardée après rechargement");
  await capture(page, "5-accueil-apres");

  // Hors ligne
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForSelector(".carte"); // la page est maintenant contrôlée par le service worker
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector(".carte", { timeout: 8000 }).catch(() => {});
  verifier(await page.locator(".carte").isVisible(), "s'ouvre hors ligne");
  await cliquer(page, "C'est parti"); await cliquer(page, "Lire");
  verifier((await page.locator(".grand").count()) === 1, "une séance marche hors ligne");
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}

// 2. Un changement dans reglages.json change le comportement
{
  const { ctx, page } = await nouvellePage({ reglages: (r) => ({ ...r, seance: { exercices: 3 }, kilometres: { parExercice: 5, parSeance: 0 } }) });
  await page.goto(URL_APPLI); await page.waitForSelector(".carte");
  await cliquer(page, "C'est parti"); await cliquer(page, "Lire");
  verifier((await page.locator(".tag").innerText()).includes("exercice 1 sur 3"), "réglage : 3 exercices par séance");
  await cliquer(page, "Suivant"); await cliquer(page, "Suivant"); await cliquer(page, "Terminer");
  verifier((await page.locator(".gros-km").innerText()).replace(/\s/g, "") === "+15km", "réglage : 5 km par exercice, 0 par séance");
  await ctx.close();
}

// 3. Messages doux
{
  const { ctx, page } = await nouvellePage();
  await page.goto(URL_APPLI + "?heure=23"); await page.waitForSelector("h1");
  verifier((await titre(page)) === "Il est tard.", "message doux du soir à l'ouverture (après 22 h)");
  await capture(page, "6-doux-soir");
  await cliquer(page, "Encore un peu");
  verifier(await page.locator(".carte").isVisible(), "on peut continuer : jamais bloquant");
  await page.reload(); await page.waitForSelector("h1");
  verifier((await titre(page)) !== "Il est tard.", "le message du soir ne s'affiche qu'une fois");
  await ctx.close();
}
{
  const { ctx, page } = await nouvellePage({ reglages: (r) => ({ ...r, messagesDoux: { minutesParJour: 20, heureDuSoir: 23 } }) });
  await page.goto(URL_APPLI + "?heure=22&minutes=25"); await page.waitForSelector(".carte");
  verifier((await titre(page)) !== "Il est tard.", "réglage : heure du soir passée à 23 h, rien à 22 h");
  await cliquer(page, "C'est parti"); await cliquer(page, "Lire");
  verifier((await titre(page)).includes("bien roulé"), "message doux après 20 minutes dans la journée");
  await capture(page, "7-doux-duree");
  await cliquer(page, "Encore un peu");
  verifier((await page.locator(".tag").innerText()).includes("exercice 1"), "après le message, la séance démarre");
  await ctx.close();
}

// 4. Fin d'un voyage et voyage suivant
{
  const { ctx, page } = await nouvellePage({ progression: { version: 1, km: 900, seances: 11, motsVus: [], jours: {}, doux: {} } });
  await page.goto(URL_APPLI); await page.waitForSelector(".carte");
  await cliquer(page, "C'est parti"); await cliquer(page, "Lire");
  for (let i = 0; i < 5; i++) await cliquer(page, "Suivant");
  await cliquer(page, "Terminer");
  const msg = await page.locator(".texte").innerText();
  verifier(msg.includes("Marrakech") && msg.includes("Voyage terminé"), `fin du voyage 1 : « ${msg} »`);
  await capture(page, "8-voyage-fini");
  await cliquer(page, "Pause"); await cliquer(page, "Retour à l'accueil");
  verifier((await page.locator(".carte .petit").innerText()).includes("Tanger"), "l'accueil passe au voyage 2");
  await cliquer(page, "C'est parti"); await cliquer(page, "Ma progression");
  const statuts = await page.locator(".voyage").evaluateAll((l) => l.map((e) => e.className));
  verifier(statuts.join() === "voyage termine,voyage en-cours,voyage verrouille", `voyages : ${statuts.join(" / ")}`);
  await capture(page, "9-voyages");
  await ctx.close();
}

await navigateur.close();
serveur.close();
console.log(echecs ? `\n${echecs} vérification(s) en échec.` : "\nTout est bon.");
process.exit(echecs ? 1 : 0);
