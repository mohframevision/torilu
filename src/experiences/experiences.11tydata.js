/*
  «تجارب» — قسم في الصفحة الرئيسية (home.njk) يظهر مع أول ملف هنا: أماكن زارها صاحب الموقع بنفسه،
  أو زارها غيره وتحقّق صاحب الموقع من زيارته. كل تجربة ملف .md جديد هنا، بلا صفحة خاصة بها.
  لا يُكتب هنا نص لم يقله الزائر: الكلام كلامه كما هو، والصور صوره.

  نموذج ملف (src/experiences/2026-12-karbabad.md):
  ---
  place: places/karbabad-beach     # القسم/اسم ملف المكان — الاسم والرابط يُؤخذان منه
  author: محمد
  author_en: Mohamed
  visitDate: 2026-12-01
  photos:
    - /assets/uploads/karbabad-DSC04756.jpg
  photoCredit: "© Mohamed"         # صور المالك: CC BY 4.0 كبقية صوره
  quote: "كلام الزائر كما قاله."
  quote_en: "Optional translation."   # إن غاب، يظهر الكلام العربي في الصفحة الإنجليزية
  ---
*/
module.exports = { permalink: false };
