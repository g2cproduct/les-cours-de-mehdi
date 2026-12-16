// Test de bout en bout de l'appli, au format iPhone : node outils/tester-appli.mjs [dossier-captures]
// Lance un petit serveur local, puis vérifie les parcours principaux, le hors-ligne et l'effet des réglages.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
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
const titre = async (page) => (await page.locator("h1").innerText()).replace(/[\u00A0\u202F]/g, " ");
const cliquer = (page, texte) => page.getByRole("button", { name: texte, exact: true }).click();
const exercice = (page) => page.evaluate(() => { const x = window.__lcm.exercice(); const Q = x.questions[x.q];
  return { niveau: x.niveau, type: x.type, id: x.id, facile: x.facile, bonne: Q.bonne, essais: x.essais, n: Q.choix.length, nq: x.questions.length, etat: x.etat }; });
// Répond à l'exercice en cours, toutes ses questions : "bien" (du premier coup), "indice" (au 2e essai) ou "reponse" (réponse montrée).
async function repondre(page, mode = "bien") {
  for (;;) {
    const e = await exercice(page);
    const autres = [...Array(e.n).keys()].filter((i) => i !== e.bonne);
    const essais = { bien: [e.bonne], indice: [autres[0], e.bonne], reponse: [autres[0], autres[1] ?? e.bonne] }[mode];
    for (const i of essais) { await page.locator(".choix-btn").nth(i).click(); await cliquer(page, "Valider"); }
    const suite = await page.locator('[data-action="continuer"]').innerText();
    await page.locator('[data-action="continuer"]').click();
    if (suite !== "Question suivante") return;
  }
}
// Une séance entière. Si une étape est passée, l'écran d'arrivée vient avant la fin de séance : on le passe.
async function seanceComplete(page, total = 6) {
  for (let i = 0; i < total; i++) await repondre(page);
  if (await page.locator(".decor.grand").isVisible()) await cliquer(page, "Continuer");
  return page.locator(".gros-km").isVisible();
}
// Accueil à trois sections (LCM-19) : « C'est parti » ouvre la carte de la section conseillée.
const ouvrirSection = async (page) => { await page.waitForSelector(".conseil"); await cliquer(page, "C'est parti"); await page.waitForSelector(".carte-route"); };
const pastilles = (page) => page.locator(".pastille").evaluateAll((l) => l.map((e) => e.className.replace("pastille ", "")).join(","));

// Voix de l'iPhone simulée : on note ce qui est dit, avec quelle voix et à quelle vitesse.
function voixSimulee() {
    const voix = [
      { name: "Thomas", lang: "fr-FR", voiceURI: "com.apple.voice.compact.fr-FR.Thomas", localService: true, default: false },
      { name: "Jacques", lang: "fr-FR", voiceURI: "com.apple.eloquence.fr-FR.Jacques", localService: true, default: false },
      { name: "Audrey (Premium)", lang: "fr-FR", voiceURI: "com.apple.voice.premium.fr-FR.Audrey", localService: true, default: false },
      { name: "Amélie (Améliorée)", lang: "fr-CA", voiceURI: "com.apple.voice.enhanced.fr-CA.Amelie", localService: true, default: false },
      { name: "Samantha", lang: "en-US", voiceURI: "com.apple.voice.compact.en-US.Samantha", localService: true, default: true },
    ];
    window.__dits = []; window.__surlignes = [];
    let minuteurs = [];
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(t) { this.text = t; } } });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      speaking: false, pending: false,
      getVoices: () => voix, addEventListener() {},
      cancel() { minuteurs.forEach(clearTimeout); minuteurs = []; this.speaking = false; },
      speak(u) {
        this.speaking = true;
        window.__dits.push({ texte: u.text, voix: u.voice?.name, vitesse: u.rate });
        const mots = [...u.text.matchAll(/\S+/g)];
        mots.forEach((m, i) => minuteurs.push(setTimeout(() => {
          u.onboundary?.({ name: "word", charIndex: m.index });
          window.__surlignes.push(document.querySelector(".lu-maintenant")?.textContent ?? null);
        }, 60 * (i + 1))));
        minuteurs.push(setTimeout(() => { this.speaking = false; u.onend?.({}); }, 60 * (mots.length + 2)));
      },
    } });
  }

