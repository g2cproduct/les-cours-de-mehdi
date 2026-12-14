// Icônes au trait épais, toutes du même style (CHARTE.md, section 4).
const svg = (d) => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONES = {
  lire: svg('<path d="M6 11c6-2 12-2 18 2 6-4 12-4 18-2v26c-6-2-12-2-18 2-6-4-12-4-18-2z"/><path d="M24 13v26"/>'),
  ecrire: svg('<path d="M8 10h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H20l-9 7v-7H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z"/><path d="M14 19h20M14 25h12"/>'),
  maths: svg('<rect x="6" y="6" width="36" height="36" rx="5"/><path d="M24 6v36M6 24h36"/><path d="M11 15h8M15 11v8M29 15h8M11.5 29.5l7 7M18.5 29.5l-7 7M29 31h8M29 36h8"/>'),
  route: svg('<path d="M17 6 11 42M31 6l6 36"/><path d="M24 8v5M24 21v6M24 35v5"/>'),
  retour: svg('<path d="M38 24H10M20 14 10 24l10 10"/>'),
  progression: svg('<path d="M14 42 20 6M34 42 28 6"/><path d="M24 36v4M24 24v5M24 13v4"/>'),
  ecouter: svg('<path d="M8 19h7l10-8v26l-10-8H8z"/><path d="M32 17c3 4 3 10 0 14M37 12c6 7 6 17 0 24"/>'),
  cadenas: svg('<rect x="11" y="21" width="26" height="20" rx="3"/><path d="M17 21v-6a7 7 0 0 1 14 0v6"/>'),
  indice: svg('<path d="M18 36h12M20 42h8"/><path d="M24 6a12 12 0 0 0-7 21.7c1.3 1 2 2.5 2 4V32h10v-.3c0-1.5.7-3 2-4A12 12 0 0 0 24 6z"/>'),
  reponse: svg('<path d="M10 24h28M28 14l10 10-10 10"/>'),
  ok: svg('<path d="M10 25l9 9 19-20"/>'),
  voiture: svg('<path d="M6 32v-7l6-10h24l6 10v7z"/><path d="M12 25h24"/><circle cx="15" cy="34" r="3.5"/><circle cx="33" cy="34" r="3.5"/>'),
  drapeau: svg('<path d="M13 42V7"/><path d="M13 9h22l-6 8 6 8H13"/>'),
};
