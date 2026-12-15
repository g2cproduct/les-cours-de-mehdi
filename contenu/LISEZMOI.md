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

Module « Lire », niveau 1 (écouter un mot, le retrouver écrit) : l'appli prend les mots de niveau `1` ou `2`, d'un seul morceau et de **7 lettres au plus** (pour tenir sur deux colonnes sur un petit iPhone). Les mots proposés à côté sont pris dans la banque, et l'indice redit le mot lentement en montrant ses `syllabes`.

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
| `questions` | Pour chaque question : la `question`, la `reponse` et un `indice` (donné au premier essai raté). Pour le module « Lire », aussi `autres` et `passage` (voir plus bas). |
| `ecrire` | Facultatif : un message WhatsApp court que Mehdi peut apprendre à écrire à partir de ce sujet (à ses parents, sa famille, ses amis). |
| `pays` | `maroc` (en dirhams) ou `france` (en euros). Le Maroc d'abord : environ 1 sujet sur 10 en France. |
| `fictif` | Facultatif : `true` si l'histoire est inventée (un transfert, un match). |

### Un sujet pour le niveau 3 de « Lire »

Le niveau 3 (lire un petit texte, une question par écran) prend les sujets dont **toutes** les questions ont ces deux champs en plus :

| Champ | Ce qu'on y met |
|---|---|
| `autres` | Les 2 autres réponses proposées, à côté de la bonne. Plausibles, et si possible prises dans le texte (« 150 000 km » à côté du prix). |
| `passage` | Le morceau du texte surligné en bleu ciel avec l'indice (« Prix »). Il doit être écrit tel quel dans le texte. |

```json
{"question": "Quel est le prix ?", "reponse": "58 000 DH", "indice": "Cherche le mot « Prix ».", "autres": ["150 000 km", "2016"], "passage": "Prix"}
```

Pour que tout tienne sur l'écran d'un iPhone X sans faire défiler :
- 2 ou 3 questions, et le texte en **lignes courtes**, comme une annonce : 4 lignes au plus, **20 caractères** au plus par ligne, et **16** pour les deux premières (elles sont à côté du bouton Écouter) ;
- des questions, des indices et des réponses de **8 mots au plus**, et le plus court possible.

Une histoire racontée en phrases (une panne sur la route) n'a pas sa place au niveau 3 : ne lui mettez pas d'`autres`.

## `phrases.json` : les phrases du niveau 2 de « Lire »

Une phrase courte et une question simple dessus. Une phrase par ligne, comme pour les mots.

```json
{"id": "clio-bruit", "theme": "voiture", "phrase": "La Clio de mon père fait du bruit.", "question": "Quelle voiture fait du bruit ?", "reponse": "La Clio", "autres": ["La Dacia", "La Golf"], "indice": "Relis le début de la phrase.", "passage": "La Clio", "pays": "maroc"}
```

| Champ | Ce qu'on y met |
|---|---|
| `id`, `theme`, `pays` | Comme pour les sujets. |
| `phrase` | Une phrase de 10 mots au plus. |
| `question`, `reponse`, `indice` | La question (8 mots au plus), la bonne réponse, et l'indice donné au premier essai raté. |
| `autres` | Les 2 autres réponses proposées. |
| `passage` | Le morceau de la phrase surligné en bleu ciel avec l'indice. |