// 1. Premier lancement, séance complète
{
  const { ctx, page } = await nouvellePage();
  await page.goto(URL_APPLI);
  await page.waitForSelector(".conseil");
  await page.evaluate(() => document.fonts.ready);
  // Accueil à trois sections (LCM-19)
  verifier((await titre(page)) === "Lire, Écrire ou Maths ?", "accueil : « Lire, Écrire ou Maths ? »");
  const conseil = (await page.locator(".conseil").innerText()).replace(/[\u00A0\u202F]/g, " ");
  verifier(conseil.includes("Aujourd'hui") && conseil.includes("Lire") && conseil.includes("Tu es à Saïdia") && conseil.includes("0 km"), `section conseillée : Lire, avec son étape et ses km : « ${conseil.replace(/\s+/g, " ")} »`);
  const petites = await page.locator(".tuile-petite").evaluateAll((l) => l.map((e) => `${e.tagName}:${e.innerText.replace(/\s+/g, " ").trim()}`));
  verifier(petites.join() === "DIV:Écrire Bientôt,DIV:Maths Bientôt", `Écrire et Maths : « Bientôt », pas de bouton : ${petites.join(" / ")}`);
  verifier(await page.locator(".ecran svg path[d^='M11 21']").count() === 0, "« Bientôt » : pas de cadenas");
  verifier(await page.getByRole("button").count() === 3 && await page.locator(".principal").count() === 1, "accueil : une seule action principale (C'est parti), Écouter et Faire une pause");
  await capture(page, "0-accueil-sections");
  await cliquer(page, "C'est parti");
  // Carte de la section (LCM-16)
  verifier((await titre(page)) === "Saïdia", "« C'est parti » ouvre la carte de Lire : « Tu es à Saïdia »");
  verifier((await page.locator(".entete-carte").innerText()).replace(/[\u00A0\u202F]/g, " ").trim().endsWith("Lire · 0 km"), "carte : la pastille dit la section et ses km");
  const reste = (await page.locator(".reste").innerText()).replace(/[\u00A0\u202F]/g, " ");
  verifier(reste === "Encore 25 km jusqu'à Berkane.", `accueil : « ${reste} »`);
  verifier(await pastilles(page) === "actuelle,a-venir,a-venir,a-venir,a-venir,a-venir,a-venir,a-venir,a-venir arrivee", "carte : 9 étapes, la voiture au départ, le drapeau à l'arrivée");
  verifier(await page.locator(".carte-route .pastille svg").count() === 2 && (await page.locator(".pastille.a-venir").first().innerText()) === "2", "carte : étapes à venir numérotées, pas de cadenas");
  verifier(await page.getByRole("button").count() === 4 && await page.locator(".principal").count() === 1, "carte : un seul gros bouton (Rouler), Accueil, Mes voyages et Écouter");
  await capture(page, "1-accueil");
  await cliquer(page, "Rouler");
  verifier((await page.locator(".tag").innerText()).trim() === "Lire" && (await exercice(page)).niveau === 1, "« Rouler » lance une séance, au niveau 1 de « Lire » ; l'en-tête dit seulement « Lire »");
  await capture(page, "3-exercice");
  for (let i = 0; i < 5; i++) await repondre(page);
  verifier(await page.locator(".exo").isVisible(), "5 exercices faits : la séance continue");
  await repondre(page);
  // 80 km : on passe Berkane (25 km). Son écran d'arrivée vient avant la fin de séance.
  verifier((await titre(page)) === "Berkane" && (await page.locator(".arrive").innerText()).includes("Tu arrives à"), "arrivée à une étape : « Tu arrives à Berkane »");
  const arrivee = (await page.locator(".arrive").innerText()).replace(/[\u00A0\u202F]/g, " ");
  verifier(arrivee.includes("La RS Berkane joue ici.") && arrivee.includes("Nouveau décor : les orangers"), "arrivée : la phrase de l'étape et son nouveau décor");
  verifier((await page.locator(".entete-carte").innerText()).replace(/\s/g, "") === "Étape2sur925km", "arrivée : « Étape 2 sur 9 », 25 km");
  verifier(await page.locator(".decor.grand svg").count() === 1, "arrivée : le grand décor de l'étape");
  await capture(page, "2-arrivee");
  await cliquer(page, "Continuer");
  verifier(await page.locator(".gros-km").isVisible(), "séance de 6 exercices (réglage par défaut)");
  verifier((await page.locator(".gros-km").innerText()).replace(/\s/g, "") === "+80km", "fin de séance : +80 km (6 × 10 + 20)");
  await capture(page, "4-fin");
  await cliquer(page, "Pause");
  await cliquer(page, "Retour à l'accueil");
  verifier((await page.locator(".conseil .km-pastille").innerText()).includes("80") && (await page.locator(".ou-tu-es").innerText()).includes("Berkane"), "accueil : Lire a 80 km, tu es à Berkane");
  await cliquer(page, "C'est parti");
  verifier((await titre(page)) === "Berkane" && (await pastilles(page)).startsWith("passee,actuelle,a-venir"), "carte : la voiture est à Berkane, Saïdia est passée");
  await cliquer(page, "Accueil");
  verifier(await page.locator(".conseil").isVisible(), "carte : « Accueil » ramène aux trois sections");
  await page.reload(); await page.waitForSelector(".conseil");
  verifier((await page.locator(".conseil .km-pastille").innerText()).includes("80"), "progression gardée après rechargement");
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem("lcm.progression")));
  verifier(enregistre.version === 2 && enregistre.km.lire === 80 && enregistre.km.maths === 0 && enregistre.km.ecrire === 0, `km par section : ${JSON.stringify(enregistre.km)}`);
  verifier(await page.locator(".decor.grand").count() === 0, "l'arrivée à Berkane ne se montre qu'une fois");
  await capture(page, "5-accueil-apres");

  // Hors ligne
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForSelector(".conseil"); // la page est maintenant contrôlée par le service worker
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector(".conseil", { timeout: 8000 }).catch(() => {});
  verifier(await page.locator(".conseil").isVisible(), "s'ouvre hors ligne");
  await ouvrirSection(page);
  await cliquer(page, "Rouler");
  verifier((await page.locator(".exo .choix-btn").count()) >= 3, "une séance marche hors ligne");
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}

