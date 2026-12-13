# Les cours de Mehdi (« En route »)

Petite appli web pour téléphone (PWA) pour reprendre la lecture et l'écriture, sur le thème des voitures, de la mécanique et du foot.

- **Charte de référence** (ton, couleurs, progression, règles anti-fatigue) : [CHARTE.md](CHARTE.md)
- Suivi du projet : Linear, équipe « Les cours de Mehdi » (LCM).

## Organisation

| Dossier | Contenu |
|---|---|
| `index.html`, `js/`, `css/` | L'appli (HTML, CSS et JavaScript, sans framework). |
| `contenu/` | Les mots, les sujets et les **réglages** (`reglages.json`), modifiables sans toucher au code. Notice : [contenu/LISEZMOI.md](contenu/LISEZMOI.md). |
| `sw.js`, `manifest.webmanifest`, `icones/` | Installation sur l'écran d'accueil et fonctionnement hors ligne. |
| `outils/` | Vérification du contenu, test de l'appli, génération des icônes. |
| `docs/` | Aperçu de la charte et page de relecture du contenu. |
| `design/` | Maquettes validées des modules « Lire » et « Écrire un message ». Notice : [design/LISEZMOI.md](design/LISEZMOI.md). |

## Tester sur un ordinateur

```bash
node outils/verifier-contenu.mjs
```

```bash
node outils/tester-appli.mjs
```
