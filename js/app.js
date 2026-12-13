// Les cours de Mehdi : navigation et écrans.
import { chargerDonnees } from "./donnees.js";
import { chargerProgression, progression, sauver, gagnerKm, ajouterMinutes, aujourdhui, voyages, voyageActuel, evenementsRoute } from "./progression.js";
import { messageDoux, marquerVu } from "./doux.js";
import { parler, taire, voixDisponible } from "./voix.js";
import { esc, nombre, avecArticle, aVille } from "./texte.js";
import { ICONES } from "./icones.js";

let D; // { reglages, mots, sujets }
const racine = document.getElementById("app");

// ---------- affichage ----------
const ecouter = (texte) => voixDisponible()
  ? `<button class="ecouter" data-action="ecouter" data-texte="${esc(texte)}">${ICONES.ecouter}<span>Écouter</span></button>` : "";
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
        <div class="km">Tu as roulé <b>${nombre(v.kmDansVoyage)} km</b></div>
        <div class="route" role="img" aria-label="${esc(`${Math.round(v.fraction * 100)} % vers la prochaine étape`)}"><i style="width:${(v.fraction * 100).toFixed(1)}%"></i></div>
        <div class="ligne-etapes"><span>${esc(v.precedente.nom)}</span><span>${droite}</span></div></div>`;
    }
    afficher(`<div class="tag">Les cours de Mehdi</div><h1 tabindex="-1">${esc(titre)}</h1>${ecouter(titre)}${carte}
      <div class="bas">${bouton("menu", "C'est parti")}</div>`);
  },

  menu() {
    const tuile = (action, icone, texte) => `<button class="tuile" data-action="${action}">${ICONES[icone]}<span>${esc(texte)}</span></button>`;
    afficher(`<div class="tag">Les cours de Mehdi</div><h1 tabindex="-1">On fait quoi ?</h1>${ecouter("On fait quoi ? Lire, écrire un message, ou voir ma progression.")}
      <div class="tuiles">${tuile("lire", "lire", "Lire")}${tuile("ecrire", "ecrire", "Écrire un message")}${tuile("progression", "progression", "Ma progression")}</div>
      <div class="bas">${bouton("accueil", "Retour", "secondaire")}</div>`);
  },

  // Exercice provisoire « découvrir un mot » : il fait tourner la séance (nombre d'exercices, kilomètres)
  // en attendant les vrais exercices du module Lire (LCM-9).
  exercice() {
    const s = seance, m = s.mots[s.n];
    const dire = `${avecArticle(m)}. ${m.phrase}`;
    afficher(`<div class="tag">Lire · exercice ${s.n + 1} sur ${s.total}</div><h1 tabindex="-1">Lis ce mot.</h1>${ecouter(dire)}
      <div class="carte mot">${m.emoji ? `<div class="emoji">${m.emoji}</div>` : ""}<div class="grand">${esc(avecArticle(m))}</div>
      <div class="syllabes">${esc(m.syllabes.replaceAll("/", " · "))}</div><p class="phrase">${esc(m.phrase)}</p></div>
      <div class="bas">${bouton("suivant", s.n + 1 < s.total ? "Suivant" : "Terminer")}${bouton("pause", "Faire une pause", "lien")}</div>`);
  },

  fin() {
    const r = seance.resultat;
    afficher(`<div class="tag">Fin de séance</div><h1 tabindex="-1">Belle séance.</h1>
      <div class="gros-km">+${nombre(r.km)} km</div><p class="texte">${esc(r.message)}</p>${ecouter(`Belle séance. Plus ${r.km} kilomètres. ${r.message}`)}
      <div class="bas">${bouton("pause", "Pause")}${bouton("encore", "Encore une séance", "secondaire")}</div>`);
  },

  doux(type) {
    const t = type === "soir"
      ? { titre: "Il est tard.", texte: "La route sera encore là demain.", oui: "Bonne nuit", non: "Encore un peu" }
      : { titre: "Tu as bien roulé aujourd'hui.", texte: "Une pause fait du bien. On reprend demain ?", oui: "Pause", non: "Encore un peu" };
    afficher(`<div class="tag">Les cours de Mehdi</div><h1 tabindex="-1">${esc(t.titre)}</h1><p class="texte">${esc(t.texte)}</p>${ecouter(`${t.titre} ${t.texte}`)}
      <div class="bas">${bouton("pause", t.oui)}${bouton("doux-continuer", t.non, "secondaire")}</div>`);
  },

  pause() {
    const km = aujourdhui().km;
    const texte = km > 0 ? `Aujourd'hui, tu as roulé ${nombre(km)} km.` : "La route t'attend.";
    afficher(`<div class="tag">Pause</div><h1 tabindex="-1">Bonne pause.</h1><p class="texte">${esc(texte)}</p>${ecouter(`Bonne pause. ${texte}`)}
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
    afficher(`<div class="tag">Ma progression</div><h1 tabindex="-1">Mes voyages</h1>${ecouter(`Tu as roulé ${progression().km} kilomètres en tout.`)}
      <p class="texte">En tout : <b>${nombre(progression().km)} km</b>.</p><ul class="voyages">${voyages(D.reglages).map(ligne).join("")}</ul>
      <div class="bas">${bouton("menu", "Retour", "secondaire")}</div>`);
  },

  bientot() {
    afficher(`<div class="tag">Écrire un message</div><h1 tabindex="-1">Bientôt prêt.</h1><p class="texte">Cette partie arrive bientôt.</p>${ecouter("Bientôt prêt. Cette partie arrive bientôt.")}
      <div class="bas">${bouton("menu", "Retour", "secondaire")}</div>`);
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
  ecouter: (b) => parler(b.dataset.texte),
};
racine.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b && ACTIONS[b.dataset.action]) ACTIONS[b.dataset.action](b);
});

// ---------- démarrage ----------
async function demarrer() {
  chargerProgression();
  try { D = await chargerDonnees(); } catch (err) { console.error(err); return ECRANS.erreur(); }
  const type = messageDoux(D.reglages);
  if (type === "soir") { marquerVu(type); apresDoux = ECRANS.accueil; ECRANS.doux(type); }
  else ECRANS.accueil();
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
demarrer();
