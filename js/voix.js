// Lecture à voix haute, version de base. LCM-7 la complète (choix de la meilleure voix sur iOS, réglages).
let voix = null;
function choisirVoix() {
  const toutes = speechSynthesis.getVoices().filter((v) => v.lang?.replace("_", "-").startsWith("fr"));
  voix = toutes.find((v) => v.lang === "fr-FR") ?? toutes[0] ?? null;
}
if ("speechSynthesis" in window) {
  choisirVoix();
  speechSynthesis.addEventListener?.("voiceschanged", choisirVoix);
}
export const voixDisponible = () => "speechSynthesis" in window;

export function parler(texte) {
  if (!voixDisponible() || !texte) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte.replace(/ /g, " "));
  u.lang = "fr-FR";
  if (voix) u.voice = voix;
  u.rate = 0.9;
  speechSynthesis.speak(u);
}
export const taire = () => voixDisponible() && speechSynthesis.cancel();
