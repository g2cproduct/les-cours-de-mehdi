# Charte de référence : « Les cours de Mehdi »

Ce fichier est la **référence de conception** de l'appli. Tout nouvel écran, exercice ou message doit la respecter.
Choix validés par l'accompagnant le 13/12/2026 (Linear : LCM-1 et LCM-2).

Aperçu visuel : [`docs/charte.html`](docs/charte.html) (capture : [`docs/charte-apercu.png`](docs/charte-apercu.png)).
Couleurs et tailles en code : [`css/tokens.css`](css/tokens.css).

---

## 1. Identité

| | |
|---|---|
| Nom sous l'icône (écran d'accueil iPhone) | **En route** |
| Titre dans l'appli | **Les cours de Mehdi** |
| Ambiance | « En route » : une route claire, de jour. Crème, bleu nuit, jaune des panneaux routiers. |
| Thèmes des exemples | Voitures, mécanique, foot. Rien d'autre. |
| Contexte des exemples | Le Maroc d'abord : dirhams (DH), villes, Botola, Lions de l'Atlas. La France en second : quelques exercices en euros. |
| Situations | La vie de tous les jours, partagée en famille ou entre amis : voiture familiale, trajets, foot entre amis. Plutôt que des démarches administratives. |

## 2. Couleurs

| Rôle | Nom | Code | Usage |
|---|---|---|---|
| Fond | Crème | `#F6F3EC` | Fond de tous les écrans |
| Surface | Blanc | `#FFFFFF` | Cartes, zones de lecture |
| Texte | Bleu nuit | `#1B2A41` | Tout le texte principal, bouton principal |
| Texte secondaire | Gris route | `#4B5563` | Petites indications (jamais pour une consigne) |
| Accent | Jaune panneau | `#FFC83D` | Texte du bouton principal, barre des kilomètres |
| Bouton secondaire | Sable | `#E6E0D2` | Bouton « Écouter », boutons secondaires |
| Indice | Bleu ciel | `#DCE8F5` | Fond d'une bulle d'indice |
| Réussite | Vert pelouse | `#1F6E4E` (texte) / `#D9EFE3` (fond) | « C'est ça. » |

Couleurs réservées à l'écran de conversation (module « Écrire un message », variante proche de WhatsApp, validée le 13/12/2026) :

| Rôle | Code | Usage |
|---|---|---|
| Fond de conversation | `#EFE7DB` | Fond à petits points derrière les bulles |
| Bulle envoyée | `#D9FDD3` | Messages envoyés par Mehdi |
| En-tête et zone de réponse | `#F7F7F7` | Barre du contact, panneau du bas |
| Séparateur | `#E2DDD0` | Traits fins entre les zones |
| Coches de lecture | `#2F8FC4` | Les deux coches sous un message envoyé |

Les bulles reçues sont blanches et tout le texte reste bleu nuit.

Règles :
- **Pas de rouge**, nulle part. Une erreur n'a pas de couleur à part : on affiche un indice en bleu ciel.
- Le jaune ne sert jamais de couleur de texte sur fond clair (illisible). Il va sur bleu nuit, ou en remplissage.
- Contrastes vérifiés : tous au-dessus de 5:1 (norme WCAG AA).
- Un seul thème clair pour l'instant (lisible en plein jour). Pas de mode sombre.

## 3. Typographie et tailles

- Police : **Atkinson Hyperlegible** (Braille Institute, licence OFL), conçue pour les lecteurs en difficulté.
  Embarquée dans [`fonts/`](fonts/) pour marcher hors ligne. Seulement 2 graisses : normal (400) et gras (700).
- Tailles minimales :

| Élément | Taille |
|---|---|
| Titre d'écran | 34 px, gras |
| Texte à lire, consigne | 24 px |
| Petite indication | 18 px (jamais plus petit) |
| Bouton principal | 26 px, gras, au moins 72 px de haut, toute la largeur |
| Autre bouton | 21 px, gras, au moins 64 px de haut |

- Interligne 1,4. Lignes courtes. Jamais de texte en majuscules seules, en italique ou justifié.
- Un texte d'exercice tient sur l'écran sans faire défiler.
- Espace **insécable** avant `? ! : ;` et les unités (`DH`, `€`, `km`), et dans les nombres (`65 000 DH`, `98 000 km`) : un signe ne doit jamais se retrouver seul en début de ligne.
- Les zéros sont barrés (0) : c'est voulu par la police, pour ne pas les confondre avec la lettre O.

