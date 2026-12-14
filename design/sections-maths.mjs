// Maquettes « Accueil à trois sections » et « Module Maths » (iPhone X, 375 × 812, sans défilement).
// Construit design/sections-maths.html (autonome, marche hors ligne), puis les captures PNG et le PDF.
//   node design/sections-maths.mjs
// Le style vient de l'appli elle-même : css/tokens.css, css/app.css, js/decors.js, js/carte.js, js/icones.js.
// Le script vérifie aussi qu'aucun écran ne déborde (rien ne doit défiler).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONES } from "../js/icones.js";
import { decor, DECORS } from "../js/decors.js";
import { carteVoyage } from "../js/carte.js";
import { insecables } from "../js/texte.js";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const lire = (f) => readFileSync(RACINE + f, "utf8");
const REGLAGES = JSON.parse(lire("contenu/reglages.json"));

// ---------- petites briques ----------
const svg = (d) => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// Icônes en plus, dans le style de js/icones.js (trait épais, 48 × 48).
const I = {
  ...ICONES,
  maths: svg('<rect x="6" y="6" width="36" height="36" rx="6"/><path d="M12 17h10M17 12v10M27 17h9M12 30l8 8M20 30l-8 8M27 31h9M27 37h9"/>'),
  retour: svg('<path d="M38 24H10M20 14 10 24l10 10"/>'),
  effacer: svg('<path d="M16 12h24a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H16L5 24z"/><path d="M22 19l10 10M32 19 22 29"/>'),
  pompe: svg('<path d="M8 42V9a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v33M5 42h26"/><rect x="12" y="11" width="12" height="9" rx="1.5"/><path d="M28 16h5a3 3 0 0 1 3 3v15a3 3 0 0 0 6 0V18l-5-6"/>'),
};
const ecouter = `<button class="ecouter" aria-label="Écouter">${I.ecouter}</button>`;
const lu = (contenu, { classe = "", habille = false } = {}) => habille
  ? `<div class="lu habille ${classe}">${ecouter}<div class="lu-texte">${contenu}</div></div>`
  : `<div class="lu ${classe}"><div class="lu-texte">${contenu}</div>${ecouter}</div>`;
const pause = `<button class="lien">Faire une pause</button>`;

// ---------- Maquette 1 : accueil, carte d'une section, mes voyages ----------
const voyage1 = REGLAGES.voyages[0];
const taza = voyage1.etapes.find((e) => e.nom === "Taza");

const accueil = `
  ${lu(`<div class="tag">Salut. On reprend la route ?</div><h1>Lire, Écrire ou Maths ?</h1>`, { classe: "titre-accueil" })}
  <div class="tuile-jour">
    <span class="panneau">Aujourd'hui</span>
    <div class="decor tuile-decor">${decor("montagnes", "bandeau")}
      <div class="tuile-nom"><span class="rond">${I.lire}</span><b>Lire</b></div></div>
    <div class="tuile-info"><span>Tu es à <b>Taza</b></span><span class="km-pastille">312 km</span></div>
    <button class="principal fleche">C'est parti${I.reponse}</button>
  </div>
  <div class="ou-bien">Ou bien</div>
  <div class="petites">
    <button class="tuile-petite"><span class="haut">${I.maths}<span class="km-mini">40 km</span></span><b>Maths</b><span class="ou-es">Berkane</span></button>
    <button class="tuile-petite bientot"><span class="haut">${I.ecrire}</span><b>Écrire</b><span class="ou-es">Bientôt</span></button>
  </div>
  <div class="bas">${pause}</div>`;

const carte = `
  <div class="entete-carte"><button class="retour">${I.retour}Accueil</button><span class="km-pastille avec-icone">${I.lire}Lire · 312 km</span></div>
  <div class="decor bandeau">${decor("montagnes", "bandeau")}${lu(`<span>Tu es à</span> <h1>Taza</h1>`, { classe: "ou" })}</div>
  <p class="reste">Encore 113 km jusqu'à Fès.</p>
  ${carteVoyage({ voyage: voyage1, precedente: taza })}
  <div class="bas"><button class="principal fleche">Rouler${I.reponse}</button><button class="lien">Mes voyages</button></div>`;

