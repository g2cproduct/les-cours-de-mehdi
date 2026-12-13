// Les cours de Mehdi : navigation et écrans.
import { chargerDonnees } from "./donnees.js";
import { chargerProgression, progression, sauver, gagnerKm, ajouterMinutes, aujourdhui, voyages, voyageActuel, evenementsRoute } from "./progression.js";
import { messageDoux, marquerVu } from "./doux.js";
import { parler, taire, lireBloc, reglerVoix, voixDisponible, voixFrancaises, voixChoisie, voixAutomatique, imposerVoix, noteVoix } from "./voix.js";
import { lu } from "./lu.js";
import { esc, nombre, avecArticle, aVille } from "./texte.js";
import { ICONES } from "./icones.js";

let D; // { reglages, mots, sujets }
const racine = document.getElementById("app");

// ---------- affichage ----------
const H1 = 'tabindex="-1"';
const titreLu = (texte, options) => lu([{ texte, tag: "h1", attrs: H1 }], options);
const bouton = (action, texte, classe = "principal") => `<button class="${classe}" data-action="${action}">${esc(texte)}</button>`;

function afficher(html) {
  taire();
  racine.innerHTML = `<section class="ecran">${html}</section>`;
  window.scrollTo(0, 0);
  racine.querySelector("h1")?.focus({ preventScroll: true });
}

// ---------- écrans ----------
const ECRANS = {
  accueil() {
    const p = progression(), v = voyageActuel(D.reglages);
    const titre = p.km === 0 ? "Salut Mehdi. Prêt à prendre la route ?" : "Salut Mehdi. On reprend la route ?";
    let carte = "";
    if (v) {
      const droite = v.suivante ? `${esc(v.suivante.nom)} · ${nombre(v.suivante.km)} km` : "Arrivé";
      carte = `<div class="carte">
        <div class="petit">${esc(v.voyage.nom)}</div>
        ${lu([{ texte: `Tu as roulé ${nombre(v.kmDansVoyage)} km`, classe: "km" }], { suite: v.suivante ? `Prochaine étape : ${v.suivante.nom}.` : "" })}
        <div class="route" role="img" aria-label="${esc(`${Math.round(v.fraction * 100)} % vers la prochaine étape`)}"><i style="width:${(v.fraction * 100).toFixed(1)}%"></i></div>
        <div class="ligne-etapes"><span>${esc(v.precedente.nom)}</span><span>${droite}</span></div></div>`;
    }
    afficher(`<div class="tag">Les cours de Mehdi</div>${titreLu(titre)}${carte}
      <div class="bas">${bouton("menu", "C'est parti")}</div>`);
  },

  menu() {
    const tuile = (action, icone, texte) => `<button class="tuile" data-action="${action}">${ICONES[icone]}<span>${esc(texte)}</span></button>`;
    afficher(`<div class="tag">Les cours de Mehdi</div>${titreLu("On fait quoi ?", { suite: "Lire, écrire un message, ou voir ma progression." })}
      <div class="tuiles">${tuile("lire", "lire", "Lire")}${tuile("ecrire", "ecrire", "Écrire un message")}${tuile("progression", "progression", "Ma progression")}</div>
      <div class="bas">${bouton("accueil", "Retour", "secondaire")}</div>`);
  },

  // Exercice provisoire « découvrir un mot » : il fait tourner la séance (nombre d'exercices, kilomètres)
  // en attendant les vrais exercices du module Lire (LCM-9).
  exercice() {
    const s = seance, m = s.mots[s.n];
    afficher(`<div class="tag">Lire · exercice ${s.n + 1} sur ${s.total}</div>${titreLu("Lis ce mot.")}
      <div class="carte mot">${m.emoji ? `<div class="emoji">${m.emoji}</div>` : ""}${lu([
        { texte: avecArticle(m), classe: "grand" },
        { texte: m.syllabes.replaceAll("/", " · "), classe: "syllabes", dire: false },
        { texte: m.phrase, tag: "p", classe: "phrase" }])}</div>
      <div class="bas">${bouton("suivant", s.n + 1 < s.total ? "Suivant" : "Terminer")}${bouton("pause", "Faire une pause", "lien")}</div>`);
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
      <div class="bas">${bouton("menu", "Retour", "secondaire")}</div>`);
  },

  bientot() {
    afficher(`<div class="tag">Écrire un message</div>${lu([{ texte: "Bientôt prêt.", tag: "h1", attrs: H1 }, { texte: "Cette partie arrive bientôt.", tag: "p", classe: "texte" }])}
      <div class="bas">${bouton("menu", "Retour", "secondaire")}</div>`);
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

// ---------- séance ----------
let seance = null, apresDoux = null;

function choisirMots(n) {
  const p = progression(), vus = new Set(p.motsVus);
  let choix = D.mots.filter((m) => m.niveau <= 2 && !vus.has(m.id));
  if (choix.length < n) { p.motsVus = []; choix = D.mots.filter((m) => m.niveau <= 2); }
  return choix.sort(() => Math.random() - 0.5).slice(0, n);
}

function demarrerSeance() {
  const total = D.reglages.seance.exercices;
  seance = { total, n: 0, mots: choisirMots(total), kmDebut: progression().km, derniereAction: Date.now() };
  ECRANS.exercice();
}

// Temps actif : on compte le temps entre deux actions, au plus 3 minutes (s'il a posé le téléphone).
function compterTemps() {
  const maintenant = Date.now();
  ajouterMinutes(Math.min(maintenant - seance.derniereAction, 3 * 60000) / 60000);
  seance.derniereAction = maintenant;
}

function exerciceFini() {
  compterTemps();
  const p = progression();
  p.motsVus.push(seance.mots[seance.n].id);
  aujourdhui().exercices++;
  gagnerKm(D.reglages.kilometres.parExercice); // gagnés tout de suite : rien n'est perdu s'il quitte
  seance.n++;
  if (seance.n < seance.total) { sauver(); return ECRANS.exercice(); }
  gagnerKm(D.reglages.kilometres.parSeance);
  p.seances++; aujourdhui().seances++;
  sauver();
  seance.resultat = { km: p.km - seance.kmDebut, message: messageRoute(seance.kmDebut, p.km) };
  ECRANS.fin();
}

function messageRoute(avant, apres) {
  const ev = evenementsRoute(D.reglages, avant, apres);
  if (ev.voyagesFinis.length) {
    const fini = ev.voyagesFinis.at(-1), arrivee = fini.etapes.at(-1).nom;
    return ev.nouveauVoyage && ev.nouveauVoyage.voyage !== fini
      ? `Tu es arrivé ${aVille(arrivee)}. Voyage terminé. Un nouveau voyage t'attend.`
      : `Tu es arrivé ${aVille(arrivee)}. Voyage terminé.`;
  }
  if (ev.etapes.length) return `Tu arrives ${aVille(ev.etapes.at(-1).nom)}.`;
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
  menu: () => ECRANS.menu(),
  lire: avantSeance,
  encore: avantSeance,
  ecrire: () => ECRANS.bientot(),
  progression: () => ECRANS.progression(),
  suivant: exerciceFini,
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
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
demarrer();
