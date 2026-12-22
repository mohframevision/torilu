exports.data = {
  permalink: "sitemap.xml",
  eleventyExcludeFromCollections: true,
};

const SITE_URL = "https://torilu.com";

/*
  آخر تعديل لكل ملف محتوى من سجل git (لا تاريخ البناء: قوقل يتجاهل lastmod لو كان كل مرة «اليوم»).
  نسخة git ناقصة التاريخ (shallow) تعطي تواريخ خاطئة، فنكتب الخريطة بلا تواريخ عندها.
*/
const { execFileSync } = require("child_process");
const git = (...args) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
function lastEdits() {
  const dates = new Map();
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false") return dates;
    let date = "";
    for (const line of git("log", "--format=@%cs", "--name-only", "--", "src").split("\n")) {
      if (line.startsWith("@")) date = line.slice(1);
      else if (line && !dates.has(line)) dates.set(line, date);
    }
  } catch {
    /* بلا git (نسخة مضغوطة من الموقع): خريطة بلا تواريخ */
  }
  return dates;
}

exports.render = function (data) {
  // كل قسم له تلقائياً نسخة إنجليزية (src/en/section.njk يولّدها بالـ pagination
  // نفسها اللي يستخدمها section.njk العربي) — فما فيه قائمة يدوية تحتاج تحديث
  // لما يُضاف قسم جديد من لوحة التحكم
  const EN_SECTION_SLUGS = data.sections.map((s) => s.slug);

  const edits = lastEdits();
  const editOf = (entry) => edits.get(entry.inputPath.replace(/^\.\//, "")) || "";
  const newest = (entries) => (entries || []).map(editOf).sort().pop() || "";
  const tagsOf = (e) => (e.data.categories || []).concat(e.data.categoriesCustom || []);

  // مسار عربي بلا امتداد .html <-> مساره الإنجليزي المقابل، لكل صفحة لها نسخة بلغتين فعلياً.
  // hasDetailPages (قسم كامل) أو hasDetailPage (عنصر واحد بقسم مختلط) — نفس
  // الشرط المستخدم بـ data.js.11ty.js وitem-card.njk، والفلترة صارت لكل عنصر
  // بدل القسم كامل حتى تشمل الأقسام المختلطة
  const detailPagePairs = data.sections.flatMap((s) =>
    (data.collections[s.slug] || [])
      .filter((entry) => s.hasDetailPages || entry.data.hasDetailPage)
      .map((entry) => [
        `${s.slug}/${entry.fileSlug}.html`,
        `en/${s.slug}/${entry.data.slug_en || entry.fileSlug}.html`,
        editOf(entry),
      ])
  );

  // صفحة كل نوع محل سيارات مستقلة (car-shop-type.njk، مثل car-shops/tires.html)
  // كانت مفقودة بالكامل من الخريطة — ما فيها لا داخل detailPagePairs (مو صفحة
  // عنصر) ولا EN_SECTION_SLUGS (مو صفحة قسم رئيسي). 16 رابطاً (8 أنواع × لغتين)
  // اكتُشف غيابها بزاوية SEO (تعمّق فعلي)، راجع سجل المشاكل.
  // الأنواع الفارغة (بلا محلات بعد) مخفية من البوابة وعليها noindex، فلا تدخل الخريطة
  const carShops = (data.collections && data.collections["car-shops"]) || [];
  const hasShops = (label) =>
    carShops.some((e) => (e.data.categories || []).concat(e.data.categoriesCustom || []).includes(label));
  const carShopTypePairs = (data.carShopTypes || []).filter((t) => hasShops(t.label)).map((t) => [
    `car-shops/${t.slug}.html`,
    `en/car-shops/${t.slug}.html`,
  ]);

  // صفحات المناطق وأنواع الأكل (restaurant-page.njk)
  const restaurantPagePairs = data.restaurantPages.map((p) => [
    `restaurants/${p.slug}.html`,
    `en/restaurants/${p.slug}.html`,
    newest(data.collections.restaurants.filter((e) => tagsOf(e).includes(p.tag))),
  ]);

  const bilingualPairs = [
    ["", "en/"],
    ["directory.html", "en/directory.html"],
    ["picker.html", "en/picker.html"],
    ["map.html", "en/map.html"],
    ["business.html", "en/business.html"],
    // صفحة البحث (search.njk/en/search.njk) كانت مفقودة من الخريطة منذ إضافتها
    // بكومِت ed9eecf — نفس فئة فجوة car-shop-type: صفحة ثابتة جديدة لم تُضَف
    // لهذي القائمة اليدوية. اكتُشف بزاوية SEO، راجع سجل المشاكل.
    ["search.html", "en/search.html"],
    // plan.html مخفية مؤقتاً (تحتاج خوارزمية أفضل) — خارج الخريطة وعليها
    // noindex حتى لا تُفهرَس وهي ناقصة
    ["about.html", "en/about.html"],
    ["contact.html", "en/contact.html"],
    ["community-delivery.html", "en/community-delivery.html"],
    ["100.html", "en/100.html"],
    ["privacy-policy.html", "en/privacy-policy.html"],
    ["terms.html", "en/terms.html"],
    ...EN_SECTION_SLUGS.map((slug) => [`${slug}.html`, `en/${slug}.html`, newest(data.collections[slug])]),
    ...detailPagePairs,
    ...carShopTypePairs,
    ...restaurantPagePairs,
  ];

  /*
    مواصفة Sitemap تُلزم بترميز الروابط (URL-encoded) وبتهريب رموز XML.
    كان عندنا رابط باسم ملف عربي (places/ممشى-توبلي.html) يُكتب بحروف عربية
    خام داخل <loc> — وهذي مخالفة تخلي قوقل يفشل بقراءة الملف كاملاً، فتضيع
    كل الروابط الـ44 مو رابط واحد.
    encodeURI يرمّز الحروف غير الإنجليزية ويترك : و / كما هي.
  */
  const xmlEscape = (s) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const safeUrl = (path) => xmlEscape(encodeURI(`${SITE_URL}/${path}`));

  const bilingualItems = bilingualPairs.map(([ar, en, edited]) => {
    const lastmod = edited ? `    <lastmod>${edited}</lastmod>\n` : "";
    const arUrl = safeUrl(ar);
    const enUrl = safeUrl(en);
    return (
      `  <url>\n` +
      `    <loc>${arUrl}</loc>\n` +
      lastmod +
      `    <xhtml:link rel="alternate" hreflang="ar" href="${arUrl}" />\n` +
      `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />\n` +
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${arUrl}" />\n` +
      `  </url>\n` +
      `  <url>\n` +
      `    <loc>${enUrl}</loc>\n` +
      lastmod +
      `    <xhtml:link rel="alternate" hreflang="ar" href="${arUrl}" />\n` +
      `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />\n` +
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${arUrl}" />\n` +
      `  </url>`
    );
  });

  // كل صفحة بالموقع صار لها نسخة بلغتين — ما فيه صفحات "عربي فقط" بعد
  const items = bilingualItems.join("\n");

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${items}\n` +
    `</urlset>\n`
  );
};
