---
layout: base.njk
permalink: "contact.html"
title: "تواصل معنا | توريلو"
description: "تواصل معنا لطلب إضافة مطعم أو متجر أو مكان، أو لأي استفسار عن موقع توريلو."
navActive: "contact"
langSwitchUrl: "/en/contact.html"
---
<section class="page-header">
  <h1>تواصل معنا</h1>
  <p>هل تعرف مطعماً أو متجراً أو مكاناً تودّ أن نضيفه؟ أو لديك سؤال؟ املأ النموذج أدناه أو راسلنا مباشرة.</p>
</section>

<div id="formMessage" class="form-message hidden" role="status" aria-live="polite"></div>

<form id="contactForm" class="contact-form" action="https://api.web3forms.com/submit" method="POST">
  <input type="hidden" name="access_key" value="a2dc8bb2-0fb8-47a9-8b58-ad3245d3f5a3">
  <input type="hidden" name="subject" value="رسالة جديدة من موقع توريلو">
  <input type="hidden" name="from_name" value="نموذج تواصل توريلو">
  <input type="checkbox" name="botcheck" class="hidden">

  <div class="form-group">
    <label for="name">الاسم *</label>
    <input type="text" id="name" name="name" required placeholder="اسمك" minlength="2" maxlength="100" />
  </div>

  <div class="form-group">
    <label for="email">البريد الإلكتروني *</label>
    <input type="email" id="email" name="email" required placeholder="example@email.com" />
  </div>

  <div class="form-group">
    <label for="request_type">نوع الطلب</label>
    <select id="request_type" name="request_type"><option value="استفسار عام">استفسار عام</option>{%- for entry in sections %}{% if entry.slug != "guides" %}
<option value="إضافة إلى {{ entry.title }}">إضافة إلى {{ entry.title }}</option>{% endif %}{%- endfor %}
<option value="اقتراح قصة لمقال">اقتراح قصة لمقال</option>
<option value="إبلاغ عن معلومة خاطئة">إبلاغ عن معلومة خاطئة</option>
<option value="تصحيح معلومات محل">تصحيح معلومات محل</option>
<option value="إزالة محل من توريلو">إزالة محل من توريلو</option>
<option value="تطبيق الأثر">تطبيق الأثر</option>
<option value="طلب منيو مصمَّم">طلب منيو مصمَّم</option></select>
  </div>

  <div class="form-group">
    <label for="message">الرسالة *</label>
    <textarea id="message" name="message" required placeholder="اكتب رسالتك هنا… (اسم المكان، رابط الموقع/الخرائط/إنستقرام إن وجد)" minlength="5" maxlength="5000"></textarea>
  </div>

  <p id="ownerRemoveNote" class="biz-note" hidden>قبل الإزالة أتأكّد من المحل نفسه عبر رقمه أو حسابه الرسمي المنشور علناً، لا عبر الرقم المكتوب في النموذج، كي لا يُزيل أحدٌ محلاً ليس له.</p>

  <button type="submit" id="submitBtn" class="btn">
    <span id="btnText">إرسال</span>
    <span id="btnLoading" class="hidden">جارٍ الإرسال…</span>
  </button>
</form>

<p class="contact-direct">تمرّ رسالتك عبر خدمة Web3Forms لتصل إلى بريدنا. التفاصيل في <a href="{{ '/privacy-policy.html' | url }}">سياسة الخصوصية</a>.</p>

<p class="contact-direct">أو راسلنا مباشرة: <a href="mailto:torilu.official@gmail.com">torilu.official@gmail.com</a></p>
