// Génère les icônes PNG à partir de icones/icone.svg : node outils/generer-icones.mjs
// (nécessite Playwright et Chromium, installés sur la machine de développement).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync } from "node:fs";

const svg = readFileSync(new URL("../icones/icone.svg", import.meta.url), "utf8");
const navigateur = await chromium.launch();
async function png(taille, fichier, marge = 0) {
  const page = await navigateur.newPage({ viewport: { width: taille, height: taille } });
  const interieur = taille - 2 * marge;
  await page.setContent(`<body style="margin:0;background:#1B2A41;display:flex;align-items:center;justify-content:center;height:${taille}px">
    <div style="width:${interieur}px;height:${interieur}px">${svg.replace("<svg ", `<svg width="${interieur}" height="${interieur}" `)}</div></body>`);
  await page.screenshot({ path: new URL(`../icones/${fichier}`, import.meta.url).pathname, omitBackground: false });
  await page.close();
}
await png(180, "icone-180.png");
await png(192, "icone-192.png");
await png(512, "icone-512.png");
await png(512, "icone-512-maskable.png", 52); // zone de sécurité pour Android
await navigateur.close();
console.log("Icônes générées dans icones/.");