## 4. Mise en page et icônes

- **Une action par écran.** Le bouton principal est toujours en bas, à portée du pouce.
- **Dans une séance, un seul repère de progression** : la barre jaune sous l'en-tête. Elle avance à chaque question répondue, jusqu'à la fin des exercices de la séance. Pas de compteur « Question 1 sur 3 » en plus (LCM-21, validé le 14/12/2026).
- **L'accueil propose trois sections** : Lire, Écrire, Maths (LCM-19, validé le 14/12/2026). Trois choix peuvent bloquer un lecteur débutant : l'accueil reste très simple. Une seule section est mise en avant, la section conseillée : grande tuile, panneau jaune « Aujourd'hui », et le seul bouton principal (« C'est parti »). Les deux autres sont en petit, sous « Ou bien ». Une section pas encore prête affiche « Bientôt » (bord sable, texte gris, sans cadenas). Un seul bouton Écouter sur l'accueil : « Lire, Écrire ou Maths ? Aujourd'hui, je te conseille Lire. »
- Le bouton **🔊 Écouter** est un carré de 64 px, toujours **à droite du texte qu'il lit** (consigne, phrase, message, indice).
- Espacements : multiples de 8 px. Marges latérales 24 px. Coins arrondis : 16 px (boutons secondaires), 22 px (bouton principal).
- Icônes : un petit jeu d'icônes au trait épais, toutes du même style, en SVG dans l'appli. Les emoji servent seulement à illustrer les mots du vocabulaire (🚗 ⚽ 🔧), jamais comme décoration.
- Pas de son de réussite ni d'échec. La seule voix est celle qui lit le texte quand il appuie sur « Écouter ». Rien n'est lu tout seul (validé le 13/12/2026, après le test sur iPhone).

## 5. Ton des messages

On parle à un adulte, comme un pote mécano bienveillant.

- **Tutoiement**, phrases de **8 mots au plus**, vocabulaire courant.
- On encourage l'effort, sans en faire trop. Pas de points d'exclamation à la chaîne.
- Chaque message peut être écouté.

| Situation | Exemple à utiliser | À éviter |
|---|---|---|
| Accueil | « Salut Mehdi. On reprend la route ? » | « Coucou champion ! » |
| Consigne | « Lis l'annonce. Appuie sur le prix. » | Une consigne de plus d'une phrase |
| Bonne réponse | « C'est ça. » / « Bonne réponse. » / « Exact. » / « Bien joué. » (liste réglable : `messages.bonneReponse` dans [`contenu/reglages.json`](contenu/reglages.json), LCM-21) | « Bravo, super, génial !!! », ou un mot pas assez clair comme « Propre. » |
| 1ʳᵉ erreur | « Regarde la première lettre. » (un indice) | « Faux », « Erreur », « Dommage » |
| 2ᵉ erreur | « C'était : **vidange**. On continue. » | Toute remarque sur l'erreur |
| Fin de séance | « Belle séance. +80 km. » | Un résultat, un pourcentage, une note |
| Il revient après une absence | « Content de te revoir. On reprend où tu étais. » | « Ça fait 5 jours que… » |

## 6. Progression : les kilomètres parcourus

On montre ce qu'il a fait, jamais ce qu'il a raté.

- **Chaque section a ses kilomètres** (Lire, Écrire, Maths), sur les mêmes voyages. On ne montre pas de total général : deux nombres se mélangeraient. Les kilomètres gagnés avant les sections sont allés à Lire.
- Chaque exercice terminé rapporte **10 km**, qu'il ait trouvé seul ou avec la réponse donnée.
- Une séance terminée rapporte **+20 km** en plus.
- Les kilomètres **ne baissent jamais**. Aucun objectif quotidien, aucune série de jours à tenir.
- La route passe par des **étapes** au Maroc, liées aux voitures et au foot. Arriver à une étape affiche un message calme (« Tu arrives à Oujda. 85 km parcourus. »).
- Plusieurs voyages se suivent : le premier est ouvert, les suivants s'ouvrent quand le précédent est fini. Ils se regroupent **pays par pays** : le Maroc, puis la France, puis l'Espagne, puis d'autres pays d'Europe et d'Afrique. Mehdi apprend un peu de géographie au passage. La liste fait foi dans [`contenu/reglages.json`](contenu/reglages.json) (un seul voyage par pays : Maroc : Saïdia → Marrakech ; France : la France des circuits ; Espagne : bientôt).
- « Mes voyages » ne montre pas de cadenas : il dit ce qui reste à rouler (« Encore 643 km ») ou « Bientôt ».
- Itinéraire du premier voyage :

