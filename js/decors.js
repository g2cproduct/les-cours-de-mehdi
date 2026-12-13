// Décors des étapes (LCM-16), d'après design/accueil-carte.pdf, planche « Un décor par étape ».
// Dessins fixes : rien ne bouge, rien ne clignote. Couleurs de la charte seulement (css/tokens.css).
// Chaque étape de contenu/reglages.json peut nommer un décor ("decor": "plage"…) ; son nom affiché
// (« la plage ») est dans reglages.json, partie "decors". Une étape sans décor garde celui de l'étape d'avant.
//
// Scène de 320 × 200. Le ciel est le fond de la zone (bleu ciel) : une zone plus haute montre plus de ciel.

const F = (c) => `style="fill:var(--c-${c})"`;
const T = (c, l) => `style="fill:none;stroke:var(--c-${c});stroke-width:${l};stroke-linecap:round;stroke-linejoin:round"`;
const soleil = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${F("accent")}/>`;
const vague = (y, l = 3) => `<path d="M-10 ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" ${T("surface", l)}/>`;

// Le sol part de x = -400 : à l'accueil, le décor est calé à droite et le sol continue sous le texte.
// À gauche (x < 110), rien ne monte au-dessus de y = 112 : le nom de l'étape reste sur le ciel.
export const DECORS = {
  plage: soleil(262, 58, 24)
    + `<rect x="-400" y="116" width="730" height="38" ${F("texte")}/>${vague(128)}`
    + `<path d="M-400 152 H-10 q80 -10 170 -4 t170 -4 V210 H-400z" ${F("sable")}/>`
    + `<path d="M228 158 V188" ${T("texte", 4)}/><path d="M206 160 a22 18 0 0 1 44 0z" ${F("accent")}/><path d="M206 160 a22 18 0 0 1 44 0z" ${T("texte", 3)}/>`,

  orangers: `<rect x="-400" y="146" width="730" height="64" ${F("sable")}/>`
    + [[156, 116, 30], [226, 100, 38], [290, 118, 26]].map(([x, y, r]) =>
      `<rect x="${x - 4}" y="${y + r - 4}" width="8" height="${156 - y - r}" ${F("texte")}/><circle cx="${x}" cy="${y}" r="${r}" ${F("reussite")}/>`
      + `<circle cx="${x - r / 3}" cy="${y - r / 4}" r="6" ${F("accent")}/><circle cx="${x + r / 3}" cy="${y + r / 5}" r="6" ${F("accent")}/>`).join(""),

  montagnes: soleil(268, 50, 20)
    + `<path d="M-400 170 H40 L130 112 L165 140 L215 42 L300 150 L330 124 V200 H-400z" ${F("sable")}/>`
    + `<path d="M201 62 L215 42 L229 62 L219 58 L215 64 L210 58z" ${F("surface")}/>`
    + `<path d="M-400 164 H-10 q90 -16 170 -8 t170 -6 V210 H-400z" ${F("reussite")}/>`
    + `<path d="M150 210 q30 -34 120 -46" ${T("texte", 12)}/>`,

  medina: `<rect x="-400" y="128" width="480" height="82" ${F("sable")}/><rect x="250" y="88" width="80" height="122" ${F("sable")}/>`
    + `<rect x="100" y="82" width="120" height="40" ${F("sable")}/><rect x="146" y="40" width="22" height="60" ${F("sable")}/><path d="M157 30 V40" ${T("texte", 3)}/>`
    + `<rect x="55" y="112" width="210" height="98" ${F("surface")}/><rect x="55" y="112" width="210" height="10" ${F("reussite")}/>`
    + [100, 172].map((x) => `<path d="M${x} 206 V160 q0 -24 24 -34 q24 10 24 34 V206" style="fill:var(--c-indice);stroke:var(--c-texte);stroke-width:9;stroke-linejoin:round"/>`).join("")
    + `<rect x="-400" y="178" width="430" height="32" ${F("reussite")}/><rect x="290" y="172" width="40" height="38" ${F("reussite")}/>`,

  ocean: `<rect x="110" y="98" width="80" height="22" ${F("sable")}/>`
    + `<rect x="232" y="60" width="18" height="60" ${F("surface")}/><path d="M228 62 L241 44 L254 62z" ${F("reussite")}/>`
    + `<rect x="-400" y="118" width="730" height="92" ${F("texte")}/>${vague(138)}${vague(170)}`,

  palmiers: soleil(268, 46, 20)
    + `<rect x="-400" y="140" width="730" height="28" ${F("sable")}/><rect x="-400" y="166" width="730" height="44" ${F("texte")}/>`
    + `<path d="M-400 186 H330" style="fill:none;stroke:var(--c-surface);stroke-width:3;stroke-dasharray:14 10"/>`
    + [[150, 96, 1], [222, 108, 0.8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 Q-2 26 -4 46" ${T("reussite", 4)}/>`
      + `<path d="M0 0 q-20 -14 -40 6 M0 0 q-14 -16 -28 -14 M0 0 q16 -16 32 -12 M0 0 q22 -10 40 8 M0 0 V-12" ${T("reussite", 4)}/></g>`).join("")
    + `<path d="M286 140 V100" ${T("texte", 4)}/><path d="M286 102 h20 l-6 8 l6 8 h-20" ${T("texte", 3.5)}/>`,

  // Pour un voyage sans décors (LCM-13 fera ceux de Tanger → Saïdia) : une route dans la campagne.
  route: soleil(268, 52, 20)
    + `<path d="M-400 156 H-10 q90 -22 170 -10 t170 -8 V210 H-400z" ${F("reussite")}/>`
    + `<path d="M150 210 q30 -40 130 -60" ${T("texte", 16)}/>`,
};

// zone : "bandeau" (accueil : le décor à la hauteur de la zone, calé à droite, le texte à gauche sur le ciel)
// ou "grand" (arrivée : toute la largeur, le ciel s'agrandit vers le haut).
export function decor(nom, zone = "grand") {
  const d = DECORS[nom] ?? DECORS.route;
  const cadre = zone === "bandeau" ? "xMaxYMax meet" : "xMidYMax meet";
  return `<svg class="decor-svg" viewBox="0 0 320 200" preserveAspectRatio="${cadre}" aria-hidden="true">${d}</svg>`;
}

// Petits motifs posés sur la carte, près de l'étape où le décor commence.
export const MOTIFS = {
  orangers: `<svg viewBox="0 0 40 24" width="40" height="24"><circle cx="11" cy="12" r="10" ${F("reussite")}/><circle cx="30" cy="10" r="8" ${F("reussite")}/><circle cx="8" cy="9" r="3" ${F("accent")}/><circle cx="32" cy="7" r="3" ${F("accent")}/></svg>`,
  montagnes: `<svg viewBox="0 0 64 30" width="64" height="30"><path d="M0 30 L22 2 L38 22 L48 10 L64 30z" ${F("sable")}/></svg>`,
  palmiers: `<svg viewBox="0 0 44 40" width="44" height="40"><path d="M22 10 Q21 25 20 38" ${T("reussite", 3.5)}/><path d="M22 10 q-12 -8 -20 4 M22 10 q12 -8 20 4 M22 10 q-4 -8 -10 -8 M22 10 q4 -8 10 -8" ${T("reussite", 3.5)}/></svg>`,
};
// Ces décors ont de l'eau : la carte montre un bout de mer sur le bord, à la hauteur de l'étape.
export const AVEC_MER = ["plage", "ocean"];
