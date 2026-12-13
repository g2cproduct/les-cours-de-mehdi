// Bloc de texte « à écouter » : le texte, découpé en mots, et son bouton Écouter (carré de 64 px, à droite).
// Utilisé par tous les écrans pour les consignes et les textes (CHARTE.md, § 4).
//
//   lu([{ texte: "Lis la phrase.", tag: "h1" }])
//   lu([{ texte: "Belle séance.", tag: "h1" }, { texte: "+80 km", classe: "gros-km" }], { suite: "À bientôt." })
//
// Chaque ligne : texte, tag (div par défaut), classe, attrs (ex. 'tabindex="-1"'), dire: false (affichée, pas lue).
// Options : suite (lue après les lignes, sans être affichée), lent (lecture lente), classe (du bloc).
import { decouper, voixDisponible } from "./voix.js";
import { ICONES } from "./icones.js";

const html = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const finPhrase = /[.?!:…]\s*$/;

export function lu(lignes, { suite = "", lent = false, classe = "" } = {}) {
  let dit = "", contenu = "";
  for (const l of lignes) {
    const tag = l.tag ?? "div";
    const ouvre = `<${tag}${l.classe ? ` class="${l.classe}"` : ""}${l.attrs ? " " + l.attrs : ""}>`;
    const { morceaux, dit: d } = decouper(l.texte);
    if (l.dire === false) { contenu += ouvre + html(morceaux.map((m) => m.texte).join("")) + `</${tag}>`; continue; }
    const sep = !dit ? "" : finPhrase.test(dit) ? " " : ". ";
    const decalage = dit.length + sep.length;
    dit += sep + d;
    contenu += ouvre + morceaux.map((m) => m.mot === undefined ? html(m.texte)
      : `<span class="m" data-debut="${m.debut + decalage}" data-fin="${m.fin + decalage}">${html(m.texte)}</span>`).join("") + `</${tag}>`;
  }
  if (suite) dit += (dit && !finPhrase.test(dit) ? ". " : " ") + decouper(suite).dit;
  const bouton = voixDisponible()
    ? `<button class="ecouter" data-action="ecouter" aria-label="Écouter" aria-pressed="false"${lent ? ' data-lent="1"' : ""}>${ICONES.ecouter}</button>` : "";
  return `<div class="lu${classe ? " " + classe : ""}" data-dire="${html(dit)}"><div class="lu-texte">${contenu}</div>${bouton}</div>`;
}
