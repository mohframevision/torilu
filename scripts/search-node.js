// يشغّل محرّك البحث الحقيقي (src/js/search-core.js) على بيانات البناء في Node، للفحص بلا متصفح
const fs = require("fs");
const path = require("path");
const vm = require("vm");

exports.loadEngine = function (corePath = path.join(__dirname, "../src/js/search-core.js")) {
  const S = path.join(__dirname, "../_site/js");
  const ctx = vm.createContext({});
  vm.runInContext(["data.js", "menus.js"].map((f) => fs.readFileSync(path.join(S, f), "utf8")).join("\n;") + "\n;globalThis.X={SITE_DATA,TAGS_EN,SEARCH_DATA,MENU_POOL,AREA_NAMES}", ctx);
  const { SITE_DATA, TAGS_EN, MENU_POOL } = ctx.X;
  const dict = require("../src/_data/search.js"); // المصدر مباشرة: تجربة القاموس بلا إعادة بناء
  const core = require(corePath);
  const t0 = performance.now();
  const site = core.site(SITE_DATA, TAGS_EN, dict);
  site.addMenus((it) => it.menuItems || (it.menuRef == null ? [] : MENU_POOL[it.menuRef].map((m) => ({ name: m[0], name_en: m[1], price: m[2] }))));
  site.engine.search("x");
  const ms = performance.now() - t0;
  const text = ({ e }) => [e.menu ? `${e.menu.name} | ${e.menu.name_en || ""} @` : "", e.item.title, e.item.title_en, (e.item.tags || []).map((t) => `${t} ${TAGS_EN[t] || ""}`).join(", ")].filter(Boolean).join(" | ");
  return {
    site,
    ms,
    data: ctx.X,
    search(q) {
      const r = site.search(q);
      r.rows = r.hits.map((h) => ({ ...h, text: text(h) }));
      return r;
    },
  };
};
