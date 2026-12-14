// Les trois sections de l'accueil (LCM-19, design/sections-maths.pdf, maquette 1).
// Chaque section a ses kilomètres sur les mêmes voyages (js/progression.js).
// pret : le module existe dans l'appli. Une section pas prête a sa tuile, avec « Bientôt ».
import { progression } from "./progression.js";

export const SECTIONS = [
  { id: "lire", nom: "Lire", pret: true },
  { id: "ecrire", nom: "Écrire", pret: false },
  { id: "maths", nom: "Maths", pret: false },
];
export const section = (id) => SECTIONS.find((s) => s.id === id) ?? SECTIONS[0];

// La section conseillée : celle fixée dans reglages.json (accueil.conseil), si elle est prête.
// Sinon ("auto") : parmi les sections prêtes, celle dont la dernière séance est la plus ancienne
// (une section jamais faite passe en premier ; à égalité, l'ordre Lire, Écrire, Maths).
export function sectionConseillee(reglages) {
  const pretes = SECTIONS.filter((s) => s.pret);
  const fixee = pretes.find((s) => s.id === reglages.accueil?.conseil);
  if (fixee) return fixee;
  const quand = (s) => progression().derniere?.[s.id] ?? "";
  return pretes.reduce((a, b) => (quand(b) < quand(a) ? b : a));
}