// 2. Un changement dans reglages.json change le comportement
{
  const { ctx, page } = await nouvellePage({ reglages: (r) => ({ ...r, seance: { exercices: 3 }, kilometres: { parExercice: 5, parSeance: 0 } }) });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  await repondre(page); await repondre(page);
  verifier(await page.locator(".exo").isVisible(), "réglage : 2 exercices faits, la séance continue");
  await repondre(page);
  verifier(await page.locator(".gros-km").isVisible(), "réglage : 3 exercices par séance");
  verifier((await page.locator(".gros-km").innerText()).replace(/\s/g, "") === "+15km", "réglage : 5 km par exercice, 0 par séance");
  await ctx.close();
}

{
  // accueil.conseil : une section pas encore prête ne peut pas être conseillée (on reste sur Lire, sans planter).
  const { ctx, page } = await nouvellePage({ reglages: (r) => ({ ...r, accueil: { conseil: "maths" } }) });
  await page.goto(URL_APPLI); await page.waitForSelector(".conseil");
  verifier((await page.locator(".tuile-nom").innerText()).trim() === "Lire" && page.erreurs.length === 0, "réglage : conseil sur une section pas prête, Lire reste conseillée");
  await ctx.close();
}

// 3. Messages doux
{
  const { ctx, page } = await nouvellePage();
  await page.goto(URL_APPLI + "?heure=23"); await page.waitForSelector("h1");
  verifier((await titre(page)) === "Il est tard.", "message doux du soir à l'ouverture (après 22 h)");
  await capture(page, "6-doux-soir");
  await cliquer(page, "Encore un peu");
  verifier(await page.locator(".conseil").isVisible(), "on peut continuer : jamais bloquant");
  await page.reload(); await page.waitForSelector("h1");
  verifier((await titre(page)) !== "Il est tard.", "le message du soir ne s'affiche qu'une fois");
  await ctx.close();
}
{
  const { ctx, page } = await nouvellePage({ reglages: (r) => ({ ...r, messagesDoux: { minutesParJour: 20, heureDuSoir: 23 } }) });
  await page.goto(URL_APPLI + "?heure=22&minutes=25"); await page.waitForSelector("h1");
  verifier((await titre(page)) !== "Il est tard.", "réglage : heure du soir passée à 23 h, rien à 22 h");
  await ouvrirSection(page);
  await cliquer(page, "Rouler");
  verifier((await titre(page)).includes("bien roulé"), "message doux après 20 minutes dans la journée");
  await capture(page, "7-doux-duree");
  await cliquer(page, "Encore un peu");
  verifier(await page.locator(".exo").isVisible(), "après le message, la séance démarre");
  await ctx.close();
}

// 4. Fin d'un voyage et voyage suivant
{
  const { ctx, page } = await nouvellePage({ progression: { version: 1, km: 900, seances: 11, motsVus: [], jours: {}, doux: {} } });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  const migre = await page.evaluate(() => JSON.parse(localStorage.getItem("lcm.progression")));
  verifier(migre.version === 2 && migre.km.lire === 900 && migre.km.ecrire === 0 && migre.km.maths === 0, `ancienne progression : les 900 km vont à Lire, sans rien perdre ${JSON.stringify(migre.km)}`);
  await cliquer(page, "Rouler");
  for (let i = 0; i < 6; i++) await repondre(page);
  verifier((await titre(page)) === "Marrakech" && (await page.locator(".arrive").innerText()).includes("palmiers"), "arrivée à Marrakech, décor palmiers et circuit");
  await capture(page, "8-arrivee-marrakech");
  await cliquer(page, "Continuer");
  const msg = await page.locator(".texte").innerText();
  verifier(msg.includes("Marrakech") && msg.includes("Voyage terminé"), `fin du voyage 1 : « ${msg} »`);
  await capture(page, "8-voyage-fini");
  await cliquer(page, "Pause"); await cliquer(page, "Retour à l'accueil");
  verifier((await page.locator(".ou-tu-es").innerText()).includes("Paris"), "un seul voyage au Maroc : l'accueil passe à la France, « Tu es à Paris »");
  await cliquer(page, "C'est parti");
  verifier((await titre(page)) === "Paris" && (await pastilles(page)).startsWith("actuelle,a-venir"), "la carte passe au voyage 2 (La France des circuits), sans décors : simple carte");
  await capture(page, "8-accueil-voyage-2");
  await cliquer(page, "Mes voyages");
  const statuts = await page.locator(".voyage").evaluateAll((l) => l.map((e) => `${e.className.replace("voyage ", "")}:${e.querySelector(".etat, .v-texte > span")?.innerText.replace(/[\u00A0\u202F]/g, " ")}`));
  verifier(statuts.join() === "termine:Terminé,en-cours:Tu es à Paris,a-venir:Bientôt", `Mes voyages : ${statuts.join(" / ")}`);
  const kmApres = await page.evaluate(() => JSON.parse(localStorage.getItem("lcm.progression")).km.lire);
  verifier(kmApres === 900 + 80, `les kilomètres gagnés ne changent pas : ${kmApres} km (900 + 80)`);
  const pays = await page.locator(".pays").allInnerTexts();
  verifier(pays.join() === "Maroc,France,Espagne", `Mes voyages : regroupés par pays (${pays.join(", ")})`);
  verifier(await page.locator(".voyages svg path[d^='M11 21'], .cadenas").count() === 0, "Mes voyages : pas de cadenas");
  await capture(page, "9-voyages");
  await page.locator(".voyage.en-cours").click();
  verifier(await page.locator(".carte-route").isVisible() && (await titre(page)) === "Paris", "Mes voyages : toucher le voyage en cours ramène à sa carte");
  await cliquer(page, "Mes voyages"); await cliquer(page, "Carte");
  verifier(await page.locator(".carte-route").isVisible(), "Mes voyages : « Carte » ramène à la carte");
  await ctx.close();
}

