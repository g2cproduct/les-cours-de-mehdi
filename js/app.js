// Les cours de Mehdi : navigation et écrans.
import { chargerDonnees } from "./donnees.js";
import { chargerProgression, progression, sauver, gagnerKm, ajouterMinutes, aujourdhui, voyages, voyageActuel, evenementsRoute, arriveeAMontrer, arriveeVue } from "./progression.js";
import { messageDoux, marquerVu } from "./doux.js";
import { parler, taire, lireBloc, reglerVoix, voixDisponible, voixFrancaises, voixChoisie, voixAutomatique, imposerVoix, noteVoix } from "./voix.js";
import { lu } from "./lu.js";
import { esc, nombre, aVille } from "./texte.js";
import { ICONES } from "./icones.js";
import { decor } from "./decors.js";
import { carteVoyage, decorEtape, recadrerNoms } from "./carte.js";
import { nouvelExercice, ecranLire, choisir, valider, fini, derniereQuestion, questionSuivante, enregistrer, texteAttente } from "./lire.js";

let D; // { reglages, mots, sujets }
const racine = document.getElementById("app");

// ---------- affichage ----------
const H1 = 'tabindex="-1"';
const titreLu = (texte, options) => lu([{ texte, tag: "h1", attrs: H1 }], options);
const bouton = (action, texte, classe = "principal") => `<button class="${classe}" data-action="${action}">${esc(texte)}</button>`;
const boutonFleche = (action, texte) => `<button class="principal fleche" data-action="${action}">${esc(texte)}${ICONES.reponse}</button>`;

// memeEcran : on redessine l'écran en cours (après « Valider »), sans fondu ni retour en haut.
function afficher(html, { memeEcran = false } = {}) {
  taire();
  racine.innerHTML = `<section class="ecran${memeEcran ? " meme" : ""}">${html}</section>`;
  if (memeEcran) return;
  window.scrollTo(0, 0);
  racine.querySelector("h1")?.focus({ preventScroll: true });
}

