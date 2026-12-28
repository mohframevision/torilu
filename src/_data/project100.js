// «مشروع 100»: كل تطبيق يكتمل يملأ نقطة في القمر. إضافة تطبيق = عنصر جديد في apps.
const ATHAR_V = "1.1.1";
const ATHAR = `https://github.com/mohframevision/torilu/releases/download/athar-${ATHAR_V}`;

const apps = [
  {
    done: true, // true عند النشر: تمتلئ نقطته بالحبر
    download: "https://github.com/mohframevision/kashkool/releases/download/v1.2.1/Kashkool.zip",
    code: "https://github.com/mohframevision/kashkool",
    issues: "https://github.com/mohframevision/kashkool/issues",
    video: { yt: "rMelRTY236A", poster: "/assets/project100/kashkool-intro.webp" },
    img: { ar: "/assets/project100/kashkool-ar.webp", en: "/assets/project100/kashkool-en.webp" },
    ar: {
      name: "كشكول",
      status: "متاح للتنزيل",
      version: "الإصدار 1.2.1",
      notes: [
        "ويندوز 11 (جُرّب عليه)، ونتوقع أن يعمل على ويندوز 10. نظام 64 بت.",
        "الحجم 65 ميغابايت، بلا تثبيت: فك الضغط وافتح الملف.",
        "يظهر تحذير أزرق لأن البرنامج غير موقّع: «مزيد من المعلومات» ثم «تشغيل على أي حال».",
        "يخبرك بالنسخة الجديدة، ولا ينزّلها وحده. من عنده الإصدار 1.0 ينزّل الجديد من هنا.",
      ],
      made: [
        "النافذة والملفات: برنامج ويندوز صغير بلغة سي شارب. يعرض الواجهة داخل محرّك متصفح إيدج الموجود في ويندوز، بدل أن يحمل معه متصفحاً كاملاً.",
        "الواجهة: كود بسيط بلا إطار عمل. محرّر الكتابة من مكتبة Tiptap، والأيقونات من Lucide، والخط IBM Plex Sans Arabic.",
        "الحفظ: كل صفحة ملف مستقل. يُكتب ملف جديد ثم يحل محل القديم دفعة واحدة، فلا يضيع القديم إن انقطعت الكهرباء.",
        "السرعة: لا يُرسم إلا ما تراه. جرّبناه على لوحة من ألف بطاقة، وجدول من خمسة آلاف صف، وألفي صفحة.",
        "الكود كتبه Claude، وهو أداة ذكاء اصطناعي، بقرارات صاحب توريلو وتجربته.",
        "الفحص: برنامج يفتح كشكول الحقيقي ويضغط أزراره ويقرأ ما حُفظ على القرص، وآخر يضغط عشوائياً آلاف المرات ثم يتأكد أن شيئاً لم يتلف.",
      ],
      known: [
        "جُرّب على ويندوز 11 فقط، ونتوقع أن يعمل على ويندوز 10.",
        "على ويندوز فقط. لا يوجد تطبيق هاتف، ولا مزامنة بين الأجهزة، ولا مشاركة مع الآخرين.",
        "يخبرك بالنسخة الجديدة، ولا ينزّلها وحده.",
        "الملفات على جهازك غير مشفّرة. النسخة الاحتياطية يمكن قفلها بكلمة سر، وإن نسيتها فلا طريقة لفتحها. ويمكن تغييرها من الإعدادات.",
        "بعض صيغ الفيديو والصوت لا تعمل داخل اللوحة، فتُفتح ببرنامجها.",
        "بطاقة الخريطة وعنوان الرابط يحتاجان إنترنت عند الإضافة.",
      ],
      leaves: [
        "يسأل torilu.com مرة في اليوم على الأكثر عن رقم آخر نسخة. توقفه من الإعدادات: «أخبرني بالإصدارات الجديدة».",
        "إضافة خريطة ترسل اسم المكان إلى OpenStreetMap، وتسأل torilu.com عن عنوان خدمة الخرائط.",
        "إضافة رابط تفتح موقعه مرة واحدة لجلب عنوانه وصورته.",
      ],
      desc: "لوحات لترتيب الأفكار، وصفحات للكتابة، وجداول للمتابعة. كلها في مكان واحد.",
      points: ["يعمل بلا إنترنت وبلا حساب.", "ملاحظاتك ملفات على جهازك.", "ملاحظة سريعة من أي برنامج تعمل عليه."],
      platform: "ويندوز",
      alt: "لوحة في كشكول: بطاقات ملوّنة تصل بينها أسهم، وقائمة الصفحات على الجانب.",
    },
    en: {
      name: "Kashkool",
      status: "Available",
      version: "Version 1.2.1",
      notes: [
        "Windows 11 (tested); Windows 10 should work. 64-bit.",
        "65 MB, nothing to install: extract the zip and open the file.",
        "Windows shows a blue warning because the app is not signed: “More info”, then “Run anyway”.",
        "It tells you about a new version but does not download it by itself. If you have version 1.0, download the new one here.",
      ],
      made: [
        "Window and files: a small C# program. It shows the interface in the Edge engine that is already part of Windows instead of carrying a browser with it.",
        "Interface: plain JavaScript without a framework. The text editor is Tiptap, the icons are Lucide, the typeface is IBM Plex Sans Arabic.",
        "Saving: every page is its own file. A new file is written, then swapped in for the old one, so a power cut does not lose the old one.",
        "Speed: only what you see is drawn. We tried it with a board of 1,000 cards, a table of 5,000 rows and 2,000 pages.",
        "The code was written by Claude, an AI tool, following the decisions and the testing of Torilu's owner.",
        "Testing: a program opens the real Kashkool, presses its buttons and reads what was saved to disk. Another presses at random thousands of times, then checks that nothing was damaged.",
      ],
      known: [
        "Tested on Windows 11 only; Windows 10 should work.",
        "Windows only. No phone app, no sync between devices, no sharing.",
        "It tells you about a new version but does not download it by itself.",
        "Files on your computer are not encrypted. A backup can be locked with a password; if you forget it, nothing can open it. You can change it in the settings.",
        "Some video and audio formats do not play on a board; they open in their own app.",
        "A map card and a link's title need the internet when you add them.",
      ],
      leaves: [
        "Once a day at most it asks torilu.com for the number of the newest version. Turn it off in Settings: “Tell me about new versions”.",
        "Adding a map sends the place's name to OpenStreetMap, and asks torilu.com for the address of the map service.",
        "Adding a link visits that site once, to get its title and picture.",
      ],
      desc: "Boards for arranging ideas, pages for writing, and tables for tracking. All in one place.",
      points: ["Works offline, with no account.", "Your notes are files on your own computer.", "Take a quick note from any program."],
      platform: "Windows",
      alt: "A Kashkool board: coloured cards joined by arrows, with the page list at the side.",
    },
  },
  {
    done: true,
    id: "athar",
    // الملفات في إصدارات GitHub لهذا المستودع، والخبر في /assets/project100/athar.json. الكود غير منشور.
    downloads: [
      { url: `${ATHAR}/Athar-${ATHAR_V}.apk`, ar: "تنزيل للأندرويد", en: "Download for Android" },
      { url: `${ATHAR}/Athar-Setup-${ATHAR_V}.exe`, ar: "تنزيل لويندوز", en: "Download for Windows" },
    ],
    img: { ar: "/assets/project100/athar.webp", en: "/assets/project100/athar.webp" },
    ar: {
      name: "الأثر",
      status: "متاح للتنزيل",
      version: `الإصدار ${ATHAR_V}`,
      platform: "أندرويد وويندوز",
      desc: "مشغّل موسيقى للأغاني المحفوظة في جهازك.",
      points: [
        "يعمل بلا إنترنت وبلا حساب، ولا إعلانات فيه.",
        "سبعة أشكال للمشغّل، من بينها الشريط والأسطوانة والمذياع.",
        "مشاهد تتحرك مع الأغنية، وكلمات تظهر سطراً بعد سطر إن كان لها ملف كلمات.",
      ],
      notes: [
        "يحتاج أندرويد 10 أو أحدث (3 ميغابايت)، أو ويندوز 10 أو أحدث بنظام 64 بت (46 ميغابايت).",
        "ليس في متجر Google Play. ينزَّل من هذه الصفحة وحدها.",
      ],
      help: [
        ["كيف أثبّته على الأندرويد؟", [
          "نزّل الملف، ثم افتحه من إشعار التنزيل أو من مجلد التنزيلات.",
          "يمنع الهاتف أول مرة التثبيت من خارج المتجر. اضغط «الإعدادات»، ثم فعّل «السماح من هذا المصدر»، ثم ارجع واضغط «تثبيت».",
          "هذا السماح للمتصفح الذي نزّلت به. يمكنك إيقافه بعد التثبيت.",
        ]],
        ["لماذا يحذّرني ويندوز؟", [
          "لأن البرنامج غير موقّع بشهادة مدفوعة، فيكتب ويندوز أن الناشر غير معروف. هذا لا يعني أنه وجد فيه ضرراً.",
          "إن نزّلته من هذه الصفحة: اضغط «مزيد من المعلومات»، ثم «تشغيل على أي حال».",
          "يُثبَّت في حسابك وحده، ولا يطلب صلاحية المدير.",
        ]],
        ["من أين تأتي كلمات الأغنية؟", [
          "على الحاسوب: من داخل ملف الأغنية، أو من ملف كلمات (lrc) يحمل اسمها بجانبها.",
          "على الهاتف: من داخل ملف الأغنية، أو من ملف تختاره.",
        ]],
        ["ما الذي يخرج من جهازك؟", [
          "لا تُرسل أغانيك ولا قوائمك إلى أحد.",
          "على ويندوز، يمنع البرنامج مكوّن العرض WebView2 من الاتصال من تلقاء نفسه. أما تحديث هذا المكوّن فيتولاه ويندوز وحده.",
          "يسأل torilu.com مرة في اليوم على الأكثر عن آخر إصدار. توقفه من الإعدادات: «أخبرني بالإصدارات الجديدة».",
          "لا ينزّل الإصدار الجديد إلا إذا طلبت ذلك. يأتي ملفه من GitHub، فيصل طلب التنزيل إلى خوادمه.",
        ]],
        ["كيف صُنع", [
          "تطبيق الأندرويد مكتوب بلغة جافا، ومؤثرات الصوت فيه بلغة رَست.",
          "برنامج ويندوز مبني على ‎.NET 8، ويعرض واجهته بمكوّن WebView2 من مايكروسوفت.",
          "الخط هو «الإسكندرية»، ورخصته مفتوحة. رخص المكوّنات كلها مرفقة داخل التطبيق.",
          "الكود كتبه Claude، وهو أداة ذكاء اصطناعي، بقرارات صاحب توريلو وتجربته.",
        ]],
        ["الأخطاء والنواقص المعروفة", [
          "فحصه ذكاء اصطناعي على حاسوب واحد بويندوز 11، وعلى محاكيين لأندرويد 14 و16. وجرّبه صاحب توريلو تجربة سريعة على ويندوز وعلى هاتف أندرويد. لم يفحص إنسان كل ما فيه.",
          "لم يُفحص بالتفصيل على هاتف حقيقي. ولم يُجرَّب على ويندوز 10، ولا على حاسوب بمعالج ARM، ولا مع سماعة حقيقية.",
          "على الهاتف، تختفي بطاقة المشغّل من شاشة القفل بعد نحو دقيقة من الإيقاف المؤقت.",
          "إن أُغلق تطبيق الهاتف تماماً، فلا يعمل زر السماعة حتى تشغّل أغنية من التطبيق.",
          "على الهاتف، قد يخطئ قارئ الشاشة في نطق حالة قلب المفضلة بعد إعادة فتح التطبيق.",
          "لم يُجرَّب برنامج ويندوز مع قارئ الشاشة، ولم يُجرَّب تطبيق الهاتف كاملاً معه. ولم يُجرَّب الأثر على بطاقات الرسوم الضعيفة، ولا مع تكبير الشاشة فوق 100%.",
          "يحتاج على ويندوز إلى مكوّن WebView2. هو موجود في ويندوز 11، وإن لم يجده البرنامج دلّك على صفحة تنزيله.",
        ]],
      ],
      report: ["وجدت خطأً في الأثر؟", "راسلنا"],
      alt: "مشغّل الأثر على ويندوز: أسطوانة تدور على خلفية سوداء، وكلمات الأغنية، وقائمة الأغاني التالية، وموجة ملوّنة.",
    },
    en: {
      name: "Athar",
      status: "Available",
      version: `Version ${ATHAR_V}`,
      platform: "Android and Windows",
      desc: "A music player for the songs saved on your own device. The app itself is in Arabic.",
      points: [
        "Works offline, with no account and no ads.",
        "Seven player designs to choose from, among them a cassette, a vinyl record and a radio.",
        "Scenes that move with the song, and lyrics line by line if the song has a lyrics file.",
      ],
      notes: [
        "Needs Android 10 or later (3 MB), or 64-bit Windows 10 or later (46 MB).",
        "Not on Google Play. This page is the only place to download it.",
      ],
      help: [
        ["How do I install it on Android?", [
          "Download the file, then open it from the download notification or the Downloads folder.",
          "The first time, the phone blocks installs from outside the store. Press “Settings”, turn on “Allow from this source”, go back and press “Install”.",
          "The permission is for the browser you downloaded with. You can turn it off after installing.",
        ]],
        ["Why does Windows warn me?", [
          "The app is not signed with a paid certificate, so Windows says the publisher is unknown. It does not mean Windows found anything harmful.",
          "If you downloaded it from this page: press “More info”, then “Run anyway”.",
          "It installs for your account only and does not ask for administrator rights.",
        ]],
        ["Where do the lyrics come from?", [
          "On the computer: from inside the song file, or from a lyrics file (lrc) with the same name next to it.",
          "On the phone: from inside the song file, or from a file you choose.",
        ]],
        ["What leaves your device?", [
          "Your songs and playlists are not sent to anyone.",
          "On Windows, the app keeps Microsoft's WebView2 component from connecting by itself. Windows updates that component separately.",
          "Once a day at most it asks torilu.com for the newest version. Turn it off in the settings, with the switch about new versions.",
          "It downloads a new version only when you ask. The file comes from GitHub, so its servers see the download request.",
        ]],
        ["How it was made", [
          "The Android app is written in Java, with its sound effects in Rust.",
          "The Windows app is built on .NET 8 and shows its interface with Microsoft's WebView2.",
          "The typeface is Alexandria, which has an open licence. The licences of all components are inside the app.",
          "The code was written by Claude, an AI tool, following the decisions and the testing of Torilu's owner.",
        ]],
        ["Known mistakes and gaps", [
          "An AI tested it on one Windows 11 computer and on Android 14 and 16 emulators. Torilu's owner tried it briefly on Windows and on an Android phone. No person has checked every part of it.",
          "It has not been tested in detail on a real phone. It has not been tried on Windows 10, on a computer with an ARM processor, or with a real headset.",
          "On the phone, the player card leaves the lock screen about a minute after you pause.",
          "If the phone app was fully closed, a headset button does nothing until you play a song in the app.",
          "On the phone, after the app is reopened, a screen reader may read a favourite's heart wrongly.",
          "The Windows app has not been tried with a screen reader, and the phone app has not been fully tried with one. Athar has not been tried on weak graphics cards or with display scaling above 100%.",
          "On Windows it needs WebView2. Windows 11 has it; if the app does not find it, it points you to the download page.",
        ]],
      ],
      report: ["Found a mistake in Athar?", "Write to us"],
      alt: "The Athar player on Windows: a vinyl record on a black background, the lyrics, the songs up next and a coloured wave.",
    },
  },
];