// 5. Lecture à voix haute (LCM-7). La voix de l'iPhone est simulée : on vérifie ce qui est dit, avec quelle voix,
// et que le mot lu est surligné.
{
  const { ctx, page } = await nouvellePage();
  await ctx.addInitScript(voixSimulee);
  const dits = () => page.evaluate(() => window.__dits);
  const ecouterTitre = () => page.locator(".lu:has(h1) .ecouter").click();
  const titreAvecEcouter = async (nom) => verifier(await page.locator(".lu:has(h1) .ecouter").count() === 1, `${nom} : la consigne a son bouton Écouter, à droite`);

  await page.goto(URL_APPLI); await page.waitForSelector(".conseil");
  await titreAvecEcouter("accueil");
  verifier(await page.locator(".ecouter").count() === 1, "accueil : un seul bouton Écouter");
  await ecouterTitre(); await page.waitForTimeout(1200);
  const dAccueil = (await dits())[0];
  verifier(dAccueil?.texte === "Salut. On reprend la route ? Lire, Écrire ou Maths ? Aujourd'hui, je te conseille Lire.", `accueil : les trois sections et le conseil du jour sont lus : « ${dAccueil?.texte} »`);
  await page.evaluate(() => { window.__dits = []; window.__surlignes = []; });
  await ouvrirSection(page);
  verifier(await page.locator(".ecouter").count() === 1, "carte : un seul bouton Écouter, dans le décor");
  await ecouterTitre();
  await page.waitForTimeout(150);
  verifier(await page.locator(".lu-maintenant").count() === 1, "pendant la lecture, un mot est surligné");
  verifier(await page.locator(".ecouter.parle").count() === 1, "pendant la lecture, le bouton Écouter change d'aspect");
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/10-voix-surlignage.png` });
  await page.waitForTimeout(900);
  const d0 = (await dits())[0];
  verifier(d0?.voix === "Audrey (Premium)", `meilleure voix française choisie : ${d0?.voix}`);
  verifier(d0?.vitesse === 0.9, `vitesse de reglages.json : ${d0?.vitesse}`);
  verifier(/^Tu es à Saïdia\. Encore 25 kilomètres jusqu'à Berkane\.$/.test(d0?.texte), `carte : le décor et les kilomètres qui restent sont lus : « ${d0?.texte} »`);
  const surlignes = (await page.evaluate(() => window.__surlignes)).filter(Boolean);
  verifier(surlignes.join(" ").replace(/\s+/g, " ") === "Tu es à Saïdia", `les mots sont surlignés dans l'ordre : ${surlignes.join(" / ")}`);
  verifier(await page.locator(".lu-maintenant, .ecouter.parle").count() === 0, "à la fin de la lecture, plus rien n'est surligné");

  await ecouterTitre(); await page.waitForTimeout(80); await ecouterTitre();
  verifier(await page.locator(".lu-maintenant, .ecouter.parle").count() === 0, "un deuxième appui arrête la lecture");

  await cliquer(page, "Rouler");
  verifier(await page.locator(".lu-maintenant, .ecouter.parle").count() === 0, "changer d'écran arrête la lecture");
  await titreAvecEcouter("exercice");
  await capture(page, "11-voix-exercice");
  for (let i = 0; i < 6; i++) await repondre(page);
  await titreAvecEcouter("arrivée à une étape");
  await ecouterTitre(); await page.waitForTimeout(50);
  const dArrivee = (await dits()).at(-1).texte;
  verifier(dArrivee === "Tu arrives à Berkane. La RS Berkane joue ici. Nouveau décor : les orangers", `arrivée : tout est lu : « ${dArrivee} »`);
  await cliquer(page, "Continuer");
  await titreAvecEcouter("fin de séance");
  await page.locator(".lu:has(.gros-km) .ecouter").click();
  const dFin = (await dits()).at(-1).texte;
  verifier(dFin.startsWith("plus 80 kilomètres"), `les nombres et unités sont dits en toutes lettres : « ${dFin} »`);
  await cliquer(page, "Pause");
  await titreAvecEcouter("pause");
  await cliquer(page, "Retour à l'accueil"); await ouvrirSection(page); await cliquer(page, "Mes voyages");
  await titreAvecEcouter("mes voyages");
  await ecouterTitre(); await page.waitForTimeout(50);
  const dVoyages = (await dits()).at(-1).texte;
  verifier(dVoyages.startsWith("Mes voyages. Maroc. De Saïdia à Marrakech : tu es à Berkane. France. La France des circuits : encore"), `Mes voyages : la liste est lue, pays par pays : « ${dVoyages} »`);
  await cliquer(page, "Carte");
  verifier(await page.locator(".carte-route").isVisible(), "Mes voyages : « Carte » ramène à la carte");

  await page.goto(URL_APPLI + "#voix"); await page.waitForSelector("h1");
  const texteVoix = await page.locator(".texte").innerText();
  verifier(texteVoix.includes("Audrey") && texteVoix.includes("Premium"), `écran accompagnant #voix : « ${texteVoix} »`);
  verifier(!(await page.locator(".voix-liste").innerText()).includes("Samantha"), "seules les voix françaises sont listées");
  await page.locator(".voix", { hasText: "Thomas" }).click();
  verifier((await page.locator(".texte").innerText()).includes("Thomas"), "on peut choisir une autre voix");
  verifier((await dits()).at(-1).voix === "Thomas", "la voix choisie se fait entendre tout de suite");
  await page.reload(); await page.waitForSelector(".voix-liste");
  verifier((await page.locator(".voix.choisie").innerText()).includes("Thomas"), "le choix de voix est gardé");
  await page.goto(URL_APPLI); await page.waitForSelector(".conseil"); await ecouterTitre();
  verifier((await dits()).at(-1).voix === "Thomas", "la voix choisie sert dans toute l'appli");
  await page.goto(URL_APPLI + "#voix"); await page.waitForSelector(".voix-liste");
  await page.locator(".voix", { hasText: "Automatique" }).click();
  verifier((await page.locator(".texte").innerText()).includes("Audrey"), "« Automatique » revient à la meilleure voix");
  await capture(page, "12-voix-accompagnant");
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}
{
  const { ctx, page } = await nouvellePage({ progression: { version: 1, km: 0, seances: 0, motsVus: [], jours: {}, doux: {} } });
  await page.goto(URL_APPLI + "?heure=23"); await page.waitForSelector("h1");
  verifier(await page.locator(".lu:has(h1) .ecouter").count() === 1, "message doux : le texte a son bouton Écouter");
  await ctx.close();
}

