// Icônes au trait épais, toutes du même style (CHARTE.md, section 4).
const svg = (d) => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONES = {
  lire: svg('<path d="M6 11c6-2 12-2 18 2 6-4 12-4 18-2v26c-6-2-12-2-18 2-6-4-12-4-18-2z"/><path d="M24 13v26"/>'),
  ecrire: svg('<path d="M8 10h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H20l-9 7v-7H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z"/><path d="M14 19h20M14 25h12"/>'),
  progression: svg('<path d="M14 42 20 6M34 42 28 6"/><path d="M24 36v4M24 24v5M24 13v4"/>'),
  ecouter: svg('<path d="M8 19h7l10-8v26l-10-8H8z"/><path d="M32 17c3 4 3 10 0 14M37 12c6 7 6 17 0 24"/>'),
  cadenas: svg('<rect x="11" y="21" width="26" height="20" rx="3"/><path d="M17 21v-6a7 7 0 0 1 14 0v6"/>'),
  ok: svg('<path d="M10 25l9 9 19-20"/>'),
};