const verrou = (nom, etat) => `<li class="voyage verrouille"><b>${nom}</b><span class="etat">${I.progression}${etat}</span></li>`;
const voyages = `
  <div class="entete-carte"><button class="retour">${I.retour}Carte</button><span class="km-pastille avec-icone">${I.lire}Lire · 312 km</span></div>
  ${lu(`<h1>Mes voyages</h1>`)}
  <div class="pays">Maroc</div>
  <ul class="voyages">
    <li><button class="voyage en-cours"><span class="pastille-mini">${I.voiture}</span><span class="txt"><b>De Saïdia à Marrakech</b><span>Tu es à Taza</span></span><span class="aller">${I.reponse}</span></button></li>
    ${verrou("De Tanger à Saïdia", "Encore 643 km")}
  </ul>
  <div class="pays">France</div>
  <ul class="voyages">${verrou("La France des circuits", "Encore 1 203 km")}</ul>
  <div class="pays">Espagne</div>
  <ul class="voyages">${verrou("L'Espagne du foot", "Bientôt")}</ul>
  <div class="bas">${pause}</div>`;

// ---------- Maquette 2 : module Maths ----------
// etat : "question" | "indice" | "reponse" | "bien"
const entete = (niveau, etat) => {
  const fini = etat === "reponse" || etat === "bien";
  return `<div class="entete-lire"><div class="ligne"><span class="tag">Maths · niveau ${niveau}</span>
    <span class="km-total">${fini ? `<span class="gain">+10 km</span>` : ""}${I.voiture}<b>${fini ? 50 : 40} km</b></span></div>
    <div class="barre"><i style="width:${fini ? 50 : 33.3}%"></i></div></div>`;
};
const bulle = (etat, texte) => etat === "indice" ? `<div class="bulle">${I.indice}${lu(texte)}</div>`
  : etat === "reponse" ? `<div class="bulle">${I.reponse}${lu(texte)}</div>`
  : etat === "bien" ? `<div class="bulle bien">${I.ok}${lu(texte)}</div>` : "";
const principal = (etat, vide) => etat === "reponse" || etat === "bien"
  ? `<button class="principal">Continuer</button>` : `<button class="principal" disabled>${vide}</button>`;
const nb = (n, unite = "DH") => `<span class="nb">${n}</span> <span class="unite">${unite}</span>`;
const calc = (t) => `<span class="calc">${t}</span>`;

// Niveaux 1 et 2 : trois réponses à choisir. essais : réponses déjà tentées (pointillé), bonne : l'index juste.
function choix(etat, valeurs, bonne, essais) {
  return `<div class="choix trois">${valeurs.map((v, i) => {
    let c = "";
    if (etat === "indice" && i === essais[0]) c = "essaye";
    if (etat === "reponse" && essais.includes(i)) c = "essaye";
    if (etat === "reponse" && i === bonne) c = "montre";
    if (etat === "bien" && i === bonne) c = "bonne";
    return `<button class="choix-btn nombre ${c}">${nb(v)}${c === "bonne" ? I.ok : ""}</button>`;
  }).join("")}</div>`;
}

const billet = (v) => `<span class="billet">${v}</span>`;
const dessinPlein = `<div class="dessin plein">
  <div class="col">${I.pompe}<span class="leg">Le plein</span><span class="gros">300 DH</span></div>
  <div class="col"><span class="leg">Tu donnes</span><span class="billets">${billet(200)}${billet(200)}${billet(100)}</span><span class="gros">500 DH</span></div></div>`;

const pneu = `<svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true"><circle cx="24" cy="24" r="22" style="fill:var(--c-texte)"/><circle cx="24" cy="24" r="11" style="fill:var(--c-sable)"/><circle cx="24" cy="24" r="4" style="fill:var(--c-texte)"/></svg>`;
const dessinPneus = `<div class="dessin pneus">${Array(4).fill(`<span class="pneu">${pneu}<b>600 DH</b></span>`).join("")}</div>`;

function exoChoix({ niveau, etat, question, dessin, valeurs, bonne, essais, indice, reponse, bien }) {
  const texte = { indice, reponse, bien }[etat];
  return `<div class="exo">${entete(niveau, etat)}
    ${lu(`<h1 class="consigne">${question}</h1>`, { habille: true })}
    ${dessin}
    ${choix(etat, valeurs, bonne, essais)}
    <div class="bas">${bulle(etat, texte)}${principal(etat, "Choisis une réponse")}${pause}</div></div>`;
}