// 6. Module « Lire » (LCM-9)
const LIRE0 = { niveau: 1, reussites: { 1: 0, 2: 0, 3: 0 }, facile: null, vus: { phrase: [], sujet: [] }, historique: [], adaptations: [], niveaux: [] };
const avecLire = (lire = {}) => ({ version: 1, km: 120, seances: 1, motsVus: [], jours: {}, doux: {}, lire: { ...LIRE0, ...lire } });
const lireEtat = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("lcm.progression")).lire);
const texteBas = async (page) => (await page.locator(".exo").innerText()).replace(/[\u00A0\u202F]/g, " ");
const MOTS_QUI_JUGENT = /\b(faux|fausse|erreur|raté|nul|dommage|perdu)\b/i;
{
  const { ctx, page } = await nouvellePage({ progression: avecLire() });
  await ctx.addInitScript(voixSimulee);
  const dits = () => page.evaluate(() => window.__dits.map((d) => d.texte));
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  let e = await exercice(page);
  const mot = await page.evaluate(() => window.__lcm.exercice().mot);
  verifier(e.niveau === 1 && e.n === 4, "niveau 1 : 4 mots proposés");
  verifier((await dits()).length === 0, "niveau 1 : rien n'est lu tout seul à l'ouverture");
  verifier(await page.locator(".choix.deux-colonnes").count() === 1, "niveau 1 : les mots sont sur deux colonnes");
  verifier(await page.locator('.choix-btn[data-action="dire-choix"]').count() === 0, "niveau 1 : les mots proposés ne se font pas entendre avant la fin");
  const valider = page.locator('[data-action="valider"]');
  verifier(await valider.isDisabled() && (await valider.innerText()) === "Choisis un mot", "bouton inactif : « Choisis un mot »");
  await page.locator(".ecouter-mot").click();
  verifier((await dits()).at(-1) === mot, "« Écouter le mot » redit le mot");
  const autres = [...Array(e.n).keys()].filter((i) => i !== e.bonne);
  await page.locator(".choix-btn").nth(autres[0]).click();
  verifier(!(await valider.isDisabled()) && (await valider.innerText()) === "Valider", "après un choix, le bouton devient « Valider »");
  await cliquer(page, "Valider");
  verifier(await page.locator(".bulle.indice").isVisible(), "1er essai non retenu : un indice dans une bulle");
  verifier((await dits()).length === 1, "l'indice n'est pas lu tout seul");
  await page.locator(".bulle .ecouter").click();
  const dIndice = await page.evaluate(() => window.__dits.at(-1));
  verifier(dIndice.texte.includes("Écoute lentement") && dIndice.texte.includes(mot) && dIndice.vitesse === 0.65, `l'indice s'écoute avec son bouton, lentement : « ${dIndice.texte} »`);
  verifier(await page.locator(".choix-btn.essaye").isDisabled(), "le mot essayé reste visible, en pointillé, et ne peut plus être choisi");
  verifier((await valider.innerText()) === "Choisis un autre mot", "bouton : « Choisis un autre mot »");
  await page.locator(".choix-btn").nth(autres[1]).click(); await cliquer(page, "Valider");
  verifier(await page.locator(".bulle.reponse").isVisible() && (await texteBas(page)).includes(`C'était : ${mot}. On continue.`), "2e essai : la réponse est montrée");
  verifier(await page.locator(".choix-btn.montre").count() === 1 && await page.locator(".choix-btn.essaye").count() === 2, "la réponse est montrée à sa place, les essais en pointillé");
  await page.locator(".bulle .ecouter").click();
  verifier((await dits()).at(-1).startsWith("C'était"), "la réponse s'écoute avec son bouton");
  verifier((await page.locator(".gain").innerText()).replace(/\s/g, "") === "+10km", "+10 km même quand la réponse est donnée");
  verifier(!MOTS_QUI_JUGENT.test(await texteBas(page)), "aucun mot qui juge à l'écran");
  await page.locator(".choix-btn").first().click();
  verifier((await dits()).at(-1) === (await page.locator(".choix-btn").first().innerText()), "une fois fini, toucher un mot le fait entendre");
  let L = await lireEtat(page);
  verifier(L.historique.at(-1)?.resultat === "reponse" && L.historique.at(-1)?.niveau === 1 && L.facile === e.id, "enregistré : niveau 1, réponse montrée");
  await cliquer(page, "Continuer");

  // Après une réponse montrée : l'exercice suivant est plus facile, sans le dire.
  e = await exercice(page);
  const mots = await page.locator(".choix-btn").allInnerTexts();
  const initiales = new Set(mots.map((m) => m.normalize("NFD")[0].toLowerCase()));
  verifier(e.facile && e.n === 3 && initiales.size === 3, `exercice suivant plus facile : 3 mots, initiales différentes (${mots.join(", ")})`);
  verifier(!/facile/i.test(await texteBas(page)), "rien n'indique à l'écran que c'est plus facile");
  L = await lireEtat(page);
  verifier(L.adaptations.length === 1 && L.adaptations[0].exercice === e.id, "l'adaptation est enregistrée pour l'accompagnant");
  await repondre(page, "indice");
  await repondre(page, "bien");
  L = await lireEtat(page);
  verifier(L.historique.map((h) => h.resultat).join() === "reponse,indice,premier-coup", `enregistré pour chaque exercice : ${L.historique.map((h) => h.resultat).join(", ")}`);
  verifier((await exercice(page)).facile === false, "après une réussite, on revient à la version normale");
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}
{
  // Passage au niveau 2 selon les réussites (seuil réglable dans reglages.json)
  const { ctx, page } = await nouvellePage({ progression: avecLire(), reglages: (r) => ({ ...r, lire: { ...r.lire, reussitesPourNiveau2: 2 } }) });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  await repondre(page, "reponse");
  await repondre(page, "bien"); // version facile : ne compte pas
  await repondre(page, "indice");
  verifier((await exercice(page)).niveau === 1, "une seule réussite comptée : on reste au niveau 1");
  await repondre(page, "bien");
  const L = await lireEtat(page);
  verifier((await exercice(page)).niveau === 2 && L.niveaux.at(-1)?.a === 2, "réglage : niveau 2 après 2 réussites au niveau 1");
  await ctx.close();
}
{
  const { ctx, page } = await nouvellePage({ progression: avecLire(), reglages: (r) => ({ ...r, lire: { ...r.lire, niveauDepart: 3 } }) });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  verifier((await exercice(page)).niveau === 3, "réglage : niveau de départ");
  await ctx.close();
}

