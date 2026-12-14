// Module « Lire » (LCM-9) : choix des exercices, réponses, adaptation et écran.
// Le texte des exercices vient de contenu/ (mots.json, phrases.json, sujets.json).
//   Niveau 1 : écouter un mot, le retrouver écrit (4 mots, 3 en version facile).
//   Niveau 2 : lire une phrase, répondre à une question (3 réponses, 2 en version facile).
//   Niveau 3 : lire un petit texte, une question par écran (3 réponses, 2 en version facile).
// Pour chaque question : 1er essai non retenu → indice ; 2e → la réponse est montrée (CHARTE.md § 7).
// Après une bonne réponse, un mot tiré au hasard dans contenu/reglages.json (messages.bonneReponse).
// Un exercice où la réponse a été montrée rend le suivant plus facile, sans le dire.
import { progression } from "./progression.js";
import { lu } from "./lu.js";
import { esc, nombre } from "./texte.js";
import { ICONES } from "./icones.js";

const CONSIGNES = { 1: "Écoute le mot. Trouve-le écrit.", 2: "Lis la phrase, puis réponds." };
const HISTORIQUE_MAX = 3000;

const melanger = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plat = (s) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// ---------- état gardé sur le téléphone ----------
// progression().lire : niveau, reussites (par niveau), facile (id de l'exercice qui rend le suivant plus facile),
// vus, historique (un enregistrement par exercice), adaptations, niveaux (passages d'un niveau à l'autre).
export function etatLire(reglages) {
  const L = progression().lire;
  if (L.niveau < reglages.lire.niveauDepart) {
    L.niveaux.push({ date: new Date().toISOString(), de: L.niveau, a: reglages.lire.niveauDepart, raison: "reglage" });
    L.niveau = reglages.lire.niveauDepart;
  }
  return L;
}

