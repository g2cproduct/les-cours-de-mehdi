// Bloc de texte « à écouter » : le texte, découpé en mots, et son bouton Écouter (carré de 64 px, à droite).
// Utilisé par tous les écrans pour les consignes et les textes (CHARTE.md, § 4).
//
//   lu([{ texte: "Lis la phrase.", tag: "h1" }])
//   lu([{ texte: "Belle séance.", tag: "h1" }, { texte: "+80 km", classe: "gros-km" }], { suite: "À bientôt." })
//
// Chaque ligne : texte, tag (div par défaut), classe, attrs (ex. 'tabindex="-1"'), dire: false (affichée, pas lue),
// colle: true (lue d'un trait avec la ligne d'avant : « Tu es à » puis « Taza »),
// repere (un passage du texte à surligner en bleu ciel, pour un indice).
// Options : suite (lue après les lignes, sans être affichée), lent (lecture lente), classe (du bloc),
// habille (le bouton reste en haut à droite et les lignes du dessous reprennent toute la largeur : pour un texte long).
import { decouper, voixDisponible } from "./voix.js";
import { ICONES } from "./icones.js";
import { insecables } from "./texte.js";

const html = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const finPhrase = /[.?!:…]\s*$/;

export function lu(lignes, { suite = "", lent = false, classe = "", habille = false } = {}) {
  let dit = "", contenu = "";
  for (const l of lignes) {
    const tag = l.tag ?? "div";
    const ouvre = `<${tag}${l.classe ? ` class="${l.classe}"` : ""}${l.attrs ? " " + l.attrs : ""}>`;
    const { morceaux, dit: d } = decouper(l.texte);
    if (l.dire === false) { contenu += ouvre + html(morceaux.map((m) => m.texte).join("")) + `</${tag}>`; continue; }
    const zone = trouver(l.texte, l.repere);
    let pos = 0;
    const entoure = (m, h) => {
      const a = pos; pos += m.texte.length;
      if (!zone || pos <= zone[0] || a >= zone[1]) return h;
      return (a <= zone[0] ? '<mark class="repere">' : "") + h + (pos >= zone[1] ? "</mark>" : "");
    };
    const sep = !dit ? "" : finPhrase.test(dit) || l.colle ? " " : ". ";
    const decalage = dit.length + sep.length;
    dit += sep + d;
    contenu += ouvre + morceaux.map((m) => entoure(m, m.mot === undefined ? html(m.texte)
      : `<span class="m" data-debut="${m.debut + decalage}" data-fin="${m.fin + decalage}">${html(m.texte)}</span>`)).join("") + `</${tag}>`;
  }
  if (suite) dit += (dit && !finPhrase.test(dit) ? ". " : " ") + decouper(suite).dit;
  const bouton = voixDisponible()
    ? `<button class="ecouter" data-action="ecouter" aria-label="Écouter" aria-pressed="false"${lent ? ' data-lent="1"' : ""}>${ICONES.ecouter}</button>` : "";
  if (habille) return `<div class="lu habille${classe ? " " + classe : ""}" data-dire="${html(dit)}">${bouton}<div class="lu-texte">${contenu}</div></div>`;
  return `<div class="lu${classe ? " " + classe : ""}" data-dire="${html(dit)}"><div class="lu-texte">${contenu}</div>${bouton}</div>`;
}

// Où se trouve un passage dans le texte (sans tenir compte des majuscules ni des espaces insécables).
const plat = (s) => insecables(s).toLowerCase().replace(/[\u00A0\u202F]/g, " ");
function trouver(texte, passage) {
  if (!passage) return null;
  const i = plat(texte).indexOf(plat(passage));
  return i < 0 ? null : [i, i + insecables(passage).length];
}