// 6 bis. Retouches après le test sur iPhone (LCM-21)
const largeurBarre = (page) => page.locator(".barre i").evaluate((e) => parseFloat(e.style.width));
{
  // Les mots de bonne réponse viennent de reglages.json.
  const { ctx, page } = await nouvellePage({ progression: avecLire() });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  const liste = JSON.parse(readFileSync(join(RACINE, "contenu/reglages.json"), "utf8")).messages.bonneReponse;
  const vus = new Set();
  for (let i = 0; i < 6; i++) {
    const e = await exercice(page);
    await page.locator(".choix-btn").nth(e.bonne).click(); await cliquer(page, "Valider");
    vus.add((await page.locator(".bulle.bien").innerText()).replace(/[\u00A0\u202F]/g, " ").trim());
    await page.locator('[data-action="continuer"]').click();
  }
  verifier([...vus].every((m) => liste.includes(m)), `bonne réponse : seulement les mots de reglages.json (${[...vus].join(" / ")})`);
  await ctx.close();
}
{
  const { ctx, page } = await nouvellePage({ progression: avecLire(), reglages: (r) => ({ ...r, messages: { bonneReponse: ["Bien joué."] } }) });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  await page.locator(".choix-btn").nth((await exercice(page)).bonne).click(); await cliquer(page, "Valider");
  verifier((await page.locator(".bulle.bien").innerText()).trim() === "Bien joué.", "réglage : la liste des mots de bonne réponse se change dans reglages.json");
  await ctx.close();
}
{
  // Niveau 3 : « Lire » en haut, pas de « Question 1 sur 3 » ; la barre avance à chaque question répondue.
  const { ctx, page } = await nouvellePage({ progression: avecLire({ niveau: 3 }) });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  const e = await exercice(page);
  const tag = (await page.locator(".tag").innerText()).replace(/[\u00A0\u202F]/g, " ");
  verifier(e.niveau === 3 && e.nq >= 2 && tag === "Lire" && !/Question|niveau/i.test(await texteBas(page)), `niveau 3 : « ${tag} » seul en haut, sans « Question 1 sur ${e.nq} » ni le niveau`);
  verifier(await largeurBarre(page) === 0, "la barre part de 0 au début de la séance");
  await capture(page, "13-niveau3-question1");
  const etapes = [];
  for (let q = 0; q < e.nq; q++) {
    const x = await exercice(page);
    await page.locator(".choix-btn").nth(x.bonne).click(); await cliquer(page, "Valider");
    etapes.push(await largeurBarre(page));
    if (q === 0) await capture(page, "14-niveau3-bonne-reponse");
    await page.locator('[data-action="continuer"]').click();
  }
  // Un texte a 2 ou 3 questions : chaque question répondue fait avancer la barre d'un exercice divisé par ce nombre.
  const attendu = [...Array(e.nq).keys()].map((k) => +(((k + 1) / e.nq / 6) * 100).toFixed(1));
  verifier(etapes.join() === attendu.join(), `la barre avance à chaque question répondue : ${etapes.join(" %, ")} % (attendu ${attendu.join(", ")})`);
  verifier(await largeurBarre(page) === attendu.at(-1), "l'exercice suivant repart de là où la barre était");
  for (let i = 1; i < 6; i++) await repondre(page);
  verifier(await page.locator(".gros-km").isVisible() || await page.locator(".decor.grand").isVisible(), "6 exercices : la séance se termine");
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}
{
  // Niveaux 1 et 2 : une question par exercice, la barre avance d'un sixième.
  const { ctx, page } = await nouvellePage({ progression: avecLire() });
  await page.goto(URL_APPLI); await ouvrirSection(page);
  await cliquer(page, "Rouler");
  await page.locator(".choix-btn").nth((await exercice(page)).bonne).click(); await cliquer(page, "Valider");
  verifier(await largeurBarre(page) === +(100 / 6).toFixed(1), `niveau 1 : la barre avance d'un exercice sur 6 (${await largeurBarre(page)} %)`);
  verifier(!/niveau/i.test(await texteBas(page)), "niveau 1 : le niveau n'est jamais affiché");
  await ctx.close();
}

