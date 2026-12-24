/*
  رسوم الحبر المولَّدة بالكود (لا صور جاهزة): قرص الرئيسية لكل وقت من اليوم (hour-*.svg)،
  والسفينة والبحر أسفل كل صفحة (sea-boat.svg وsea-waves.svg).
  الناتج محفوظ في src/assets؛ شغّله فقط لتغيير الرسم:  node scripts/generate-ink.js
*/
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "..", "src", "assets");
const f = (n) => String(Math.round(n * 10) / 10).replace(/^(-?)0\./, "$1.");
let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ===== أقراص الوقت: نقاط طباعة تكبر مع الظل ===== */
// النقاط المتقاربة بالحجم تُجمع في مسار واحد (خط طوله صفر بطرف مدوّر = دائرة)، فالملف صغير
function dots(list) {
  const by = new Map();
  for (const [x, y, r] of list) {
    if (r < 0.9) continue;
    const k = Math.round(r * 2) / 2;
    by.set(k, (by.get(k) || "") + `M${f(x)} ${f(y)}h.1`);
  }
  return [...by].map(([r, d]) => `<path stroke-width="${f(r * 2)}" d="${d}"/>`).join("");
}
const GAP = 21;
const MAX = 10;
// شبكة مائلة تمر على اللوح كله؛ shade(x, y) من 0 إلى 1
function screen(shade) {
  const out = [];
  for (let row = 0, y = 14; y < 505; y += GAP * 0.866, row++)
    for (let x = 14 + (row % 2) * (GAP / 2); x < 505; x += GAP) out.push([x, y, MAX * clamp(shade(x, y))]);
  return out;
}
// ضوء من أعلى اليسار: الحبر يثقل أسفل اليمين (نفس قمر الشعار)
const ball = (x, y, cx, cy, r) => {
  const dx = (x - cx) / r;
  const dy = (y - cy) / r;
  const d = Math.hypot(dx, dy);
  return d > 1 ? 0 : 0.66 + (dx * 0.5 + dy * 0.8) * 0.36 - 0.12 * d ** 6;
};
const rays = (cx, cy, from, n, steps, keep = () => true) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    for (let s = 0; s < steps - (i % 2); s++) {
      const r = from + s * 19;
      const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6.2 - s * 1.35];
      if (keep(p[1])) out.push(p);
    }
  }
  return out;
};
// انعكاس الشمس على الماء: صفوف نقاط تضيق وتخفّ كلما نزلت
const glint = (cx, top, half, rows) => {
  const out = [];
  for (let i = 0; i < rows; i++) {
    const w = half * (1 - i / (rows + 1)) * (i % 2 ? 0.72 : 1);
    for (let x = i % 2 ? GAP * 0.4 : 0; x < w; x += GAP * 0.8)
      for (const s of x ? [-1, 1] : [1]) out.push([cx + s * x, top + i * 21, 6.6 * (1 - i / (rows + 1)) * (1 - (x / w) ** 3 * 0.6)]);
  }
  return out;
};
const HOURS = {
  morning: () => [
    ...screen((x, y) => (y > 338 ? 0 : ball(x, y, 256, 338, 148))),
    ...rays(256, 338, 178, 28, 4, (y) => y < 335),
    ...glint(256, 366, 190, 5),
  ],
  noon: () => [...screen((x, y) => ball(x, y, 256, 256, 150)), ...rays(256, 256, 180, 32, 4)],
  evening: () => [...screen((x, y) => (y > 330 ? 0 : ball(x, y, 256, 232, 200))), ...glint(256, 358, 236, 7)],
  night: () => {
    const star = (cx, cy, k) => [[cx, cy, 5 * k], ...[1, 2].flatMap((s) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [cx + a * s * 11 * k, cy + b * s * 11 * k, (3.4 - s) * k]))];
    return [
      ...screen((x, y) => {
        const d = Math.hypot(x - 256, y - 256) / 226;
        if (d > 1) return 0;
        const bite = Math.hypot(x - 178, y - 214) / 192;
        return bite < 1 ? 0.13 * (1 - d ** 4) : clamp((bite - 0.97) * 3.4, 0.2, 0.98) * (1 - 0.14 * d ** 8);
      }),
      ...star(150, 190, 1.25),
      ...star(232, 292, 0.85),
    ];
  },
};
for (const [k, make] of Object.entries(HOURS))
  fs.writeFileSync(
    path.join(OUT, `hour-${k}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g fill="none" stroke="#000" stroke-linecap="round">${dots(make())}</g></svg>\n`
  );

/* ===== السفينة: بوم خليجي بشراع مثلث، بخطوط حفر ===== */
const bez = (p, t) => {
  let q = p;
  while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
  return q[0];
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const line = (fn, a = 0, b = 1, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => fn(a + ((b - a) * i) / n))
    .map((p, i) => `${i ? "L" : "M"}${f(p[0])} ${f(p[1])}`)
    .join("");
const SHEER = [[22, 176], [80, 208], [190, 214], [306, 150]];
const KEEL = [[40, 236], [110, 242], [226, 244], [306, 150]];
const hull = (t, v) => mix(bez(SHEER, t), bez(KEEL, t), v);
const YARD = [[52, 10], [140, 58], [282, 142]]; // العارضة: طرفها الخلفي عالٍ والأمامي عند المقدمة
const FOOT = [[60, 178], [150, 186], [276, 146]];
const sail = (u, v) => {
  // u من ذيل الشراع إلى مقدمته، v من العارضة إلى الأسفل؛ الشراع منتفخ بالهواء
  const p = mix(bez(YARD, u), bez(FOOT, u), v);
  return [p[0] + Math.sin(v * Math.PI) * (20 - 10 * u), p[1] + Math.sin(v * Math.PI) * 3];
};
const s = (d, w, extra = "") => `<path stroke-width="${w}" d="${d}"${extra}/>`;
const PAPER = ' style="fill:var(--color-bg)"';
let boat = "";
// الصاري والحبال خلف الشراع
boat += s("M150 204L172 44M174 44L30 178M174 46L300 152M172 60L232 184M172 60L100 200", 0.9);
boat += s(line((t) => sail(t, 0)) + line((t) => sail(1, t)).replace("M", "L") + line((t) => sail(1 - t, 1)).replace("M", "L") + line((t) => sail(0, 1 - t)).replace("M", "L") + "Z", 2, PAPER);
for (let i = 1; i < 9; i++) boat += s(line((t) => sail(i / 9, t)), 0.8); // خياطات الشراع
// ظل نقطي على بطن الشراع
{
  const d = [];
  for (let u = 0.03; u < 0.97; u += 0.03)
    for (let v = 0.06 + ((u * 100) % 6) / 150; v < 0.96; v += 0.055) {
      const k = clamp((v - 0.34) * 1.15 + (0.25 - u) * 0.5);
      const [x, y] = sail(u, v);
      if (k > 0.12) d.push([x, y, 0.5 + k * 1.7]);
    }
  const by = {};
  d.forEach(([x, y, r]) => (by[(Math.round(r * 2) / 2).toFixed(1)] = (by[(Math.round(r * 2) / 2).toFixed(1)] || "") + `M${f(x)} ${f(y)}h.1`));
  for (const [r, p] of Object.entries(by)) boat += s(p, r * 2);
}
boat += s(line((t) => bez([[38, 2], [140, 58], [296, 150]], t)), 4); // العارضة نفسها
boat += s("M168 66L174 34", 3.2) + s("M174 35q14 -7 24 -1t20 -3q-10 10 -20 9t-23 3Z", 1.2, ' fill="currentColor"');
// البدن
boat += s(line((t) => hull(t, 0)) + line((t) => hull(1 - t, 1)).replace("M", "L") + "Z", 2.4, PAPER);
boat += s(line((t) => hull(t, 0.1)), 3);
for (const v of [0.3, 0.48, 0.66, 0.84]) boat += s(line((t) => hull(t, v), 0.01, 0.97), 0.9);
{
  let d = "";
  for (let t = 0.015; t < 0.96; t += 0.0115) {
    const v0 = 0.36 + 0.3 * Math.sin(t * 5.2) ** 2 + rnd() * 0.1; // تظليل بخطوط مائلة يثقل نحو الماء
    const a = hull(t, v0);
    const b = hull(Math.min(0.99, t + 0.012), 0.98);
    d += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
  }
  boat += s(d, 1);
}
boat += s("M306 150L322 134", 3.4); // المقدمة الطويلة
boat += s("M22 176L14 172L30 236L42 236", 1.6, PAPER); // الدفة
// حاجز المؤخرة
boat += s("M20 164C44 178 62 186 86 190M20 164V175M34 171V183M48 178V190M62 183V195M76 187V198", 1.6);
// رغوة الماء عند البدن
boat += s("M4 240q10 -5 20 0t20 0M52 246q12 -5 24 0t24 0t24 0M150 247q12 -5 24 0t24 0M236 243q10 -5 20 0t20 0t18 -2M286 236q8 -4 16 0t14 0", 1.6);
fs.writeFileSync(
  path.join(OUT, "sea-boat.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 252"><g id="boat" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${boat}</g></svg>\n`
);

/* ===== البحر: بلاطة تتكرر أفقياً، صفوف موج قصيرة تكبر كلما اقتربت ===== */
const W = 960;
let sea = "";
[[4, 14, 0.9, 0.7], [12, 18, 1, 0.62], [22, 24, 1.2, 0.56], [35, 32, 1.4, 0.5], [51, 42, 1.7, 0.46], [70, 54, 2, 0.42], [81, 50, 2.2, 0.3]].forEach(([y, len, w, fill]) => {
  let d = "";
  let x = 0;
  let edge = W; // الموجة الأخيرة قد تعبر الحافة، لكن لا تصل إلى أول موجة في الصف
  while (x < W) {
    const n = 1 + Math.floor(rnd() * 3);
    if (rnd() < fill && x + n * len < W + edge) {
      if (edge === W) edge = x;
      const h = len * 0.1;
      const top = y + (rnd() - 0.5) * 4;
      // موجة تعبر حافة البلاطة تُرسم في الطرفين، فلا يظهر فاصل عند التكرار
      for (const x0 of x + n * len > W ? [x, x - W] : [x]) d += `M${f(x0 + 3)} ${f(top)}` + `q${f(len / 4)} ${f(-h * 2)} ${f(len / 2)} 0t${f(len / 2)} 0`.repeat(n);
    }
    x += n * len + len * 0.5 * rnd() + 4;
  }
  sea += s(d, w);
});
fs.writeFileSync(
  path.join(OUT, "sea-waves.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 90" width="${W}" height="90"><g fill="none" stroke="#000" stroke-linecap="round">${sea}</g></svg>\n`
);
