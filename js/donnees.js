// Chargement du contenu et des réglages (dossier contenu/).
const fichier = (nom) =>
  fetch(`contenu/${nom}.json`).then((r) => {
    if (!r.ok) throw new Error(`${nom}.json : ${r.status}`);
    return r.json();
  });

export async function chargerDonnees() {
  const [reglages, mots, sujets, phrases] = await Promise.all([fichier("reglages"), fichier("mots"), fichier("sujets"), fichier("phrases")]);
  return { reglages: completerReglages(reglages), mots: mots.mots, sujets: sujets.sujets, phrases: phrases.phrases };
}

// Valeurs par défaut si un réglage manque ou est mal écrit : l'appli ne doit jamais planter pour ça.
const DEFAUT = { seance: { exercices: 6 }, kilometres: { parExercice: 10, parSeance: 20 }, messagesDoux: { minutesParJour: 20, heureDuSoir: 22 }, voix: { vitesse: 0.9, vitesseLente: 0.65 },
  lire: { niveauDepart: 1, reussitesPourNiveau2: 8, reussitesPourNiveau3: 8 } };
function completerReglages(r) {
  const nombreEntre = (v, d, min, max) => (Number.isFinite(v) && v >= min && v <= max ? v : d);
  const entier = (v, d, min, max) => (Number.isFinite(v) && v >= min && v <= max ? Math.round(v) : d);
  return {
    seance: { exercices: entier(r?.seance?.exercices, DEFAUT.seance.exercices, 1, 30) },
    kilometres: {
      parExercice: entier(r?.kilometres?.parExercice, DEFAUT.kilometres.parExercice, 0, 1000),
      parSeance: entier(r?.kilometres?.parSeance, DEFAUT.kilometres.parSeance, 0, 1000),
    },
    messagesDoux: {
      minutesParJour: entier(r?.messagesDoux?.minutesParJour, DEFAUT.messagesDoux.minutesParJour, 1, 600),
      heureDuSoir: entier(r?.messagesDoux?.heureDuSoir, DEFAUT.messagesDoux.heureDuSoir, 0, 23),
    },
    voix: {
      vitesse: nombreEntre(r?.voix?.vitesse, DEFAUT.voix.vitesse, 0.5, 1.5),
      vitesseLente: nombreEntre(r?.voix?.vitesseLente, DEFAUT.voix.vitesseLente, 0.5, 1.5),
    },
    lire: {
      niveauDepart: entier(r?.lire?.niveauDepart, DEFAUT.lire.niveauDepart, 1, 3),
      reussitesPourNiveau2: entier(r?.lire?.reussitesPourNiveau2, DEFAUT.lire.reussitesPourNiveau2, 1, 100),
      reussitesPourNiveau3: entier(r?.lire?.reussitesPourNiveau3, DEFAUT.lire.reussitesPourNiveau3, 1, 100),
    },
    // Noms des décors d'étape (« la médina ») : seulement des textes.
    decors: Object.fromEntries(Object.entries(r?.decors ?? {}).filter(([, v]) => typeof v === "string")),
    voyages: (Array.isArray(r?.voyages) ? r.voyages : []).filter((v) => Array.isArray(v.etapes) && v.etapes.length >= 2),
  };
}
