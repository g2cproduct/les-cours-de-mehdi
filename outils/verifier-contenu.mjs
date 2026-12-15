// Vérifie les fichiers de contenu/ : node outils/verifier-contenu.mjs
// Contrôle la forme des fichiers et quelques règles de CHARTE.md (phrases courtes, aucun mot qui juge).
import { readFileSync } from "node:fs";
import { DECORS } from "../js/decors.js";

const racine = new URL("../contenu/", import.meta.url);
const lire = (f) => JSON.parse(readFileSync(new URL(f, racine), "utf8"));
const problemes = [];
const signaler = (ou, msg) => problemes.push(`${ou} : ${msg}`);

const THEMES = ["voiture", "mecanique", "foot"];
const MOTS_INTERDITS = /\b(faux|fausse|erreur|raté|ratée|nul|nulle|échec|perdu)\b/i;
const MAX_MOTS = 10; // une ligne de texte à lire
const MAX_MOTS_MESSAGE = 8; // une question, un indice, une réponse proposée (CHARTE.md § 5)
const compterMots = (t) => t.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
const verifierTexte = (ou, t, max = MAX_MOTS) => {
  if (typeof t !== "string" || !t.trim()) return signaler(ou, "texte vide");
  if (compterMots(t) > max) signaler(ou, `plus de ${max} mots : « ${t} »`);
  if (MOTS_INTERDITS.test(t)) signaler(ou, `mot qui juge : « ${t} »`);
};
const verifierBase = (ou, o, ids) => {
  if (!o.id || !/^[a-z0-9-]+$/.test(o.id)) signaler(ou, "id manquant ou mal écrit (minuscules, chiffres, tirets)");
  if (ids.has(o.id)) signaler(ou, `id en double : ${o.id}`);
  ids.add(o.id);
  if (!THEMES.includes(o.theme)) signaler(ou, `thème inconnu : ${o.theme} (attendu : ${THEMES.join(", ")})`);
  if (![1, 2, 3].includes(o.niveau)) signaler(ou, "niveau doit être 1, 2 ou 3");
};

const mots = lire("mots.json").mots;
const idsMots = new Set();
mots.forEach((m, i) => {
  const ou = `mots.json n°${i + 1} (${m.mot ?? "?"})`;
  verifierBase(ou, m, idsMots);
  if (!m.mot) signaler(ou, "mot manquant");
  if (typeof m.syllabes !== "string" || m.syllabes.replaceAll("/", "") !== m.mot)
    signaler(ou, `syllabes « ${m.syllabes} » ne redonnent pas le mot « ${m.mot} »`);
  verifierTexte(ou + " phrase", m.phrase);
});

// Une question : la question, la bonne réponse, l'indice, et pour « Lire » les autres réponses proposées et le passage à surligner.
const plat = (x) => String(x).toLowerCase();
function verifierQuestion(ou, q, texte, pourLire) {
  verifierTexte(ou + " question", q.question, MAX_MOTS_MESSAGE);
  verifierTexte(ou + " indice", q.indice, MAX_MOTS_MESSAGE);
  if (!q.reponse) return signaler(ou, "réponse manquante");
  verifierTexte(ou + " reponse", q.reponse, MAX_MOTS_MESSAGE);
  if (q.autres === undefined && !pourLire) return;
  if (!Array.isArray(q.autres) || q.autres.length !== 2) return signaler(ou, `« ${q.question} » : il faut 2 autres réponses dans « autres »`);
  q.autres.forEach((a) => verifierTexte(ou + " autres", a, MAX_MOTS_MESSAGE));
  if (new Set([q.reponse, ...q.autres].map(plat)).size !== 3) signaler(ou, `« ${q.question} » : la bonne réponse et les autres doivent être différentes`);
  if (!q.passage || !texte.some((l) => plat(l).includes(plat(q.passage)))) signaler(ou, `« ${q.question} » : le passage « ${q.passage ?? ""} » n'est pas dans le texte`);
}

