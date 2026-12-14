# Maquettes

Maquettes validées par l'accompagnant le 13/12/2026, faites avec Claude Design.
Elles servent pour la **forme** des écrans. Le contenu des exercices vient de [`contenu/`](../contenu/).
[CHARTE.md](../CHARTE.md) reste la référence : en cas de désaccord, la charte l'emporte.

| Fichier | Ce que c'est |
|---|---|
| `lire-ecrire.html` | La maquette d'origine, autonome : à ouvrir dans un navigateur, marche hors ligne. |
| `lire-ecrire.png` | Capture de toute la maquette, pour la consulter sans navigateur. |
| `lire-ecrire-source.html` | Le balisage lisible des écrans (styles, textes, états). Ne s'ouvre pas seul : sert de référence pour coder. |
| `accueil-carte.pdf` | Maquette de l'accueil en carte de voyage (LCM-16), validée le 13/12/2026 : accueil, arrivée à une étape, décors. |
| `accueil-carte-accueil.png`, `accueil-carte-arrivee.png`, `accueil-carte-decors.png` | Les trois planches de ce PDF, en image. |
| `sections-maths.pdf` | Maquette de l'accueil à trois sections (LCM-19 : accueil, carte d'une section, Mes voyages) et du module Maths (LCM-20 : niveaux 1 à 3, dessins), reçue le 14/12/2026. |
| `sections-maths-accueil.png` | La planche de l'accueil à trois sections, en image. |
| `sections-maths-niveau1.png`, `-niveau2.png`, `-niveau3.png`, `-dessins.png` | Les planches du module Maths, en image (pour LCM-20). |

## Contenu de la maquette

Écrans iPhone en portrait, 390 × 844. Pour chaque niveau, quatre états : avant réponse, première erreur (indice), deuxième erreur (réponse), bonne réponse.

| Module | Niveau | Exercice | Tâche Linear |
|---|---|---|---|
| Lire | 1 | Écouter un mot, le retrouver écrit (4 mots) | LCM-9 |
| Lire | 2 | Lire une phrase, répondre à une question (3 réponses) | LCM-9 |
| Lire | 3 | Lire une annonce, une question par écran | LCM-9 |
| Écrire un message | 1 | Comprendre un message, choisir la réponse | LCM-10 |
| Écrire un message | 2 | Remettre les mots d'une réponse dans l'ordre | LCM-10 |
| Écrire un message | 3 | Compléter une réponse à trous | LCM-10 |
| Écrire un message | 4 | Écrire une réponse courte, avec des mots proposés | LCM-10 |

Écran de conversation : la variante retenue est **A, « proche de WhatsApp »**.

## Règles communes tirées de la maquette

- Toucher une réponse, puis valider. Un doigt qui glisse ne compte pas comme une erreur.
- L'indice et la réponse arrivent dans une bulle bleu ciel, juste au-dessus du bouton, avec leur bouton Écouter.
- Un essai non retenu reste visible, bordé de pointillés gris. Jamais barré, jamais rouge.
- Le bouton principal inactif dit quoi faire (« Choisis un mot ») et devient bleu nuit dès qu'on a choisi.
- +10 km par exercice, même quand la réponse est donnée.

## Écarts avec la charte

Les trois écarts ont été validés par l'accompagnant le 13/12/2026 : la charte et `css/tokens.css` sont à jour.

| Point | Maquette | Charte | Choix pour le code |
|---|---|---|---|
| Place du bouton Écouter | Carré de 64 px, à droite du texte qu'il lit | « Sous le titre ou sous le texte » (§ 4) | Maquette suivie, charte mise à jour (§ 4). |
| Couleurs de la conversation | Bulle envoyée `#D9FDD3`, fond `#EFE7DB`, coches `#2F8FC4`, en-tête `#F7F7F7` | Couleurs de la palette seulement (§ 2) | Couleurs ajoutées à la charte (§ 2) et à `css/tokens.css` (`--c-conv-…`), réservées à l'écran de conversation. |
| Clavier du niveau 4 | Clavier AZERTY dessiné, avec une rangée de mots proposés | — | Une page web ne peut pas modifier le clavier de l'iPhone : les mots proposés s'affichent juste au-dessus du vrai clavier. |

## Écarts dans le code du module « Lire » (LCM-9)

Validés par l'accompagnant le 13/12/2026. L'iPhone de référence est un **iPhone X** (375 × 812), plus petit que les maquettes (390 × 844) : rien ne doit défiler (CHARTE.md § 3).