// ---------- écrans ----------
const ECRANS = {
  // La carte du voyage en cours (LCM-16, design/accueil-carte.pdf). Une étape pas encore fêtée passe avant.
  accueil() {
    if (montrerArrivee("accueil")) return;
    const v = voyageActuel(D.reglages);
    const ici = v.precedente, [a, ...nom] = aVille(ici.nom).split(" ");
    const reste = v.suivante ? `Encore ${nombre(v.suivante.km - v.kmDansVoyage)} km jusqu'${aVille(v.suivante.nom)}.` : "Voyage terminé.";
    const { nom: dec } = decorEtape(v.voyage, v.voyage.etapes.indexOf(ici));
    // Le bouton Écouter du décor lit aussi la ligne du dessous (« Encore 113 km jusqu'à Fès. »).
    afficher(`<div class="entete-carte"><b>${esc(v.voyage.nom)}</b><span class="km-pastille">${nombre(progression().km)} km</span></div>
      <div class="decor bandeau">${decor(dec, "bandeau")}${lu([{ texte: `Tu es ${a}`, tag: "span" }, { texte: nom.join(" "), tag: "h1", attrs: H1, colle: true }],
        { suite: reste, classe: "ou" })}</div>
      <p class="reste">${esc(reste)}</p>
      ${carteVoyage(v)}
      <div class="bas">${boutonFleche("rouler", "Rouler")}<button class="lien" data-action="voyages">Mes voyages</button></div>`);
    recadrerNoms(racine);
  },

  // Arrivée à une étape : son décor, sa phrase, et « Nouveau décor » si le décor change.
  arrivee({ etape, voyage, index }) {
    const d = decorEtape(voyage, index);
    const nouveau = d.nouveau ? `Nouveau décor : ${D.reglages.decors?.[d.nom] ?? d.nom}` : "";
    const [a, ...nom] = aVille(etape.nom).split(" ");
    afficher(`<div class="entete-carte"><b>Étape ${index + 1} sur ${voyage.etapes.length}</b><span class="km-pastille">${nombre(etape.km)} km</span></div>
      <div class="decor grand">${decor(d.nom)}</div>
      <div class="arrive">${lu([{ texte: `Tu arrives ${a}`, classe: "petit" }, { texte: nom.join(" "), tag: "h1", attrs: H1, colle: true },
        ...(etape.phrase ? [{ texte: etape.phrase, tag: "p", classe: "texte" }] : [])], { suite: nouveau })}
      ${nouveau ? `<div class="bulle bien nouveau">${ICONES.ok}<span>${esc(nouveau)}</span></div>` : ""}</div>
      <div class="bas">${bouton("apres-arrivee", "Continuer")}<button class="lien" data-action="pause">Faire une pause</button></div>`);
  },

  // Module « Lire » (js/lire.js).
  exercice(options) {
    const v = voyageActuel(D.reglages);
    const ex = seance.ex;
    afficher(ecranLire(ex, { km: progression().km, fraction: v ? v.kmDansVoyage / v.longueur : 0, gain: ex.gain }), options);
    ajusterAEcran(ex);
  },

  fin() {
    const r = seance.resultat;
    afficher(`<div class="tag">Fin de séance</div>${titreLu("Belle séance.")}
      ${lu([{ texte: `+${nombre(r.km)} km`, classe: "gros-km" }, ...(r.message ? [{ texte: r.message, tag: "p", classe: "texte" }] : [])])}
      <div class="bas">${bouton("pause", "Pause")}${bouton("encore", "Encore une séance", "secondaire")}</div>`);
  },

  doux(type) {
    const t = type === "soir"
      ? { titre: "Il est tard.", texte: "La route sera encore là demain.", oui: "Bonne nuit", non: "Encore un peu" }
      : { titre: "Tu as bien roulé aujourd'hui.", texte: "Une pause fait du bien. On reprend demain ?", oui: "Pause", non: "Encore un peu" };
    afficher(`<div class="tag">Les cours de Mehdi</div>${lu([{ texte: t.titre, tag: "h1", attrs: H1 }, { texte: t.texte, tag: "p", classe: "texte" }])}
      <div class="bas">${bouton("pause", t.oui)}${bouton("doux-continuer", t.non, "secondaire")}</div>`);
  },

  pause() {
    const km = aujourdhui().km;
    const texte = km > 0 ? `Aujourd'hui, tu as roulé ${nombre(km)} km.` : "La route t'attend.";
    afficher(`<div class="tag">Pause</div>${lu([{ texte: "Bonne pause.", tag: "h1", attrs: H1 }, { texte, tag: "p", classe: "texte" }])}
      <div class="bas">${bouton("accueil", "Retour à l'accueil", "secondaire")}</div>`);
  },

  // Version simple de « Mes voyages ». L'écran complet arrive avec LCM-11.
  progression() {
    const ligne = (x) => {
      const etat = x.statut === "termine" ? `${ICONES.ok}<span>Terminé</span>`
        : x.statut === "en-cours" ? `<span>${nombre(x.kmDansVoyage)} km sur ${nombre(x.longueur)}</span>`
        : `${ICONES.cadenas}<span>Après le voyage précédent</span>`;
      return `<li class="voyage ${x.statut}"><b>${esc(x.voyage.nom)}</b><div class="etat">${etat}</div></li>`;
    };
    const dire = (x) => `${x.voyage.nom} : ${x.statut === "termine" ? "terminé"
      : x.statut === "en-cours" ? `${nombre(x.kmDansVoyage)} km sur ${nombre(x.longueur)}` : "après le voyage précédent"}.`;
    const liste = voyages(D.reglages);
    afficher(`<div class="tag">Ma progression</div>${lu([{ texte: "Mes voyages", tag: "h1", attrs: H1 },
        { texte: `En tout : ${nombre(progression().km)} km.`, tag: "p", classe: "texte" }], { suite: liste.map(dire).join(" ") })}
      <ul class="voyages">${liste.map(ligne).join("")}</ul>
      <div class="bas">${bouton("accueil", "Retour", "secondaire")}</div>`);
  },

  // Écran pour l'accompagnant (adresse de l'appli suivie de #voix) : la voix utilisée et celles présentes.
  voix() {
    const choisie = voixChoisie(), toutes = voixFrancaises();
    const qualite = (v) => { const nom = `${v.voiceURI} ${v.name}`; return /premium/i.test(nom) ? "Premium" : /enhanced|amélior/i.test(nom) ? "Améliorée" : noteVoix(v) < 0 ? "fantaisie" : "standard"; };
    const auto = voixAutomatique();
    const ligne = (v) => `<li><button class="voix${v === choisie && !auto ? " choisie" : ""}" data-action="voix-choisir" data-uri="${esc(v.voiceURI)}" aria-pressed="${v === choisie && !auto}"><b>${esc(v.name)}</b> <span>${esc(v.lang)} · ${qualite(v)}</span></button></li>`;
    const automatique = `<li><button class="voix${auto ? " choisie" : ""}" data-action="voix-choisir" data-uri="" aria-pressed="${auto}"><b>Automatique</b> <span>la meilleure voix présente${auto && choisie ? ` : ${esc(choisie.name)}` : ""}</span></button></li>`;
    afficher(`<div class="tag">Accompagnant</div><h1 tabindex="-1">La voix</h1>
      <p class="texte">${choisie ? `Voix utilisée : <b>${esc(choisie.name)}</b>${choisie.name.includes(qualite(choisie)) ? "" : ` (${qualite(choisie)})`}.` : voixDisponible() ? "Aucune voix française trouvée." : "La lecture à voix haute n'est pas disponible."}</p>
      ${toutes.length ? `<p class="petit">Touche une voix pour la choisir et l'entendre.</p><ul class="voix-liste">${automatique}${toutes.map(ligne).join("")}</ul>` : ""}
      <p class="petit">${esc("Pour une voix plus claire : Réglages, Accessibilité, Contenu énoncé (ou Lire et énoncer), Voix, Français, puis télécharger une voix « Premium » ou « Améliorée ». Ensuite, fermer et rouvrir l'appli. Pas de son ? Vérifier le bouton silencieux de l'iPhone.")}</p>
      <div class="bas">${voixDisponible() ? bouton("voix-tester", "Tester la voix", "secondaire") : ""}${bouton("accueil", "Retour", "secondaire")}</div>`);
  },

  erreur() {
    racine.innerHTML = `<section class="ecran"><h1>Un petit souci.</h1><p class="texte">Ferme l'appli et rouvre-la.</p></section>`;
  },
};

// Petit écran (iPhone X…) : rien ne doit défiler.
// - Deux colonnes de réponses : au niveau 1 (comme sur la maquette) et au niveau 3 si la place manque,
//   seulement si chaque réponse y tient, même en gras avec la coche. C'est décidé une fois par question,
//   en comptant la place de la bulle d'indice qui peut venir, pour que l'écran ne saute pas d'un état à l'autre.
// - Si ça ne tient toujours pas, la bulle (indice, réponse) remplace la consigne.
const BULLE = 90;
const deborde = (marge = 0) => document.documentElement.scrollHeight + marge > innerHeight;
function ajusterAEcran(ex) {
  const choix = racine.querySelector(".choix");
  ex.deuxColonnes ??= [];
  if (ex.niveau !== 2 && ex.deuxColonnes[ex.q] === undefined) {
    let oui = false;
    if (ex.niveau === 1 || deborde(racine.querySelector(".bulle") ? 0 : BULLE)) {
      // On essaie, avec chaque réponse dans son aspect le plus large (en gras, avec la coche) : un essai à part, caché.
      const essai = choix.cloneNode(true);
      essai.classList.add("deux-colonnes", "mesure");
      essai.querySelectorAll(".choix-btn").forEach((b) => { b.className = "choix-btn bonne"; if (!b.querySelector("svg")) b.insertAdjacentHTML("beforeend", ICONES.ok); });
      choix.after(essai);
      oui = [...essai.children].every((b) => { const s = b.firstElementChild; return s.scrollWidth <= s.clientWidth && b.offsetHeight <= 72; });
      essai.remove();
    }
    ex.deuxColonnes[ex.q] = oui;
  }
  if (ex.deuxColonnes[ex.q]) choix.classList.add("deux-colonnes");
  if (racine.querySelector(".bulle") && deborde()) racine.querySelector(".exo").classList.add("serre");
}

// ---------- séance ----------
let seance = null, apresDoux = null;

// Un nouvel exercice. Rien n'est lu tout seul : la voix parle seulement quand il appuie sur Écouter.
function montrerExercice() {
  seance.ex = nouvelExercice(D);
  sauver(); // l'adaptation éventuelle est gardée tout de suite
  ECRANS.exercice();
}

function demarrerSeance() {
  seance = { total: D.reglages.seance.exercices, n: 0, kmDebut: progression().km, derniereAction: Date.now() };
  montrerExercice();
}

// Temps actif : on compte le temps entre deux actions, au plus 3 minutes (s'il a posé le téléphone).
function compterTemps() {
  const maintenant = Date.now();
  ajouterMinutes(Math.min(maintenant - seance.derniereAction, 3 * 60000) / 60000);
  seance.derniereAction = maintenant;
}

// Après « Valider » : l'écran montre l'indice, la réponse ou la confirmation, avec leur bouton Écouter.
function validerReponse() {
  const ex = seance.ex;
  valider(ex);
  if (fini(ex) && derniereQuestion(ex)) exerciceFini();
  ECRANS.exercice({ memeEcran: true });
}

// L'exercice est fini (trouvé, ou réponse montrée) : les km sont gagnés tout de suite, rien n'est perdu s'il quitte.
function exerciceFini() {
  compterTemps();
  enregistrer(D, seance.ex);
  aujourdhui().exercices++;
  seance.ex.gain = D.reglages.kilometres.parExercice;
  gagnerKm(seance.ex.gain);
  sauver();
}

function continuer() {
  const ex = seance.ex;
  if (!derniereQuestion(ex)) { questionSuivante(ex); return ECRANS.exercice(); }
  seance.n++;
  if (seance.n < seance.total) return montrerExercice();
  const p = progression();
  gagnerKm(D.reglages.kilometres.parSeance);
  p.seances++; aujourdhui().seances++;
  sauver();
  seance.resultat = { km: p.km - seance.kmDebut, message: messageRoute(seance.kmDebut, p.km) };
  if (!montrerArrivee("fin")) ECRANS.fin();
}

// L'arrivée à la dernière étape passée, une seule fois. ensuite : l'écran qui suit « Continuer ».
let apresArrivee = "accueil";
function montrerArrivee(ensuite) {
  const a = arriveeAMontrer(D.reglages);
  if (!a) return false;
  arriveeVue();
  apresArrivee = ensuite;
  ECRANS.arrivee(a);
  return true;
}

// Message de fin de séance. L'arrivée à une étape a son propre écran, juste avant.
function messageRoute(avant, apres) {
  const ev = evenementsRoute(D.reglages, avant, apres);
  if (ev.voyagesFinis.length) {
    const fini = ev.voyagesFinis.at(-1), arrivee = fini.etapes.at(-1).nom;
    return ev.nouveauVoyage && ev.nouveauVoyage.voyage !== fini
      ? `Tu es arrivé ${aVille(arrivee)}. Voyage terminé. Un nouveau voyage t'attend.`
      : `Tu es arrivé ${aVille(arrivee)}. Voyage terminé.`;
  }
  const v = voyageActuel(D.reglages, apres);
  return v?.suivante ? `Tu approches ${v.suivante.nom.match(/^[AEIOUÉÈÂaeiou]/) ? "d'" : "de "}${v.suivante.nom}.` : "";
}

// Avant de commencer une séance : un message doux si besoin, une seule fois.
function avantSeance() {
  const type = messageDoux(D.reglages);
  if (type) { marquerVu(type); apresDoux = demarrerSeance; return ECRANS.doux(type); }
  demarrerSeance();
}

// ---------- actions ----------
const ACTIONS = {
  accueil: () => ECRANS.accueil(),
  rouler: avantSeance,
  encore: avantSeance,
  voyages: () => ECRANS.progression(),
  "apres-arrivee": () => ECRANS[apresArrivee](),
  choisir: (b) => {
    if (!choisir(seance.ex, +b.dataset.i)) return;
    // Sans redessiner l'écran : une lecture en cours continue.
    racine.querySelectorAll(".choix-btn").forEach((x) => {
      const oui = x === b;
      x.classList.toggle("choisi", oui);
      x.setAttribute("aria-pressed", oui);
    });
    const v = racine.querySelector('[data-action="valider"]');
    v.disabled = false;
    v.textContent = texteAttente(seance.ex);
  },
  valider: validerReponse,
  continuer,
  "ecouter-mot": (b) => parler(seance.ex.mot, { bouton: b }),
  "dire-choix": (b) => parler(seance.ex.questions[seance.ex.q].choix[+b.dataset.i], { bouton: b }),
  pause: () => { if (seance && seance.n < seance.total) compterTemps(), sauver(); seance = null; ECRANS.pause(); },
  "doux-continuer": () => { const f = apresDoux ?? ECRANS.accueil; apresDoux = null; f(); },
  ecouter: (b) => lireBloc(b),
  "voix-choisir": (b) => {
    imposerVoix(b.dataset.uri || null);
    ECRANS.voix();
    parler("Salut Mehdi. On reprend la route ?", { bouton: racine.querySelector(".voix.choisie") });
  },
  "voix-tester": (b) => parler("La Clio de mon père fait du bruit. Le garage demande 400 dirhams.", { bouton: b }),
};
racine.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b && ACTIONS[b.dataset.action]) ACTIONS[b.dataset.action](b);
});

// ---------- démarrage ----------
async function demarrer() {
  chargerProgression();
  try { D = await chargerDonnees(); } catch (err) { console.error(err); return ECRANS.erreur(); }
  reglerVoix(D.reglages.voix);
  if (location.hash === "#voix") return ECRANS.voix();
  const type = messageDoux(D.reglages);
  if (type === "soir") { marquerVu(type); apresDoux = ECRANS.accueil; ECRANS.doux(type); }
  else ECRANS.accueil();
}
window.addEventListener("hashchange", () => { if (D && location.hash === "#voix") ECRANS.voix(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) taire(); });
window.__lcm = { exercice: () => seance?.ex }; // pour outils/tester-appli.mjs
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
demarrer();
