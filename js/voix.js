// Lecture à voix haute (LCM-7), avec la Web Speech API.
// - On choisit la meilleure voix française présente sur le téléphone (voix « Premium » ou « Améliorée » d'abord).
// - Le mot lu est surligné pendant la lecture, pour relier le son à l'écrit.
// - Sur iPhone, la voix ne démarre qu'après un appui : on ne parle donc qu'en réponse à un bouton.
import { insecables } from "./texte.js";

// Vitesses : contenu/reglages.json, partie « voix » (valeurs par défaut dans js/donnees.js).
let reglage = { vitesse: 1, vitesseLente: 0.7 };
export function reglerVoix(r) { if (r) reglage = { ...reglage, ...r }; }

export const voixDisponible = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

// ---------- choix de la voix ----------
// Voix « fantaisie » d'Apple (Eloquence, effets) : à éviter pour lire à un adulte.
const FANTAISIE = /eloquence|novelty|\b(grandma|grandpa|bubbles|bells|boing|cellos|organ|trinoids|whisper|zarvox|bad news|good news|superstar|jester|wobble|albert|bahh|rocko|shelley|flo|reed|sandy|eddy|jacques)\b/i;

export function noteVoix(v) {
  const lang = (v.lang || "").replace("_", "-").toLowerCase();
  if (!lang.startsWith("fr")) return -Infinity;
  const nom = `${v.name} ${v.voiceURI}`.toLowerCase();
  let n = 0;
  if (lang === "fr-fr") n += 40; // accent de France d'abord, puis Canada, Belgique, Suisse
  if (/premium/.test(nom)) n += 30;
  else if (/enhanced|améliorée|amelioree|natural|neural/.test(nom)) n += 20;
  if (/compact/.test(nom)) n -= 5;
  if (FANTAISIE.test(nom)) n -= 100;
  if (v.localService) n += 2; // marche hors ligne
  if (v.default) n += 1;
  return n;
}

// L'accompagnant peut imposer une voix (écran #voix). Le choix est gardé sur le téléphone.
const CLE_VOIX = "lcm.voix";
const voixImposee = () => { try { return localStorage.getItem(CLE_VOIX); } catch { return null; } };
export const voixAutomatique = () => !voixImposee();

let voix = null;
export function voixFrancaises() {
  if (!voixDisponible()) return [];
  return speechSynthesis.getVoices().filter((v) => noteVoix(v) > -Infinity).sort((a, b) => noteVoix(b) - noteVoix(a));
}
function choisirVoix() {
  const liste = voixFrancaises(), imposee = voixImposee();
  voix = (imposee && liste.find((v) => v.voiceURI === imposee)) || liste[0] || null;
}
export const voixChoisie = () => voix;
// uri = null : retour au choix automatique.
export function imposerVoix(uri) {
  try { uri ? localStorage.setItem(CLE_VOIX, uri) : localStorage.removeItem(CLE_VOIX); } catch { /* stockage plein */ }
  choisirVoix();
}

if (voixDisponible()) {
  choisirVoix();
  speechSynthesis.addEventListener?.("voiceschanged", choisirVoix);
}

// ---------- texte à lire ----------
// Un texte affiché est découpé en mots. Chaque mot a sa forme écrite (affichée, surlignée) et sa forme dite
// (« 65 000 DH » se dit « 65000 dirhams »). On garde où chaque mot commence dans la phrase dite,
// pour retrouver le mot à surligner quand la voix avance.
const MOT = /\+?\d+(?:[   ]\d{3})*(?:[.,]\d+)?|[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
const UNITES = { DH: "dirhams", km: "kilomètres", h: "heures", ch: "chevaux" };

function direMot(mot, apresNombre) {
  if (/^\+?\d/.test(mot)) return (mot.startsWith("+") ? "plus " : "") + mot.slice(mot.startsWith("+") ? 1 : 0).replace(/[   ]/g, "");
  if (apresNombre && UNITES[mot]) return UNITES[mot];
  if (mot === "DH") return "dirhams";
  return mot;
}
const direEntre = (t) => t.replace(/[  ]/g, " ").replace(/\s*·\s*/g, ", ").replace(/€/g, " euros").replace(/…/g, "... ");

// Découpe un texte. Renvoie les morceaux (mots et entre-deux) et la phrase dite.
export function decouper(texte) {
  const t = insecables(texte);
  const morceaux = [];
  let dit = "", fin = 0, apresNombre = false, i = 0;
  for (const m of t.matchAll(MOT)) {
    const entre = t.slice(fin, m.index);
    if (entre) { morceaux.push({ texte: entre }); dit += direEntre(entre); }
    const forme = direMot(m[0], apresNombre);
    morceaux.push({ texte: m[0], mot: i++, debut: dit.length, fin: dit.length + forme.length });
    dit += forme;
    apresNombre = /\d$/.test(m[0]);
    fin = m.index + m[0].length;
  }
  if (fin < t.length) { morceaux.push({ texte: t.slice(fin) }); dit += direEntre(t.slice(fin)); }
  return { morceaux, dit };
}

// ---------- lecture ----------
let enCours = null; // { bouton, mots, fini }

function arreter() {
  if (!enCours) return;
  const { bouton, mots } = enCours;
  enCours = null;
  bouton?.classList.remove("parle");
  bouton?.setAttribute("aria-pressed", "false");
  mots.forEach((s) => s.classList.remove("lu-maintenant"));
}

export function taire() {
  arreter();
  if (voixDisponible() && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
}

// Lit un texte. Options : bouton (qui change d'aspect pendant la lecture), mots (les <span> à surligner,
// dans l'ordre, avec data-debut et data-fin dans la phrase dite), lent (pour un indice « écoute lentement »).
export function parler(dit, { bouton = null, mots = [], lent = false } = {}) {
  if (!voixDisponible() || !dit) return;
  const memeBouton = enCours && bouton && enCours.bouton === bouton;
  taire();
  if (memeBouton) return; // deuxième appui sur le même bouton : on arrête
  const u = new SpeechSynthesisUtterance(dit);
  u.lang = voix?.lang ?? "fr-FR";
  if (voix) u.voice = voix;
  u.rate = lent ? reglage.vitesseLente : reglage.vitesse;
  const etat = { bouton, mots };
  enCours = etat;
  bouton?.classList.add("parle");
  bouton?.setAttribute("aria-pressed", "true");
  let precedent = null;
  u.onboundary = (e) => {
    if (enCours !== etat || (e.name && e.name !== "word")) return;
    const s = mots.find((x) => e.charIndex < +x.dataset.fin) ?? null;
    if (s === precedent) return;
    precedent?.classList.remove("lu-maintenant");
    s?.classList.add("lu-maintenant");
    precedent = s;
  };
  const finir = () => { if (enCours === etat) arreter(); };
  u.onend = finir;
  u.onerror = finir;
  speechSynthesis.speak(u);
}

// Lit le bloc qui contient ce bouton Écouter : ses mots surlignés, puis la « suite » éventuelle (dite sans être affichée).
export function lireBloc(bouton) {
  const bloc = bouton.closest(".lu");
  if (!bloc) return parler(bouton.dataset.dire, { bouton });
  const mots = [...bloc.querySelectorAll("[data-fin]")];
  parler(bloc.dataset.dire, { bouton, mots, lent: bouton.dataset.lent === "1" });
}
