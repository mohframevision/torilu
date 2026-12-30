/*
  «أماكن مشابهة» أسفل صفحة المكان: حتى 4 أماكن لها صفحة، من المنطقة نفسها أو النوع نفسه.
  تُحسب مرة واحدة لكل الأماكن معاً: عند تقارب الشبه يُختار الأقل وصولاً، فلا تبقى صفحة
  بلا روابط إليها (قوقل يصل إلى الصفحات بالروابط الداخلية).
*/
const AREAS = require("./src/_data/areas.js");
const FOOD = ["restaurants", "cafes", "bakeries"];
const MAX = 4;

const tagsOf = (p) => [...(p.data.categories || []), ...(p.data.categoriesCustom || [])];
const chainOf = (p) => p.data.title.split(" - ")[0].trim();
const groupOf = (p) => (FOOD.includes(p.data.sectionSlug) ? "food" : p.data.sectionSlug);

function likeness(a, b) {
  if (groupOf(a) !== groupOf(b)) return 0;
  const shared = tagsOf(a).filter((t) => tagsOf(b).includes(t));
  const kinds = shared.filter((t) => !(t in AREAS)).length;
  const score = (shared.length > kinds ? 2 : 0) + Math.min(kinds, 2) + (groupOf(a) === "food" ? 0 : 1);
  // فرع من السلسلة نفسها يأتي بعد الأماكن الأخرى
  return score && chainOf(a) === chainOf(b) ? 0.1 : score;
}

function similarMap(places) {
  const links = new Map(places.map((p) => [p, 0]));
  const picks = new Map(places.map((p) => [p, []]));
  for (let round = 0; round < MAX; round++) {
    for (const p of places) {
      const mine = picks.get(p);
      const rank = (o) => likeness(p, o) - links.get(o) / 4;
      const best = places
        .filter((o) => o !== p && !mine.includes(o) && likeness(p, o) > 0)
        // فرع واحد فقط من كل سلسلة أخرى
        .filter((o) => chainOf(o) === chainOf(p) || !mine.some((m) => chainOf(m) === chainOf(o)))
        .sort((a, b) => rank(b) - rank(a))[0];
      if (!best) continue;
      mine.push(best);
      links.set(best, links.get(best) + 1);
    }
  }
  return new Map(places.map((p) => [p.url, picks.get(p)]));
}

const cache = new WeakMap();
// url: رابط الصفحة العربية. all: ‏collections.all
function similarPlaces(all, url) {
  if (!all || !url) return [];
  if (!cache.has(all)) {
    const places = all.filter((p) => p.url && !p.url.startsWith("/en/") && [...FOOD, "places"].includes(p.data.sectionSlug));
    cache.set(all, similarMap(places));
  }
  const key = decodeURI(url);
  for (const [u, list] of cache.get(all)) if (decodeURI(u) === key) return list;
  return [];
}

module.exports = { similarPlaces, similarMap };
