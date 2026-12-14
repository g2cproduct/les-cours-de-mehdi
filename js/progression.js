// Progression enregistrée sur le téléphone (localStorage), sans compte.
const CLE = "lcm.progression";
// Version 2 (LCM-19) : des kilomètres par section (lire, ecrire, maths), sur les mêmes voyages.
// kmVus : par section, les arrivées d'étape déjà montrées, jusqu'à ce total de kilomètres (LCM-16).
// derniere : par section, le début de la dernière séance (pour conseiller une section sur l'accueil).
export const SECTIONS_KM = ["lire", "ecrire", "maths"];
const PAR_SECTION = (v) => Object.fromEntries(SECTIONS_KM.map((s) => [s, v]));
const VIDE = () => ({ version: 2, km: PAR_SECTION(0), kmVus: PAR_SECTION(0), derniere: PAR_SECTION(null), seances: 0, motsVus: [], jours: {}, doux: {}, lire: LIRE_VIDE(), debut: new Date().toISOString() });
// Module « Lire » (js/lire.js). historique, adaptations et niveaux servent à la partie accompagnant (LCM-11).
const LIRE_VIDE = () => ({ niveau: 1, reussites: { 1: 0, 2: 0, 3: 0 }, facile: null, vus: { phrase: [], sujet: [] }, historique: [], adaptations: [], niveaux: [] });

// Version 1 (un seul total de km) : tous les kilomètres déjà gagnés vont à « Lire », sans rien perdre.
function migrer(lu) {
  if (lu.version !== 1) return lu;
  const km = Number(lu.km) || 0;
  return { ...lu, version: 2, km: { ...PAR_SECTION(0), lire: km }, kmVus: { ...PAR_SECTION(0), lire: Number(lu.kmVus ?? km) || 0 } };
}

let etat = VIDE();
export function chargerProgression() {
  try {
    const lu = migrer(JSON.parse(localStorage.getItem(CLE)) ?? {});
    if (lu.version === 2) {
      const v = VIDE();
      etat = { ...v, ...lu, km: { ...v.km, ...lu.km }, kmVus: { ...v.kmVus, ...lu.kmVus }, derniere: { ...v.derniere, ...lu.derniere }, lire: { ...LIRE_VIDE(), ...lu.lire } };
      sauver();
    }
  } catch { /* données illisibles : on repart de zéro sans rien dire */ }
  navigator.storage?.persist?.().catch(() => {});
  return etat;
}
export const progression = () => etat;
export function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage plein : on continue */ }
}

// Jour au format AAAA-MM-JJ, à l'heure du téléphone.
export const jourDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function aujourdhui(maintenant = new Date()) {
  const j = jourDe(maintenant);
  etat.jours[j] ??= { minutes: 0, km: 0, seances: 0, exercices: 0 };
  return etat.jours[j];
}

// Les kilomètres d'une section.
export const kmDe = (section) => etat.km[section] ?? 0;
export function gagnerKm(section, n, maintenant = new Date()) {
  etat.km[section] = kmDe(section) + n;
  aujourdhui(maintenant).km += n;
}
export function debutSeance(section, maintenant = new Date()) {
  etat.derniere[section] = maintenant.toISOString();
}
export function ajouterMinutes(min, maintenant = new Date()) {
  aujourdhui(maintenant).minutes += min;
}

// ---- Voyages ----
// Chaque section roule sur les mêmes voyages, avec ses propres kilomètres : les fonctions ci-dessous prennent
// le total de la section. Les kilomètres sont un total. Chaque voyage en prend sa longueur, dans l'ordre des réglages.
// Ainsi, ajouter ou modifier un voyage dans reglages.json ne fait jamais perdre de kilomètres.
export const longueur = (v) => v.etapes[v.etapes.length - 1].km;

export function voyages(reglages, km) {
  let reste = km, actuelTrouve = false;
  return reglages.voyages.map((v, index) => {
    const L = longueur(v);
    let statut, kmDansVoyage;
    if (!actuelTrouve && reste >= L && index < reglages.voyages.length - 1) {
      statut = "termine"; kmDansVoyage = L; reste -= L;
    } else if (!actuelTrouve) {
      actuelTrouve = true; kmDansVoyage = Math.min(reste, L);
      statut = reste >= L ? "termine" : "en-cours";
    } else { statut = "verrouille"; kmDansVoyage = 0; }
    return { voyage: v, index, statut, kmDansVoyage, longueur: L };
  });
}

// Le voyage en cours : le premier qui n'est pas terminé (ou le dernier si tout est fait).
export function voyageActuel(reglages, km) {
  const liste = voyages(reglages, km);
  const v = liste.find((x) => x.statut === "en-cours") ?? liste[liste.length - 1];
  if (!v) return null;
  const e = v.voyage.etapes, k = v.kmDansVoyage;
  const suivante = e.find((x) => x.km > k) ?? null;
  const precedente = [...e].reverse().find((x) => x.km <= k) ?? e[0];
  const fraction = suivante ? (k - precedente.km) / (suivante.km - precedente.km) : 1;
  return { ...v, precedente, suivante, fraction, toutFini: v.statut === "termine" };
}

// Ce qui a changé sur la route entre deux totaux de kilomètres (pour le message de fin de séance).
export function evenementsRoute(reglages, kmAvant, kmApres) {
  const avant = voyages(reglages, kmAvant), apres = voyages(reglages, kmApres);
  const etapes = [], voyagesFinis = [];
  apres.forEach((v, i) => {
    const kA = avant[i].kmDansVoyage, kB = v.kmDansVoyage;
    v.voyage.etapes.forEach((e) => { if (e.km > 0 && e.km > kA && e.km <= kB) etapes.push(e); });
    if (avant[i].statut !== "termine" && v.statut === "termine") voyagesFinis.push(v.voyage);
  });
  return { etapes, voyagesFinis, nouveauVoyage: voyagesFinis.length ? voyageActuel(reglages, kmApres) : null };
}

// Dans une section, l'étape à fêter s'il y en a une qu'il n'a pas encore vue (la dernière passée), avec son voyage et son rang.
export function arriveeAMontrer(reglages, section) {
  const ev = evenementsRoute(reglages, etat.kmVus[section] ?? 0, kmDe(section));
  const etape = ev.etapes.at(-1);
  if (!etape) return null;
  const voyage = reglages.voyages.find((v) => v.etapes.includes(etape));
  return { etape, voyage, index: voyage.etapes.indexOf(etape) };
}
export function arriveeVue(section) { etat.kmVus[section] = kmDe(section); sauver(); }