const N1 = {
  niveau: 1, question: "Le plein coûte 300 DH. Tu paies avec 500 DH. On te rend combien ?",
  dessin: dessinPlein, valeurs: [100, 200, 800], bonne: 1, essais: [2, 0],
  indice: "Pars de 300. Monte jusqu'à 500.",
  reponse: `C'était : <b>200 DH</b>.<br>${calc("500 − 300 = 200")}`,
  bien: `Bien vu.<br>${calc("500 − 300 = 200")}`,
};
const N2 = {
  niveau: 2, question: "4 pneus à 600 DH. Ça fait combien ?",
  dessin: dessinPneus, valeurs: ["604", "1 800", "2 400"], bonne: 2, essais: [1, 0],
  indice: "Ajoute 600 quatre fois.",
  reponse: `C'était : <b>2 400 DH</b>.<br>${calc("4 × 600 = 2 400")}`,
  bien: `Propre.<br>${calc("4 × 600 = 2 400")}`,
};

// Niveau 3 : réponse tapée sur un pavé numérique géant.
function exoPave(etat) {
  const fini = etat === "reponse" || etat === "bien";
  const champ = fini ? `<span class="champ ${etat === "bien" ? "bonne" : "montre"}">${nb(360)}</span>`
    : `<span class="champ vide"><span class="nb">?</span> <span class="unite">DH</span></span>`;
  const essai = etat === "indice" ? `<span class="essai-tape">440</span>` : "";
  const haut = etat === "question" ? lu(`<h1 class="consigne">Tu paies combien ?</h1>`)
    : bulle(etat, { indice: "10 % de 400, c'est 40 DH.", reponse: `C'était : <b>360 DH</b>.`, bien: "Bien vu." }[etat]);
  const ticket = `<div class="ticket">
    <div class="rang"><span>Vidange</span><b>400 DH</b></div>
    <div class="rang"><span>Le garage enlève</span><b>10 %</b></div>
    <div class="rang total"><span>À payer</span>${essai}${champ}</div></div>`;
  const pave = `<div class="pave">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="touche">${n}</button>`).join("")}
    <button class="touche zero">0</button><button class="touche" aria-label="Effacer">${I.effacer}</button></div>`;
  const calcul = `<div class="calcul"><span class="leg">Le calcul en deux étapes</span>
    <div class="ligne-calc"><span class="pas">1</span>10 % de 400 = 40</div>
    <div class="ligne-calc"><span class="pas">2</span>400 − 40 = <b>360</b></div></div>`;
  return `<div class="exo pave-exo">${entete(3, etat)}${haut}${ticket}${fini ? calcul : pave}
    <div class="bas">${principal(etat, "Tape ta réponse")}${pause}</div></div>`;
}

// ---------- les écrans et leurs notes ----------
const M1 = [
  { titre: "Accueil : trois sections", html: accueil, note: [
    "La section conseillée est la seule grande tuile. Elle porte le panneau jaune « Aujourd'hui » et le seul bouton bleu nuit : c'est l'action principale.",
    "Maths et Écrire restent à un toucher, en petit, sous « Ou bien ». Chaque tuile a son dessin, son étape et ses km.",
    "« Bientôt » : bord sable, texte gris, pas de cadenas. Rien n'est grisé au point d'avoir l'air cassé.",
    "Un seul bouton Écouter. Il dit : « Lire, Écrire ou Maths ? Aujourd'hui, je te conseille Lire. »",
    "Pas de total général : chaque section garde ses propres km, pour ne pas mélanger deux nombres.",
  ] },
  { titre: "Carte de la section Lire", html: carte, note: [
    "Le PDF repris tel quel : décor, « Encore 113 km jusqu'à Fès. », route, « Rouler ».",
    "Retour aux trois sections : bouton sable « ← Accueil » en haut à gauche, 64 px de haut. Il ne concurrence pas « Rouler ».",
    "La pastille jaune dit la section et ses km : « Lire · 312 km ». On sait toujours où on est.",
    "Le nom du voyage passe dans « Mes voyages », faute de place sur un iPhone X.",
    "Un seul bouton Écouter, dans le décor (comme dans l'appli).",
  ] },
  { titre: "Mes voyages (section Lire)", html: voyages, note: [
    "Regroupés par pays : Maroc, puis France, puis Espagne.",
    "Le voyage en cours est la seule carte blanche, bordée de bleu nuit, avec la voiture jaune de la carte. On la touche pour revenir à sa carte.",
    "Les suivants : bord sable, « Encore 643 km » ou « Bientôt ». Pas de cadenas : on dit ce qui reste à rouler.",
    "« Encore 1 203 km » pour la France : la fin du voyage en cours (643 km) plus Tanger → Saïdia (560 km).",
  ] },
];

const ETATS = [
  ["question", "1. L'exercice"], ["indice", "2. Après une erreur : l'indice"],
  ["reponse", "3. Après la 2ᵉ erreur : la réponse"], ["bien", "4. Bonne réponse : +10 km"],
];
const notesN1 = {
  question: ["Les deux nombres sont aussi dessinés : la pompe affiche 300 DH, et les billets font 500 DH.", "Trois grosses réponses côte à côte : 34 px gras, l'unité dessous. Bouton inactif : « Choisis une réponse »."],
  indice: ["« 800 » reste visible en pointillé gris, jamais barré.", "L'indice donne la méthode du caissier : partir de 300 et monter jusqu'à 500. Fond bleu ciel, avec son bouton Écouter."],
  reponse: ["La bonne réponse est montrée en bleu ciel, bord bleu nuit.", "La bulle montre aussi le calcul : 500 − 300 = 200. Les 10 km sont gagnés quand même."],
  bien: ["Vert pour ce qui est réussi, avec la coche.", "« Bien vu. » et le calcul, sans « bravo » ni point d'exclamation. +10 km en jaune sur bleu nuit."],
};
const notesN2 = {
  question: ["Quatre pneus dessinés, quatre étiquettes à 600 DH : on peut compter, ou multiplier.", "Mêmes boutons qu'au niveau 1 : il ne réapprend rien."],
  indice: ["L'indice ramène la multiplication à une addition : les 4 étiquettes sont dessinées.", "Pour une division, même principe : « 1 200 DH pour 4 amis. Chacun paie combien ? » avec 4 parts dessinées."],
  reponse: ["4 × 600 = 2 400 : la réponse et la façon de la trouver.", "Les espaces des milliers sont gardées : 2 400, jamais 2400."],
  bien: ["« Propre. » : autre mot de la charte, pour varier.", "Même écran qu'au niveau 1 : seule la question change."],
};
const notesN3 = {
  question: ["Le ticket du garage porte les données : la question tient en une ligne. « À payer » se remplit avec le pavé.", "Pavé géant : touches de 64 px, chiffres en 34 px gras, 0 en double largeur, effacer à droite. Pas de clavier de l'iPhone."],
  indice: ["La bulle prend la place de la question : le ticket garde toutes les données.", "L'essai « 440 » reste visible, en pointillé, à côté de la case vide.", "L'indice donne la première étape seulement."],
  reponse: ["Le pavé laisse la place au calcul, en deux étapes numérotées.", "La case montre 360 DH en bleu ciel, comme une réponse montrée aux niveaux 1 et 2."],
  bien: ["Même écran, en vert : « Bien vu. », la case verte, le calcul pour retenir la méthode.", "+10 km, comme partout."],
};

const M2 = [
  { titre: "Niveau 1 · additions et soustractions", sous: "3 réponses à choisir. Exemple : rendre la monnaie à la pompe.",
    ecrans: ETATS.map(([e, t]) => ({ titre: t, html: exoChoix({ ...N1, etat: e }), note: notesN1[e] })) },
  { titre: "Niveau 2 · multiplications et divisions", sous: "3 réponses à choisir. Exemple : le prix de 4 pneus.",
    ecrans: ETATS.map(([e, t]) => ({ titre: t, html: exoChoix({ ...N2, etat: e }), note: notesN2[e] })) },
  { titre: "Niveau 3 · deux étapes, pourcentages simples", sous: "Réponse à taper sur un pavé numérique géant. Exemple : une vidange avec 10 % de moins.",
    ecrans: ETATS.map(([e, t]) => ({ titre: t, html: exoPave(e), note: notesN3[e] })) },
];

// ---------- planche des dessins ----------
const jauge = `<svg viewBox="0 0 160 100" width="160" height="100" aria-hidden="true">
  <path d="M20 86 A60 60 0 0 1 140 86" style="fill:none;stroke:var(--c-sable);stroke-width:16;stroke-linecap:round"/>
  <path d="M20 86 A60 60 0 0 1 80 26" style="fill:none;stroke:var(--c-accent);stroke-width:16;stroke-linecap:round"/>
  <path d="M80 86 L80 38" style="fill:none;stroke:var(--c-texte);stroke-width:6;stroke-linecap:round"/><circle cx="80" cy="86" r="9" style="fill:var(--c-texte)"/>
  <text x="14" y="100" class="svg-t">0</text><text x="118" y="100" class="svg-t">50 L</text></svg>`;
const score = `<div class="tableau"><span class="eq">Raja</span><span class="sc">2</span><span class="tiret">–</span><span class="sc">1</span><span class="eq">Wydad</span></div>`;
const DESSINS = [
  ["Billets", "Niveau 1 · rendre la monnaie", `<div class="dessin plein seul">${dessinPlein.replace(/^<div class="dessin plein">|<\/div>$/g, "")}</div>`],
  ["Pneus et étiquettes", "Niveau 2 · « 4 pneus à 600 DH »", dessinPneus],
  ["Ticket du garage", "Niveau 3 · réduction de 10 %", `<div class="ticket"><div class="rang"><span>Vidange</span><b>400 DH</b></div><div class="rang"><span>Le garage enlève</span><b>10 %</b></div><div class="rang total"><span>À payer</span><span class="champ"><span class="nb">360</span> <span class="unite">DH</span></span></div></div>`],
  ["Jauge d'essence", "Niveau 3 · « Le réservoir fait 50 L. Il est à moitié. Il manque combien ? »", `<div class="dessin centre">${jauge}</div>`],
  ["Tableau de score", "Niveau 1 · « Le Raja mène 2 à 1. Combien de buts d'écart ? »", `<div class="dessin centre">${score}</div>`],
  ["Compteur kilométrique", "Niveau 2 · « 98 000 km. Vidange tous les 10 000 km. »", `<div class="dessin centre"><span class="compteur">${"098000".split("").map((c) => `<i>${c}</i>`).join("")}<span class="unite">km</span></span></div>`],
];

// ---------- la page ----------
const telephone = (html, { classe = "" } = {}) => `<div class="tel"><div class="ecran-tel">
  <div class="statut"><span>9:41</span><span class="encoche"></span><span class="batterie"><i></i></span></div>
  <div class="ecran ${classe}">${html}</div><div class="maison"><i></i></div></div></div>`;
const bloc = (e) => `<figure class="bloc"><figcaption>${e.titre}</figcaption>${telephone(e.html)}
  <ul class="note">${e.note.map((n) => `<li>${n}</li>`).join("")}</ul></figure>`;

// Espaces insécables dans le texte seulement (pas dans les attributs ni les tracés SVG).
const fines = (h) => h.replace(/>([^<]+)</g, (_, t) => ">" + insecables(t).replace(/ ([−×=+%])/g, "\u00A0$1") + "<");

const police = (g) => `url(data:font/woff2;base64,${readFileSync(RACINE + `fonts/atkinson-${g}.woff2`).toString("base64")})`;
const css = lire("css/tokens.css").replace('url("../fonts/atkinson-400.woff2")', police(400)).replace('url("../fonts/atkinson-700.woff2")', police(700))
  + lire("css/app.css") + readFileSync(new URL("./sections-maths.css", import.meta.url), "utf8");

const corps = `
<header class="page-tete">
  <div class="tag">En route · Les cours de Mehdi</div>
  <h1 class="page-titre">Accueil à trois sections et module Maths</h1>
  <p class="page-intro">Écrans iPhone X, 375 × 812, sans défilement. Même style que la carte de voyage validée : mêmes couleurs, mêmes décors, mêmes boutons. Les écrans sont faits avec le code de l'appli (couleurs de css/tokens.css, carte de js/carte.js, décors de js/decors.js).</p>
  <div class="regles">
    <div><b>Une action principale par écran,</b> en bleu nuit et jaune. « Faire une pause » juste en dessous.</div>
    <div><b>Une erreur n'a pas de couleur.</b> L'essai reste en pointillé gris, l'indice arrive en bleu ciel.</div>
    <div><b>+10 km par exercice,</b> même quand la réponse est montrée. Pas de score, pas de chrono.</div>
    <div><b>Les nombres d'abord :</b> 34 px gras, espace des milliers, unité à côté en plus petit.</div>
    <div><b>Un dessin porte les données :</b> billets, pneus, ticket. Il reste fixe : rien ne bouge.</div>
    <div><b>Écouter</b> : un carré de 64 px à droite du texte. Un seul sur l'accueil et sur la carte.</div>
  </div>
