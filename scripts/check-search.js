/* فحص البحث: بحوث حقيقية (عربي، إنجليزي، عربيزي، أخطاء، لوحة مفاتيح خطأ) ونتائجها المتوقعة، على بيانات البناء.
   التشغيل بعد البناء: node scripts/check-search.js [-v] [ملف بحوث آخر.json]
   كل بحث: q ما يُكتب، expect تعبير نمطي على «الاسم | التصنيفات | المنطقة»، top كم صفاً نفحص، all كلها أو واحد يكفي، none لا نتائج */
const fs = require("fs");
const path = require("path");
const { loadEngine } = require("./search-node.js");

const verbose = process.argv.includes("-v");
const files = process.argv.slice(2).filter((a) => a !== "-v");
if (!files.length) files.push(path.join(__dirname, "search-queries.json"));
const { search, ms } = loadEngine();

let bad = 0;
let total = 0;
const times = [];
for (const f of files)
  for (const g of JSON.parse(fs.readFileSync(f, "utf8"))) {
    total++;
    const t0 = performance.now();
    const r = search(g.q);
    times.push(performance.now() - t0);
    const rows = r.rows.slice(0, g.top || 3);
    let ok;
    if (g.none) ok = !r.rows.length;
    else if (!g.expect) ok = !r.rows.length || r.mode === "near" || r.mode === "fixed";
    else {
      const re = new RegExp(g.expect, "i");
      const m = rows.map((x) => re.test(x.text));
      ok = rows.length && (g.all ? m.every(Boolean) : m.some(Boolean));
    }
    if (!ok) bad++;
    if (!ok || verbose) console.log(`${ok ? "✓" : "✗"} «${g.q}» [${r.mode} ${r.said}] ${g.why || ""} — توقعنا /${g.expect}/\n${rows.slice(0, 3).map((x) => "     " + x.text.slice(0, 130)).join("\n")}`);
  }
times.sort((a, b) => a - b);
console.log(`البحث: ${total - bad}/${total} صحيحة؛ بناء الفهرس ${ms.toFixed(0)}مث، البحث وسيط ${times[times.length >> 1].toFixed(1)}مث وأبطأ ${times[times.length - 1].toFixed(1)}مث`);
process.exit(bad ? 1 : 0);
