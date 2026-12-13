# Consignes pour ce dépôt

- Lire et respecter CHARTE.md avant toute modification d'écran, d'exercice ou de message. Les règles anti-fatigue (section 7) passent avant tout.
- Le dépôt est public : n'y écrire aucune information personnelle ou médicale sur Mehdi.
- PWA en HTML, CSS et JS sans framework, sans compte, sans serveur. Cible : Safari iOS. Hébergement : GitHub Pages.
- Couleurs et tailles : utiliser les variables de css/tokens.css, ne pas en inventer d'autres.
- Le contenu des exercices reste séparé du code (fichiers JSON), pour que l'accompagnant puisse en ajouter.
- Textes en français, avec espaces insécables avant ? ! : ; et les unités (DH, km). Dans contenu/, on tape des espaces normaux : l'appli les remplace à l'affichage (fonction insecables de js/texte.js).
- Réglages modifiables par l'accompagnant : contenu/reglages.json (exercices par séance, kilomètres, messages doux, voyages). Le code ne doit pas contenir ces valeurs en dur.
- Avant de publier : node outils/verifier-contenu.mjs puis node outils/tester-appli.mjs (test de bout en bout au format iPhone).
- Si on ajoute un fichier à l'appli, l'ajouter à la liste FICHIERS de sw.js (hors ligne) et changer le nom du CACHE.
