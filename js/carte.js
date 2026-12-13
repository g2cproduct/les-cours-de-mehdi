// Accueil (LCM-16) : la carte du voyage en cours et les décors des étapes, d'après design/accueil-carte.pdf.
// Une route qui serpente, une pastille par étape : passées (vertes, coche), actuelle (jaune, voiture),
// à venir (numérotées), drapeau à l'arrivée. Pas de cadenas : une étape s'ouvre en roulant.
import { esc } from "./texte.js";
import { ICONES } from "./icones.js";
import { MOTIFS, AVEC_MER } from "./decors.js";

// Le tracé : un serpentin de rangées de 3 étapes, de bas en haut, qui change de sens à chaque rangée.
// x, y : fractions de la zone de la carte (de gauche à droite, de haut en bas).
// nom : le nom de l'étape va au-dessus (nom-haut) ou en dessous (nom-bas), du côté où la route ne passe pas.
// motif : où va le petit dessin du décor, en px depuis le centre de la pastille.
const COLONNES = [.12, .5, .88];
function points(n) {
  const rangees = Math.ceil(n / 3);
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / 3), c = i % 3, col = r % 2 ? 2 - c : c;
    const y = rangees === 1 ? .5 : .82 - (r * .7) / (rangees - 1);
    const bout = c === 0 && r > 0;                    // la route arrive d'en dessous
    const enHaut = r === rangees - 1 && r > 0 && col !== 1; // dernière rangée, au-dessus d'un nom placé en haut
    const motif = col === 1 ? [56, -34] : [col === 0 ? -46 : 46, r === 0 ? 0 : 6];
    return { x: COLONNES[col], y, nom: bout || enHaut ? "nom-haut" : "nom-bas", motif };
  });
}

// Le décor d'une étape : le sien, ou celui de l'étape d'avant. nouveau : le décor change à cette étape.
export function decorEtape(voyage, i) {
  const avant = i > 0 ? decorEtape(voyage, i - 1).nom : null;
  const propre = voyage.etapes[i].decor;
  return { nom: propre ?? avant, nouveau: Boolean(propre) && propre !== avant };
}

const pct = (v) => `${(v * 100).toFixed(1)}%`;

export function carteVoyage(v) {
  const etapes = v.voyage.etapes, n = etapes.length;
  const ici = etapes.indexOf(v.precedente);
  const P = points(n);
  const trace = (de, a) => P.slice(de, a + 1).map((p) => `${(p.x * 100).toFixed(1)},${(p.y * 100).toFixed(1)}`).join(" ");
  const ligne = (de, a, fond, tirets) => a <= de ? "" :
    `<polyline points="${trace(de, a)}" class="route-fond ${fond}" vector-effect="non-scaling-stroke"/>`
    + `<polyline points="${trace(de, a)}" class="route-tirets ${tirets}" vector-effect="non-scaling-stroke"/>`;

  let decors = "", mers = "";
  etapes.forEach((e, i) => {
    const d = decorEtape(v.voyage, i);
    if (!d.nouveau) return;
    const p = P[i];
    if (AVEC_MER.includes(d.nom)) mers += `<i class="mer ${p.x < .5 ? "gauche" : "droite"}" style="top:${pct(p.y)}"></i>`;
    else if (MOTIFS[d.nom]) decors += `<span class="motif" style="left:${pct(p.x)};top:${pct(p.y)};--dx:${p.motif[0]}px;--dy:${p.motif[1]}px">${MOTIFS[d.nom]}</span>`;
  });

  const pastilles = etapes.map((e, i) => {
    const p = P[i];
    const etat = i < ici ? "passee" : i === ici ? "actuelle" : "a-venir";
    const dedans = etat === "passee" ? ICONES.ok : etat === "actuelle" ? ICONES.voiture : i === n - 1 ? ICONES.drapeau : i + 1;
    const fin = i === n - 1 && etat === "a-venir" ? " arrivee" : "";
    return `<span class="pastille ${etat}${fin}" style="left:${pct(p.x)};top:${pct(p.y)}">${dedans}</span>`
      + `<span class="nom-etape ${etat} ${p.nom}" style="left:${pct(p.x)};top:${pct(p.y)}">${esc(e.nom)}</span>`;
  }).join("");

  const dire = `Carte du voyage. Étape ${ici + 1} sur ${n} : ${etapes[ici].nom}.`;
  return `<div class="carte-route" role="img" aria-label="${esc(dire)}">${mers}<div class="plan" aria-hidden="true">${decors}
    <svg class="trace" viewBox="0 0 100 100" preserveAspectRatio="none">${ligne(ici, n - 1, "a-venir", "a-venir")}${ligne(0, ici, "faite", "faite")}</svg>
    ${pastilles}</div></div>`;
}

// Après l'affichage : un nom d'étape qui dépasse du bord de la carte est ramené dedans.
export function recadrerNoms(racine) {
  const zone = racine.querySelector(".carte-route");
  if (!zone) return;
  const Z = zone.getBoundingClientRect();
  zone.querySelectorAll(".nom-etape").forEach((el) => {
    const r = el.getBoundingClientRect();
    const dx = r.left < Z.left ? Z.left - r.left : r.right > Z.right ? Z.right - r.right : 0;
    if (dx) el.style.marginLeft = `${dx}px`;
  });
}
