// Mise en forme des textes affichés (règles de CHARTE.md).

// Espaces insécables avant ? ! : ; » et les unités, après « et dans les nombres.
// Dans contenu/, on tape des espaces normaux : cette fonction les remplace à l'affichage.
export function insecables(t) {
  return String(t)
    .replace(/ ([?!:;»])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) (?=\d{3}\b)/g, "$1 ")
    .replace(/(\d) (DH|km|h|ch|€|litres?)\b/g, "$1 $2");
}

// Texte sûr pour innerHTML, avec les espaces insécables.
export function esc(t) {
  return insecables(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

// Nombre avec espace des milliers : 1295 -> « 1 295 ».
export function nombre(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// « le », « la », « l' » devant un mot.
export function avecArticle(m) {
  if (!m.article) return m.mot;
  return m.article.endsWith("'") ? m.article + m.mot : m.article + " " + m.mot;
}

// « à Oujda », « au Mans », « à Al Hoceïma »
export function aVille(nom) {
  if (/^Le /.test(nom)) return "au " + nom.slice(3);
  if (/^Les /.test(nom)) return "aux " + nom.slice(4);
  return "à " + nom;
}
