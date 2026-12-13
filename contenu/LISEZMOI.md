# Le contenu de l'appli

Tout le contenu des exercices est dans ce dossier, séparé du code. Vous pouvez en ajouter sans toucher au reste.
Avant d'écrire, relisez la charte : [CHARTE.md](../CHARTE.md) (ton, exemples au Maroc, phrases courtes).

Pour relire tout le contenu d'un coup d'œil : [docs/banque.html](../docs/banque.html).

## `mots.json` : la banque de mots

Un mot par ligne. Pour en ajouter un, copiez une ligne existante, collez-la avant le `]` et changez les valeurs.
Attention : chaque ligne finit par une virgule, **sauf la dernière**.

```json
{"id": "vidange", "mot": "vidange", "article": "la", "syllabes": "vi/dan/ge", "theme": "mecanique", "categorie": "entretien", "niveau": 2, "emoji": null, "phrase": "La vidange est faite."}
```

| Champ | Ce qu'on y met |
|---|---|
| `id` | Le mot en minuscules, sans accent, avec des tirets à la place des espaces (`roue-de-secours`). Il doit être unique. |
| `mot` | Le mot tel qu'il s'écrit. |
| `article` | `le`, `la`, `l'`, `les`, ou `""` (rien) pour un verbe ou une marque. |
| `syllabes` | Le mot coupé en syllabes avec `/` : `bat/te/rie`. Sert à l'aide à la lecture. |
| `theme` | `voiture`, `mecanique` ou `foot`. |
| `categorie` | Un petit groupe libre (`freinage`, `acteurs`, `marque`…). Sert à proposer des mots proches. |
| `niveau` | `1` facile (syllabes simples), `2` moyen (sons comme « ou », « an », « ch »), `3` difficile (mots longs). |
| `emoji` | Un emoji entre guillemets (`"🔋"`) ou `null` s'il n'y en a pas de clair. |
| `phrase` | Une phrase d'exemple de 10 mots au plus, qui utilise le mot. |

## `sujets.json` : les sujets

Un sujet est un petit texte de la vie réelle (une annonce, un message du garage, un résultat de match) avec des questions.

Choisir des situations du quotidien, partagées en famille ou entre amis : la voiture familiale, les trajets, le foot entre amis. Préférer ces situations aux démarches administratives (remplir un papier, négocier un achat).

| Champ | Ce qu'on y met |
|---|---|
| `id`, `theme`, `niveau` | Comme pour les mots. |
| `titre` | Le titre court du sujet. |
| `type` | `annonce`, `conseil`, `panne`, `message`, `fiche`, `resultat`, `match`… |
| `texte` | Les lignes du texte à lire, de 10 mots au plus chacune. 3 lignes pour le niveau 1, 4 au plus ensuite. |
| `mots` | Les `id` des mots de `mots.json` présents dans le sujet. |
| `questions` | Pour chaque question : la `question`, la `reponse` et un `indice` (donné au premier essai raté). |
| `ecrire` | Facultatif : un message WhatsApp court que Mehdi peut apprendre à écrire à partir de ce sujet (à ses parents, sa famille, ses amis). |
| `pays` | `maroc` (en dirhams) ou `france` (en euros). Le Maroc d'abord : environ 1 sujet sur 10 en France. |
| `fictif` | Facultatif : `true` si l'histoire est inventée (un transfert, un match). |

### Règle des faits datés

Les faits d'actualité vieillissent (joueurs, clubs, transferts, classements). Pour que le contenu reste juste sans mise à jour :

- On écrit les faits réels **au passé, avec une date** : « En 2022, le Maroc est allé en demi-finale du Mondial. »
- On évite les questions dont la réponse peut changer avec le temps (« Dans quel club joue Hakimi ? »).
- Une histoire inventée (un match à venir, un transfert) est marquée `"fictif": true`.
- Les prix d'une annonce ou d'une station sont des exemples : ils n'ont pas besoin d'être à jour.

## `reglages.json` : les réglages de l'appli

| Réglage | Ce qu'il change |
|---|---|
| `seance.exercices` | Le nombre d'exercices dans une séance (6 par défaut, environ 7 minutes). |
| `kilometres.parExercice` | Les kilomètres gagnés à chaque exercice terminé. |
| `kilometres.parSeance` | Les kilomètres en plus à la fin d'une séance. |
| `messagesDoux.minutesParJour` | Après combien de minutes dans la journée on propose une pause. |
| `messagesDoux.heureDuSoir` | À partir de quelle heure on dit doucement qu'il est tard (22 = 22 h). |
| `voix.vitesse` | La vitesse de la voix qui lit les textes : 1 = normal, 0.9 = un peu plus lent (par défaut), 0.8 = lent. Entre 0.5 et 1.5, avec un point. |
| `voix.vitesseLente` | La vitesse quand un indice redit un mot lentement (0.65 par défaut). |
| `voyages` | La liste des voyages, dans l'ordre. Le premier est ouvert, les suivants s'ouvrent quand le précédent est fini. |

Un voyage a un `id` unique, un `nom` et des `etapes`. Chaque étape a un `nom`, un nombre de `km` depuis le départ (la première à `0`, puis toujours plus), et un `detail` facultatif (un club, un circuit).

Les kilomètres de Mehdi sont un total : ajouter un voyage, changer une étape ou les réglages de kilomètres ne lui fait jamais rien perdre.

Les changements arrivent sur son téléphone la prochaine fois qu'il ouvre l'appli avec du réseau.

## Vérifier après une modification

Sur un ordinateur avec Node.js, depuis le dossier du projet :

```bash
node outils/verifier-contenu.mjs
```

Le script dit « Tout est bon. » ou liste ce qu'il faut corriger : virgule oubliée, mot inconnu, phrase trop longue, mot qui juge (« faux », « erreur »…).

Les espaces insécables (avant `?`, `:`, `DH`, `km`) sont ajoutés automatiquement par l'appli : tapez des espaces normaux.