// مئة نقطة بترتيب بذور دوّار الشمس داخل دائرة، وحجمها يكبر نحو جهة الضوء مثل نقاط الطباعة
const dots = Array.from({ length: 100 }, (_, i) => {
  const r = 92 * Math.sqrt((i + 0.5) / 100);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  const x = r * Math.cos(a);
  const y = r * Math.sin(a);
  const app = apps[i];
  return {
    x: x.toFixed(1),
    y: y.toFixed(1),
    r: (app ? 7 : 2.2 + (4.4 * (x - y + 130)) / 260).toFixed(1),
    state: app ? (app.done ? "done" : "now") : "",
  };
});

module.exports = {
  apps,
  dots,
  instagram: "https://www.instagram.com/torilu.bh/",
  ar: {
    kicker: "من توريلو",
    title: "مشروع 100",
    sub: "تطبيقات صغيرة وسريعة، يزيل كل واحد منها إزعاجاً من يومك. مجانية وبلا إعلانات.",
    promise: "المئة اتجاه لا موعد. لا يُنشر تطبيق قبل أن يكتمل.",
    moon: "قمر من مئة نقطة، نقطة لكل تطبيق",
    moonNote: "نقطة لكل تطبيق. القمر يمتلئ تطبيقاً بعد آخر.",
    appsTitle: "التطبيقات",
    howTitle: "كيف يكبر المشروع",
    how: [
      ["نصنع تطبيقاً واحداً", "واحد في كل مرة. نصلح ما نقدر عليه، ونكتب ما بقي بصراحة."],
      ["نعلن عنه", "ونقول ما نفكر فيه للتطبيق القادم."],
      ["نسمع منك", "تكتب الإزعاج الذي تريد أن يختفي من يومك."],
      ["تصوّت، فنبدأ", "نعرض الأفكار التي نستطيع إكمالها، والأكثر أصواتاً هو التالي."],
    ],
    openTitle: "ماذا تجد مع كل تطبيق",
    open: [
      ["التطبيق", "تنزيل مباشر ومجاني."],
      ["الكود", "إن كان منشوراً، تجد رابطه بجانب التنزيل. كود كشكول منشور كاملاً، وكود الأثر غير منشور."],
      ["كيف صُنع", "القرارات والأدوات، بكلام مفهوم."],
      ["الأخطاء المعروفة", "مكتوبة بصراحة، مع طريقة للإبلاغ عن غيرها."],
    ],
    nextTitle: "ما التطبيق القادم؟",
    next: "لم نختره بعد. التصويت سيكون على حساب توريلو في إنستقرام.",
    dl: "تنزيل لويندوز",
    videoLabel: "شغّل الفيديو التعريفي بكشكول، مدته 70 ثانية، بتعليق إنجليزي وترجمة عربية",
    videoCap: "تعرّف على كشكول في 70 ثانية",
    codeBtn: "الكود على GitHub",
    madeTitle: "كيف صُنع",
    knownTitle: "الأخطاء والنواقص المعروفة",
    leavesTitle: "ما يخرج من جهازك",
    leavesIntro: "كشكول لا يرسل شيئاً من كتاباتك. يتصل بالإنترنت في ثلاث حالات فقط:",
    report: ["وجدت خطأ غيرها؟", "افتح بلاغاً على GitHub", "أو راسل", "حساب توريلو في إنستقرام"],
    nextBtn: "تابع الحساب",
  },
  en: {
    kicker: "From Torilu",
    title: "Project 100",
    sub: "Small, fast apps that each take one annoyance out of your day. Free, with no ads.",
    promise: "A hundred is a direction, not a deadline. No app is released before it is finished.",
    moon: "A moon made of one hundred dots, one for each app",
    moonNote: "One dot for each app. The moon fills in, app by app.",
    appsTitle: "The apps",
    howTitle: "How the project grows",
    how: [
      ["We make one app", "One at a time. We fix what we can and openly list what is left."],
      ["We announce it", "And say what we have in mind for the next one."],
      ["We listen", "You tell us which annoyance should leave your day."],
      ["You vote, we start", "We put up the ideas we can finish. The most voted one is next."],
    ],
    openTitle: "What comes with every app",
    open: [
      ["The app", "A direct, free download."],
      ["The code", "When it is published, its link is next to the download. Kashkool's is, in full. Athar's is not."],
      ["How it was made", "The decisions and the tools, in plain words."],
      ["Known mistakes", "Written openly, with a way to report others."],
    ],
    nextTitle: "Which app is next?",
    next: "Not chosen yet. The vote will be on Torilu's Instagram account.",
    dl: "Download for Windows",
    videoLabel: "Play the 70-second introduction to Kashkool, narrated in English with Arabic captions",
    videoCap: "Kashkool in 70 seconds",
    codeBtn: "The code on GitHub",
    madeTitle: "How it was made",
    knownTitle: "Known mistakes and gaps",
    leavesTitle: "What leaves your computer",
    leavesIntro: "Kashkool sends nothing you write. It uses the internet in three cases only:",
    report: ["Found another?", "Open an issue on GitHub", "or write to", "Torilu on Instagram"],
    nextBtn: "Follow the account",
  },
};
