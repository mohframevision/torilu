/*
  صفحات «مطاعم الرفاع» و«برجر في البحرين» (restaurant-page.njk): صفحة لكل منطقة أو نوع أكل
  له MIN_PLACES مطاعم منشورة فأكثر، تُحسب من ملفات src/restaurants. التصفية بالجافاسكربت
  وحدها لا تعطي قوقل رابطاً يظهر لمن يبحث «مطاعم الحورة».
  الرابط من ترجمة التصنيف في tags_en.js، فتغيير الترجمة يغيّر رابط صفحة منشورة.
*/
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const AREAS = require("./areas.js");
const TAGS_EN = require("./tags_en.js");

// ponytail: صفحة عند الحد تماماً تختفي (404) لو نقص مطعم واحد؛ لو حدث ذلك خفّض الحد بدل ترك الرابط يموت
const MIN_PLACES = 10;
const DIR = path.join(__dirname, "..", "restaurants");
const top = (counts, n) => [...counts].sort((a, b) => b[1] - a[1]).slice(0, n).map(([tag]) => tag);

module.exports = () => {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
  const places = files
    .map((f) => matter(fs.readFileSync(path.join(DIR, f), "utf8")).data)
    .filter((d) => !d.incomplete)
    .map((d) => [...new Set([...(d.categories || []), ...(d.categoriesCustom || [])])]);

  const groups = new Map();
  for (const tags of places) for (const tag of tags) groups.set(tag, [...(groups.get(tag) || []), tags]);

  return [...groups]
    .filter(([tag, list]) => list.length >= MIN_PLACES && TAGS_EN[tag])
    .sort((a, b) => b[1].length - a[1].length)
    .map(([tag, list]) => {
      const isArea = tag in AREAS;
      const en = TAGS_EN[tag];
      const slug = en.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (files.includes(slug + ".md")) throw new Error(`restaurantPages: رابط «${tag}» (${slug}) يطابق اسم ملف مطعم`);
      // صفحة المنطقة تذكر أكثر أنواع الأكل فيها، وصفحة النوع أكثر المناطق
      const counts = new Map();
      for (const tags of list) for (const o of tags) if (TAGS_EN[o] && o in AREAS !== isArea) counts.set(o, (counts.get(o) || 0) + 1);
      const near = top(counts, 3);
      const nearEn = near.map((o) => TAGS_EN[o]);
      return {
        slug,
        tag,
        isArea,
        title: isArea ? `مطاعم ${tag}` : `${tag} في البحرين`,
        title_en: isArea ? `Restaurants in ${en}` : `${en} in Bahrain`,
        description: isArea
          ? `دليل المطاعم في ${tag}${near.length ? `: ${near.join("، ")} وغيرها` : ""}. موقع كل مطعم على الخريطة، مع الساعات والرقم حيث تتوفر.`
          : `أماكن ${tag} في البحرين${near.length ? `، منها في ${near.join(" و")}` : ""}. موقع كل مكان على الخريطة، مع الساعات والرقم حيث تتوفر.`,
        description_en: isArea
          ? `A guide to restaurants in ${en}, Bahrain${near.length ? `: ${nearEn.join(", ")} and more` : ""}. Each one is on the map, with hours and phone where available.`
          : `Places serving ${en === "Burger" ? "burgers" : en.toLowerCase()} in Bahrain${near.length ? `, including some in ${nearEn.join(", ").replace(/, ([^,]*)$/, " and $1")}` : ""}. Each one is on the map, with hours and phone where available.`,
      };
    });
};
