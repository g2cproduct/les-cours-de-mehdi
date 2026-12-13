// Vérifie les fichiers de contenu/ : node outils/verifier-contenu.mjs
// Contrôle la forme des fichiers et quelques règles de CHARTE.md (phrases courtes, aucun mot qui juge).
import { readFileSync } from "node:fs";

const racine = new URL("../contenu/", import.meta.url);
const lire = (f) => JSON.parse(readFileSync(new URL(f, racine), "utf8"));
const problemes = [];
const signaler = (ou, msg) => problemes.push(`${ou} : ${msg}`);

const THEMES = ["voiture", "mecanique", "foot"];
const MOTS_INTERDITS = /\b(faux|fausse|erreur|raté|ratée|nul|nulle|échec|perdu)\b/i;
const MAX_MOTS = 10;
const compterMots = (t) => t.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
const verifierTexte = (ou, t) => {
  if (typeof t !== "string" || !t.trim()) return signaler(ou, "texte vide");
  if (compterMots(t) > MAX_MOTS) signaler(ou, `plus de ${MAX_MOTS} mots : « ${t} »`);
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
  (s.questions ?? []).forEach((q) => {
    verifierTexte(ou + " question", q.question);
    verifierTexte(ou + " indice", q.indice);
    if (!q.reponse) signaler(ou, "réponse manquante");
  });
  if (s.pays !== undefined && !["maroc", "france"].includes(s.pays)) signaler(ou, "pays doit être maroc ou france");
  if (s.ecrire !== undefined) verifierTexte(ou + " ecrire", s.ecrire);
});

// ---- reglages.json ----
const r = lire("reglages.json");
const nombreEntre = (ou, v, min, max) => (Number.isInteger(v) && v >= min && v <= max) || signaler("reglages.json", `${ou} doit être un nombre entier entre ${min} et ${max} (actuellement : ${v})`);
nombreEntre("seance.exercices", r.seance?.exercices, 1, 30);
nombreEntre("kilometres.parExercice", r.kilometres?.parExercice, 0, 1000);
nombreEntre("kilometres.parSeance", r.kilometres?.parSeance, 0, 1000);
nombreEntre("messagesDoux.minutesParJour", r.messagesDoux?.minutesParJour, 1, 600);
nombreEntre("messagesDoux.heureDuSoir", r.messagesDoux?.heureDuSoir, 0, 23);
for (const cle of ["vitesse", "vitesseLente"]) {
  const v = r.voix?.[cle];
  if (!(typeof v === "number" && v >= 0.5 && v <= 1.5)) signaler("reglages.json", `voix.${cle} doit être un nombre entre 0.5 et 1.5, avec un point (actuellement : ${v})`);
}
if (!Array.isArray(r.voyages) || !r.voyages.length) signaler("reglages.json", "il faut au moins un voyage");
const idsVoyages = new Set();
(r.voyages ?? []).forEach((v, i) => {
  const ou = `reglages.json voyage n°${i + 1} (${v.nom ?? "?"})`;
  if (!v.id || idsVoyages.has(v.id)) signaler(ou, "id manquant ou en double");
  idsVoyages.add(v.id);
  if (!v.nom) signaler(ou, "nom manquant");
  if (!Array.isArray(v.etapes) || v.etapes.length < 2) return signaler(ou, "il faut au moins 2 étapes");
  if (v.etapes[0].km !== 0) signaler(ou, "la première étape doit être à 0 km");
  v.etapes.forEach((e, j) => {
    if (!e.nom) signaler(ou, `étape n°${j + 1} sans nom`);
    if (j > 0 && !(e.km > v.etapes[j - 1].km)) signaler(ou, `l'étape « ${e.nom} » doit avoir plus de km que la précédente`);
  });
});
console.log(`${(r.voyages ?? []).length} voyages, ${r.seance?.exercices} exercices par séance`);

const compte = (l, k) => Object.entries(l.reduce((a, o) => ((a[o[k]] = (a[o[k]] ?? 0) + 1), a), {})).map(([c, n]) => `${c} ${n}`).join(", ");
console.log(`${mots.length} mots (${compte(mots, "theme")} | niveaux ${compte(mots, "niveau")})`);
console.log(`${sujets.length} sujets (${compte(sujets, "theme")} | niveaux ${compte(sujets, "niveau")} | ${compte(sujets.map((s) => ({ pays: s.pays ?? "maroc" })), "pays")})`);
if (problemes.length) {
  console.log(`\n${problemes.length} point(s) à corriger :`);
  problemes.forEach((p) => console.log(" - " + p));
  process.exit(1);
}
console.log("Tout est bon.");
