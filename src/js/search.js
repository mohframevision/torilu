/* ===== صفحة البحث =====
   المحرّك في search-core.js (الفهرس والأخطاء واللهجة والنطق ولوحة المفاتيح). هنا العرض فقط:
   النتائج مع كل حرف بلا انتظار، وسطر واحد تحت الحقل: إكمال الكلمة وأنت تكتب، ثم الفلاتر حين تكتمل
   (مفتوح الآن، الأقرب، الأرخص) — تُفهم أيضاً من الكلام: «كرك مفتوح الحين»، «برجر تحت دينارين».
   كله في جهاز الزائر: لا خادم ولا يُرسَل شيء. */
(() => {
  const input = document.getElementById("searchInput");
  if (!input || typeof SITE_DATA === "undefined") return;
  const isEn = window.SITE_LANG === "en";
  const $ = (id) => document.getElementById(id);
  const S = SEARCH_DATA;
  const norm = ToriluSearch.norm;
  const site = ToriluSearch.site(SITE_DATA, TAGS_EN, S);

  /* ===== العرض ===== */
  const list = $("searchList");
  const status = $("searchStatus");
  const emptyBox = $("searchEmpty");
  const resultsBox = $("searchResults");
  const tabsBox = $("searchTabs");
  const helpBox = $("searchHelp");
  const num = (n) => n.toLocaleString(isEn ? "en" : "ar-u-nu-latn");
  let tab = "all";
  let shown = 40; // صفوف التبويب المفتوح؛ «عرض المزيد» يزيدها
  const flags = { open: false, near: false, cheap: false };
  let coords = null;
  let want = ToriluSearch.intent("");
  let groups = { menu: [], place: [], more: [] };
  let marks = new Set(); // الكلمات التي طابقت، لإبرازها كما هي مكتوبة في البطاقة

  // إبراز الكلمة كاملة ولو كتبها الزائر بشكل آخر («شورما» يبرز «شاورما»)
  const mark = (text) =>
    String(text || "")
      .split(/([\p{L}\p{N}\p{M}]+)/u)
      .map((w, i) => (i % 2 && marks.has(norm(w)) ? `<mark>${escapeHtml(w)}</mark>` : escapeHtml(w)))
      .join("");
  const areaLabel = (item) => {
    const a = (item.tags || []).find((tg) => AREA_NAMES.includes(tg));
    return a ? (isEn && TAGS_EN[a]) || a : "";
  };
  const kmLabel = (r) => (r.km == null ? "" : r.km < 1 ? `${num(Math.round(r.km * 100) * 10)} ${t("search_m")}` : `${num(Math.round(r.km * 10) / 10)} ${t("search_km")}`);

  function rowHtml(r) {
    const { e } = r;
    const it = e.item;
    const secName = (isEn ? e.sec.title_en || e.sec.title : e.sec.title).replace(/\s*(البحرين|in Bahrain)$/, "");
    if (e.kind === "menu") {
      const name = isEn && e.menu.name_en ? e.menu.name_en : e.menu.name;
      const more = r.more ? " +" + num(r.more) : "";
      return `<a class="search-row" href="${placeHref(e.section, it)}">
        <span class="search-row-text"><b>${mark(name)}${more ? `<span class="search-plus" aria-label="${escapeHtml(t("search_more_dishes").replace("{n}", num(r.more)))}">${more}</span>` : ""}</b><small>${escapeHtml([itemTitle(it), areaLabel(it), kmLabel(r)].filter(Boolean).join(" · "))}</small></span>
        ${e.menu.price ? `<span class="search-price">${escapeHtml(isEn ? e.menu.price : e.menu.price.replace(/ BD/g, " د.ب"))}</span>` : ""}
      </a>`;
    }
    const sub = [secName, areaLabel(it), kmLabel(r)].filter(Boolean).join(" · ");
    return `<a class="search-row" href="${placeHref(e.section, it)}">
      <span class="search-row-text"><b>${mark(itemTitle(it))}</b><small>${escapeHtml(sub)}${itemDesc(it) ? " — " + escapeHtml(itemDesc(it).slice(0, 90)) : ""}</small></span>
    </a>`;
  }

  // في «الكل» صف واحد لكل مكان (أفضل صنف وعدد الباقي)، وفرع واحد من كل سلسلة قبل تكرار فروعها
  const brand = (r) => r.e.item.title.split(/\s+-\s+/)[0].trim();
  function spread(rows) {
    const seen = new Set();
    const later = [];
    const first = rows.filter((r) => (seen.has(brand(r)) ? (later.push(r), false) : seen.add(brand(r))));
    return [...first, ...later];
  }
  function byPlace(rows) {
    const best = new Map();
    rows.forEach((r) => {
      const b = best.get(r.e.item);
      if (b) b.more++;
      else best.set(r.e.item, { ...r, more: 0 });
    });
    return [...best.values()];
  }

  function renderResults() {
    const total = groups.menu.length + groups.place.length + groups.more.length;
    const filled = Object.keys(groups).filter((k) => groups[k].length);
    if (tab !== "all" && !groups[tab].length) tab = "all";
    const TABS = [
      ["all", t("search_tab_all"), total],
      ["place", t("search_tab_places"), groups.place.length],
      ["menu", t("search_tab_menu"), groups.menu.length],
      ["more", t("search_tab_more"), groups.more.length],
    ];
    // نوع واحد أو نتائج قليلة: التبويبات زحام
    tabsBox.hidden = filled.length < 2 || total < 9;
    tabsBox.innerHTML = tabsBox.hidden
      ? ""
      : TABS.filter(([, , n]) => n)
          .map(([k, label, n]) => `<button type="button" role="tab" aria-selected="${k === tab}" aria-controls="searchList" class="search-tab${k === tab ? " on" : ""}" data-tab="${k}">${label} <span>${num(n)}</span></button>`)
          .join("");
    const heads = { menu: t("search_in_menu"), place: t("search_places_head"), more: t("search_more_head") };
    if (tab !== "all") {
      const rows = groups[tab];
      list.innerHTML = `<section class="search-group">${rows.slice(0, shown).map(rowHtml).join("")}${rows.length > shown ? `<button type="button" class="link-btn search-more" data-more>${t("filters_show_more")} (${num(rows.length - shown)})</button>` : ""}</section>`;
      return;
    }
    const keep = want.near || want.cheap; // ترتيب اختاره الزائر: لا نبدّله
    const all = { place: keep ? groups.place : spread(groups.place), menu: keep ? byPlace(groups.menu) : spread(byPlace(groups.menu)), more: groups.more };
    // الأقوى أولاً: طبق اسمه ما كُتب تماماً يسبق أماكن تذكره في وصفها فقط
    const top = (k) => (groups[k].length ? groups[k][0].score : 0);
    const order = want.cheap || want.max != null || top("menu") > top("place") + 24 ? ["menu", "place", "more"] : ["place", "menu", "more"];
    list.innerHTML = order
      .filter((k) => all[k].length)
      .map((k) => {
        const n = filled.length > 1 ? 6 : 12;
        const rows = all[k];
        return `<section class="search-group"><h2>${heads[k]}</h2>${rows.slice(0, n).map(rowHtml).join("")}${
          rows.length > n || groups[k].length > rows.length ? `<button type="button" class="link-btn search-more" data-tab="${k}">${t("search_show_all")} (${num(groups[k].length)})</button>` : ""
        }</section>`;
      })
      .join("");
  }

  function renderNone() {
    tabsBox.hidden = true;
    const pop = (isEn ? S.popular_en : S.popular) || [];
    list.innerHTML = `<div class="search-none">
      <p>${t(want.any ? "search_none_filter" : "search_none_tip")}</p>
      <div class="chip-row">${pop.map((p) => `<button type="button" class="filter-chip" data-q="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}</div>
    </div>`;
  }

  // سطر المساعدة: إكمال الكلمة ما دامت ناقصة، وإلا الفلاتر التي تفيد هذه النتائج
  function renderHelp(query, has) {
    const text = want.text;
    const done = !text || /\s$/.test(input.value) || site.engine.isWord(text);
    const more = done ? [] : site.complete(text, isEn ? "en" : "ar", 3);
    if (more.length) {
      const seed = norm(text);
      helpBox.innerHTML = more
        .map((m) => {
          const cut = norm(m).startsWith(seed) && m.toLowerCase().startsWith(text.toLowerCase()) ? text.length : 0;
          return `<button type="button" class="filter-chip" data-fill="${escapeHtml(m)}">${cut ? `<span class="typed">${escapeHtml(m.slice(0, cut))}</span>` : ""}${escapeHtml(m.slice(cut))}</button>`;
        })
        .join("");
      return;
    }
    const isOn = (k) => want[k] && (k !== "near" || !!coords); // «قريب مني» مكتوبة ولم يُؤذن بالموقع بعد: زر ينتظر الضغط
    const chip = (k, label, show) => (show || want[k] ? `<button type="button" class="filter-chip${isOn(k) ? " active" : ""}" aria-pressed="${isOn(k)}" data-flag="${k}">${label}</button>` : "");
    helpBox.innerHTML =
      (want.max != null ? `<button type="button" class="filter-chip active" data-flag="max" aria-pressed="true">${escapeHtml(t("search_under").replace("{n}", want.max))}&nbsp;&nbsp;<span aria-hidden="true">✕</span></button>` : "") +
      (has || want.any ? chip("open", t("search_open"), has) + chip("near", t("near_me"), has) + chip("cheap", t("search_sort_cheap"), groups.menu.length > 1) : "");
  }

  // عنوان الكلمة التي فهمناها كما تُكتب في الموقع («شاورما» لا «شاورمه»)
  function faceOf(word) {
    for (const g of S.synonyms) for (const x of g) if (norm(x) === word) return x;
    for (const { e } of [...groups.place, ...groups.menu].slice(0, 60))
      for (const x of `${itemTitle(e.item)} ${e.item.title} ${e.item.title_en || ""} ${(e.item.tags || []).join(" ")} ${e.menu ? e.menu.name + " " + (e.menu.name_en || "") : ""}`.split(/[^\p{L}\p{N}]+/u)) if (norm(x) === word) return x;
    return word;
  }

  function search(query) {
    want = ToriluSearch.intent(query);
    let r = site.search(want.text);
    // الجملة كاملة اسم مكان أو صنف («لبنة (مغلقة / مفتوحة)»): بحث عادي لا فلتر
    if (want.any) {
      const whole = site.search(query);
      const { e } = whole.hits[0] || {};
      const names = !e ? [] : e.menu ? [e.menu.name, e.menu.name_en] : [e.item.title, e.item.title_en];
      if (names.some((x) => x && norm(x) === norm(query))) {
        want = { ...ToriluSearch.intent(""), text: query };
        r = whole;
      }
    }
    for (const k in flags) want[k] ||= flags[k];
    want.any ||= want.open || want.near || want.cheap;
    let hits = r.hits;
    // كلام كله فلاتر («مفتوح الحين»): كل الأماكن التي تحققه
    if (!want.text && want.any) hits = site.entries.filter((e) => (want.max != null || want.cheap ? e.kind === "menu" : e.kind === "place")).map((e) => ({ e, score: 1 }));
    if (want.max != null) hits = hits.filter(({ e }) => e.kind === "menu" && e.price <= want.max);
    if (want.h24) hits = hits.filter(({ e }) => /:0-1440/.test(e.item.oh));
    if (want.open) hits = hits.filter(({ e }) => ToriluSearch.isOpen(e.item.oh));
    const of = (k) => hits.filter((h) => h.e.kind === k);
    groups = { menu: of("menu"), place: of("place"), more: of("more") };
    if (want.cheap) groups.menu.sort((a, b) => a.e.price - b.e.price);
    if (want.near && coords) {
      const km = new Map();
      for (const k of ["place", "menu"]) {
        groups[k].forEach((h) => {
          if (!km.has(h.e.item)) km.set(h.e.item, nearestBranch(h.e.item, coords)?.km ?? null);
          h.km = km.get(h.e.item);
        });
        // «الأرخص» و«الأقرب» معاً: السعر أولاً في الأصناف، والقرب يفصل بين المتساوي
        groups[k].sort((a, b) => (k === "menu" && want.cheap ? a.e.price - b.e.price : 0) || (a.km ?? 1e9) - (b.km ?? 1e9));
      }
    }
    marks = new Set(r.words.flatMap((x) => [...x.terms.keys()].map((tm) => tm.w)));
    return { ...r, count: hits.length };
  }

  let urlTimer = 0;
  function saveUrl() {
    clearTimeout(urlTimer);
    const url = new URL(location.href);
    const q = input.value.trim();
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  }
  function syncUrl(query) {
    // زر اللغة يحمل البحث معه إلى الصفحة الأخرى
    const langLink = document.querySelector(".lang-switch");
    if (langLink) langLink.search = query ? "?q=" + encodeURIComponent(query) : "";
    // المتصفحات تحدّ عدد تغييرات الرابط، فلا نغيّره مع كل حرف
    clearTimeout(urlTimer);
    urlTimer = setTimeout(saveUrl, 350);
  }

  function run() {
    const query = input.value.trim();
    syncUrl(query);
    if (!query) {
      resultsBox.hidden = true;
      emptyBox.hidden = false;
      helpBox.innerHTML = "";
      status.textContent = "";
      for (const k in flags) flags[k] = false;
      paintRecent();
      return;
    }
    emptyBox.hidden = true;
    resultsBox.hidden = false;
    shown = 40;
    const r = search(query);
    renderHelp(query, r.count > 0);
    if (!r.count) {
      status.textContent = t("search_none_title").replace("{q}", () => query);
      return renderNone();
    }
    const said = r.said.split(" ").map(faceOf).join(" ");
    const note = r.mode === "near" ? t("search_similar") : r.mode !== "exact" && said ? t("search_corrected").replace("{q}", () => said) : "";
    status.textContent = [countText(r.count, "search_count"), note].filter(Boolean).join(" · ");
    renderResults();
  }
  let frame = 0;
  const soon = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(run);
  };
  input.addEventListener("input", () => {
    tab = "all";
    soon();
  });
  // السهم الأسفل ينزل من الحقل إلى النتائج، والأعلى يرجع
  document.querySelector(".search-page").addEventListener("keydown", (e) => {
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || e.isComposing) return;
    const rows = [...list.querySelectorAll(".search-row")];
    const i = rows.indexOf(document.activeElement);
    if (i < 0 && document.activeElement !== input) return;
    const next = e.key === "ArrowDown" ? rows[i + 1] : i > 0 ? rows[i - 1] : i === 0 ? input : null;
    if (!next) return;
    e.preventDefault();
    next.focus();
  });

  // السطر يُعاد رسمه مع كل ضغطة: نعيد التركيز إلى الزر نفسه لمن يستعمل لوحة المفاتيح
  const refocus = (k) => (helpBox.querySelector(`[data-flag="${k}"]`) || input).focus({ preventScroll: true });

  function locate() {
    if (!navigator.geolocation) return showToast(t("geolocation_unsupported"));
    showToast(t("near_me_locating"));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        flags.near = true;
        run();
        refocus("near");
      },
      () => {
        flags.near = false;
        showToast(t("geolocation_denied"));
        run();
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }
  function toggle(k) {
    const typed = ToriluSearch.intent(input.value);
    const on = want[k];
    if (k === "near" && !coords) return locate(); // الموقع يُطلب بضغطة فقط، لا أثناء الكتابة
    // الفلتر جاء من الكلام نفسه: نحذف كلماته ونُبقي بقية الفلاتر
    if (on && (k === "max" || typed[k])) {
      for (const f in flags) flags[f] = f !== k && want[f];
      // لم يبقَ كلام لكن بقي فلتر: اسمه يحل محل الكلام، فالحقل الفارغ يعني بداية جديدة
      const left = Object.keys(flags).find((f) => flags[f]);
      input.value = typed.text || (left ? t({ open: "search_open", near: "near_me", cheap: "search_sort_cheap" }[left]) : "");
    } else flags[k] = !on;
    run();
    refocus(k);
  }

  $("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sfx("search");
    run();
    remember(input.value);
    if (matchMedia("(pointer: coarse)").matches) input.blur(); // يخفي لوحة مفاتيح الجوال فتظهر النتائج كاملة
  });

  /* ===== بحوثك الأخيرة — بالجهاز فقط ===== */
  const RECENT_KEY = "searchRecent";
  const getRecent = () => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch {
      return [];
    }
  };
  const setRecent = (arr) => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(arr));
    } catch {
      // التخزين محجوب — تبقى للجلسة فقط
    }
  };
  function remember(q) {
    q = (q || "").trim();
    if (q.length < 2) return;
    setRecent([q, ...getRecent().filter((x) => x !== q)].slice(0, 8));
  }
  function paintRecent() {
    const items = getRecent();
    $("searchRecentBlock").hidden = !items.length;
    $("searchRecent").innerHTML = items
      .map((q) => `<li><button type="button" class="search-recent-q" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button><button type="button" class="search-recent-x" data-del="${escapeHtml(q)}" aria-label="${t("search_remove")} ${escapeHtml(q)}">✕</button></li>`)
      .join("");
  }
  $("searchRecentClear").addEventListener("click", () => {
    setRecent([]);
    paintRecent();
  });

  /* ===== الكلمات المقترحة ===== */
  // تُبنى وقت البناء في search.njk (بلا إزاحة للصفحة)

  /* ===== النقرات ===== */
  document.querySelector(".search-page").addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) {
      setRecent(getRecent().filter((x) => x !== del.dataset.del));
      return paintRecent();
    }
    const tb = e.target.closest("[data-tab]");
    if (tb) {
      tab = tb.dataset.tab;
      shown = 40;
      const jump = tb.classList.contains("search-more"); // «عرض الكل» أسفل المجموعة: نعود إلى أول القائمة
      renderResults();
      tabsBox.querySelector(`[data-tab="${tab}"]`)?.focus({ preventScroll: true });
      if (jump) input.closest(".search-box").scrollIntoView({ block: "center" });
      return;
    }
    if (e.target.closest("[data-more]")) {
      const at = shown;
      shown += 200;
      renderResults();
      return list.querySelectorAll(".search-row")[at]?.focus({ preventScroll: true });
    }
    const flag = e.target.closest("[data-flag]");
    if (flag) return toggle(flag.dataset.flag);
    const fill = e.target.closest("[data-fill]");
    if (fill) {
      // نكمل كلام الزائر ونُبقي ما كتبه من فلاتر («مفتوح الحين»)
      const { text } = ToriluSearch.intent(input.value);
      input.value = text ? input.value.replace(text, fill.dataset.fill) : fill.dataset.fill;
      run();
      remember(input.value);
      return input.focus({ preventScroll: true });
    }
    if (e.target.closest(".search-row")) {
      saveUrl(); // زر الرجوع يعيد البحث نفسه ولو ضغط بسرعة
      return remember(input.value);
    }
    const q = e.target.closest("[data-q]");
    if (q) {
      e.preventDefault(); // الاقتراحات روابط ?q= تعمل بلا JS؛ هنا نبحث في مكانها
      input.value = q.dataset.q;
      run();
      remember(q.dataset.q);
    }
  });

  /* ===== البحث بالصوت (مجاني من المتصفح نفسه؛ الصوت يذهب لشركة المتصفح لا لنا) ===== */
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $("searchMic");
  if (Rec && mic) {
    mic.hidden = false;
    let rec = null;
    mic.addEventListener("click", () => {
      if (rec) return rec.stop();
      rec = new Rec();
      rec.lang = isEn ? "en-US" : "ar-BH";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      mic.classList.add("listening");
      status.textContent = t("search_listening");
      rec.onresult = (ev) => {
        input.value = [...ev.results].map((r) => r[0].transcript).join(" ");
        run();
      };
      rec.onerror = (ev) => {
        status.textContent = ev.error === "not-allowed" || ev.error === "service-not-allowed" ? t("search_mic_denied") : t("search_mic_failed");
      };
      rec.onend = () => {
        mic.classList.remove("listening");
        rec = null;
        if (input.value.trim()) remember(input.value);
      };
      rec.start();
    });
  }

  /* ===== البداية: ?q= من الرابط (الرئيسية والأزرار السريعة)، وإلا التركيز على الحقل ===== */
  const start = new URLSearchParams(location.search).get("q");
  if (start) {
    input.value = start;
    remember(start);
  }
  run();
  if (!start) input.focus();
  window
    .loadMenus()
    .then(() => {
      site.addMenus(window.menuOf);
      if (input.value.trim()) run();
      else site.search("ا"); // نجهّز الفهرس الآن، فأول حرف يكتبه الزائر بلا انتظار
    })
    .catch(() => {});
})();