// 7. Tout tient sur l'écran d'un iPhone X, sans défiler (CHARTE.md § 3), pour chaque phrase (niveau 2) et chaque texte
// (niveau 3), dans chaque état. iPhone X installé sur l'écran d'accueil : 375 × 812, moins l'encoche et la barre du bas.
// Ici sans marges d'encoche : on teste donc à 375 × 754 (812 − 58 px).
{
  const contenu = (f) => JSON.parse(readFileSync(join(RACINE, "contenu", f), "utf8"));
  const phrases = contenu("phrases.json").phrases.map((p) => p.id);
  const sujets = contenu("sujets.json").sujets.filter((s) => s.questions?.length >= 2 && s.questions.every((q) => q.autres)).map((s) => s.id);
  const ctx = await navigateur.newContext({ viewport: { width: 375, height: 754 }, serviceWorkers: "block" });
  await ctx.addInitScript(voixSimulee);
  const page = await ctx.newPage();
  const debord = () => page.evaluate(() => Math.max(document.documentElement.scrollHeight - innerHeight, ...[...document.querySelectorAll(".choix-btn, .lu-texte")].map((b) => b.scrollWidth - b.clientWidth)));
  const valider = async (i) => { await page.locator(".choix-btn").nth(i).click(); await cliquer(page, "Valider"); };
  const deborde = [];
  for (const [niveau, ids, cle] of [[2, phrases, "phrase"], [3, sujets, "sujet"]]) for (const id of ids) for (const mode of ["indice", "bien"]) {
    const vus = { phrase: [], sujet: [] }; vus[cle] = ids.filter((x) => x !== id);
    await page.goto(URL_APPLI + "?heure=12");
    await page.evaluate((p) => localStorage.setItem("lcm.progression", JSON.stringify(p)), avecLire({ niveau, vus }));
    await page.reload(); await ouvrirSection(page); await page.evaluate(() => document.fonts.ready);
    await cliquer(page, "Rouler");
    for (;;) {
      const e = await exercice(page);
      const autres = [...Array(e.n).keys()].filter((i) => i !== e.bonne);
      const etats = [["question", null], ...(mode === "indice" ? [["indice", autres[0]], ["réponse", autres[1]]] : [["bonne réponse", e.bonne]])];
      for (const [nom, i] of etats) {
        if (i !== null) await valider(i);
        const d = await debord();
        if (d > 0) deborde.push(`${id}, question ${e.nq > 1 ? (await page.evaluate(() => window.__lcm.exercice().q)) + 1 : 1}, ${nom} : ${d} px`);
      }
      const suite = await page.locator('[data-action="continuer"]').innerText();
      await page.locator('[data-action="continuer"]').click();
      if (suite !== "Question suivante") break;
    }
  }
  verifier(deborde.length === 0, `iPhone X : ${phrases.length} phrases et ${sujets.length} textes tiennent sans défiler, dans chaque état ${deborde.join(" | ")}`);

  // Niveau 1 : chaque mot tient dans sa case, même en gras avec la coche (sinon les mots passent sur une colonne).
  const mots = contenu("mots.json").mots.filter((m) => !/[\s-]/.test(m.mot) && m.mot.length <= 7 && m.niveau <= 2).map((m) => m.id);
  const pasBien = [];
  let uneColonne = 0;
  for (const id of mots) {
    await page.goto(URL_APPLI + "?heure=12");
    await page.evaluate((p) => localStorage.setItem("lcm.progression", JSON.stringify(p)), { ...avecLire(), motsVus: mots.filter((x) => x !== id) });
    await page.reload(); await ouvrirSection(page); await page.evaluate(() => document.fonts.ready);
    await cliquer(page, "Rouler");
    if (!(await page.locator(".choix.deux-colonnes").count())) uneColonne++;
    await valider((await exercice(page)).bonne);
    if (await debord() > 0) pasBien.push(id);
  }
  verifier(pasBien.length === 0, `iPhone X : les ${mots.length} exercices du niveau 1 tiennent (${uneColonne} sur une colonne) ${pasBien.join(", ")}`);
  await ctx.close();
}

