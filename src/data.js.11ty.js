exports.data = {
  permalink: "js/data.js",
  eleventyExcludeFromCollections: true,
};

const { parseOpeningHours } = require("../eleventy-opening-hours.js");
// ساعات العمل مضغوطة لفلتر «مفتوح الآن» (search-core.js isOpen): «0123456:510-60» = أيام (0 الأحد) وفتح-إغلاق بالدقائق.
// فقط لما يُفهم نصه بلا غموض
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const mins = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));
const compactHours = (text) =>
  (parseOpeningHours(text) || []).map((g) => `${g.dayOfWeek.map((d) => WEEK.indexOf(d.split("/").pop())).join("")}:${mins(g.opens)}-${g.closes === "23:59" ? 1440 : mins(g.closes)}`).join(";");

const { buildSiteData, PRICE_TAGS, splitMenus } = require("../eleventy-app-data.js");

exports.render = function (data) {
  const out = buildSiteData(data);
  splitMenus(out); // المنيو بملف مستقل: js/menus.js
  // قيم false والنص الفارغ لا تُكتب (الصفحات تقرأ هذه الحقول كشرط فقط، فالغائب مثل false):
  // ربع حجم البيانات أقل. app-data.json (التطبيق) يبقى كما هو من buildSiteData مباشرة
  for (const sec of Object.values(out))
    for (const item of sec.items || []) {
      const oh = compactHours(item.hours_en);
      if (oh) item.oh = oh;
      for (const [k, v] of Object.entries(item)) if (v === false || v === "") delete item[k];
    }
  // محلات السيارات تُعرض في صفحات أنواعها (غسيل، كراج…) لا في car-shops.html: رابط البحث يذهب إليها (placeHref في main.js)
  for (const item of out["car-shops"]?.items || []) {
    const type = data.carShopTypes.find((x) => (item.tags || []).includes(x.label));
    if (type) item.page = `car-shops/${type.slug}.html`;
  }

  return (
    "/* هذا الملف يُنشأ تلقائياً من محتوى src/<section>/*.md عبر Eleventy — لا تعدّله يدوياً هنا،" +
    " عدّل أو أضف الملفات في src/restaurants أو src/stores ...إلخ، أو عبر لوحة التحكم /admin */\n" +
    `const SITE_DATA = ${JSON.stringify(out, null, 2)};\n` +
    "/* قاموس ترجمة التصنيفات — مصدره src/_data/tags_en.js، وهو نفسه المستخدم\n" +
    "   بالقوالب وقت البناء، فما تصير نسختان تنحرفان عن بعض */\n" +
    `const TAGS_EN = ${JSON.stringify(data.tags_en, null, 2)};\n` +
    "/* أيقونات التصنيفات — مصدره src/_data/tag_icons.js، نفس مبدأ TAGS_EN */\n" +
    `const TAG_ICONS = ${JSON.stringify(data.tag_icons, null, 2)};\n` +
    "/* أسماء المناطق ومستويات السعر — تفرّق فلتر المنطقة والسعر عن فلتر النوع */\n" +
    `const AREA_NAMES = ${JSON.stringify(Object.keys(data.areas))};\n` +
    `const PRICE_TAGS = ${JSON.stringify(PRICE_TAGS)};\n` +
    "/* قاموس البحث (مرادفات ولهجة) والكلمات المقترحة — مصدره src/_data/search.js */\n" +
    `const SEARCH_DATA = ${JSON.stringify(data.search)};\n`
  );
};