Après une modification, `node outils/tester-appli.mjs` vérifie aussi que chaque phrase et chaque texte tiennent sur l'écran d'un iPhone X, à chaque étape de l'exercice.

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
| `accueil.conseil` | La section mise en avant sur l'accueil (« Aujourd'hui »). `"auto"` (par défaut) : parmi les sections prêtes, celle qu'il a faite le moins récemment. Ou bien `"lire"`, `"ecrire"`, `"maths"` pour la fixer ; une section pas encore prête n'est jamais conseillée. |
| `voix.vitesse` | La vitesse de la voix qui lit les textes : 1 = normal, 0.9 = un peu plus lent (par défaut), 0.8 = lent. Entre 0.5 et 1.5, avec un point. |
| `voix.vitesseLente` | La vitesse quand un indice redit un mot lentement (0.65 par défaut). |
| `lire.niveauDepart` | Le niveau où commence le module « Lire » (1, 2 ou 3). Monter ce réglage fait passer Mehdi à ce niveau ; il ne redescend jamais. |
| `lire.reussitesPourNiveau2` | Le nombre d'exercices réussis au niveau 1 pour passer au niveau 2 (8 par défaut). |
| `lire.reussitesPourNiveau3` | Pareil, du niveau 2 au niveau 3. |
| `messages.bonneReponse` | Les mots affichés après une bonne réponse, tirés au hasard : `["C'est ça.", "Bonne réponse.", "Exact.", "Bien joué."]`. Des mots simples et clairs, 8 mots au plus, sans point d'exclamation. |
| `decors` | Les décors d'étape et leur nom affiché à l'arrivée (« Nouveau décor : la médina »). Le dessin de chaque décor est dans `js/decors.js` : on ne peut pas en inventer un nouveau ici. |
| `voyages` | La liste des voyages, dans l'ordre, regroupés par pays. Le premier est ouvert, les suivants s'ouvrent quand le précédent est fini. Les trois sections (Lire, Écrire, Maths) roulent sur ces mêmes voyages, chacune avec ses kilomètres. |

Une réussite, c'est un exercice trouvé du premier coup ou après l'indice. Un exercice rendu plus facile (après une réponse montrée) ne compte pas.

Un voyage a un `id` unique, un `nom`, un `pays` et des `etapes`.

Le `pays` (`"Maroc"`, `"France"`, `"Espagne"`…) s'affiche comme titre dans « Mes voyages ». Les voyages d'un même pays doivent se suivre dans la liste : le Maroc d'abord, puis la France, puis l'Espagne.

Pour annoncer un voyage pas encore prêt, mettez `"etapes": []` : il s'affiche « Bientôt » dans « Mes voyages », et on ne peut pas encore y rouler. Exemple : `{"id": "espagne-foot", "nom": "L'Espagne du foot", "pays": "Espagne", "etapes": []}`.

Chaque étape a un `nom`, un nombre de `km` depuis le départ (la première à `0`, puis toujours plus), et un `detail` facultatif (un club, un circuit).

Pour l'accueil en carte de voyage, une étape peut aussi avoir :
- `decor` : le décor qui commence à cette étape (`plage`, `orangers`, `stade`, `montagnes`, `medina`, `porte`, `ocean`, `mosquee`, `palmiers`). Une étape sans décor garde celui de l'étape d'avant. Un voyage sans aucun décor s'affiche avec une simple route dans la campagne.
- `phrase` : la phrase de l'écran d'arrivée, 8 mots au plus (« Le Maghreb de Fès joue ici. »).

Exemple : `{"nom": "Fès", "km": 425, "detail": "Maghreb de Fès", "decor": "medina", "phrase": "Le Maghreb de Fès joue ici."}`

L'écran d'arrivée s'affiche une seule fois par étape, à la fin de la séance où elle est passée (ou au retour à l'accueil, s'il a fait une pause entre-temps).

Les kilomètres de Mehdi sont un total, un par section : ajouter un voyage, changer une étape ou les réglages de kilomètres ne lui fait jamais rien perdre.

Les changements arrivent sur son téléphone la prochaine fois qu'il ouvre l'appli avec du réseau.

## Vérifier après une modification

Sur un ordinateur avec Node.js, depuis le dossier du projet :

```bash
node outils/verifier-contenu.mjs
```

Le script dit « Tout est bon. » ou liste ce qu'il faut corriger : virgule oubliée, mot inconnu, phrase trop longue, mot qui juge (« faux », « erreur »…).

Les espaces insécables (avant `?`, `:`, `DH`, `km`) sont ajoutés automatiquement par l'appli : tapez des espaces normaux.