| Point | Maquette | Dans le code | Pourquoi |
|---|---|---|---|
| Écouter les réponses proposées | Pas de bouton | Le bouton Écouter de la question lit aussi les réponses (« La Dacia, la Clio ou la Golf ? »). Au niveau 1, les mots ne s'écoutent qu'une fois l'exercice fini (on touche un mot pour l'entendre). | Chaque réponse peut être écoutée. Au niveau 1, entendre les mots ferait comparer des sons au lieu de lire. |
| Lecture automatique | « Le mot est d'abord entendu » | Rien n'est lu tout seul : le mot, l'indice, la réponse et la confirmation se font entendre quand il appuie sur leur bouton Écouter. | Demandé après le test sur iPhone : une voix qui part toute seule n'a pas de sens. |
| Essai non retenu | Pointillé `#B9B09C` | Pointillé gris route `#4B5563` | Couleur de la charte. |
| En-tête | « Lire · niveau 1 · exercice… » | « Lire · niveau 1 » ; au niveau 3, « Question 1 sur 2 » seulement | Place des kilomètres sur un iPhone X. |
| Consigne (niveaux 1 et 2) | Toujours visible | Sur un petit écran, la bulle d'indice ou de réponse la remplace. | Idée reprise de la maquette « Écrire un message » (« l'indice remplace la consigne »). |
| Niveau 3 : ordre | Texte, puis question | Pareil | — |
| Niveau 3 : bouton Écouter du texte | À droite, sur toute la hauteur | En haut à droite ; les lignes du dessous prennent toute la largeur. | Largeur des lignes sur un iPhone X. |
| Réponses du niveau 3 | Une colonne | Deux colonnes pour les réponses courtes, seulement si la place manque. | Hauteur sur un iPhone X. |
| Réponses en deux colonnes | 26 px | 24 px (taille minimale d'un texte à lire) | Largeur sur un iPhone X. |
| Bulle de réponse au niveau 3 | « C'était : 65 000 DH. On continue. » | « C'était : 65 000 DH. » | Hauteur ; le bouton dit déjà « Question suivante » ou « Continuer ». |
| Réponse montrée (niveaux 2 et 3) | Surlignée dans le texte au niveau 3 seulement | Surlignée dans la phrase ou le texte aux deux niveaux | Même règle partout. |
| Bouton choisi | — (pas d'état sur la maquette) | Bordure bleu nuit épaisse, puis « Valider » | Toucher, puis valider. |
| Espacements | 10 px | 8 px | Hauteur sur un iPhone X. |

## Écarts dans le code de l'accueil en carte de voyage (LCM-16)

Maquette : `accueil-carte.pdf`. Écran de référence : iPhone X installé (375 × 754 sans l'encoche ni la barre du bas), sans défilement.

| Point | Maquette | Dans le code | Pourquoi |
|---|---|---|---|
| Tracé de la route | Zigzag libre, noms placés à la main | Serpentin de rangées de 3 étapes, de bas en haut ; chaque nom au-dessus ou en dessous de sa pastille | Sur un iPhone X, la carte a ~300 px de haut : avec le zigzag, les noms se chevauchaient. Le même tracé sert à tous les voyages. |
| Bouton Écouter | Absent | Dans le décor, en haut à droite. Il lit « Tu es à Taza. Encore 113 km jusqu'à Fès. » | Chaque texte peut être écouté (CHARTE.md § 4). |
| Place du décor sur l'accueil | Décor sur toute la largeur | Décor calé à droite, le sol continue sous le nom de l'étape | Le nom de l'étape reste sur le ciel, donc lisible, avec tous les décors (mer, arbres). |
| Couleur de la mer | Bleu gris (hors charte) | Bleu nuit, vagues blanches | Couleurs de la charte seulement. |
| Mer et océan sur la carte | Mer à droite, près de Casablanca | Bout de mer sur le bord, à la hauteur de l'étape où le décor commence (Saïdia, Rabat : à gauche) | Règle simple, valable pour tous les voyages. |
| Oujda, Meknès, Casablanca | Pas de décor propre | Trois décors en plus, dans le même style : le stade (Oujda), la grande porte (Meknès), la grande mosquée au bord de l'océan (Casablanca) | Demandé par l'accompagnant le 13/12/2026 : un décor par ville. |
| Pastille des kilomètres | « 312 km » | Le total des kilomètres de Mehdi | Le même nombre que pendant les exercices ; il ne baisse jamais. |
| Voyages sans décors | — | Simple carte, avec un décor « route dans la campagne » | Décision de cadrage : les décors de Tanger → Saïdia viendront avec LCM-13. |
| Menu « On fait quoi ? » | — | Supprimé : « Rouler » lance une séance de « Lire » | Une seule action principale. « Écrire un message » reviendra avec LCM-10. |

## Écarts dans le code de l'accueil à trois sections (LCM-19)

Maquette : `sections-maths.pdf`, maquette 1. Écran de référence : iPhone X installé (375 × 754), sans défilement.

| Point | Maquette | Dans le code | Pourquoi |
|---|---|---|---|
| « C'est parti » | Pas dit | Ouvre la carte de la section conseillée ; « Rouler » lance la séance. Les petites tuiles ouvrent aussi leur carte. | Une seule action par écran : la carte montre où il en est avant de rouler. Validé par l'accompagnant le 14/12/2026 (deux touchers avant le premier exercice). |
| Place du bouton principal de l'accueil | Dans la grande tuile, au milieu de l'écran | Pareil | Maquette suivie. La charte (§ 4) le dit : sur l'accueil, l'action principale est dans la tuile conseillée. |
| Tuile Maths | Prête, avec « 40 km » et « Berkane » | « Bientôt », comme Écrire, jusqu'à LCM-20 | Le module Maths n'existe pas encore. Les sections prêtes passent avant les « Bientôt ». |
| Tuile « Bientôt » | Bord sable, texte gris | Pareil, et elle ne se touche pas | Il n'y a rien derrière. |
| Hauteur du décor sur la carte | Plus bas qu'avant | 113 px sur un iPhone X (143 px avant) | L'en-tête (« ← Accueil », 64 px) prend de la place : sinon les noms d'étape se chevauchent sur la carte. |
| Voyage terminé dans Mes voyages | — (pas sur la maquette) | Bord sable, coche verte, « Terminé » | Même style que les voyages à venir. |
| Pastille de la section | « Lire · 312 km » | Pareil, en 18 px | Place pour les grands nombres sur un iPhone X. |