const LIGNE_HAUT = 16, LIGNE_COURTE = 20;
const pourNiveau3 = (s) => s.questions?.length && s.questions.every((q) => q.autres);
const sujets = lire("sujets.json").sujets;
const idsSujets = new Set();
sujets.forEach((s, i) => {
  const ou = `sujets.json n°${i + 1} (${s.id ?? "?"})`;
  verifierBase(ou, s, idsSujets);
  if (!s.titre) signaler(ou, "titre manquant");
  if (!Array.isArray(s.texte) || !s.texte.length) signaler(ou, "texte manquant");
  else s.texte.forEach((l) => verifierTexte(ou + " texte", l));
  (s.mots ?? []).forEach((id) => idsMots.has(id) || signaler(ou, `mot inconnu : ${id}`));
  if (!Array.isArray(s.questions) || !s.questions.length) signaler(ou, "au moins une question");
  (s.questions ?? []).forEach((q) => verifierQuestion(ou, q, s.texte ?? [], false));
  // Niveau 3 de « Lire » (toutes les questions ont des « autres ») : lignes courtes, pour tenir sur l'écran d'un iPhone.
  if (pourNiveau3(s)) {
    if (s.texte.length > 4) signaler(ou, "niveau 3 de Lire : 4 lignes au plus");
    // Les 2 premières lignes sont à côté du bouton Écouter : elles sont plus courtes.
    s.texte.forEach((l, i) => { const max = i < 2 ? LIGNE_HAUT : LIGNE_COURTE;
      if (l.length > max) signaler(ou, `niveau 3 de Lire : la ligne ${i + 1} a plus de ${max} caractères : « ${l} »`); });
    if (s.questions.length < 2) signaler(ou, "niveau 3 de Lire : au moins 2 questions");
  }
  if (s.pays !== undefined && !["maroc", "france"].includes(s.pays)) signaler(ou, "pays doit être maroc ou france");
  if (s.ecrire !== undefined) verifierTexte(ou + " ecrire", s.ecrire);
});

const phrases = lire("phrases.json").phrases;
const idsPhrases = new Set();
phrases.forEach((p, i) => {
  const ou = `phrases.json n°${i + 1} (${p.id ?? "?"})`;
  verifierBase(ou, { ...p, niveau: 2 }, idsPhrases);
  verifierTexte(ou + " phrase", p.phrase);
  verifierQuestion(ou, p, [p.phrase ?? ""], true);
  if (p.pays !== undefined && !["maroc", "france"].includes(p.pays)) signaler(ou, "pays doit être maroc ou france");
});