// 8. Accueil en carte de voyage et arrivée à une étape (LCM-16) : pour chaque étape de chaque voyage, sur un iPhone X,
// rien ne défile, rien ne dépasse de l'écran, et les noms d'étape ne se chevauchent pas (entre eux, ni sur une pastille).
{
  const voyagesR = JSON.parse(readFileSync(join(RACINE, "contenu/reglages.json"), "utf8")).voyages;
  const ctx = await navigateur.newContext({ viewport: { width: 375, height: 754 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.erreurs = [];
  page.on("pageerror", (e) => page.erreurs.push(e.message));
  const probleme = () => page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    const touche = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const pb = [];
    if (document.documentElement.scrollHeight > innerHeight) pb.push(`défile de ${document.documentElement.scrollHeight - innerHeight} px`);
    const noms = [...document.querySelectorAll(".nom-etape")], pastilles = [...document.querySelectorAll(".pastille")];
    const zone = document.querySelector(".carte-route") && r(document.querySelector(".carte-route"));
    noms.forEach((n, i) => {
      const a = r(n);
      if (a.left < 0 || a.right > innerWidth || (zone && (a.top < zone.top || a.bottom > zone.bottom))) pb.push(`« ${n.textContent} » dépasse`);
      noms.slice(i + 1).forEach((m) => touche(a, r(m)) && pb.push(`« ${n.textContent} » sur « ${m.textContent} »`));
      pastilles.forEach((p) => touche(a, r(p)) && pb.push(`« ${n.textContent} » sur une pastille`));
    });
    document.querySelectorAll(".pastille").forEach((p) => { const a = r(p); if (zone && (a.top < zone.top || a.bottom > zone.bottom)) pb.push("une pastille dépasse"); });
    return pb.join(", ");
  });
  // Le nom de l'étape (bleu nuit) ne doit être posé sur rien de foncé dans le décor (bleu nuit, vert) : on regarde,
  // sous chaque lettre, ce qui est dessiné (bug de Rabat : la mer passait derrière le nom).
  const nomSurFonce = () => page.evaluate(() => {
    const zone = document.querySelector(".decor.bandeau .ou .lu-texte"), rects = [];
    const tw = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(tw.currentNode); rects.push(...[...rg.getClientRects()].filter((x) => x.width > 2)); }
    const fonce = (el) => el.closest?.(".decor-svg") && /fill:var\(--c-(texte|reussite)\)|stroke:var\(--c-texte\)/.test(el.getAttribute("style") ?? "");
    let pire = 0;
    for (const t of rects) for (let x = t.left + 1; x < t.right; x += 2) for (let y = t.top + 1; y < t.bottom; y += 2)
      if (document.elementsFromPoint(x, y).some(fonce)) pire = Math.max(pire, Math.round(t.bottom - y));
    return pire;
  });
  const pbs = [];
  let avant = 0;
  for (const v of voyagesR) {
    if (!v.etapes.length) continue; // voyage annoncé, pas encore prêt (« Bientôt »)
    for (const [i, e] of v.etapes.entries()) {
      const km = avant + e.km;
      // L'accueil à cette étape, puis l'écran d'arrivée (qui vient de la passer).
      // L'accueil à trois sections, puis la carte de Lire à cette étape ; et l'écran d'arrivée (qui vient de la passer).
      for (const [ecran, kmVus] of [["accueil", km], ["arrivée", km - 1]]) {
        if (ecran === "arrivée" && i === 0) continue;
        await page.goto(URL_APPLI + "?heure=12");
        await page.evaluate((p) => localStorage.setItem("lcm.progression", JSON.stringify(p)), { version: 1, km, kmVus, jours: {}, doux: {} });
        await page.reload(); await page.waitForSelector("h1"); await page.evaluate(() => document.fonts.ready);
        if (ecran === "accueil") {
          const pb = await probleme();
          if (pb) pbs.push(`accueil à trois sections, ${e.nom} : ${pb}`);
          await cliquer(page, "C'est parti");
          const fonce = await nomSurFonce();
          if (fonce) pbs.push(`carte ${e.nom} : le nom passe sur le décor foncé (${fonce} px)`);
        }
        const t = (await titre(page)).replace(/^Mans$/, "Le Mans");
        if (t !== e.nom && !(i === v.etapes.length - 1 && ecran === "accueil")) pbs.push(`${ecran} ${e.nom} : titre « ${t} »`);
        const pb = await probleme();
        if (pb) pbs.push(`${ecran} ${e.nom} : ${pb}`);
      }
    }
    avant += v.etapes.at(-1).km;
  }
  verifier(pbs.length === 0, `iPhone X : accueil, carte et arrivée tiennent à chaque étape des ${voyagesR.filter((v) => v.etapes.length).length} voyages ${pbs.join(" | ")}`);
  verifier(page.erreurs.length === 0, `aucune erreur JavaScript ${page.erreurs.join(" | ")}`);
  await ctx.close();
}

await navigateur.close();
serveur.close();
console.log(echecs ? `\n${echecs} vérification(s) en échec.` : "\nTout est bon.");
process.exit(echecs ? 1 : 0);