</header>

<section class="planche">
  <div class="planche-tete"><span class="numero">Maquette 1</span><h2>Accueil à trois sections</h2></div>
  <p class="sous">Trois sections : Lire, Écrire, Maths. Chacune a son voyage et ses km, sur les mêmes itinéraires.</p>
  <div class="rangee">${M1.map(bloc).join("")}</div>
</section>

${M2.map((n, i) => `<section class="planche">
  <div class="planche-tete">${i === 0 ? `<span class="numero">Maquette 2</span>` : ""}<h2>${i === 0 ? "Module Maths · " : ""}${n.titre}</h2></div>
  <p class="sous">${n.sous}</p>
  <div class="rangee">${n.ecrans.map(bloc).join("")}</div></section>`).join("")}

<section class="planche">
  <div class="planche-tete"><h2>Des dessins pour porter les nombres</h2></div>
  <p class="sous">Fixes, dans les couleurs de la charte. Chaque dessin redit les nombres de la question.</p>
  <div class="dessins">${DESSINS.map(([t, s, d]) => `<figure class="d-carte"><div class="d-zone">${d}</div><figcaption><b>${t}</b><span>${s}</span></figcaption></figure>`).join("")}</div>
</section>

<section class="planche">
  <div class="planche-tete"><h2>À décider avant de coder</h2></div>
  <ul class="questions">
    <li><b>Billets.</b> Il n'existe pas de billet de 500 DH. « Tu paies avec 500 DH » est dessiné avec 200 + 200 + 100.</li>
    <li><b>Section conseillée.</b> Proposition : celle qu'il a faite le moins récemment. L'accompagnant peut la fixer dans contenu/reglages.json (par exemple "conseil": "lire").</li>
    <li><b>Réglages à ajouter.</b> Un champ "pays" pour chaque voyage (Maroc, France, Espagne), et le voyage d'Espagne quand il sera prêt.</li>
    <li><b>Km par section.</b> La progression garde trois compteurs (lire, ecrire, maths). Les km actuels de Mehdi vont à Lire.</li>
    <li><b>Pavé du niveau 3.</b> Dessiné dans la page, pas le clavier de l'iPhone : les touches sont plus grandes et la mise en page ne bouge pas.</li>
  </ul>