// ---------- fabrication des exercices ----------
// Un exercice : { niveau, type, id, facile, texte, mot, consigne, questions: [{ question, choix, bonne, indice, passage, reponse }],
//                 q (question en cours), essais, choisi, etat ("question" | "indice" | "reponse" | "bien"), resultats }
function exercice(base) {
  return { texte: null, mot: null, consigne: CONSIGNES[base.niveau] ?? null, q: 0, essais: [], choisi: null, etat: "question", resultats: [], ...base };
}
function question(q, facile, texte, D) {
  const choix = melanger([q.reponse, ...q.autres.slice(0, facile ? 1 : 2)]);
  return { question: q.question, choix, bonne: choix.indexOf(q.reponse), indice: { lignes: [{ texte: q.indice }] }, passage: q.passage,
    reponse: q.reponse, enPhrase: enPhrase(q.reponse, texte, D) };
}
// Pour « C'était : samedi. » : la majuscule de la réponse tombe, sauf pour un nom propre
// (une marque de mots.json, ou un mot écrit avec sa majuscule au milieu d'une phrase du texte).
function enPhrase(reponse, texte, D) {
  const premier = reponse.split(/[\s']/)[0];
  if (!/^\p{Lu}/u.test(premier)) return reponse;
  const echappe = premier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const auMilieu = new RegExp(`[^.!?:\\s]\\s+${echappe}(?!\\p{L})`, "u");
  if (D.mots.some((m) => m.mot === premier) || texte.some((l) => auMilieu.test(l))) return reponse;
  return reponse[0].toLowerCase() + reponse.slice(1);
}
// Prend un élément pas encore vu ; quand tout a été vu, on recommence.
function prendre(liste, vus) {
  let reste = liste.filter((x) => !vus.includes(x.id));
  if (!reste.length) { vus.splice(0, vus.length, ...vus.filter((id) => !liste.some((x) => x.id === id))); reste = liste; }
  return melanger(reste)[0] ?? null;
}

// Niveau 1 : des mots d'un seul morceau, de 7 lettres au plus, pour tenir sur deux colonnes (iPhone X).
const motSimple = (m) => !/[\s-]/.test(m.mot) && m.mot.length <= 7;
const proches = (a, b) => plat(a.mot).includes(plat(b.mot)) || plat(b.mot).includes(plat(a.mot));

function niveau1(D, L, facile) {
  const p = progression();
  const cibles = D.mots.filter((m) => motSimple(m) && m.niveau <= 2);
  const m = prendre(cibles, p.motsVus);
  if (!m) return null;
  const autresMots = (filtre) => melanger(D.mots.filter((x) => motSimple(x) && x.id !== m.id && !proches(x, m) && filtre(x)));
  let autres;
  if (facile) {
    // 3 mots qui commencent tous par une lettre différente.
    autres = [];
    for (const x of [...autresMots((x) => x.theme === m.theme), ...autresMots(() => true)]) {
      if (autres.length === 2) break;
      if (![m, ...autres].some((y) => plat(y.mot)[0] === plat(x.mot)[0])) autres.push(x);
    }
  } else {
    // 4 mots du même thème, dont si possible deux qui commencent par la même lettre (comme sur la maquette).
    const memeLettre = autresMots((x) => plat(x.mot)[0] === plat(m.mot)[0]).slice(0, 2);
    autres = [...memeLettre, ...autresMots((x) => x.theme === m.theme && !memeLettre.includes(x))].slice(0, 3);
  }
  const choix = melanger([m.mot, ...autres.map((x) => x.mot)]);
  const syllabes = m.syllabes.split("/").join("… ") + ".";
  return exercice({
    niveau: 1, type: "mot", id: m.id, facile, mot: m.mot,
    questions: [{ question: null, choix, bonne: choix.indexOf(m.mot), reponse: m.mot, enPhrase: m.mot, passage: null,
      indice: { lignes: [{ texte: "Écoute lentement : ", tag: "span" }, { texte: syllabes, tag: "span", dire: false }], suite: m.mot, lent: true } }],
  });
}

function niveau2(D, L, facile) {
  const ph = prendre(D.phrases, L.vus.phrase);
  if (!ph) return null;
  return exercice({ niveau: 2, type: "phrase", id: ph.id, facile, texte: [ph.phrase], questions: [question(ph, facile, [ph.phrase], D)] });
}

const sujetPret = (s) => s.questions?.length >= 2 && s.questions.every((q) => Array.isArray(q.autres) && q.autres.length >= 2);
function niveau3(D, L, facile) {
  const s = prendre(D.sujets.filter(sujetPret), L.vus.sujet);
  if (!s) return null;
  return exercice({ niveau: 3, type: "sujet", id: s.id, facile, texte: s.texte, questions: s.questions.slice(0, facile ? 2 : 3).map((q) => question(q, facile, s.texte, D)) });
}

const FABRIQUES = { 1: niveau1, 2: niveau2, 3: niveau3 };
export function nouvelExercice(D) {
  const L = etatLire(D.reglages), facile = !!L.facile;
  let ex = null;
  for (let n = L.niveau; n >= 1 && !ex; n--) ex = FABRIQUES[n](D, L, facile);
  if (ex && facile) {
    L.adaptations.push({ date: new Date().toISOString(), niveau: ex.niveau, apres: L.facile, exercice: ex.id });
    L.facile = null;
  }
  return ex;
}

// ---------- réponses ----------
export const fini = (ex) => ex.etat === "bien" || ex.etat === "reponse";
export const derniereQuestion = (ex) => ex.q === ex.questions.length - 1;

export function choisir(ex, i) {
  if (fini(ex) || ex.essais.includes(i)) return false;
  ex.choisi = i;
  return true;
}

export function valider(ex, bonneReponse) {
  const Q = ex.questions[ex.q];
  if (ex.choisi === null || fini(ex)) return;
  if (ex.choisi === Q.bonne) {
    ex.etat = "bien";
    ex.resultats[ex.q] = ex.essais.length ? "indice" : "premier-coup";
    ex.message = bonneReponse[Math.floor(Math.random() * bonneReponse.length)];
  } else {
    ex.essais.push(ex.choisi);
    ex.etat = ex.essais.length >= 2 ? "reponse" : "indice";
    if (ex.etat === "reponse") ex.resultats[ex.q] = "reponse";
  }
  ex.choisi = null;
}

export function questionSuivante(ex) {
  Object.assign(ex, { q: ex.q + 1, essais: [], choisi: null, etat: "question" });
}

// Fin de l'exercice : enregistrement pour l'accompagnant (LCM-11), adaptation et passage de niveau.
export function enregistrer(D, ex, maintenant = new Date()) {
  const L = etatLire(D.reglages), r = D.reglages.lire, date = maintenant.toISOString();
  const resultat = ex.resultats.includes("reponse") ? "reponse" : ex.resultats.includes("indice") ? "indice" : "premier-coup";
  L.historique.push({ date, niveau: ex.niveau, type: ex.type, id: ex.id, resultat, facile: ex.facile, ...(ex.questions.length > 1 ? { questions: ex.resultats } : {}) });
  if (L.historique.length > HISTORIQUE_MAX) L.historique.splice(0, L.historique.length - HISTORIQUE_MAX);
  (ex.type === "mot" ? progression().motsVus : L.vus[ex.type]).push(ex.id);
  if (resultat === "reponse") { L.facile = ex.id; return; }
  if (ex.facile || ex.niveau !== L.niveau) return; // seules les réussites au niveau en cours, en version normale, comptent
  L.reussites[L.niveau] = (L.reussites[L.niveau] ?? 0) + 1;
  const seuil = { 1: r.reussitesPourNiveau2, 2: r.reussitesPourNiveau3 }[L.niveau];
  if (seuil && L.reussites[L.niveau] >= seuil) {
    L.niveaux.push({ date, de: L.niveau, a: L.niveau + 1, raison: "reussites" });
    L.niveau++;
  }
}

// La part de la séance déjà faite, de 0 à 1 : la barre avance à chaque question répondue,
// d'un exercice entier divisé par le nombre de ses questions (LCM-21).
export function avanceeSeance(ex, faits, total) {
  const repondues = ex.q + (fini(ex) ? 1 : 0);
  return Math.min(1, (faits + repondues / ex.questions.length) / total);
}

// ---------- écran ----------
// Au niveau 3, la bulle de réponse dit seulement « C'était : … » : la place manque sur un petit écran,
// et le bouton dit déjà « Question suivante » ou « Continuer ».
const attrsH1 = 'tabindex="-1"';

// ctx : { km (total de la section), fraction (de la séance déjà faite, voir avanceeSeance), gain (km gagnés à cet exercice) }
// En haut, le même repère à tous les niveaux : « Lire · niveau 3 ». La barre est le seul repère de progression (LCM-21).
export function ecranLire(ex, ctx) {
  const Q = ex.questions[ex.q], final = fini(ex);
  const niveau = `Lire · niveau ${ex.niveau}`;
  const gain = final && derniereQuestion(ex) && ctx.gain ? `<span class="gain">+${nombre(ctx.gain)} km</span>` : "";
  const entete = `<div class="entete-lire"><div class="ligne"><span class="tag">${esc(niveau)}</span><span class="km-total">${gain}<b>${esc(nombre(ctx.km) + " km")}</b></span></div>
    <div class="barre" aria-hidden="true"><i style="width:${(ctx.fraction * 100).toFixed(1)}%"></i></div></div>`;

  // La consigne, ou à défaut la question, est le titre de l'écran.
  const titre = ex.consigne ?? Q.question;
  const consigne = lu([{ texte: titre, tag: "h1", attrs: attrsH1, classe: "consigne" }],
    { suite: ex.consigne ? "" : listeChoix(Q), classe: ex.consigne ? "bloc-consigne" : "" });

  const ecouterMot = ex.mot === null ? "" : `<div class="carte ecoute-mot">
    <button class="ecouter-mot" data-action="ecouter-mot" aria-pressed="false">${ICONES.ecouter}<span>Écouter le mot</span></button>
    <div class="petit">Écoute-le autant que tu veux.</div></div>`;

  const repere = ex.etat === "indice" ? Q.passage : ex.etat === "reponse" ? Q.reponse : null;
  const texte = !ex.texte ? "" : `<div class="carte texte-lire">${lu(ex.texte.map((t) => ({ texte: t, repere })), { habille: ex.texte.length > 1 })}</div>`;

  const laQuestion = ex.consigne && Q.question ? lu([{ texte: Q.question, classe: "question" }], { suite: listeChoix(Q) }) : "";

  const choix = Q.choix.map((c, i) => {
    let etat = "";
    if (ex.essais.includes(i)) etat = "essaye";
    else if (final && i === Q.bonne) etat = ex.etat === "bien" ? "bonne" : "montre";
    else if (i === ex.choisi) etat = "choisi";
    // Une fois la question finie, toucher un mot le lit (au niveau 1, pas avant : il faut le trouver en lisant).
    const action = final ? "dire-choix" : etat === "essaye" ? "" : "choisir";
    return `<button class="choix-btn ${etat}" ${action ? `data-action="${action}"` : "disabled"} data-i="${i}" aria-pressed="${etat === "choisi"}">
      <span>${esc(c)}</span>${etat === "bonne" ? ICONES.ok : ""}</button>`;
  }).join("");

  let bulle = "";
  if (ex.etat === "indice") bulle = `<div class="bulle indice">${ICONES.indice}${lu(Q.indice.lignes, { suite: Q.indice.suite, lent: Q.indice.lent })}</div>`;
  if (ex.etat === "reponse") bulle = `<div class="bulle reponse">${ICONES.reponse}${lu([{ texte: `C'était : ${Q.enPhrase}.${ex.niveau === 3 ? "" : " On continue."}` }])}</div>`;
  if (ex.etat === "bien") bulle = `<div class="bulle bien">${ICONES.ok}${lu([{ texte: ex.message }])}</div>`;

  // Niveau 3 (pas de consigne) : le texte d'abord, puis la question, comme sur la maquette.
  const haut = ex.consigne ? consigne + ecouterMot + texte + laQuestion : texte + consigne;
  return `<div class="exo">${entete}${haut}
    <div class="choix">${choix}</div>
    <div class="bas">${bulle}${boutonPrincipal(ex)}<button class="lien" data-action="pause">Faire une pause</button></div></div>`;
}

function boutonPrincipal(ex) {
  if (fini(ex)) {
    const texte = derniereQuestion(ex) ? "Continuer" : "Question suivante";
    return `<button class="principal" data-action="continuer">${texte}</button>`;
  }
  return `<button class="principal" data-action="valider"${ex.choisi === null ? " disabled" : ""}>${esc(texteAttente(ex))}</button>`;
}
// Le bouton inactif dit quoi faire ; il devient « Valider » dès qu'on a choisi.
export function texteAttente(ex) {
  if (ex.choisi !== null) return "Valider";
  const quoi = ex.niveau === 1 ? "mot" : "réponse";
  const un = ex.niveau === 1 ? "un" : "une";
  return ex.essais.length ? `Choisis ${un} autre ${quoi}` : `Choisis ${un} ${quoi}`;
}

// « La Dacia, la Clio ou la Golf ? » : lu après la question, pour que chaque réponse puisse être écoutée.
function listeChoix(Q) {
  const c = Q.choix;
  return c.length < 2 ? "" : `${c.slice(0, -1).join(", ")} ou ${c.at(-1)} ?`;
}