| Étape | Kilomètres |
|---|---|
| Saïdia (départ) | 0 |
| Berkane (RS Berkane) | 25 |
| Oujda (Mouloudia d'Oujda) | 85 |
| Taza | 305 |
| Fès (Maghreb de Fès) | 425 |
| Meknès | 485 |
| Rabat (stade Prince Moulay Abdellah) | 625 |
| Casablanca (Wydad, Raja, stade Mohammed V) | 715 |
| Marrakech (circuit Moulay El Hassan) | 955 |

Les premières étapes sont proches : il en atteint une dès la première séance. À ce rythme (environ 80 km par séance), Marrakech est à environ 12 séances. L'accompagnant pourra ajouter un deuxième trajet ensuite.

---

## 7. Règles anti-fatigue et anti-stress (LCM-2)

L'appli ne doit jamais fatiguer ni stresser. **Ces règles passent avant tout le reste**, y compris avant le contenu pédagogique.

| Règle | Réglage |
|---|---|
| Durée d'une séance | **6 exercices courts**, environ 7 minutes. Ensuite : « Belle séance. On fait une pause ? », avec deux boutons : « Pause » (en premier, en grand) et « Encore une séance ». |
| Trop longtemps | Après **20 minutes au total dans la journée**, un message doux propose d'arrêter. On ne bloque jamais l'appli. Le message s'affiche une seule fois par jour. |
| Tard le soir | Après **22 h**, un message doux une seule fois par soirée : « Il est tard. La route sera encore là demain. » |
| Erreur | 1ᵉʳ essai raté : un **indice**, avec son bouton Écouter. 2ᵉ essai raté : la **réponse**, puis on continue. Pas de son d'échec, pas de couleur rouge, pas de secousse. |
| Temps | **Aucun chronomètre, aucun compte à rebours**, aucune limite de temps pour répondre. Le temps passé n'est jamais affiché à Mehdi. |
| Animations | Seulement des **fondus de moins de 0,3 s**. Rien qui clignote, ne vibre ou ne défile tout seul. Pas de confettis. Si « Réduire les animations » est activé sur l'iPhone : aucune animation. |
| Résultats | Pas de note, de score, de pourcentage ni de classement. On affiche seulement les kilomètres gagnés. |
| Niveau | Le niveau n'est **jamais affiché à Mehdi** : en séance, l'en-tête dit seulement « Lire ». Le niveau change sans que l'appli le dise ; écrit, il ressemblerait à une note. Il sert à l'accompagnant, dans le bilan (LCM-21, validé le 15/12/2026). |
| Difficulté | Si un exercice est raté deux fois de suite, le suivant est plus facile, sans le dire à Mehdi. Ces adaptations sont visibles dans la partie accompagnant et dans le bilan. |
| Sortie | On peut quitter à tout moment. Rien n'est perdu et rien ne lui est reproché au retour. |

Les valeurs chiffrées (6 exercices, 20 minutes, 22 h, 10 km, 20 km) sont regroupées dans le fichier de réglages prévu par LCM-6, pour que l'accompagnant puisse les ajuster sans toucher au code.

---

## 8. Liste de contrôle pour chaque nouvel écran

- [ ] Une seule action principale, en bas, en gros.
- [ ] Un bouton 🔊 Écouter, à droite de la consigne et de chaque texte.
- [ ] Le texte tient sans défiler, en 24 px minimum.
- [ ] Les exemples parlent de voitures, de mécanique ou de foot, dans une situation de la vie de famille ou entre amis.
- [ ] Aucun niveau, note ou score affiché à Mehdi.
- [ ] Aucun mot qui juge (« faux », « erreur », « raté », « nul »), aucun rouge.
- [ ] Aucun chronomètre, aucune animation de plus de 0,3 s.
- [ ] Le ton est celui d'un adulte qui parle à un adulte.
