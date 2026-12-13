// Messages doux (CHARTE.md, section 7) : jamais bloquants, une seule fois par jour ou par soirée.
import { progression, sauver, jourDe, aujourdhui } from "./progression.js";

// Pour tester sans attendre : ajouter ?heure=23 ou ?minutes=25 à l'adresse de l'appli.
const test = new URLSearchParams(location.search);
const heureActuelle = (d) => (test.has("heure") ? Number(test.get("heure")) : d.getHours());
const minutesDuJour = (d) => (test.has("minutes") ? Number(test.get("minutes")) : aujourdhui(d).minutes);

// La soirée de 2 h du matin appartient à la veille.
const soireeDe = (d) => jourDe(new Date(d.getTime() - 5 * 3600 * 1000));

// Renvoie "soir", "duree" ou null.
export function messageDoux(reglages, maintenant = new Date()) {
  const { heureDuSoir, minutesParJour } = reglages.messagesDoux;
  const doux = progression().doux;
  const h = heureActuelle(maintenant);
  if ((h >= heureDuSoir || h < 5) && doux.soir !== soireeDe(maintenant)) return "soir";
  if (minutesDuJour(maintenant) >= minutesParJour && doux.duree !== jourDe(maintenant)) return "duree";
  return null;
}

export function marquerVu(type, maintenant = new Date()) {
  progression().doux[type] = type === "soir" ? soireeDe(maintenant) : jourDe(maintenant);
  sauver();
}