</section>`;

const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>En route · Accueil à trois sections et module Maths</title>
<meta name="claude:search" content="Maquettes d'écrans iPhone pour une appli d'apprentissage pour adultes : accueil à trois sections (Lire, Écrire, Maths), carte de voyage au Maroc, liste des voyages, et module de calcul en trois niveaux avec indice, réponse et réussite. Style route de jour : fond crème, bleu nuit, jaune des panneaux, dessins simples de billets, pneus et ticket de garage. Une note de conception sous chaque écran.">
<style>${css}</style></head>
<body class="maquette">${fines(corps)}</body></html>`;
const SORTIE = fileURLToPath(new URL("./sections-maths.html", import.meta.url));
writeFileSync(SORTIE, html);
console.log("Écrit :", SORTIE);

// ---------- vérification, captures et PDF ----------
const { chromium } = createRequire(import.meta.url)("playwright");
const nav = await chromium.launch();
const page = await nav.newPage({ viewport: { width: 1872, height: 1000 }, deviceScaleFactor: 2 });
await page.goto("file://" + SORTIE);
await page.evaluate(() => document.fonts.ready);
const debords = await page.$$eval(".ecran", (els) => els.map((el, i) => {
  const r = el.getBoundingClientRect();
  const bas = Math.max(...[...el.querySelectorAll("*")].map((c) => c.getBoundingClientRect().bottom));
  const larg = Math.max(...[...el.querySelectorAll("*")].filter((c) => !c.closest(".carte-route,.decor")).map((c) => c.getBoundingClientRect().right));
  return { i, bas: Math.round(bas - r.bottom), droite: Math.round(larg - r.right), petits: [...el.querySelectorAll("*")].filter((c) => c.childNodes[0]?.nodeType === 3 && c.textContent.trim() && parseFloat(getComputedStyle(c).fontSize) < 18).map((c) => c.textContent.trim()).slice(0, 3) };
}).filter((d) => d.bas > 0 || d.droite > 0 || d.petits.length));
console.log(debords.length ? debords : "Aucun écran ne déborde, aucun texte sous 18 px.");
const planches = await page.$$(".planche");
const noms = ["accueil-sections", "maths-niveau-1", "maths-niveau-2", "maths-niveau-3", "maths-dessins", "a-decider"];
for (const [i, p] of planches.entries()) await p.screenshot({ path: fileURLToPath(new URL(`./sections-maths-${noms[i]}.png`, import.meta.url)) });
await page.emulateMedia({ media: "screen" });
const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
await page.pdf({ path: fileURLToPath(new URL("./sections-maths.pdf", import.meta.url)), width: `${largeur}px`, printBackground: true, preferCSSPageSize: false, height: "1560px" });
await nav.close();
