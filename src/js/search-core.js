/* ===== محرّك البحث (بلا DOM): صفحة البحث search.js، وصندوق الرئيسية home.js، وفلتر الأقسام main.js =====
   الفكرة: فهرس بالكلمات لا بالنصوص. كل كلمة يكتبها الزائر تُقارَن بمفردات الموقع (بضعة آلاف) مرة واحدة،
   فتخرج أقرب الكلمات إليها بدرجة ثقة، ثم تُجمع الأماكن والأصناف التي تحملها:
   تطابق ← بداية كلمة (يكتب ولم يكمل) ← مرادف ولهجة ← جمع ومفرد ← خطأ إملائي ← نطق («mchboos» = مجبوس)
   ← وسط الكلمة ← لوحة مفاتيح باللغة الأخرى («ah,vlh» = شاورما) ← أقرب كلمة مهما بعدت.
   فحصه: node scripts/check-search.js (بحوث حقيقية ونتائجها المتوقعة). */
const ToriluSearch = (() => {
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const FOLD = { أ: "ا", إ: "ا", آ: "ا", ٱ: "ا", ة: "ه", ى: "ي", ؤ: "و", ئ: "ي", چ: "ج", گ: "ق", ک: "ك", ی: "ي", پ: "ب", ڤ: "ف", "٫": "." };

  /* توحيد النص: أشكال الحروف، التشكيل والتطويل، الأرقام ← 0-9، النقطة تبقى بين رقمين فقط (1.800)،
     و«ال» بأول الكلمة («الشعلة» = «شعلة») */
  const EMOJI = { "🍔": "برجر", "🌯": "شاورما", "🥙": "شاورما", "🍕": "بيتزا", "☕": "قهوة", "🍰": "كيك", "🎂": "كيك", "🍦": "آيسكريم", "🍨": "آيسكريم", "🍣": "سوشي", "🍗": "دجاج", "🍞": "خبز", "🐟": "سمك", "🥗": "سلطة", "🍝": "باستا" };
  const emoji = (text) => String(text || "").replace(/\p{Extended_Pictographic}/gu, (c) => (EMOJI[c] ? ` ${EMOJI[c]} ` : c));
  function norm(text) {
    return emoji(text)
      .toLowerCase()
      .normalize("NFKD") // é ← e، والحركات تنفصل فتُحذف
      .replace(/([اوي])[\u0653-\u0655]/g, (_, c) => c)
      .replace(/[\u0300-\u036f\u064b-\u065f\u0670ـ'’‘`]/g, "")
      .replace(/[أإآٱةىؤئچگکیپڤ٫]/g, (c) => FOLD[c])
      .replace(/[٠-٩۰-۹]/g, (d) => (AR_DIGITS.includes(d) ? AR_DIGITS.indexOf(d) : FA_DIGITS.indexOf(d)))
      .replace(/[^\p{L}\p{N}\s.]/gu, " ")
      .replace(/(\d)?\.(?=(\d)?)/g, (m, a, b) => (a && b ? m : (a || "") + " ")) // بلا lookbehind: يعطّل الملف كله على آيفون أقدم من 16.4
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.replace(/^(و?ال|لل)(?=\S{2,})/, ""))
      .join(" ");
  }

  const isAr = (w) => /[\u0600-\u06ff]/.test(w);

  // كلمات عامة: وحدها تُبحث، ومع غيرها لا تُشترط («مطعم المحور» = «المحور»)
  const GENERIC = new Set(
    "مطعم مطاعم مقهى مقهي كافيه كافي كوفي مخبز مخابز محل محلات مطبخ فرع في من عند مع او حق شي ابي ابغى ابغي ابا وين اين افضل احسن احلى قريب مكان اماكن اكل restaurant restaurants cafe coffee bakery kitchen shop store branch the el al a in at of and for with near best good place places food i want where احصل القى الاقي شنو وش ايش زين زينه اروح نروح انا لي any some find can get to looking eat is my me"
      .split(" ")
      .map(norm)
  );

  /* ===== النطق: هيكل الحروف الساكنة، واحد للعربي واللاتيني والعربيزي ===== */
  const AR_SK = { ب: "B", ت: "T", ط: "T", ث: "S", س: "S", ص: "S", ج: "K", ق: "K", ك: "K", غ: "K", ح: "H", ه: "H", خ: "X", د: "D", ض: "D", ظ: "D", ذ: "D", ز: "Z", ر: "R", ش: "C", ف: "F", ل: "L", م: "M", ن: "N" };
  const EN_SK = { b: "B", p: "B", t: "T", s: "S", x: "KS", j: "K", g: "K", q: "K", k: "K", c: "K", h: "H", d: "D", z: "Z", r: "R", f: "F", v: "F", l: "L", m: "M", n: "N", 5: "X", 6: "T", 7: "H", 8: "K", 9: "S" };
  function skeleton(w) {
    let s = "";
    if (isAr(w)) for (const c of w.replace(/ه$/, "")) s += AR_SK[c] || "";
    else
      for (const c of w
        .replace(/tch|sh|ch/g, "\u0001")
        .replace(/kh/g, "5")
        .replace(/gh/g, "g")
        .replace(/th/g, "s")
        .replace(/dh/g, "d")
        .replace(/ph/g, "f")
        .replace(/c(?=[ei])/g, "s")
        .replace(/([a-z])h$/, "$1"))
        s += c === "\u0001" ? "C" : EN_SK[c] || "";
    return s.replace(/(.)\1+/g, "$1");
  }
  // الكلمة بحروف لاتينية مبسّطة، لترتيب المتشابهين في الهيكل («kabab» أقرب إلى كباب من كبة)
  const AR_LAT = { ا: "a", ع: "a", ء: "a", و: "o", ي: "i", ه: "h", ح: "h", خ: "k", ب: "b", ت: "t", ط: "t", ث: "s", س: "s", ص: "s", ج: "j", ق: "k", ك: "k", غ: "g", د: "d", ض: "d", ظ: "d", ذ: "d", ز: "z", ر: "r", ش: "$", ف: "f", ل: "l", م: "m", ن: "n" };
  const latin = (w) =>
    isAr(w)
      ? [...w].map((c) => AR_LAT[c] || c).join("")
      : w.replace(/sh|ch/g, "$").replace(/kh|5/g, "k").replace(/ee|y/g, "i").replace(/oo|ou|u|w/g, "o").replace(/e|3|2/g, "a").replace(/7/g, "h").replace(/6/g, "t").replace(/8|q|c/g, "k").replace(/9/g, "s").replace(/p/g, "b").replace(/(.)\1+/g, "$1");

  /* ===== لوحة المفاتيح باللغة الأخرى (العربية 101) ===== */
  const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvnm,./`";
  const AR_KEYS = "ضصثقفغعهخحجدشسيبلاتنمكطئءؤرىةوزظذ";
  const toAr = {};
  const toEn = {};
  [...EN_KEYS].forEach((k, i) => {
    toAr[k] = AR_KEYS[i];
    toEn[AR_KEYS[i]] = k;
  });
  toAr.b = "لا";
  function swapKeyboard(raw) {
    const s = String(raw).toLowerCase();
    if (isAr(s)) return s.replace(/لا/g, "b").replace(/[\u0600-\u06ff]/g, (c) => toEn[c] || c);
    return s.replace(/[^\s\d]/g, (c) => toAr[c] || c);
  }

  /* ===== مسافة التحرير الموزونة: الحرف المجاور على اللوحة أو الشبيه نصف خطأ، والحرفان المقلوبان أقل من خطأ ===== */
  // الحروف أرقام صغيرة والجداول مصفوفات: هذه الدالة تُستدعى آلاف المرات مع كل حرف يُكتب
  const codes = new Map();
  const codeOf = (c) => codes.get(c) ?? (codes.set(c, Math.min(codes.size + 1, 127)), codes.get(c));
  const encode = (w) => Uint8Array.from(w.slice(0, 62), codeOf);
  const near = new Uint8Array(128 * 128);
  const pair = (a, b) => (near[codeOf(a) * 128 + codeOf(b)] = near[codeOf(b) * 128 + codeOf(a)] = 1);
  ["qwertyuiop", "asdfghjkl", "zxcvbnm", "ضصثقفغعهخحجد", "شسيبلاتنمكط"].forEach((row) => [...row].forEach((c, i) => i && pair(row[i - 1], c)));
  ["ضظ", "ذز", "ذد", "ثس", "صس", "تط", "قك", "قغ", "كج", "جش", "اع", "حه", "خح", "يا", "وا", "زظ", "ae", "ei", "iy", "ou", "oa", "ck", "kq", "sz", "vf", "bp", "gj", "gk", "uw"].forEach((p) => pair(p[0], p[1]));
  const WEAK = new Uint8Array(128);
  [..."اويهءعaeiouyh"].forEach((c) => (WEAK[codeOf(c)] = 1));
  const drop = (s, i) => (i && s[i] === s[i - 1] ? 0.4 : WEAK[s[i]] ? 0.6 : 1);
  /* أقل كلفة لتحويل a إلى b (مرمّزتين بـencode). asPrefix: تكفي بداية b (الزائر ما زال يكتب). تتوقف إذا تجاوزت max */
  let rows = [new Float32Array(64), new Float32Array(64), new Float32Array(64)];
  function distance(a, b, max, asPrefix) {
    const m = a.length;
    const n = b.length;
    let [p2, p1, cur] = rows;
    p1[0] = 0;
    for (let j = 1; j <= n; j++) p1[j] = p1[j - 1] + drop(b, j - 1);
    for (let i = 1; i <= m; i++) {
      cur[0] = p1[0] + drop(a, i - 1);
      let best = cur[0];
      for (let j = 1; j <= n; j++) {
        const x = a[i - 1];
        const y = b[j - 1];
        let v = x === y ? p1[j - 1] : p1[j - 1] + (near[x * 128 + y] ? 0.5 : WEAK[x] && WEAK[y] ? 0.6 : 1) + (i === 1 && j === 1 ? 0.4 : 0);
        v = Math.min(v, p1[j] + drop(a, i - 1), cur[j - 1] + drop(b, j - 1));
        if (i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y) v = Math.min(v, p2[j - 2] + 0.6);
        cur[j] = v;
        if (v < best) best = v;
      }
      if (best > max) return Infinity;
      [p2, p1, cur] = [p1, cur, p2];
    }
    rows = [p2, p1, cur];
    if (!asPrefix) return p1[n];
    let best = Infinity;
    for (let j = Math.max(1, m - 1); j <= n; j++) best = Math.min(best, p1[j]);
    return best;
  }

  const stem = (w) => (isAr(w) ? (w.length > 4 ? w.replace(/(ات|ين|ون|يه|ه|ي)$/, "") : w.length > 3 ? w.replace(/ه$/, "") : w) : w.length > 3 ? w.replace(/(ies|es|s|y)$/, "") : w);

  /* ===== الفهرس =====
     docs: [{ fields: [[نص، وزن]…], parent?: رقم المكان الذي يتبعه الصنف }] */
  function create(synonyms = [], related = [], absent = []) {
    const docs = [];
    const vocab = new Map(); // الكلمة ← { w, posts: [رقم، وزن، رقم، وزن…], syn: مجموعات }
    const groups = synonyms.map((g) => [...new Set(g.map(norm))]);
    const phrases = []; // [العبارة، رقم المجموعة]
    const rel = new Map(); // كلمة ← كلمات قريبة المعنى لا مرادفة («دجاج» ← «بروستد»)، باتجاه واحد وثقة أقل
    related.forEach(([from, ...to]) => rel.set(norm(from), to.map(norm)));
    const missing = new Set(absent.map(norm)); // يبحث الناس عنها وليست عندنا
    const normed = new Map(); // المنيوهات المشتركة بين الفروع تتكرر نصوصها
    const n1 = (x) => normed.get(x) ?? (normed.set(x, norm(x)), normed.get(x));
    let words = null; // المفردات مرتّبة، تُبنى عند أول بحث بعد كل إضافة

    const term = (w) => {
      let t = vocab.get(w);
      if (!t) vocab.set(w, (t = { w, posts: [], syn: null, sk: null, st: null }));
      return t;
    };
    groups.forEach((g, gi) =>
      g.forEach((p) => {
        phrases.push([p, gi]);
        if (!p.includes(" ")) (term(p).syn ||= []).push(gi);
      })
    );

    [...rel.keys(), ...missing].forEach((w) => (term(w).syn ||= [])); // كلمة معروفة، فلا تُخمَّن

    function add(fields, parent = -1) {
      const id = docs.length;
      const own = new Map();
      const names = [];
      fields.forEach(([text, weight], fi) => {
        const n = text ? n1(text) : "";
        if (!n) return;
        if (fi < 2) names.push(n); // أول حقلين: الاسم بالعربية وبالإنجليزية
        n.split(" ").forEach((w) => {
          if (!(own.get(w) >= weight)) own.set(w, weight);
        });
      });
      own.forEach((weight, w) => term(w).posts.push(id, weight));
      docs.push({ names, cores: names.map((n) => n.split(" ").filter((w) => !GENERIC.has(w)).join(" ")), parent });
      words = null;
      return id;
    }
    function prepare() {
      if (words) return;
      words = [...vocab.values()].sort((a, b) => (a.w < b.w ? -1 : 1));
      const inGroup = groups.map((g) => g.reduce((s, p) => s + (vocab.get(p)?.posts.length || 0) / 2, 0));
      words.forEach((t) => {
        t.sk ??= skeleton(t.w);
        t.st ??= stem(t.w);
        t.code ??= encode(t.w);
        t.lat ??= latin(t.w);
        t.ar ??= isAr(t.w);
        // قوة الكلمة 0..1: كم مكاناً وصنفاً تفتح هي ومرادفاتها. بها «sha» تعني شاورما قبل «شاكيرا»
        const n = Math.max(t.posts.length / 2, ...(t.syn || []).map((g) => inGroup[g]));
        t.pow = Math.min(1, Math.log2(1 + n) / 8) * (t.syn ? 1 : 0.8);
      });
      cache.clear();
    }
    const lowerBound = (w) => {
      let lo = 0;
      let hi = words.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (words[mid].w < w) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };

    /* أقرب مفردات الموقع إلى كلمة: Map(كلمة ← ثقة 0..1). loose: لا شيء قريب، فنأخذ الأقرب مهما بعد */
    const cache = new Map();
    function candidates(w, last, loose) {
      const key = `${w}|${last ? 1 : 0}${loose ? 1 : 0}`;
      if (cache.has(key)) return cache.get(key);
      const out = new Map();
      const syn = new Map();
      let best = 0;
      let sure = 0; // أفضل ثقة بلا تخمين: لو كان الأفضل تخميناً نقول للزائر ماذا فهمنا
      const put = (t, q, guessed) => {
        if (!guessed && q > sure && (t.posts.length || t.syn)) sure = q;
        if (t.posts.length) {
          if (!(out.get(t) >= q)) out.set(t, q);
          if (q > best) best = q;
        }
        (t.syn || []).forEach((gi) => {
          if (!(syn.get(gi) >= q)) syn.set(gi, q);
        });
      };
      const exact = vocab.get(w);
      if (exact) put(exact, 1);
      const num = /^[\d.]+$/.test(w);
      let prefixHits = 0;
      if (!num || last)
        for (let i = lowerBound(w); i < words.length && words[i].w.startsWith(w); i++) {
          if (words[i].w === w) continue;
          const extra = words[i].w.length - w.length;
          put(words[i], (last ? 0.82 : 0.72) + words[i].pow * 0.13 - Math.min(extra, 10) * 0.004);
          prefixHits += words[i].posts.length / 2 + (words[i].syn ? 5 : 0);
        }
      if (!num && w.length > 2) {
        const st = stem(w);
        const sk = skeleton(w);
        const lw = latin(w);
        const ar = isAr(w);
        const code = encode(w);
        const strong = exact && (exact.posts.length || exact.syn);
        // كلمة موجودة كما كُتبت لا تحتاج تخميناً: «ورشة» لا تعني «وردة». إلا كلمة نادرة تشبه كلمة شائعة جداً
        // (خطأ إملائي مكتوب في منيو نفسه: «shawrma»)
        const rare = strong && !exact.syn ? exact.posts.length : 0;
        const guess = (!strong && (prefixHits < 3 || !last)) || (rare > 0 && rare < 20 && w.length > 4);
        const max = rare ? 1 : loose ? Math.min(w.length * 0.55, 4) : w.length < 4 ? 0.6 : w.length < 5 ? 1 : w.length < 8 ? 1.5 : 2.2;
        for (const t of words) {
          if (t === exact) continue;
          if (st.length > 2 && t.st === st) put(t, 0.88);
          else if (!strong && w.length > 3 && t.w.length > w.length && t.w.includes(w)) put(t, 0.62);
          if (!guess || t.w.length < 3 || (loose && /\d/.test(t.w))) continue;
          if (rare && !(t.syn && t.posts.length > rare * 5)) continue;
          if (t.ar === ar) {
            const dl = w.length - t.w.length;
            if (dl * 0.4 > max || (!last && -dl * 0.4 > max)) continue;
            let d = distance(code, t.code, max);
            let q = 0.86;
            if (last && w.length > 3 && -dl > 1) {
              const dp = distance(code, t.code, max, true);
              if (dp + 0.3 < d) {
                d = dp;
                q = 0.78;
              }
            }
            if (d <= max) put(t, Math.max(0.12, q - (d / Math.max(5, w.length)) * 0.8 + t.pow * 0.08), true);
          }
          // النطق: هيكل من ساكنين على الأقل، والأقرب بحروف العلة أولاً
          if (sk.length > 1 && t.sk === sk && (sk.length > 2 || t.ar !== ar)) {
            const sim = 1 - distance(encode(lw), encode(t.lat), 9) / Math.max(lw.length, t.lat.length);
            if (sim > 0.5) put(t, 0.4 + sim * 0.3 + t.pow * 0.08, true);
          } else if (last && sk.length > 2 && t.sk.length > sk.length && t.ar !== ar && t.sk.startsWith(sk)) put(t, 0.5, true);
        }
      }
      // الأبعد بكثير من أفضل تخمين ضجيج: «muharaq» = المحرق، لا «محرّم»
      const typed = Math.max(best, ...syn.values());
      const floor = typed * (sure < typed ? 0.87 : 0.8);
      out.forEach((q, t) => q < floor && out.delete(t));
      syn.forEach((q, gi) => q < floor && syn.delete(gi));
      // المرادفات: كل كلمات المجموعة، أضعف قليلاً من الكلمة نفسها
      syn.forEach((q, gi) =>
        groups[gi].forEach((p) => {
          if (p.includes(" ")) return;
          const t = vocab.get(p);
          if (t && t.posts.length && !(out.get(t) >= q * 0.9)) out.set(t, q * 0.9);
          if (q * 0.9 > best && t && t.posts.length) best = q * 0.9;
        })
      );
      let relOnly = false;
      (rel.get(w) || []).forEach((p) => {
        const t = vocab.get(p);
        if (!t || !t.posts.length || out.has(t)) return;
        out.set(t, 0.55);
        // لا شيء باسمها عندنا: القريب منها هو الجواب، ونقول للزائر إنه الأقرب
        if (best < 0.55) [best, relOnly] = [0.55, true];
      });
      // آخر حيلة: نحذف من آخر الكلمة حتى تصير بداية كلمة معروفة، فلا يرجع الزائر بلا شيء
      if (loose && !out.size)
        for (let k = w.length - 1; k > 1 && !out.size; k--) {
          const p = w.slice(0, k);
          for (let i = lowerBound(p); i < words.length && words[i].w.startsWith(p); i++) put(words[i], 0.3 + words[i].pow * 0.1, true);
        }
      const res = { out, best, guessed: relOnly || sure < typed };
      if (cache.size > 400) cache.clear();
      cache.set(key, res);
      return res;
    }

    /* كلمات البحث: تُضم المفصولة («شا ورما») وتُفصل الملتصقة («كبابلحم») */
    function tokenize(q) {
      let ws = q.split(" ").filter(Boolean);
      // «الر» وهو يكتب «الرفاع»: أداة التعريف محذوفة من الفهرس
      if (ws.length) ws.push(ws.pop().replace(/^ال(?=.$)/, ""));
      const known = (w) => vocab.get(w);
      for (let i = 0; i + 1 < ws.length; i++) {
        if (known(ws[i]) && known(ws[i + 1])) continue;
        // «شا ورما»، و«سعد الدين» = «سعدالدين» (أداة التعريف حُذفت من الكلمة الثانية)
        const joined = [ws[i] + ws[i + 1], ws[i] + "ال" + ws[i + 1]].find(known);
        if (joined) ws.splice(i, 2, joined);
      }
      // «برجر بالرفاع»، «كرك بسار»: حرف الجر ملتصق بالمنطقة
      const uses = (w) => known(w)?.posts.length || 0;
      if (ws.length > 1)
        ws = ws.map((w) => {
          const m = !known(w)?.syn && /^[بل](ال)?(.{3,})$/.exec(w);
          return m && uses(m[2]) > (m[1] ? 0 : uses(w) * 2) ? m[2] : w;
        });
      ws = ws.flatMap((w) => {
        if (w.length < 6 || known(w) || candidates(w, true).best > 0.75) return [w];
        for (let i = w.length - 3; i > 2; i--) {
          const a = w.slice(0, i);
          const b = norm(w.slice(i));
          if (known(a)?.posts.length && known(b)?.posts.length) return [a, b];
        }
        return [w];
      });
      return ws;
    }

    // درجة كل وثيقة لكلمة واحدة، مع وراثة الصنف من مكانه (المنطقة والاسم) والمكان من أصنافه
    function scoreWord(cand, needParent, needMenu) {
      const s = new Float32Array(docs.length);
      cand.forEach((q, t) => {
        const p = t.posts;
        for (let i = 0; i < p.length; i += 2) {
          const v = q * p[i + 1];
          if (v > s[p[i]]) s[p[i]] = v;
        }
      });
      if (!needParent) return { own: s, all: s };
      const all = s.slice();
      docs.forEach((d, i) => {
        if (d.parent < 0) return;
        if (s[d.parent] * 0.7 > all[i]) all[i] = s[d.parent] * 0.7;
        if (needMenu && s[i] * 0.5 > all[d.parent]) all[d.parent] = s[i] * 0.5;
      });
      return { own: s, all };
    }

    function searchNormed(q, loose) {
      const all = tokenize(q);
      let ws = all.filter((w) => !GENERIC.has(w));
      const generic = ws.length ? all.filter((w) => GENERIC.has(w)) : [];
      if (!ws.length) ws = all;
      if (!ws.length) return { hits: [], confidence: 0, words: [] };
      const lastTyped = all[all.length - 1];
      const cands = ws.map((w) => candidates(w, w === lastTyped, loose));
      // عبارة كاملة من القاموس («قهوة مختصة»، «coffee shop») توصل لكلمات مجموعتها
      const extra = new Map();
      if (ws.length > 1 || generic.length)
        phrases.forEach(([p, gi]) => {
          if (p.includes(" ") && ` ${q} `.includes(` ${p} `)) groups[gi].forEach((x) => !x.includes(" ") && vocab.get(x)?.posts.length && extra.set(vocab.get(x), 0.85));
        });
      const multi = ws.length > 1;
      const per = cands.map((c) => scoreWord(c.out, multi, multi));
      const phrase = extra.size ? scoreWord(extra, false).own : null;
      const gen = generic.map((w) => scoreWord(new Map([...candidates(w, false).out].filter(([, v]) => v > 0.85)), false).own) // «زين» لا ترفع «زينجر»;
      const hits = [];
      let full = 0;
      const n = ws.length;
      for (let i = 0; i < docs.length; i++) {
        let sum = 0;
        let own = 0;
        let hit = 0;
        let weakest = 1;
        for (let k = 0; k < n; k++) {
          const v = per[k].all[i];
          if (v > 0) {
            hit++;
            sum += v;
            if (v < weakest) weakest = v;
          }
          if (per[k].own[i] > own) own = per[k].own[i];
        }
        if (phrase && phrase[i] > 0) {
          own = Math.max(own, phrase[i]);
          if (phrase[i] * n > sum) {
            sum = phrase[i] * n;
            hit = n;
          }
        }
        if (!hit || !own) continue; // الصنف يحتاج كلمة من اسمه هو، لا من مكانه فقط
        const d = docs[i];
        let score = (sum / n) * 100;
        if (hit === n) full++;
        // الاسم نفسه ثم بدايته، والأقصر أولاً: «كرك» قبل «كرك زعفران بالحليب»
        const core = ws.join(" ");
        if (d.cores.includes(core) || d.names.includes(q)) score += 40;
        else if (d.cores.some((c) => c.startsWith(core + " "))) score += 18;
        else if (core.length > 3 && d.cores.some((c) => c.startsWith(core))) score += 12;
        else if (multi && d.names.some((c) => c.includes(core))) score += 10;
        gen.forEach((g) => (score += g[i] * 45));
        score -= Math.min(8, (d.names[0] || "").length / 10);
        hits.push({ id: i, score, full: hit === n, hit });
      }
      // إن وُجد ما يحمل كل الكلمات فهو الجواب، وإلا فالأقرب: من يحمل أكثرها
      const most = full ? n : hits.reduce((m, x) => Math.max(m, x.hit), 0);
      // نتيجة وحيدة ضعيفة تحمل كل الكلمات لا تُخفي ما يحمل أكثرها: يأتي بعدها
      const weak = full && n > 1 && !hits.some((h) => h.full && h.score > 65);
      const list = hits.filter((h) => h.hit === most || (weak && h.hit >= n / 2));
      list.sort((a, b) => b.full - a.full || b.score - a.score || a.id - b.id);
      // نتائج ضعيفة جداً بجانب نتيجة قوية ضجيج
      const top = list.length ? list[0].score : 0;
      const kept = list.filter((h) => h.score > top * 0.3);
      const confidence = (cands.reduce((s, c) => s + (phrase ? Math.max(c.best, 0.8) : c.best), 0) / n) * (full ? 1 : 0.55);
      return { hits: kept, confidence, full: full > 0, phrase: !!phrase, words: ws.map((w, k) => ({ w, terms: cands[k].out, best: cands[k].best, guessed: cands[k].guessed })) };
    }

    /* البحث. mode: "exact" كما كُتب، "fixed" صُحّح إملاؤه، "keyboard" لوحة المفاتيح باللغة الأخرى، "near" الأقرب فقط */
    function search(raw) {
      prepare();
      raw = String(raw).slice(0, 100); // نص ملصوق طويل لا يجمّد الصفحة
      const q = norm(raw);
      let r = q ? searchNormed(q) : { hits: [], confidence: 0, words: [] };
      let mode = "exact";
      // «ah,vlh»: علامة ترقيم وسط حروف لاتينية تكاد تكون دائماً حرفاً عربياً على لوحة إنجليزية
      const marks = /[a-z][;,[\]'][a-z]|^[;'[\],]|[;[\]]$/i.test(String(raw).trim());
      if ((marks || r.confidence < 0.8) && String(raw).trim().length > 2) {
        const swapped = swapKeyboard(String(raw).trim());
        // عربي ← إنجليزي يعطي حروفاً فقط؛ «هوت دوغ» تصير «i,j ],y» فليست خطأ لوحة مفاتيح
        const k = isAr(raw) && /[^a-z0-9\s]/i.test(swapped) ? "" : norm(swapped);
        const alt = k ? searchNormed(k) : r;
        if (alt.full && alt.confidence > (marks ? 0.75 : Math.max(0.85, r.confidence + 0.1))) {
          r = alt;
          mode = "keyboard";
        }
      }
      if (!r.hits.length && q.length > 2) {
        r = searchNormed(q, true);
        r.near = true;
      }
      if (mode === "exact" && r.hits.length) mode = r.near || !r.full ? "near" : r.words.some((x) => x.guessed && x.best < 0.62) ? "near" : r.words.some((x) => x.guessed) ? "fixed" : "exact";
      // «صيدلية» وليست عندنا: لا نخمّن «العدلية»
      if (r.words.some((x) => missing.has(x.w) && x.best < 0.7 && !r.phrase)) r = { hits: [], confidence: 0, words: [] };
      // الكلمة التي فهمناها، لنقولها للزائر
      const said = r.words.map((x) => {
        if (!x.guessed) return x.w;
        let bestT = null;
        let bestQ = 0;
        // الكلمة التي جاءت بالنتيجة الأولى فعلاً، لا أقوى تخمين فقط
        const top = r.hits.length ? [r.hits[0].id, docs[r.hits[0].id].parent] : [];
        x.terms.forEach((v, t) => {
          if (top.length && !t.posts.some((p, i) => i % 2 === 0 && top.includes(p))) return;
          const vv = v + (t.ar === isAr(x.w) ? 0.15 : 0) + Math.min(t.posts.length, 200) / 1e5; // بلغة ما كُتب أولاً
          if (vv > bestQ) [bestQ, bestT] = [vv, t.w];
        });
        return bestT || x.w;
      });
      return { ...r, mode, said: said.join(" ") };
    }

    /* إكمال الكلمة الأخيرة من قائمة عبارات [{ label, n: التكرار }] */
    function complete(raw, list, max = 5) {
      const q = norm(raw).replace(/(^| )ال(?=.$)/, "$1");
      if (!q) return [];
      prepare();
      const seen = new Set();
      const res = [];
      const words1 = q.split(" ");
      const last = words1[words1.length - 1];
      const c = words1.length === 1 ? candidates(last, true).out : null;
      list.forEach((x) => {
        const k = (x.key ??= norm(x.label));
        if (!k || k === q || seen.has(k)) return;
        let s = 0;
        if (k.startsWith(q)) s = 3;
        else if (` ${k}`.includes(` ${q}`)) s = 2;
        else if (c) for (const w of k.split(" ")) s = Math.max(s, (c.get(vocab.get(w)) || 0) > 0.55 ? 1 + c.get(vocab.get(w)) * 0.5 : 0);
        if (!s) return;
        seen.add(k);
        res.push([s + Math.min(0.9, Math.log10(1 + x.n) / 3), x.label]);
      });
      return res
        .sort((a, b) => b[0] - a[0])
        .slice(0, max)
        .map((r) => r[1]);
    }
    // كم وثيقة تحمل كل كلمات العبارة تقريباً: لترتيب الاقتراحات واستبعاد ما لا نتيجة له
    const count = (label) => Math.min(...norm(label).split(" ").map((w) => (vocab.get(w)?.posts.length || 0) / 2));
    // هل الكلمة الأخيرة كاملة ولها نتائج؟ عندها لا حاجة لإكمالها
    const isWord = (raw) => {
      const w = norm(raw).split(" ").pop();
      const t = vocab.get(w);
      return !!t && (t.posts.length > 4 || !!t.syn);
    };
    return { add, search, complete, count, isWord, norm, size: () => docs.length, words: () => vocab.size };
  }

  /* ===== فهرس الموقع كله من SITE_DATA: مكان، ومقال، وصنف منيو (يُضاف بعد تحميل menus.js) ===== */
  const PLACE_SECTIONS = new Set(["restaurants", "cafes", "bakeries", "stores", "car-shops", "places"]);
  // السعر الأول بالنص (٠٫٨٠٠ / 1.800 BD / 500 فلس) كرقم بالدينار
  function priceNum(price) {
    const s = norm(price);
    const m = s.match(/\d+(\.\d+)?/);
    if (!m) return Infinity;
    const n = parseFloat(m[0]);
    return /فلس|fils/.test(s) && n >= 10 ? n / 1000 : n;
  }
  function site(data, tagsEn, dict) {
    const engine = create(dict.synonyms, dict.related, dict.absent);
    const entries = [];
    // عبارات الإكمال أثناء الكتابة: تصنيفات ومناطق وكلمات القاموس وأسماء الأماكن، ثم الأطباق المتكررة
    const labels = { ar: new Map(), en: new Map() };
    const label = (ar, en, n) => {
      if (ar && ar.length < 30) labels.ar.set(ar, (labels.ar.get(ar) || 0) + n);
      if (en && en.length < 34) labels.en.set(en, (labels.en.get(en) || 0) + n);
    };
    const ids = new Map(); // المكان ← رقمه، ليرث الصنف منطقته واسمه
    Object.entries(data).forEach(([section, sec]) =>
      (sec.items || []).forEach((item) => {
        const tags = (item.tags || []).flatMap((tg) => [tg, (tagsEn && tagsEn[tg]) || ""]).join(" ");
        const id = engine.add([
          [item.title, 1],
          [item.title_en, 1],
          [tags, 0.8],
          [item.keywords, 0.8],
          [sec.title + " " + (sec.title_en || ""), 0.4],
          [item.desc, 0.45],
          [item.desc_en, 0.45],
        ]);
        ids.set(item, id);
        (item.tags || []).forEach((tg) => label(tg, tagsEn && tagsEn[tg], 2));
        label(item.title, item.title_en, 0.5);
        entries.push({ kind: PLACE_SECTIONS.has(section) ? "place" : "more", section, sec, item });
      })
    );
    let lists = null;
    return {
      engine,
      entries,
      complete(raw, lang, max) {
        if (!lists) {
          lists = {};
          for (const lg of ["ar", "en"]) {
            const all = new Map(labels[lg]);
            dict.synonyms.forEach((g) => {
              const w = g.find((x) => isAr(norm(x)) === (lg === "ar"));
              const n = w ? Math.max(...g.map((x) => engine.count(x))) : 0;
              if (n) all.set(w, (all.get(w) || 0) + n + 5);
            });
            lists[lg] = [...all].map(([l, n]) => ({ label: lg === "en" ? l.replace(/^[a-z]/, (c) => c.toUpperCase()) : l, n }));
          }
        }
        return engine.complete(raw, lists[lang], max);
      },
      addMenus(menuOf) {
        lists = null;
        [...ids].forEach(([item, id]) =>
          menuOf(item).forEach((menu) => {
            if (!menu.name) return;
            const { section, sec } = entries[id];
            engine.add([[menu.name, 1], [menu.name_en, 1]], id);
            entries.push({ kind: "menu", section, sec, item, menu, price: priceNum(menu.price) });
            if (menu.name.length < 24) label(menu.name, (menu.name_en || "").length < 28 ? menu.name_en : "", 0.4);
          })
        );
      },
      search(raw) {
        const r = engine.search(raw);
        r.hits.forEach((h) => (h.e = entries[h.id]));
        return r;
      },
    };
  }

  /* ===== النية في الكلام: «كرك مفتوح الحين»، «برجر تحت دينارين»، «شاورما قريبة مني»، «أرخص مندي» ===== */
  const NUM = { دينار: 1, دينارين: 2, نص: 0.5, نصف: 0.5, ربع: 0.25, one: 1, two: 2, three: 3 };
  const B = "(^|[^\\p{L}\\p{N}])";
  const E = "(?![\\p{L}\\p{N}])";
  const re = (x) => new RegExp(B + "(?:" + x + ")" + E, "giu");
  const OPEN = re("(?:ال)?(?:مفتوح|مفتوحه|فاتح|فاتحه)(?: (?:الان|الحين|حاليا|اللحين|دحين))?|open(?: now)?");
  const NEAR = re("(?:ال)?(?:قريب|قريبه|اقرب|جنبي|حولي)(?: (?:مني|لي|من هنا|علي))?|near(?:by|est)?(?: (?:me|to me))?|closest");
  const CHEAP = re("(?:ال)?(?:ارخص|رخيص|رخيصه)(?: شي)?|cheap(?:est)?");
  const PRICE = re("(?:تحت|ب?اقل من|ب?ارخص من|ما يتعدي|حدود|ب|under|below|less than|max|<)\\s?(?:(?:bd|bhd)\\s?)?(\\d+(?:\\.\\d+)?|دينارين|دينار|نص|نصف|ربع|one|two|three)(?:\\s?(دينار|دنانير|د\\.?ب|فلس|bd|bhd|dinars?|fils))?(?:\\s?(ونص|ونصف|وربع))?");
  const H24 = re("(?:(?:ال)?(?:مفتوح|مفتوحه|فاتح)\\s|open\\s)?24\\s?(?:ساعه|hours?|hrs?|h|/\\s?7)");
  function intent(raw) {
    let s = ` ${emoji(raw).slice(0, 100)} `
      .toLowerCase()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ـ/g, "")
      .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d))
      .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
      .replace(/٫/g, ".")
      .replace(/(\d),(?=\d{3})/g, "$1");
    const out = { h24: false, open: false, near: false, cheap: false, max: null };
    const take = (rx, fn) => {
      s = s.replace(rx, (...m) => (fn(m), " "));
    };
    take(H24, () => (out.h24 = out.open = true));
    take(PRICE, (m) => {
      const n = (NUM[m[2]] ?? parseFloat(m[2])) + (m[4] ? (m[4] === "وربع" ? 0.25 : 0.5) : 0);
      // «تحت 500» بلا وحدة: فلوس لا دنانير
      out.max = /فلس|fils/.test(m[3] || "") || (!m[3] && n >= 100) ? n / 1000 : n;
    });
    take(OPEN, () => (out.open = true));
    take(NEAR, () => (out.near = true));
    take(CHEAP, () => (out.cheap = true));
    out.any = out.open || out.near || out.cheap || out.max != null;
    out.text = out.any ? s.replace(/\s+/g, " ").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") : String(raw).trim();
    return out;
  }

  /* هل المكان مفتوح الآن بتوقيت البحرين؟ oh من data.js: «0123456:510-60» = الأيام (0 الأحد) ثم فتح-إغلاق بالدقائق،
     والإغلاق الأصغر من الفتح بعد منتصف الليل. بلا oh لا نعرف: undefined */
  function isOpen(oh, now = Date.now()) {
    if (!oh) return undefined;
    const d = new Date(now + 3 * 3600e3);
    const day = d.getUTCDay();
    const min = d.getUTCHours() * 60 + d.getUTCMinutes();
    return oh.split(";").some((part) => {
      const [days, span] = part.split(":");
      const [o, c] = span.split("-").map(Number);
      if (c > o) return days.includes(day) && min >= o && min < c;
      return (days.includes(day) && min >= o) || (days.includes((day + 6) % 7) && min < c);
    });
  }

  return { norm, create, site, intent, isOpen, skeleton, swapKeyboard, priceNum };
})();
if (typeof module !== "undefined") module.exports = ToriluSearch;
