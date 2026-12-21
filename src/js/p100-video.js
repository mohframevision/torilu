// «مشروع 100»: الغلاف صورة من عندنا، ومشغّل يوتيوب (نطاق بلا ملفات تتبع) لا يُحمَّل إلا بعد الضغط.
// بلا JavaScript يبقى الغلاف رابطاً عادياً يفتح الفيديو.
document.addEventListener("click", function (e) {
  var a = e.target.closest(".p100-video[data-yt]");
  if (!a) return;
  e.preventDefault();
  var f = document.createElement("iframe");
  f.className = "p100-video";
  f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(a.dataset.yt) + "?autoplay=1&rel=0&playsinline=1";
  f.title = a.getAttribute("aria-label");
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  a.replaceWith(f);
  f.focus();
});