// ---- reglages.json ----
const r = lire("reglages.json");
const nombreEntre = (ou, v, min, max) => (Number.isInteger(v) && v >= min && v <= max) || signaler("reglages.json", `${ou} doit être un nombre entier entre ${min} et ${max} (actuellement : ${v})`);
nombreEntre("seance.exercices", r.seance?.exercices, 1, 30);
nombreEntre("kilometres.parExercice", r.kilometres?.parExercice, 0, 1000);
nombreEntre("kilometres.parSeance", r.kilometres?.parSeance, 0, 1000);
nombreEntre("messagesDoux.minutesParJour", r.messagesDoux?.minutesParJour, 1, 600);
nombreEntre("messagesDoux.heureDuSoir", r.messagesDoux?.heureDuSoir, 0, 23);
nombreEntre("lire.niveauDepart", r.lire?.niveauDepart, 1, 3);
nombreEntre("lire.reussitesPourNiveau2", r.lire?.reussitesPourNiveau2, 1, 100);
nombreEntre("lire.reussitesPourNiveau3", r.lire?.reussitesPourNiveau3, 1, 100);
for (const cle of ["vitesse", "vitesseLente"]) {
  const v = r.voix?.[cle];
  if (!(typeof v === "number" && v >= 0.5 && v <= 1.5)) signaler("reglages.json", `voix.${cle} doit être un nombre entre 0.5 et 1.5, avec un point (actuellement : ${v})`);
}
// Mots dits après une bonne réponse (LCM-21) : des mots simples, courts, sans point d'exclamation (CHARTE.md § 5).
const bonneReponse = r.messages?.bonneReponse;
if (!Array.isArray(bonneReponse) || !bonneReponse.length) signaler("reglages.json", "messages.bonneReponse : il faut une liste d'au moins un message (\"bonneReponse\": [\"C'est ça.\"])");
else bonneReponse.forEach((m, i) => {
  const ou = `reglages.json messages.bonneReponse n°${i + 1}`;
  verifierTexte(ou, m, MAX_MOTS_MESSAGE);
  if (typeof m === "string" && m.includes("!")) signaler(ou, `pas de point d'exclamation : « ${m} »`);
  if (bonneReponse.indexOf(m) !== i) signaler(ou, `en double : « ${m} »`);
});
// Accueil à trois sections (LCM-19) : la section conseillée.
const CONSEILS = ["auto", "lire", "ecrire", "maths"];
if (!CONSEILS.includes(r.accueil?.conseil)) signaler("reglages.json", `accueil.conseil doit valoir ${CONSEILS.map((c) => `"${c}"`).join(", ")} (actuellement : ${r.accueil?.conseil})`);
if (!(r.voyages ?? []).some((v) => v.etapes?.length >= 2)) signaler("reglages.json", "il faut au moins un voyage avec des étapes");
const idsVoyages = new Set(), paysVus = [];
(r.voyages ?? []).forEach((v, i) => {
  const ou = `reglages.json voyage n°${i + 1} (${v.nom ?? "?"})`;
  if (!v.id || idsVoyages.has(v.id)) signaler(ou, "id manquant ou en double");
  idsVoyages.add(v.id);
  if (!v.nom) signaler(ou, "nom manquant");
  // Les voyages se regroupent par pays (LCM-19) : tous ceux d'un pays se suivent dans la liste.
  if (typeof v.pays !== "string" || !v.pays) signaler(ou, "pays manquant (\"pays\": \"Maroc\")");
  else if (paysVus.includes(v.pays) && paysVus.at(-1) !== v.pays) signaler(ou, `les voyages du pays « ${v.pays} » doivent se suivre dans la liste`);
  else if (paysVus.at(-1) !== v.pays) paysVus.push(v.pays);
  // Un voyage annoncé, pas encore prêt : "etapes": [] (affiché « Bientôt » dans Mes voyages).
  if (Array.isArray(v.etapes) && v.etapes.length === 0) return;
  if (!Array.isArray(v.etapes) || v.etapes.length < 2) return signaler(ou, "il faut au moins 2 étapes (ou aucune, pour un voyage « Bientôt »)");
  if (v.etapes[0].km !== 0) signaler(ou, "la première étape doit être à 0 km");
  v.etapes.forEach((e, j) => {
    if (!e.nom) signaler(ou, `étape n°${j + 1} sans nom`);
    if (j > 0 && !(e.km > v.etapes[j - 1].km)) signaler(ou, `l'étape « ${e.nom} » doit avoir plus de km que la précédente`);
    // Accueil en carte de voyage (LCM-16) : le décor doit exister (dessin dans js/decors.js, nom dans "decors").
    if (e.decor !== undefined && !(DECORS[e.decor] && typeof r.decors?.[e.decor] === "string"))
      signaler(ou, `étape « ${e.nom} » : décor « ${e.decor} » inconnu (décors dessinés : ${Object.keys(DECORS).filter((d) => d !== "route").join(", ")})`);
    if (e.phrase !== undefined) verifierTexte(`${ou}, étape « ${e.nom} »`, e.phrase, MAX_MOTS_MESSAGE);
  });
});
Object.entries(r.decors ?? {}).forEach(([cle, nom]) => {
  if (!DECORS[cle]) signaler("reglages.json decors", `« ${cle} » n'a pas de dessin dans js/decors.js`);
  if (typeof nom !== "string" || !nom) signaler("reglages.json decors", `« ${cle} » : le nom affiché manque`);
});
console.log(`${(r.voyages ?? []).length} voyages (${paysVus.join(", ")}), ${r.seance?.exercices} exercices par séance, ${Object.keys(r.decors ?? {}).length} décors d'étape`);
if (Array.isArray(bonneReponse)) console.log(`Bonne réponse : ${bonneReponse.map((m) => `« ${m} »`).join(", ")}`);

const compte = (l, k) => Object.entries(l.reduce((a, o) => ((a[o[k]] = (a[o[k]] ?? 0) + 1), a), {})).map(([c, n]) => `${c} ${n}`).join(", ");
console.log(`${mots.length} mots (${compte(mots, "theme")} | niveaux ${compte(mots, "niveau")})`);
console.log(`${sujets.length} sujets (${compte(sujets, "theme")} | niveaux ${compte(sujets, "niveau")} | ${compte(sujets.map((s) => ({ pays: s.pays ?? "maroc" })), "pays")})`);
// Module « Lire » (LCM-9) : combien d'exercices par niveau.
const motsNiveau1 = mots.filter((m) => !/[\s-]/.test(m.mot) && m.mot.length <= 7 && m.niveau <= 2).length;
const sujetsNiveau3 = sujets.filter(pourNiveau3).length;
console.log(`Lire : niveau 1 ${motsNiveau1} mots, niveau 2 ${phrases.length} phrases, niveau 3 ${sujetsNiveau3} textes`);
if (problemes.length) {
  console.log(`\n${problemes.length} point(s) à corriger :`);
  problemes.forEach((p) => console.log(" - " + p));
  process.exit(1);
}
console.log("Tout est bon.");
