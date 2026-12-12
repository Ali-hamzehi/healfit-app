# Phase 16 — MVP source index (provisional)

Source: [original workbook](<../04-product-requirements/healfit Development Feature List & Roadmap .xlsx>), [existing traceability](../04-product-requirements/REQUIREMENTS-TRACEABILITY.md). Physical Excel rows, not display row numbers after filtering. All 86 Sheet 02 feature rows are included. Manifest association and literal handoff mentions are *not* proof of complete coverage; a feature may be a dependency, exclusion, staff-only behavior, or unresolved state. Explicit first-column trace counts count rows, not unique requirements. No functional test performed. Group 15 missing; Group 12 visual-only deferral preserved.

| Feature ID | Workbook | Name | Priority | Type | Manifest group | Handoff mentions (groups) | Trace row count | Audit classification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PLT-03 | 01 r150; 02 r2 | میزبانی و سرویس‌های داخلی | P0 | Platform Enabler | — | 06,07,08,09,10,11,13,14 | 5 | Backend/CRM or shared service boundary; patient effects still required |
| PLT-10 | 01 r151; 02 r3 | محیط‌های توسعه، تست و تولید و انتشار با امکان بازگشت | P0 | Platform Enabler | — | 07,08,09,10,11 | 3 | Backend/CRM or shared service boundary; patient effects still required |
| PLT-11 | 01 r152; 02 r4 | صف کارهای پس‌زمینه، تلاش مجدد و جلوگیری از اجرای تکراری | P0 | Platform Enabler | — | 07,08,09,10,11,14 | 11 | Backend/CRM or shared service boundary; patient effects still required |
| PLT-04 | 01 r153; 02 r5 | فارسی، راست‌چین، تقویم شمسی، تومان و دسترس‌پذیری پایه | P0 | Platform Enabler | 14 | 01,02,03,04,05,06,07,08,09,10,11,13,14 | 18 | Manifest association — inspect exact scope; not functional proof |
| PLT-05 | 01 r154; 02 r6 | سرویس مدیریت فایل | P0 | Platform Enabler | — | 02,03,04,07,08,09,10,11,14 | 15 | Backend/CRM or shared service boundary; patient effects still required |
| SEC-03 | 01 r144; 02 r7 | رمزنگاری ارتباطات و داده‌ها | P0 | Platform Enabler | — | 06,07,09,10,11,13 | 10 | Backend/CRM or shared service boundary; patient effects still required |
| PLT-07 | 01 r155; 02 r8 | پایش خطا و هشدار فنی | P0 | Platform Enabler | — | 07,08,09,10,11 | — | Backend/CRM or shared service boundary; patient effects still required |
| SEC-07 | 01 r145; 02 r9 | پشتیبان‌گیری و بازیابی | P0 | Platform Enabler | — | 07,08,09 | — | Backend/CRM or shared service boundary; patient effects still required |
| PLT-01 | 01 r156; 02 r10 | اپ PWA و نسخه اندروید | P0 | Platform Enabler | — | 02,03,04,07,08,09,10,11,13,14 | 34 | Shared state / missing verified Group 15 visual |
| HOME-02 | 01 r106; 02 r11 | ساختار اپ و ناوبری | P0 | User Feature | 14 | 01,02,03,04,05,06,07,08,09,10,11,13,14 | 12 | Manifest association — inspect exact scope; not functional proof |
| PLT-09 | 01 r157; 02 r12 | پیکربندی راه دور: اجبار به‌روزرسانی، اطلاعیه، حالت تعمیرات و Feature Flag | P0 | Platform Enabler | — | 07,08,09,10,11,14 | 4 | Shared state / missing verified Group 15 visual |
| AUTH-08 | 01 r3; 02 r13 | پیش‌ثبت‌نام پیش از انتشار (Waitlist) | P1 | User Feature | — | 06,09,11,14 | — | Outstanding user journey; explicit scope review |
| PLT-02 | 01 r158; 02 r14 | دسترسی آفلاین و صف ارسال | P0 | Platform Enabler | 10,11,13 | 01,02,07,08,09,10,11,13,14 | 37 | Manifest association — inspect exact scope; not functional proof |
| AUTH-01 | 01 r4; 02 r15 | ورود و ثبت‌نام با موبایل و رمز یک‌بارمصرف (OTP) | P0 | User Feature | 06 | 06,07,08,09,10,11,13,14 | 25 | Manifest association — inspect exact scope; not functional proof |
| AUTH-02 | 01 r9; 02 r16 | تکمیل اطلاعات اولیه و ثبت هدف | P0 | User Feature | 06,13 | 01,05,06,07,08,09,13 | 6 | Manifest association — inspect exact scope; not functional proof |
| AUTH-04 | 01 r10; 02 r17 | مدیریت پروفایل کاربر | P0 | User Feature | 13 | 06,09,11,13,14 | 4 | Manifest association — inspect exact scope; not functional proof |
| ADM-02 | 01 r122; 02 r18 | نقش‌ها و دسترسی‌ها (نقش‌های ثابت) | P0 | User Feature | — | 02,03,04,07,08,09,10,11,13,14 | 26 | Backend/CRM or shared service boundary; patient effects still required |
| SEC-01 | 01 r141; 02 r19 | ورود امن پنل با رمز دومرحله‌ای (2FA) | P0 | Platform Enabler | — | 09 | — | Backend/CRM or shared service boundary; patient effects still required |
| SEC-02 | 01 r142; 02 r20 | تفکیک دسترسی به اطلاعات پزشکی | P0 | Platform Enabler | — | 05,07,08,09,10,11,13,14 | 68 | Backend/CRM or shared service boundary; patient effects still required |
| SEC-04 | 01 r143; 02 r21 | ثبت سوابق اقدامات (Audit Log) | P0 | Platform Enabler | — | 04,07,08,09,10,11,13,14 | 27 | Backend/CRM or shared service boundary; patient effects still required |
| ADM-05 | 01 r123; 02 r22 | تنظیمات عمومی | P0 | Admin/Ops Feature | — | 06,07,08,09,10,11,13,14 | 13 | Backend/CRM or shared service boundary; patient effects still required |
| AUTH-03 | 01 r2; 02 r23 | پذیرش قوانین و رضایت‌نامه‌های نسخه‌دار | P0 | User Feature | 06,09,13 | 01,06,07,08,09,13,14 | 37 | Manifest association — inspect exact scope; not functional proof |
| DOCM-01 | 01 r128; 02 r24 | حساب و پروفایل پزشک | P0 | Admin/Ops Feature | — | 02,03,04,07,08,09,10,11 | 1 | Backend/CRM or shared service boundary; patient effects still required |
| DOCM-02 | 01 r129; 02 r25 | ثبت و تأیید مدارک پزشک | P0 | Admin/Ops Feature | — | 02,03,04 | 1 | Backend/CRM or shared service boundary; patient effects still required |
| DOCM-03 | 01 r130; 02 r26 | ساعات و شرایط پاسخگویی پزشک | P0 | Admin/Ops Feature | — | 02,03,04,07,08,09,10,11,14 | 6 | Backend/CRM or shared service boundary; patient effects still required |
| DOCM-04 | 01 r131; 02 r27 | ظرفیت و وضعیت پذیرش پزشک | P0 | Admin/Ops Feature | — | 02,03,04,05,07,08 | 2 | Backend/CRM or shared service boundary; patient effects still required |
| DOCM-05 | 01 r132; 02 r28 | اعضای تیم پزشک | P0 | Admin/Ops Feature | — | 09,10,11 | 8 | Backend/CRM or shared service boundary; patient effects still required |
| MR-05 | 01 r65; 02 r29 | فرم‌ساز ساده نسخه‌دار | P0 | Admin/Ops Feature | 09 | 03,04,08,09,10,11,13 | 1 | Manifest association — inspect exact scope; not functional proof |
| MED-01 | 01 r95; 02 r30 | پردازش و میزبانی ویدیو و صوت (VOD) | P0 | Platform Enabler | — | 07,08,09,10,11 | — | Education dependency / deferred visual only |
| EDU-01 | 01 r97; 02 r31 | مدیریت محتوا (CMS) | P0 | Admin/Ops Feature | — | 03,04,07,08,09,10,11 | 1 | Education dependency / deferred visual only |
| PKG-02 | 01 r21; 02 r32 | تعریف پکیج و حق استفاده‌ها (Entitlements) | P0 | Admin/Ops Feature | — | 03,04,05,07,08,09,10,11,14 | 44 | Backend/CRM or shared service boundary; patient effects still required |
| PKG-03 | 01 r22; 02 r33 | نسخه‌بندی پکیج و حفظ تعهدات قبلی | P0 | User Feature | — | 03,04,07,08,09,10,11,14 | 20 | Backend/CRM or shared service boundary; patient effects still required |
| PKG-04 | 01 r23; 02 r34 | انتشار و توقف فروش پکیج | P0 | Admin/Ops Feature | — | 02,03,04,05,07,08,09,10,11 | 3 | Backend/CRM or shared service boundary; patient effects still required |
| DOC-01 | 01 r18; 02 r35 | فهرست پزشکان | P0 | User Feature | 02 | 01,02,03,04,05,07,08,09 | 1 | Manifest association — inspect exact scope; not functional proof |
| DOC-02 | 01 r19; 02 r36 | پروفایل پزشک | P0 | User Feature | 03 | 02,03,04,05,07,08,09 | 1 | Manifest association — inspect exact scope; not functional proof |
| PKG-01 | 01 r35; 02 r37 | نمایش پکیج‌ها و صفحه خرید | P0 | User Feature | 04 | 02,03,04,05,07,08,09,11,14 | 3 | Manifest association — inspect exact scope; not functional proof |
| NTF-01 | 01 r102; 02 r38 | سرویس اعلان (درون‌برنامه، Push، پیامک) | P0 | Platform Enabler | 14 | 01,02,04,05,07,08,09,10,11,13,14 | 71 | Manifest association — inspect exact scope; not functional proof |
| FIN-02 | 01 r51; 02 r39 | مدیریت کارت‌ها و حساب‌های مقصد | P0 | Admin/Ops Feature | — | 03,04,07,08,09,14 | 2 | Backend/CRM or shared service boundary; patient effects still required |
| PAY-01 | 01 r41; 02 r40 | ثبت سفارش با شناسه یکتا | P0 | User Feature | 07 | 01,02,03,04,05,07,08,09,10,11,13,14 | 21 | Manifest association — inspect exact scope; not functional proof |
| PAY-06 | 01 r42; 02 r41 | لغو سفارش پرداخت‌نشده | P0 | User Feature | 07 | 01,04,07,08 | 2 | Manifest association — inspect exact scope; not functional proof |
| PAY-02 | 01 r52; 02 r42 | نمایش اطلاعات پرداخت | P0 | User Feature | 07 | 01,04,05,07,08,14 | 2 | Manifest association — inspect exact scope; not functional proof |
| PAY-03 | 01 r53; 02 r43 | ثبت شماره پیگیری و رسید پرداخت | P0 | User Feature | 07 | 01,04,05,07,08,09,10,11,14 | 8 | Manifest association — inspect exact scope; not functional proof |
| PAY-04 | 01 r54; 02 r44 | بررسی، تأیید و رد پرداخت | P0 | Admin/Ops Feature | 07 | 01,04,05,07,08,09,10,11,14 | 54 | Manifest association — inspect exact scope; not functional proof |
| FIN-05 | 01 r45; 02 r45 | ثبت سهم پزشک در هر فروش | P0 | User Feature | — | 07,08,09,11,14 | — | Backend/CRM or shared service boundary; patient effects still required |
| FIN-03 | 01 r46; 02 r46 | ثبت بازپرداخت | P0 | Admin/Ops Feature | — | 04,07,08,09,11,13,14 | 26 | Backend/CRM or shared service boundary; patient effects still required |
| PAY-05 | 01 r55; 02 r47 | مدیریت پرداخت ناقص، اضافه و اشتباه | P0 | User Feature | 07 | 04,07,08,11,14 | 19 | Manifest association — inspect exact scope; not functional proof |
| SUB-01 | 01 r25; 02 r48 | فعال‌سازی اشتراک پس از تأیید پرداخت | P0 | User Feature | 08 | 01,03,04,05,07,08,09,10,11,13,14 | 26 | Manifest association — inspect exact scope; not functional proof |
| SUB-02 | 01 r26; 02 r49 | قواعد شروع، پایان و انقضای خودکار | P0 | User Feature | 08 | 01,04,07,08,09,10,11,13,14 | 31 | Manifest association — inspect exact scope; not functional proof |
| SUB-03 | 01 r27; 02 r50 | نمایش وضعیت اشتراک و خدمات باقی‌مانده | P0 | User Feature | 08 | 01,07,08,09,10,11,13,14 | 8 | Manifest association — inspect exact scope; not functional proof |
| SUB-04 | 01 r28; 02 r51 | تمدید و خرید مجدد | P0 | User Feature | 08 | 01,04,07,08,09,10,11 | 7 | Manifest association — inspect exact scope; not functional proof |
| SUB-06 | 01 r29; 02 r52 | تمدید جبرانی و اصلاح تاریخ توسط ادمین | P0 | Admin/Ops Feature | — | 07,08,09,10,11,14 | 4 | Backend/CRM or shared service boundary; patient effects still required |
| SUB-10 | 01 r30; 02 r53 | تعلیق و لغو اشتراک توسط ادمین | P0 | Admin/Ops Feature | — | 01,06,07,08,09,10,11,13,14 | 28 | Backend/CRM or shared service boundary; patient effects still required |
| SUB-11 | 01 r31; 02 r54 | تمدید جبرانی گروهی | P1 | Admin/Ops Feature | — | 08,09,10,11,13,14 | 5 | Backend/CRM or shared service boundary; patient effects still required |
| PAY-11 | 01 r43; 02 r55 | سوابق سفارش و پرداخت کاربر | P0 | User Feature | 07 | 07,09,13 | 5 | Manifest association — inspect exact scope; not functional proof |
| FIN-01 | 01 r47; 02 r56 | فهرست سفارش‌ها و تراکنش‌ها | P0 | Admin/Ops Feature | — | 07,08,09 | — | Backend/CRM or shared service boundary; patient effects still required |
| PAY-12 | 01 r56; 02 r57 | برگشت تأیید پرداخت (اصلاح خطای مالی) | P0 | Admin/Ops Feature | — | 04,07,08,09,10,11,14 | 21 | Backend/CRM or shared service boundary; patient effects still required |
| MR-01 | 01 r67; 02 r58 | پرونده پزشکی یکپارچه | P0 | User Feature | 09 | 08,09,10,11,13 | 7 | Manifest association — inspect exact scope; not functional proof |
| MR-02 | 01 r68; 02 r59 | تکمیل فرم پذیرش با ذخیره خودکار | P0 | User Feature | 09 | 01,06,08,09,10,14 | 15 | Manifest association — inspect exact scope; not functional proof |
| MR-03 | 01 r69; 02 r60 | بارگذاری آزمایش‌ها و مدارک پزشکی | P0 | User Feature | 09 | 08,09,10,11 | 4 | Manifest association — inspect exact scope; not functional proof |
| SAF-01 | 01 r59; 02 r61 | غربالگری و پرچم‌های خطر بالینی | P0 | User Feature | 09 | 09,10,13,14 | 8 | Manifest association — inspect exact scope; not functional proof |
| SAF-03 | 01 r60; 02 r62 | کنترل خرید کاربران زیر ۱۸ سال | P0 | User Feature | — | 03,04,06,07,08,09,10,13 | 9 | Referenced in handoff; visual coverage not established |
| MR-04 | 01 r70; 02 r63 | وضعیت بررسی پرونده و درخواست تکمیل | P0 | User Feature | 09 | 01,07,08,09,10,11,14 | 6 | Manifest association — inspect exact scope; not functional proof |
| MR-08 | 01 r71; 02 r64 | یادداشت محرمانه پزشک | P0 | Admin/Ops Feature | 09 | 09 | 1 | Manifest association — inspect exact scope; not functional proof |
| NP-01 | 01 r77; 02 r65 | صف کار برنامه غذایی پزشک | P0 | Admin/Ops Feature | 10 | 08,09,10,11 | 2 | Manifest association — inspect exact scope; not functional proof |
| NP-02 | 01 r78; 02 r66 | بارگذاری برنامه غذایی و پیش‌نویس | P0 | Admin/Ops Feature | 10 | 08,09,10,11,14 | 1 | Manifest association — inspect exact scope; not functional proof |
| NP-03 | 01 r79; 02 r67 | انتشار و نسخه‌بندی برنامه غذایی | P0 | Admin/Ops Feature | 10 | 08,09,10,11,14 | 26 | Manifest association — inspect exact scope; not functional proof |
| NP-04 | 01 r81; 02 r68 | مشاهده، دانلود و سوابق برنامه غذایی | P0 | User Feature | 10 | 01,08,09,10,11 | 4 | Manifest association — inspect exact scope; not functional proof |
| NP-05 | 01 r82; 02 r69 | درخواست اصلاح برنامه غذایی | P0 | User Feature | 10 | 10 | 1 | Manifest association — inspect exact scope; not functional proof |
| ADM-04 | 01 r13; 02 r70 | ارجاع و تخصیص بیمار به پزشک توسط مجموعه | P0 | Admin/Ops Feature | — | 02,05,07,08,09,10,11,14 | 1 | Backend/CRM or shared service boundary; patient effects still required |
| DOC-03 | 01 r14; 02 r71 | درخواست راهنمایی برای انتخاب پزشک | P0 | User Feature | 05 | 01,02,05,06,07,08,09,11,14 | 3 | Manifest association — inspect exact scope; not functional proof |
| ADM-01 | 01 r136; 02 r72 | مدیریت کاربران و بیماران | P0 | Admin/Ops Feature | — | 09,11,13 | — | Backend/CRM or shared service boundary; patient effects still required |
| AUTH-09 | 01 r5; 02 r73 | تغییر شماره موبایل و بازیابی حساب | P0 | Admin/Ops Feature | 13 | 06,07,09,11,13 | 11 | Manifest association — inspect exact scope; not functional proof |
| AUTH-11 | 01 r6; 02 r74 | مسدودسازی و تعلیق حساب کاربر | P1 | Admin/Ops Feature | 13 | 06,07,08,09,10,11,13,14 | 17 | Shared state / missing verified Group 15 visual |
| MSG-01 | 01 r86; 02 r75 | گفتگوی درمانی با پزشک و تیم درمان | P0 | User Feature | 11 | 01,08,09,10,11,13,14 | 56 | Manifest association — inspect exact scope; not functional proof |
| MSG-04 | 01 r87; 02 r76 | صندوق پیام تیم درمان | P0 | Admin/Ops Feature | 11 | 08,09,10,11 | 6 | Manifest association — inspect exact scope; not functional proof |
| MSG-05 | 01 r85; 02 r77 | تیکت پشتیبانی عمومی | P0 | User Feature | 11 | 01,07,08,09,10,11,13,14 | 37 | Manifest association — inspect exact scope; not functional proof |
| EDU-02 | 01 r90; 02 r78 | قواعد دسترسی به محتوا | P0 | User Feature | — | 01,03,04,07,08,09,10,11,13,14 | 16 | Education dependency / deferred visual only |
| MED-02 | 01 r96; 02 r79 | پخش امن و کنترل دسترسی سمت سرور | P0 | Platform Enabler | — | 03,07,08,09,10,11 | — | Education dependency / deferred visual only |
| EDU-03 | 01 r91; 02 r80 | پخش ویدیو، صوت و مطالعه مقاله | P0 | User Feature | — | 03,08,09,10,11 | 5 | Education dependency / deferred visual only |
| SUB-05 | 01 r32; 02 r81 | دسترسی پس از انقضا | P0 | User Feature | 08 | 01,07,08,09,10,11,13,14 | 38 | Manifest association — inspect exact scope; not functional proof |
| HOME-01 | 01 r107; 02 r82 | داشبورد وضعیت‌محور (اقدام بعدی) | P0 | User Feature | 01 | 01,02,05,06,07,08,09,10,11,13,14 | 19 | Manifest association — inspect exact scope; not functional proof |
| NTF-02 | 01 r103; 02 r83 | یادآوری‌های چرخه عمر | P0 | User Feature | 14 | 01,04,07,08,09,14 | 8 | Manifest association — inspect exact scope; not functional proof |
| ADM-03 | 01 r124; 02 r84 | صف کار تجمیعی (My Work) | P1 | Admin/Ops Feature | — | 08,10,11,14 | — | Backend/CRM or shared service boundary; patient effects still required |
| RPT-01 | 01 r149; 02 r85 | ثبت رویدادهای تحلیلی | P1 | Platform Enabler | — | 08,09,10,11,13,14 | — | Backend/CRM or shared service boundary; patient effects still required |
| GRW-01 | 01 r159; 02 r86 | لینک اختصاصی و ثبت منبع جذب | P1 | User Feature | — | 07,08,09,10,11,13,14 | — | Outstanding user journey; explicit scope review |
| RPT-02 | 01 r137; 02 r87 | داشبورد مدیریتی و گزارش فروش | P1 | Admin/Ops Feature | — | 11,14 | — | Backend/CRM or shared service boundary; patient effects still required |

## Acceptance criteria — exact source rows

| AC | Feature | Sheet 09 row | Phase | Criterion | Workbook result | Handoff mentions (groups) |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH-01-AC1 | AUTH-01 | 2 | Phase 1 | کاربر شماره معتبر وارد می‌کند و ظرف ۳۰ ثانیه (در شرایط عادی اپراتور) کد ۶ رقمی دریافت می‌کند. | Not Tested | 06,13 |
| AUTH-01-AC2 | AUTH-01 | 3 | Phase 1 | کاربر جدید پس از تأیید کد به «تکمیل اطلاعات» و کاربر قدیمی به «خانه» هدایت می‌شود. | Not Tested | 06,13 |
| AUTH-01-AC3 | AUTH-01 | 4 | Phase 1 | کد اشتباه پیام «کد نادرست است» و کد منقضی پیام «کد منقضی شده؛ دوباره درخواست کنید» نشان می‌دهد. | Not Tested | 06,13 |
| AUTH-01-AC4 | AUTH-01 | 5 | Phase 1 | پس از ۵ تلاش ناموفق، کد باطل می‌شود و کاربر باید کد جدید بخواهد. | Not Tested | 06,13 |
| AUTH-01-AC5 | AUTH-01 | 6 | Phase 1 | درخواست بیش از ۳ کد در ۱۰ دقیقه برای یک شماره، تا پایان بازه مسدود و در لاگ امنیتی ثبت می‌شود. | Not Tested | 06,13 |
| AUTH-01-AC6 | AUTH-01 | 7 | Phase 1 | شماره با ارقام فارسی یا با پیشوند ۹۸+ به شکل استاندارد ذخیره می‌شود و حساب تکراری نمی‌سازد. | Not Tested | 06,13 |
| AUTH-03-AC1 | AUTH-03 | 8 | Phase 1 | برای هر رضایت، شناسه کاربر، نوع، نسخه متن، زمان و دستگاه ذخیره و در پنل نمایش داده می‌شود. | Not Tested | 06,07,08,09,13,14 |
| AUTH-03-AC2 | AUTH-03 | 9 | Phase 1 | بدون پذیرش قوانین، دکمه ادامه ثبت‌نام غیرفعال است. | Not Tested | 06,07,08,09,13,14 |
| AUTH-03-AC3 | AUTH-03 | 10 | Phase 1 | انتشار نسخه جدید متن قوانین، در ورود بعدی پذیرش مجدد را الزامی می‌کند. | Not Tested | 06,07,08,09,13,14 |
| AUTH-03-AC4 | AUTH-03 | 11 | Phase 1 | بدون رضایت خدمات از راه دور، فرم پذیرش پزشکی باز نمی‌شود. | Not Tested | 06,07,08,09,13,14 |
| ADM-02-AC1 | ADM-02 | 12 | Phase 1 | سوپرادمین کاربر پنل می‌سازد، نقش می‌دهد و غیرفعال می‌کند. | Not Tested | 09,11 |
| ADM-02-AC2 | ADM-02 | 13 | Phase 1 | برای هر نقش، فراخوانی مستقیم API خارج از مجوز پاسخ ۴۰۳ می‌دهد (آزمون خودکار برای همه نقش‌ها). | Not Tested | 09,11 |
| ADM-02-AC3 | ADM-02 | 14 | Phase 1 | منوهای غیرمجاز برای هر نقش نمایش داده نمی‌شوند. | Not Tested | 09,11 |
| ADM-02-AC4 | ADM-02 | 15 | Phase 1 | غیرفعال‌سازی کاربر پنل، نشست‌های فعال او را فوراً باطل می‌کند. | Not Tested | 09,11 |
| SEC-01-AC1 | SEC-01 | 16 | Phase 1 | ورود پنل فقط با رمز صحیح و کد TOTP معتبر ممکن است. | Not Tested | — |
| SEC-01-AC2 | SEC-01 | 17 | Phase 1 | پس از ۵ تلاش ناموفق، حساب به مدت مشخص قفل و رویداد ثبت می‌شود. | Not Tested | — |
| SEC-01-AC3 | SEC-01 | 18 | Phase 1 | نشست پنل پس از ۳۰ دقیقه عدم فعالیت منقضی می‌شود. | Not Tested | — |
| SEC-02-AC1 | SEC-02 | 19 | Phase 1 | پزشک A با شناسه بیمار پزشک B از API پرونده، فرم‌ها، مدارک و گفتگو دسترسی نمی‌گیرد (۴۰۳). | Not Tested | 07,08,09,10,11,13,14 |
| SEC-02-AC2 | SEC-02 | 20 | Phase 1 | نقش‌های پشتیبانی، مالی و محتوا هیچ‌کدام پاسخ فرم پزشکی یا گفتگوی درمانی را دریافت نمی‌کنند. | Not Tested | 07,08,09,10,11,13,14 |
| SEC-02-AC3 | SEC-02 | 21 | Phase 1 | عضو تیم پزشک فقط بیماران همان پزشک را می‌بیند. | Not Tested | 07,08,09,10,11,13,14 |
| SEC-02-AC4 | SEC-02 | 22 | Phase 1 | دسترسی اضطراری بدون ثبت دلیل ممکن نیست و رکورد Audit و اعلان به مسئول حریم خصوصی می‌سازد. | Not Tested | 07,08,09,10,11,13,14 |
| SEC-04-AC1 | SEC-04 | 23 | Phase 1 | مشاهده هر پرونده پزشکی یک رکورد Audit با کاربر، نقش، زمان و IP ایجاد می‌کند. | Not Tested | 09,10,11,13 |
| SEC-04-AC2 | SEC-04 | 24 | Phase 1 | تغییر هر فیلد پرونده یا وضعیت پرداخت، مقدار قبل و بعد را ثبت می‌کند. | Not Tested | 09,10,11,13 |
| SEC-04-AC3 | SEC-04 | 25 | Phase 1 | هیچ نقشی، حتی سوپرادمین، نمی‌تواند رکورد Audit را ویرایش یا حذف کند. | Not Tested | 09,10,11,13 |
| PKG-02-AC1 | PKG-02 | 26 | Phase 1 | ادمین بدون تغییر کد پکیجی با قیمت، مدت، تعداد رژیم و اصلاح، پیام‌رسان، فرم و محتوای اختصاصی می‌سازد. | Not Tested | 03,04,08,09,10,11 |
| PKG-02-AC2 | PKG-02 | 27 | Phase 1 | پکیج بدون پزشک، قیمت یا مدت ذخیره نمی‌شود. | Not Tested | 03,08,09,10,11 |
| PKG-02-AC3 | PKG-02 | 28 | Phase 1 | پزشک فقط پیش‌نویس پکیج خودش را می‌سازد و نمی‌تواند منتشر کند. | Not Tested | 03,08,09,10,11 |
| PKG-02-AC4 | PKG-02 | 29 | Phase 1 | بخش «آنچه دریافت می‌کنید» صفحه خرید دقیقاً با Entitlementهای ذخیره‌شده یکی است. | Not Tested | 03,04,05,08,09,10,11 |
| PKG-03-AC1 | PKG-03 | 30 | Phase 1 | تغییر قیمت پکیج منتشرشده نسخه جدید می‌سازد و فروش‌های جدید روی آن است. | Not Tested | 04,07,08,09,10 |
| PKG-03-AC2 | PKG-03 | 31 | Phase 1 | اشتراک‌های قبلی قیمت، مدت و خدمات نسخه خریداری‌شده را نشان می‌دهند. | Not Tested | 07,08,09,10 |
| PKG-03-AC3 | PKG-03 | 32 | Phase 1 | حذف یا ویرایش نسخه‌ای که حداقل یک فروش دارد ممکن نیست. | Not Tested | 07,08,09,10 |
| PAY-01-AC1 | PAY-01 | 33 | Phase 1 | سفارش با شناسه یکتا، مبلغ قفل‌شده، کارت مقصد و مهلت ۴۸ ساعت ساخته می‌شود. | Not Tested | 03,04,07,08,14 |
| PAY-01-AC2 | PAY-01 | 34 | Phase 1 | سفارش پرداخت‌نشده پس از ۴۸ ساعت «منقضی» و کاربر مطلع می‌شود. | Not Tested | 07,08,14 |
| PAY-01-AC3 | PAY-01 | 35 | Phase 1 | خرید از پزشک تکمیل‌ظرفیت یا پکیج متوقف ممکن نیست و پیام روشن نمایش داده می‌شود. | Not Tested | 02,03,05,07,08,14 |
| PAY-01-AC4 | PAY-01 | 36 | Phase 1 | وجود اشتراک فعال هم‌حوزه، سفارش را به‌عنوان دوره بعدی (در صف) ثبت می‌کند. | Not Tested | 03,04,07,08,14 |
| PAY-03-AC1 | PAY-03 | 37 | Phase 1 | پس از ثبت پیگیری، سفارش «در انتظار تأیید» می‌شود و زمان تقریبی بررسی نمایش داده می‌شود. | Not Tested | 01,04,07 |
| PAY-03-AC2 | PAY-03 | 38 | Phase 1 | ارسال بدون شماره پیگیری و بدون رسید ممکن نیست. | Not Tested | 07 |
| PAY-03-AC3 | PAY-03 | 39 | Phase 1 | شماره پیگیری یا تصویر رسید تکراری در سفارش دیگر، برچسب «احتمال تکرار» در صف مالی ایجاد می‌کند. | Not Tested | 07 |
| PAY-04-AC1 | PAY-04 | 40 | Phase 1 | کاربر مالی رسید و اطلاعات تطبیق را می‌بیند و پرداخت را تأیید یا رد می‌کند. | Not Tested | 04,07,08,11,14 |
| PAY-04-AC2 | PAY-04 | 41 | Phase 1 | تأیید معتبر ظرف ۱ دقیقه اشتراک را فعال و کاربر را مطلع می‌کند. | Not Tested | 07,08,11,14 |
| PAY-04-AC3 | PAY-04 | 42 | Phase 1 | رد پرداخت بدون انتخاب دلیل ممکن نیست؛ دلیل به زبان ساده برای کاربر ارسال می‌شود. | Not Tested | 07,08,11,14 |
| PAY-04-AC4 | PAY-04 | 43 | Phase 1 | پرداخت تأییدشده نمی‌تواند اشتراک دیگری فعال کند؛ تأیید دوباره خطا می‌دهد. | Not Tested | 07,08,11,14 |
| PAY-04-AC5 | PAY-04 | 44 | Phase 1 | دو کاربر مالی هم‌زمان یک پرداخت را تأیید کنند: فقط اولی موفق و دومی پیام «قبلاً بررسی شده» می‌گیرد. | Not Tested | 07,08,11,14 |
| PAY-04-AC6 | PAY-04 | 45 | Phase 1 | نقش‌های غیرمالی به صف پرداخت و تصویر رسید دسترسی ندارند. | Not Tested | 07,08,11,14 |
| PAY-04-AC7 | PAY-04 | 46 | Phase 1 | هر تأیید/رد با کاربر، زمان و وضعیت قبل/بعد در Audit ثبت می‌شود. | Not Tested | 07,08,11,14 |
| PAY-05-AC1 | PAY-05 | 47 | Phase 1 | پرداخت ناقص سفارش را «نیازمند مابه‌التفاوت» با مبلغ باقی‌مانده و مهلت ۴۸ ساعت می‌کند. | Not Tested | 04,07,14 |
| PAY-05-AC2 | PAY-05 | 48 | Phase 1 | پرداخت تکمیلی همان سفارش را کامل و اشتراک را فعال می‌کند. | Not Tested | 07,14 |
| PAY-05-AC3 | PAY-05 | 49 | Phase 1 | پرداخت اضافه، پس از تأیید، رکورد بازپرداخت در انتظار برای مبلغ مازاد می‌سازد. | Not Tested | 07,14 |
| SUB-01-AC1 | SUB-01 | 50 | Phase 1 | تأیید پرداخت اشتراک را با کپی Entitlementهای نسخه پکیج ایجاد می‌کند. | Not Tested | 01,04,07,08,09,10,14 |
| SUB-01-AC2 | SUB-01 | 51 | Phase 1 | تغییر بعدی پکیج هیچ اثری بر اشتراک ساخته‌شده ندارد. | Not Tested | 07,08,09,10,14 |
| SUB-01-AC3 | SUB-01 | 52 | Phase 1 | اجرای دوباره رویداد تأیید (Retry) اشتراک تکراری نمی‌سازد (Idempotent). | Not Tested | 07,08,09,10,14 |
| SUB-02-AC1 | SUB-02 | 53 | Phase 1 | انتشار اولین رژیم تاریخ شروع و پایان دوره درمانی را درست محاسبه می‌کند. | Not Tested | 01,04,07,08,09,10,14 |
| SUB-02-AC2 | SUB-02 | 54 | Phase 1 | اگر پرونده تا روز ۱۴ تکمیل نشود، دوره خودکار شروع و کاربر در روزهای ۱۱ و ۱۳ مطلع می‌شود. | Not Tested | 04,07,08,09,10,14 |
| SUB-02-AC3 | SUB-02 | 55 | Phase 1 | دسترسی آموزش بلافاصله پس از تأیید پرداخت فعال است. | Not Tested | 07,08,09,10,14 |
| SUB-02-AC4 | SUB-02 | 56 | Phase 1 | پس از تاریخ پایان، کار زمان‌بندی‌شده وضعیت را «منقضی» می‌کند حتی اگر کاربر وارد اپ نشود. | Not Tested | 07,08,09,10,14 |
| SUB-05-AC1 | SUB-05 | 57 | Phase 1 | کاربر منقضی رژیم‌ها، پرونده و گفتگوها را می‌بیند. | Not Tested | 01,08,09,10,11,13,14 |
| SUB-05-AC2 | SUB-05 | 58 | Phase 1 | کاربر منقضی نمی‌تواند پیام درمانی جدید بفرستد (هم در اپ و هم با API). | Not Tested | 08,09,10,11,13,14 |
| SUB-05-AC3 | SUB-05 | 59 | Phase 1 | تیم درمان تا ۷۲ ساعت پس از انقضا می‌تواند به پیام‌های قبل از انقضا پاسخ دهد. | Not Tested | 08,09,10,11,13,14 |
| MR-02-AC1 | MR-02 | 60 | Phase 1 | فقط فرم‌های تخصیص‌یافته به پکیج، با پاسخ‌های قبلی پیش‌پرشده، نمایش داده می‌شوند. | Not Tested | 01,08,09 |
| MR-02-AC2 | MR-02 | 61 | Phase 1 | بستن اپ وسط فرم و بازگشت، از آخرین مرحله ذخیره‌شده ادامه می‌دهد. | Not Tested | 08,09 |
| MR-02-AC3 | MR-02 | 62 | Phase 1 | فیلد ضروری خالی با خطای کنار همان فیلد مشخص و ارسال متوقف می‌شود. | Not Tested | 08,09 |
| MR-02-AC4 | MR-02 | 63 | Phase 1 | قطع اینترنت هنگام ذخیره، پیام روشن و دکمه تلاش مجدد نشان می‌دهد و داده واردشده از بین نمی‌رود. | Not Tested | 08,09 |
| MR-03-AC1 | MR-03 | 64 | Phase 1 | تصویر قبل از آپلود فشرده و با نوار پیشرفت ارسال می‌شود. | Not Tested | 09 |
| MR-03-AC2 | MR-03 | 65 | Phase 1 | فایل بیش از ۱۰ مگابایت یا با فرمت غیرمجاز با پیام روشن رد می‌شود. | Not Tested | 09 |
| MR-03-AC3 | MR-03 | 66 | Phase 1 | لینک دانلود فایل فقط برای بیمار و تیم درمان مجاز و فقط برای مدت محدود کار می‌کند. | Not Tested | 09 |
| SAF-01-AC1 | SAF-01 | 67 | Phase 1 | هر پاسخ مثبت غربالگری پرچم روی پرونده و بالای صف پزشک می‌سازد. | Not Tested | 09,10 |
| SAF-01-AC2 | SAF-01 | 68 | Phase 1 | عضو تیم نمی‌تواند برای پرونده پرچم‌دار رژیم منتشر کند؛ فقط خود پزشک. | Not Tested | 09,10 |
| SAF-01-AC3 | SAF-01 | 69 | Phase 1 | ثبت «نیازمند ویزیت حضوری» به ادمین اطلاع می‌دهد و سفارش را برای تبدیل/بازپرداخت علامت می‌زند. | Not Tested | 09,10 |
| NP-03-AC1 | NP-03 | 70 | Phase 1 | پیش از انتشار، نام و شناسه بیمار برای تأیید نمایش داده می‌شود. | Not Tested | 09,10,14 |
| NP-03-AC2 | NP-03 | 71 | Phase 1 | انتشار، اعلان درون‌برنامه و پیامک بدون اطلاعات پزشکی ارسال می‌کند. | Not Tested | 09,10,14 |
| NP-03-AC3 | NP-03 | 72 | Phase 1 | رژیم اصلاحی یک واحد از سهمیه اصلاح کم می‌کند؛ با سهمیه صفر نیاز به تأیید «خارج از سهمیه» دارد. | Not Tested | 09,10,14 |
| NP-03-AC4 | NP-03 | 73 | Phase 1 | نسخه اشتباه با «فراخوانی» از دید بیمار حذف، در Audit ثبت و بیمار مطلع می‌شود. | Not Tested | 09,10,14 |
| MSG-01-AC1 | MSG-01 | 74 | Phase 1 | پیام متنی، تصویر و فایل بین بیمار و تیم درمان ارسال و وضعیت خوانده‌شدن به‌روز می‌شود. | Not Tested | 01,08,10,11,14 |
| MSG-01-AC2 | MSG-01 | 75 | Phase 1 | پیام ارسال‌نشده در اینترنت ضعیف وضعیت «ارسال نشد» و دکمه تلاش مجدد دارد. | Not Tested | 08,10,11,14 |
| MSG-01-AC3 | MSG-01 | 76 | Phase 1 | فقط پزشک تخصیص‌یافته و تیم او گفتگو را می‌بینند (آزمون API). | Not Tested | 08,10,11,14 |
| MSG-01-AC4 | MSG-01 | 77 | Phase 1 | پیام ثابت «این گفتگو جایگزین اورژانس نیست — ۱۱۵» همیشه بالای گفتگو نمایش داده می‌شود. | Not Tested | 08,10,11,14 |
| MSG-05-AC1 | MSG-05 | 78 | Phase 1 | کاربر بدون اشتراک تیکت ثبت می‌کند و پاسخ پشتیبانی را با اعلان دریافت می‌کند. | Not Tested | 07,11,13,14 |
| MSG-05-AC2 | MSG-05 | 79 | Phase 1 | کارشناس پشتیبانی به پرونده پزشکی و گفتگوی درمانی دسترسی ندارد. | Not Tested | 07,11,13,14 |
| EDU-02-AC1 | EDU-02 | 80 | Phase 1 | محتوای رایگان برای همه و محتوای پکیج فقط برای مشترکین همان پکیج باز است. | Not Tested | 01,03,04,07,08,09 |
| EDU-02-AC2 | EDU-02 | 81 | Phase 1 | لینک مستقیم فایل محتوای پولی بدون نشست مجاز کار نمی‌کند. | Not Tested | 03,07,08,09 |
| EDU-02-AC3 | EDU-02 | 82 | Phase 1 | پس از انقضا، دسترسی محتوای پکیج طبق post_expiry_content باز یا قفل می‌شود. | Not Tested | 03,07,08,09 |
| NTF-01-AC1 | NTF-01 | 83 | Phase 1 | رویدادهای کلیدی اعلان درون‌برنامه ایجاد می‌کنند. | Not Tested | 01,07,08,09,10,11,13,14 |
| NTF-01-AC2 | NTF-01 | 84 | Phase 1 | اگر Push ظرف ۵ دقیقه تحویل نشود، رویداد حیاتی با پیامک ارسال می‌شود. | Not Tested | 07,08,09,10,11,13,14 |
| NTF-01-AC3 | NTF-01 | 85 | Phase 1 | متن پیامک و اعلان قفل صفحه هیچ اطلاعات پزشکی (بیماری، دارو، وزن) ندارد. | Not Tested | 07,08,09,10,11,13,14 |
| PLT-02-AC1 | PLT-02 | 86 | Phase 1 | آخرین رژیم و ۵۰ پیام اخیر بدون اینترنت قابل مشاهده‌اند. | Not Tested | 01,07,08,09,10,11,13,14 |
| PLT-02-AC2 | PLT-02 | 87 | Phase 1 | در قطع اتصال، نوار وضعیت فارسی «آفلاین — آخرین به‌روزرسانی …» نمایش داده می‌شود. | Not Tested | 01,02,07,08,09,10,11,13,14 |
| FIN-03-AC1 | FIN-03 | 88 | Phase 1 | ثبت بازپرداخت کامل اشتراک را لغو، سهم منفی ثبت و کاربر را مطلع می‌کند. | Not Tested | 04,07,08,11,14 |
| FIN-03-AC2 | FIN-03 | 89 | Phase 1 | شبا به نام غیر کاربر یا بدون دلیل ثبت نمی‌شود. | Not Tested | 07,08,11,14 |
| ADM-04-AC1 | ADM-04 | 90 | Phase 1 | انتقال بیمار، دسترسی پزشک جدید را فعال و پزشک قبلی را قطع می‌کند. | Not Tested | 05 |
| ADM-04-AC2 | ADM-04 | 91 | Phase 1 | پزشک جدید پیام‌ها و رژیم‌های قبلی را می‌بیند؛ پزشک قبلی دیگر دسترسی ندارد. | Not Tested | — |
| ADM-04-AC3 | ADM-04 | 92 | Phase 1 | فقط نقش‌های عملیات/سوپرادمین گزینه انتقال دارند؛ انتقال بدون رضایت ثبت‌شده ممکن نیست. | Not Tested | — |
| HOME-01-AC1 | HOME-01 | 93 | Phase 1 | برای هر ۹ وضعیت ماتریس (شیت 12) کارت و دکمه اصلی درست نمایش داده می‌شود. | Not Tested | 01,02,05,06,07,08,09,10,11 |
| PLT-09-AC1 | PLT-09 | 94 | Phase 1 | نسخه کمتر از حداقل نسخه مجاز وارد اپ نمی‌شود و صفحه به‌روزرسانی می‌بیند. | Not Tested | 07 |
| PLT-03-AC1 | PLT-03 | 95 | Phase 1 | با قطع دسترسی بین‌الملل در محیط آزمایشی، ورود، خرید، پیام و مشاهده رژیم کار می‌کنند. | Not Tested | — |
| AUTH-01-AC7 | AUTH-01 | 96 | Phase 1 | در خطای سرویس پیامک پیام «ارسال ممکن نشد» با راه تماس نمایش داده و رویداد خطا ثبت می‌شود. | Not Tested | 06,13 |
| AUTH-01-AC8 | AUTH-01 | 97 | Phase 1 | حدس زدن کد با درخواست‌های پشت‌سرهم از IPهای متفاوت با محدودیت نرخ شماره مسدود می‌شود. | Not Tested | 06,13 |
| AUTH-09-AC1 | AUTH-09 | 98 | Phase 1 | پشتیبانی پس از احراز و OTP شماره جدید، شماره حساب را تغییر می‌دهد و همه نشست‌ها باطل می‌شوند. | Not Tested | 13 |
| AUTH-09-AC2 | AUTH-09 | 99 | Phase 1 | شماره متعلق به حساب دیگر رد و به مسیر ادغام (AUTH-10) ارجاع داده می‌شود. | Not Tested | 13 |
| AUTH-09-AC3 | AUTH-09 | 100 | Phase 1 | نقش‌های غیرمجاز گزینه تغییر شماره را نمی‌بینند و API آن ۴۰۳ می‌دهد. | Not Tested | 13 |
| AUTH-11-AC1 | AUTH-11 | 101 | Phase 1 | کاربر مسدود نمی‌تواند سفارش، پیام یا آپلود ثبت کند و پیام تماس با پشتیبانی می‌بیند. | Not Tested | 11,13 |
| AUTH-11-AC2 | AUTH-11 | 102 | Phase 1 | رفع مسدودی همه دسترسی‌ها را بدون از دست رفتن سوابق برمی‌گرداند. | Not Tested | 11,13 |
| PAY-12-AC1 | PAY-12 | 103 | Phase 1 | برگشت تأیید رکورد اصلاحی با دلیل می‌سازد و رکورد اولیه حذف نمی‌شود. | Not Tested | 07,08,14 |
| PAY-12-AC2 | PAY-12 | 104 | Phase 1 | اشتراک بدون خدمت لغو و اشتراک دارای خدمت تعلیق و به سوپرادمین ارجاع می‌شود. | Not Tested | 07,08,14 |
| PAY-12-AC3 | PAY-12 | 105 | Phase 1 | برگشت پرداخت دارای خدمت بدون تأیید سوپرادمین انجام نمی‌شود. | Not Tested | 07,08,14 |
| PAY-12-AC4 | PAY-12 | 106 | Phase 1 | برگشت دوباره همان پرداخت رد می‌شود. | Not Tested | 07,08,14 |
| PAY-04-AC8 | PAY-04 | 107 | Phase 1 | رسید ویرایش‌شده یا جعلی که در صورت‌حساب نیست رد و در سوابق کاربر علامت‌گذاری می‌شود. | Not Tested | 07,08,11,14 |
| PAY-05-AC4 | PAY-05 | 108 | Phase 1 | پرداخت سفارش منقضی با بازگشایی کنترل‌شده و قیمت قفل‌شده تأیید می‌شود. | Not Tested | 07,14 |
| PAY-05-AC5 | PAY-05 | 109 | Phase 1 | پرداخت ثبت‌شده برای سفارش اشتباه بدون حذف سوابق به سفارش درست همان کاربر منتقل می‌شود. | Not Tested | 07,14 |
| SUB-10-AC1 | SUB-10 | 110 | Phase 1 | اشتراک تعلیق‌شده پیام درمانی جدید نمی‌پذیرد و در صف رژیم نمی‌آید؛ سوابق قابل مشاهده‌اند. | Not Tested | 07,08,09,10,11,13 |
| SUB-10-AC2 | SUB-10 | 111 | Phase 1 | رفع تعلیق وضعیت را برمی‌گرداند و تمدید اختیاری برابر مدت تعلیق ثبت می‌شود. | Not Tested | 07,08,09,10,11,13 |
| SUB-11-AC1 | SUB-11 | 112 | Phase 1 | پیش از اجرا تعداد اشتراک‌های اثرپذیر نمایش داده و پس از تأیید همه یک بار تمدید می‌شوند. | Not Tested | 08 |
| SUB-11-AC2 | SUB-11 | 113 | Phase 1 | اجرای دوباره همان دستور تمدید گروهی رد می‌شود. | Not Tested | 08 |
| FIN-03-AC3 | FIN-03 | 114 | Phase 1 | بازپرداخت جزئی با مبلغ کمتر از سفارش و اثر انتخابی بر اشتراک ثبت می‌شود. | Not Tested | 07,08,11,14 |
| PKG-02-AC5 | PKG-02 | 115 | Phase 1 | پکیج با تنظیمات متناقض (SLA بدون پیام‌رسان، دارویی با پزشک فاقد صلاحیت، مدت صفر) ذخیره نمی‌شود. | Not Tested | 03,04,08,09,10,11 |
| PKG-02-AC6 | PKG-02 | 116 | Phase 1 | تکثیر پکیج یک پیش‌نویس جدید با همه تنظیمات می‌سازد. | Not Tested | 03,08,09,10,11 |
| MED-01-AC1 | MED-01 | 117 | Phase 1 | ویدیو پس از آپلود در حداقل دو کیفیت (۳۶۰p و ۷۲۰p) با کاور و مدت آماده می‌شود. | Not Tested | — |
| MED-01-AC2 | MED-01 | 118 | Phase 1 | آپلود ویدیوی بزرگ پس از قطع اتصال از همان نقطه ادامه می‌یابد. | Not Tested | — |
| MED-01-AC3 | MED-01 | 119 | Phase 1 | پردازش ناموفق علت و دکمه تلاش مجدد دارد؛ جلسه با رسانه پردازش‌نشده منتشر نمی‌شود. | Not Tested | — |
| MED-02-AC1 | MED-02 | 120 | Phase 1 | درخواست پخش بدون توکن معتبر یا با توکن کاربر دیگر رد می‌شود. | Not Tested | — |
| MED-02-AC2 | MED-02 | 121 | Phase 1 | توکن منقضی حین پخش با درخواست خودکار توکن جدید ادامه می‌یابد (اگر دسترسی هنوز معتبر است). | Not Tested | — |
| EDU-03-AC1 | EDU-03 | 122 | Phase 1 | پخش/توقف، جابه‌جایی، زمان سپری و باقی‌مانده، تمام‌صفحه و سرعت پخش کار می‌کنند. | Not Tested | — |
| EDU-03-AC2 | EDU-03 | 123 | Phase 1 | در قطع اینترنت پخش متوقف و پس از اتصال از همان نقطه ادامه می‌یابد. | Not Tested | — |
| EDU-03-AC3 | EDU-03 | 124 | Phase 1 | خطای پخش پیام فارسی و دکمه تلاش مجدد دارد و رویداد playback_error ثبت می‌شود. | Not Tested | — |
| EDU-03-AC4 | EDU-03 | 125 | Phase 1 | انقضای دسترسی حین پخش، جلسه جاری را تا پایان اعتبار لینک ادامه می‌دهد و جلسه بعدی قفل است. | Not Tested | — |
| PLT-10-AC1 | PLT-10 | 126 | Phase 1 | انتشار معیوب در Staging با یک اقدام به نسخه قبل برمی‌گردد. | Not Tested | 07 |
| PLT-10-AC2 | PLT-10 | 127 | Phase 1 | محیط Staging هیچ داده واقعی بیمار ندارد. | Not Tested | 07 |
| PLT-11-AC1 | PLT-11 | 128 | Phase 1 | اجرای دوباره یک کار با همان کلید اثر تکراری ندارد. | Not Tested | 08,14 |
| PLT-11-AC2 | PLT-11 | 129 | Phase 1 | کار ناموفق ۳ بار تلاش مجدد و سپس در فهرست خطا با علت ثبت می‌شود. | Not Tested | 08,14 |
| NTF-01-AC4 | NTF-01 | 130 | Phase 1 | تکرار رویداد (Retry) اعلان تکراری به کاربر ارسال نمی‌کند. | Not Tested | 07,08,09,10,11,13,14 |
| MSG-01-AC5 | MSG-01 | 131 | Phase 1 | ارسال مجدد پس از قطع اتصال پیام تکراری در گفتگو نمی‌سازد. | Not Tested | 08,10,11,14 |
| MSG-01-AC6 | MSG-01 | 132 | Phase 1 | پیام خارج از ساعات پاسخگویی پاسخ خودکار با زمان پاسخ بعدی می‌گیرد. | Not Tested | 08,10,11,14 |
| SEC-02-AC5 | SEC-02 | 133 | Phase 1 | تغییر شناسه بیمار در URL یا API (IDOR) برای همه منابع پزشکی ۴۰۳ می‌دهد. | Not Tested | 07,08,09,10,11,13,14 |
| NP-03-AC5 | NP-03 | 134 | Phase 1 | انتشار رژیم برای بیماری که در دامنه پزشک نیست از API رد می‌شود. | Not Tested | 09,10,14 |
| PLT-09-AC2 | PLT-09 | 135 | Phase 1 | در حالت تعمیرات کاربران پیام زمان بازگشت می‌بینند و پنل برای سوپرادمین باز است. | Not Tested | 07 |
| PLT-09-AC3 | PLT-09 | 136 | Phase 1 | خاموش کردن یک Feature Flag قابلیت را بدون انتشار نسخه جدید پنهان می‌کند. | Not Tested | 07 |

## Edge cases and non-functional requirements

| EC | Sheet 15 row | Scenario | Expected behavior | Feature | Risk | Workbook result |
| --- | --- | --- | --- | --- | --- | --- |
| EC-01 | 4 | اینترنت کاربر هنگام ثبت رسید قطع شود | پیش‌نویس فرم پرداخت حفظ می‌شود؛ پس از اتصال کاربر همان سفارش را می‌بیند و ارسال تکرار نمی‌شود. | PAY-03, PLT-02 | H | Not Tested |
| EC-02 | 5 | کاربر دو بار پرداخت کند | پرداخت دوم با «احتمال تکرار» به صف می‌رود؛ پس از تطبیق، مازاد بازپرداخت یا به سفارش بعدی منتقل می‌شود. | PAY-03, PAY-05, FIN-03 | H | Not Tested |
| EC-03 | 6 | پرداخت تأیید شود اما اشتراک فعال نشود | کار فعال‌سازی با تلاش مجدد اجرا می‌شود؛ شکست نهایی در فهرست خطا و هشدار به فنی؛ کاربر وضعیت «در حال فعال‌سازی» می‌بیند. | SUB-01, PLT-11 | H | Not Tested |
| EC-04 | 7 | ادمین اشتباهاً پرداخت را تأیید کند | برگشت تأیید با دلیل؛ اشتراک لغو/تعلیق؛ Ledger اصلاح؛ اطلاع به کاربر. | PAY-12, SUB-10 | H | Not Tested |
| EC-05 | 8 | پزشک به‌موقع رژیم را تحویل ندهد | فاز ۱: روزهای انتظار در صف و پیگیری دستی؛ فاز ۲: هشدار و تشدید خودکار؛ تمدید جبرانی. | NP-01, ADM-09, SUB-06 | H | Not Tested |
| EC-06 | 9 | پزشک از مجموعه خارج شود | توقف فروش، تعیین تکلیف هر اشتراک (ادامه/انتقال/بازپرداخت)، اطلاع ظرف ۴۸ ساعت، قطع دسترسی در تاریخ پایان، حفظ سوابق. | PKG-04, ADM-04, FIN-03, ADM-02, DOCM-07 | H | Not Tested |
| EC-07 | 10 | کاربر پزشک خود را تغییر دهد | انتقال با رضایت؛ پرونده و پیام‌ها به پزشک جدید؛ قطع دسترسی پزشک قبلی؛ مانده دوره طبق قاعده. | ADM-04, DOC-05 | M | Not Tested |
| EC-08 | 11 | برنامه غذایی برای بیمار اشتباه منتشر شود | فراخوانی فوری نسخه، اطلاع به هر دو بیمار در صورت مشاهده، ثبت رخداد ایمنی، بررسی علت. | NP-03, SAF-06, SEC-04 | H | Not Tested |
| EC-09 | 12 | اشتراک هنگام مشاهده ویدیو منقضی شود | جلسه جاری تا پایان اعتبار لینک ادامه دارد؛ جلسه بعدی قفل با دکمه تمدید. | EDU-03, MED-02, SUB-05 | L | Not Tested |
| EC-10 | 13 | فایل ویدیو پردازش نشود | وضعیت «ناموفق» با علت؛ تلاش مجدد؛ جلسه قابل انتشار نیست. | MED-01 | M | Not Tested |
| EC-11 | 14 | کاربر هنگام تکمیل فرم از اپ خارج شود | ذخیره خودکار هر مرحله؛ ادامه از همان مرحله. | MR-02 | M | Not Tested |
| EC-12 | 15 | فایل پزشکی ناقص یا نامعتبر باشد | فایل نامعتبر رد؛ فایل ناخوانا با درخواست تکمیل پزشک جایگزین می‌شود. | MR-03, MR-04, PLT-05 | M | Not Tested |
| EC-13 | 16 | شماره موبایل کاربر تغییر کند | تغییر با احراز پشتیبانی و OTP شماره جدید؛ باطل شدن نشست‌ها. | AUTH-09 | H | Not Tested |
| EC-14 | 17 | دو پرونده برای یک بیمار ایجاد شود | فاز ۱: جلوگیری با شماره یکتا و انتقال دستی توسط فنی؛ فاز ۲: ادغام کنترل‌شده. | AUTH-10 | H | Not Tested |
| EC-15 | 18 | دسترسی عضو تیم درمان لغو شود | غیرفعال‌سازی فوری نشست‌ها و دسترسی؛ گفتگوهای تخصیص‌یافته به پزشک برمی‌گردند. | DOCM-05, ADM-02 | H | Not Tested |
| EC-16 | 19 | کاربر درخواست حذف اطلاعات بدهد | فاز ۱: تیکت و فرایند دستی طبق OD-19؛ فاز ۲: SEC-06. | SEC-06, MSG-05 | H | Not Tested |
| EC-17 | 20 | پیام درمانی ارسال نشود | وضعیت «ارسال نشد» و تلاش مجدد بدون تکرار. | MSG-01 | M | Not Tested |
| EC-18 | 21 | اعلان چند بار ارسال شود | کلید یکتای رویداد مانع ارسال تکراری است. | NTF-01, PLT-11 | M | Not Tested |
| EC-19 | 22 | پکیج بعد از فروش تغییر کند | نسخه جدید؛ اشتراک‌های قبلی روی نسخه خود. | PKG-03, SUB-01 | H | Not Tested |
| EC-20 | 23 | کاربر درخواست بازپرداخت کند | تیکت ← بررسی طبق سیاست ← ثبت بازپرداخت کامل/جزئی ← اثر بر اشتراک. | MSG-05, FIN-03 | H | Not Tested |
| EC-21 | 24 | سرویس پیامک قطع شود | پیام خطا و راه تماس؛ اعلان‌ها در صف تلاش مجدد؛ فاز ۲ سرویس‌دهنده دوم. | AUTH-01, NTF-01, PLT-11 | H | Not Tested |
| EC-22 | 25 | سرویس ذخیره‌سازی یا پخش ویدیو از دسترس خارج شود | پیام خطای پخش با تلاش مجدد؛ بنر اطلاعیه؛ بقیه اپ کار می‌کند. | MED-01, EDU-03, PLT-09 | M | Not Tested |
| EC-23 | 26 | نسخه جدید اپ با نسخه قبلی ناسازگار باشد | API نسخه‌دار؛ حداقل نسخه مجاز؛ صفحه به‌روزرسانی. | PLT-09, PLT-10 | H | Not Tested |
| EC-24 | 27 | بخشی از داده نیازمند بازیابی از پشتیبان باشد | بازیابی در محیط جدا، تطبیق و انتقال کنترل‌شده با Audit. | SEC-07, PLT-10 | H | Not Tested |
| EC-25 | 28 | کاربر پس از پایان مهلت پرداخت کند | بازگشایی کنترل‌شده سفارش با قیمت قفل‌شده. | PAY-05 | M | Not Tested |
| EC-26 | 29 | رسید جعلی یا ویرایش‌شده | رد پس از عدم مشاهده در حساب؛ تکرار → مسدودسازی. | PAY-04, AUTH-11 | H | Not Tested |
| EC-27 | 30 | سقف دریافت حساب مقصد پر شود | هشدار پیش از سقف؛ توقف کارت‌به‌کارت و نمایش روش مجاز جایگزین. | FIN-08, FIN-02 | H | Not Tested |
| EC-28 | 31 | بیمار علائم اورژانسی در پیام بنویسد | پیام ثابت ۱۱۵ (فاز ۱)، تشخیص کلمه و پرچم فوری (فاز ۲). | MSG-01, SAF-02 | H | Not Tested |
| EC-29 | 32 | پرونده پرچم‌دار توسط عضو تیم منتشر شود | سیستم مانع می‌شود؛ فقط پزشک. | SAF-01, NP-03 | H | Not Tested |
| EC-30 | 33 | سن کاربر زیر ۱۸ با تاریخ تولد نادرست ثبت شده باشد | پزشک در بررسی پرونده می‌تواند سن را اصلاح و مسیر SAF-03 را فعال کند. | SAF-03, MR-04 | M | Not Tested |
| EC-31 | 34 | قطعی اینترنت بین‌الملل یا سراسری | شبکه داخلی کار می‌کند؛ بنر وضعیت؛ پس از قطعی گسترده تمدید گروهی. | PLT-03, PLT-09, SUB-11 | H | Not Tested |
| EC-32 | 35 | کاربر هم‌زمان دو پکیج در یک حوزه بخرد | سفارش دوم به‌عنوان دوره بعدی ثبت می‌شود. | PAY-01, SUB-01 | M | Not Tested |
| EC-33 | 36 | پزشک اطلاعات پرونده را اشتباه اصلاح کند | مقدار قبلی در Audit؛ اصلاح مجدد با دلیل. | MR-01, SEC-04 | M | Not Tested |
| EC-34 | 37 | کاربر رفتار توهین‌آمیز با تیم داشته باشد | گزارش پیام (فاز ۲)، هشدار، مسدودسازی با دلیل. | MSG-01, AUTH-11 | M | Not Tested |
| EC-35 | 38 | ادمین عملیات گروهی را دو بار اجرا کند | کلید یکتای عملیات مانع اجرای دوم است. | SUB-11, PLT-11 | H | Not Tested |
| EC-36 | 39 | کاربر از دو دستگاه هم‌زمان فرم را ویرایش کند | آخرین ذخیره با هشدار تعارض؛ هیچ داده‌ای بی‌صدا از دست نمی‌رود. | MR-02 | L | Not Tested |
| EC-37 | 40 | تغییر درصد قرارداد پزشک در میانه ماه | فروش‌های قبل از تاریخ اثر با درصد قبلی. | FIN-05 | M | Not Tested |
| EC-38 | 41 | فضای ذخیره‌سازی رو به اتمام | هشدار پایش در ۸۰٪؛ پاک‌سازی فایل‌های بلااستفاده. | PLT-07, PLT-05 | M | Not Tested |
| EC-39 | 42 | پرداخت کمتر از مبلغ سفارش | درخواست مابه‌التفاوت با مهلت ۴۸ ساعت؛ سپس تکمیل یا بازپرداخت. | PAY-05 | M | Not Tested |
| EC-40 | 43 | پرداخت بیشتر از مبلغ سفارش | تأیید سفارش و ثبت بازپرداخت مازاد در انتظار. | PAY-05, FIN-03 | M | Not Tested |
| EC-41 | 44 | واریز به حساب غیرفعال یا اشتباه | اگر به حساب هیل‌فیت رسیده پذیرفته؛ وگرنه رد با راهنما. | PAY-05 | M | Not Tested |
| EC-42 | 45 | تأیید هم‌زمان یک پرداخت توسط دو کاربر مالی | فقط اولین تأیید موفق است؛ قفل وضعیت. | PAY-04 | H | Not Tested |
| EC-43 | 46 | عدم پرداخت تا پایان مهلت | سفارش منقضی؛ یادآوری ۲۴ ساعته پیش از انقضا. | PAY-01, NTF-02 | L | Not Tested |

| NFR | Sheet 16 row | Requirement | Metric | Gate | Workbook status | Verification |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-01 | 4 | بارگذاری صفحه اول PWA روی 3G | کمتر از ۴ ثانیه بار اول، کمتر از ۲ ثانیه با کش | Yes | Not Verified | آزمون روی دستگاه رده پایین و شبکه شبیه‌سازی‌شده |
| NFR-02 | 5 | زمان پاسخ API | p95 کمتر از ۸۰۰ میلی‌ثانیه برای عملیات عادی | Yes | Not Verified | آزمون بار |
| NFR-03 | 6 | Uptime ماهانه | حداقل ۹۹.۵٪ در MVP | No | Not Verified | پایش |
| NFR-04 | 7 | کارکرد روی شبکه داخلی در قطع اینترنت بین‌الملل | ورود، خرید، پیام، رژیم و پخش کار می‌کنند | Yes | Not Verified | آزمون قطع دسترسی خارجی در Staging |
| NFR-05 | 8 | RPO / RTO | RPO ≤ ۲۴ ساعت، RTO ≤ ۸ ساعت | Yes | Not Verified | آزمون بازیابی کامل پیش از انتشار و ماهانه |
| NFR-06 | 9 | حجم و رفتار در شبکه ضعیف | تصاویر فشرده، آپلود با تلاش مجدد، صف پیام، ویدیو ۳۶۰p | Yes | Not Verified | آزمون 3G |
| NFR-07 | 10 | هزینه و کیفیت پخش | پایش پهنای باند ماهانه؛ نرخ خطای پخش کمتر از ۲٪ | No | Not Verified | گزارش RPT-05 و صورت‌حساب سرویس |
| NFR-08 | 11 | API بدون حالت و صف برای کارهای پس‌زمینه | افزایش ظرفیت افقی بدون تغییر کد | No | Not Verified | بازبینی معماری |
| NFR-09 | 12 | RTL، اعداد فارسی، شمسی، تومان | همه صفحات؛ ذخیره UTC و عدد صحیح | Yes | Not Verified | بازبینی UI |
| NFR-10 | 13 | پایه WCAG 2.1 AA | کنتراست، هدف لمسی ۴۴px، برچسب صفحه‌خوان، بزرگ‌نمایی فونت | Yes | Not Verified | چک‌لیست دسترس‌پذیری |
| NFR-11 | 14 | فیلتر، مرتب‌سازی، صفحه‌بندی، جست‌وجوی فارسی با نرمال‌سازی ی/ک | همه فهرست‌های پنل | No | Not Verified | بازبینی UI |
| NFR-12 | 15 | پلتفرم‌های هدف | اندروید ۸+، Safari iOS (PWA)، Chrome/Edge/Firefox دسکتاپ برای پنل | Yes | Not Verified | ماتریس آزمون دستگاه |
| NFR-13 | 16 | TLS و رمزنگاری در حالت ذخیره | TLS 1.2+؛ پایگاه داده، فایل‌ها و پشتیبان رمزنگاری‌شده | Yes | Not Verified | بازبینی پیکربندی |
| NFR-14 | 17 | امنیت API و ورودی | اعتبارسنجی همه ورودی‌ها، محدودیت نرخ، مرجع OWASP ASVS سطح ۲ | Yes | Not Verified | آزمون نفوذ و بازبینی کد |
| NFR-15 | 18 | مدیریت اسرار و لاگ | کلیدها در مخزن اسرار؛ بدون داده پزشکی یا توکن در لاگ | Yes | Not Verified | بازبینی لاگ‌ها |
| NFR-16 | 19 | مدیریت رخداد | Runbook کشف، مهار، اطلاع‌رسانی، درس‌آموزی | Yes | Not Verified | تمرین روی میز (Tabletop) |
| NFR-17 | 20 | آزمون امنیت پیش از انتشار | تست نفوذ پایه؛ رفع همه موارد بحرانی و بالا | Yes | Not Verified | گزارش تست نفوذ |
| NFR-18 | 21 | عدم ارسال داده سلامت به ثالث | هیچ SDK تحلیلی/تبلیغاتی داده سلامت دریافت نمی‌کند | Yes | Not Verified | بازبینی SDKها و ترافیک شبکه |
| NFR-19 | 22 | API نسخه‌دار و حداقل نسخه اپ | نسخه قدیمی ناسازگار با صفحه به‌روزرسانی متوقف می‌شود | Yes | Not Verified | آزمون انتشار |
| NFR-20 | 23 | عملیات حساس بدون اثر تکراری | فعال‌سازی اشتراک، تأیید پرداخت، تمدید گروهی، اعلان | Yes | Not Verified | آزمون تکرار درخواست |
| NFR-21 | 24 | لاگ ساختاریافته و هشدار | هشدار خطای سرور ظرف ۵ دقیقه | Yes | Not Verified | آزمون هشدار |
| NFR-22 | 25 | Dev/Staging/Prod جدا و داده آزمایشی غیرحساس | بدون داده واقعی بیمار در محیط غیرتولید | Yes | Not Verified | بازبینی |
| NFR-23 | 26 | بازگشت نسخه | بازگشت انتشار معیوب کمتر از ۳۰ دقیقه | Yes | Not Verified | آزمون در Staging |
| NFR-24 | 27 | مهاجرت پایگاه داده | مهاجرت‌های نسخه‌دار، قابل اجرا روی پشتیبان | No | Not Verified | آزمون |
| NFR-25 | 28 | سیاست نگهداری و حذف | دوره‌ها طبق OD-19؛ حذف خودکار پس از دوره | No | Not Verified | بازبینی حقوقی |
| NFR-26 | 29 | پاک‌سازی و هشدار ظرفیت | هشدار ۸۰٪؛ حذف فایل‌های بلااستفاده پس از ۳۰ روز | No | Not Verified | پایش |
| NFR-27 | 30 | پوشش آزمون خودکار منطق حساس | پرداخت، اشتراک، Entitlement، دسترسی | Yes | Not Verified | گزارش CI |
| NFR-28 | 31 | معماری ماژولار با مرزهای دامنه | Identity, Catalog, Commerce, Care, Content, Media, Messaging, Notification, Admin | No | Not Verified | بازبینی معماری در فاز ۰ |
| NFR-29 | 32 | مدیریت خطا و تایم‌اوت | هر سرویس خارجی تایم‌اوت، تلاش مجدد و پیام خطای کاربرپسند دارد | Yes | Not Verified | آزمون خرابی سرویس |
| NFR-30 | 33 | رمزنگاری کش دستگاه | پاک شدن با خروج | Yes | Not Verified | آزمون |

## Coverage matrix index

| CV | Sheet 13 row | Capability | Feature | Phase | Status | Validation |
| --- | --- | --- | --- | --- | --- | --- |
| CV-001 | 4 | ثبت‌نام و ورود با OTP | AUTH-01 | Phase 1 | Covered | Not Validated |
| CV-002 | 5 | ارسال مجدد کد و محدودیت درخواست | AUTH-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-003 | 6 | خطای سرویس پیامک و مسیر جایگزین | AUTH-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-004 | 7 | بازیابی حساب و تغییر شماره موبایل | AUTH-09 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-005 | 8 | مدیریت دستگاه‌ها و خروج از همه دستگاه‌ها | AUTH-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-006 | 9 | تکمیل اطلاعات اولیه و هدف | AUTH-02 | Phase 1 | Covered | Not Validated |
| CV-007 | 10 | مدیریت پروفایل | AUTH-04 | Phase 1 | Covered | Not Validated |
| CV-008 | 11 | حساب تکراری و ادغام کنترل‌شده | AUTH-10 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-009 | 12 | مسدودسازی و تعلیق حساب | AUTH-11 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-010 | 13 | رضایت‌نامه‌ها و نسخه‌بندی قوانین | AUTH-03 | Phase 1 | Covered | Not Validated |
| CV-011 | 14 | پس‌گرفتن رضایت بازاریابی و لغو عضویت | AUTH-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-012 | 15 | درخواست حذف حساب | SEC-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-013 | 16 | دریافت نسخه اطلاعات | SEC-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-014 | 17 | کاربران زیر سن قانونی | SAF-03 | Phase 1 | Covered | Not Validated |
| CV-015 | 18 | حساب خانواده | AUTH-07 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-016 | 19 | پیش‌ثبت‌نام پیش از انتشار | AUTH-08 | Phase 1 | Requires Decision | Not Validated |
| CV-017 | 20 | معرفی خدمات و پرسش‌های متداول | EDU-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-018 | 21 | راهنمای شروع و آموزش استفاده از اپ | EDU-01 | Phase 1 | Manual process by design | Not Validated |
| CV-019 | 22 | دسترسی رایگان بدون خرید | EDU-02 | Phase 1 | Covered | Not Validated |
| CV-020 | 23 | مسیر کاربر بدون پزشک/اشتراک و اقدام بعدی | HOME-01 | Phase 1 | Covered | Not Validated |
| CV-021 | 24 | وضعیت‌های خالی، بارگذاری و خطا | HOME-02 | Phase 1 | Covered | Not Validated |
| CV-022 | 25 | ادامه فرایند نیمه‌تمام | MR-02 | Phase 1 | Covered | Not Validated |
| CV-023 | 26 | سنجش رایگان و تبدیل به مشتری | ONB-02 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-024 | 27 | فهرست و پروفایل پزشک | DOC-01 | Phase 1 | Covered | Not Validated |
| CV-025 | 28 | حساب، پروفایل و انتشار پزشک | DOCM-01 | Phase 1 | Covered | Not Validated |
| CV-026 | 29 | اعتبارسنجی مدارک و صلاحیت | DOCM-02 | Phase 1 | Covered | Not Validated |
| CV-027 | 30 | انتخاب پزشک یا درخواست راهنمایی | DOC-03 | Phase 1 | Covered | Not Validated |
| CV-028 | 31 | ارجاع دستی | ADM-04 | Phase 1 | Covered | Not Validated |
| CV-029 | 32 | ارجاع هوشمند | DOC-06 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-030 | 33 | ظرفیت، توقف پذیرش | DOCM-04 | Phase 1 | Covered | Not Validated |
| CV-031 | 34 | فهرست انتظار | DOC-04 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-032 | 35 | ساعات کاری، تعطیلات و مرخصی | DOCM-03 | Phase 1 | Covered | Not Validated |
| CV-033 | 36 | تعیین جانشین | DOCM-08 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-034 | 37 | مدیریت اعضای تیم و پروفایل دسترسی | DOCM-05 | Phase 1 | Requires Decision | Not Validated |
| CV-035 | 38 | تخصیص بیمار، رژیم و گفتگو به اعضای تیم | NP-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-036 | 39 | تغییر پزشک | ADM-04 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-037 | 40 | خروج پزشک، قطع دسترسی، حفظ سوابق | DOCM-07 | Phase 2 | Manual process by design | Not Validated |
| CV-038 | 41 | مدیریت عملکرد پزشکان | RPT-03 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-039 | 42 | چند پکیج برای هر پزشک با قیمت، مدت و خدمات | PKG-02 | Phase 1 | Covered | Not Validated |
| CV-040 | 43 | تکثیر و پیش‌نمایش پکیج | PKG-02 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-041 | 44 | اعتبارسنجی و جلوگیری از تنظیمات متناقض | PKG-02 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-042 | 45 | نسخه‌بندی و ثبت تعهدات هنگام خرید | PKG-03 | Phase 1 | Covered | Not Validated |
| CV-043 | 46 | انتشار، توقف فروش و ظرفیت | PKG-04 | Phase 1 | Covered | Not Validated |
| CV-044 | 47 | تمایز مجوز نقش، Entitlement، Feature Flag، وضعیت اشتراک و تنظیم پزشک | ADM-02 | Phase 1 | Covered | Not Validated |
| CV-045 | 48 | فعال‌سازی فقط پس از تأیید معتبر پرداخت | SUB-01 | Phase 1 | Covered | Not Validated |
| CV-046 | 49 | شروع و پایان اعتبار | SUB-02 | Phase 1 | Covered | Not Validated |
| CV-047 | 50 | تمدید و تمدید زودهنگام | SUB-04 | Phase 1 | Covered | Not Validated |
| CV-048 | 51 | تمدید جبرانی تکی | SUB-06 | Phase 1 | Covered | Not Validated |
| CV-049 | 52 | تمدید جبرانی گروهی | SUB-11 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-050 | 53 | تعلیق و لغو اشتراک | SUB-10 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-051 | 54 | توقف موقت توسط کاربر | SUB-06 | Phase 1 | Deferred to planned phase | Not Validated |
| CV-052 | 55 | تغییر پکیج | SUB-07 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-053 | 56 | اشتراک‌های هم‌زمان | SUB-08 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-054 | 57 | خدمات استفاده‌نشده | SUB-04 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-055 | 58 | دسترسی پس از انقضا | SUB-05 | Phase 1 | Covered | Not Validated |
| CV-056 | 59 | تاریخچه اشتراک‌ها | SUB-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-057 | 60 | ثبت سفارش، شناسه یکتا، قفل مبلغ، مهلت | PAY-01 | Phase 1 | Covered | Not Validated |
| CV-058 | 61 | نمایش و کپی اطلاعات پرداخت | PAY-02 | Phase 1 | Covered | Not Validated |
| CV-059 | 62 | ثبت رسید و شماره پیگیری | PAY-03 | Phase 1 | Covered | Not Validated |
| CV-060 | 63 | بررسی معتبر تراکنش و تأیید/رد | PAY-04 | Phase 1 | Covered | Not Validated |
| CV-061 | 64 | پرداخت/رسید تکراری | PAY-03 | Phase 1 | Covered | Not Validated |
| CV-062 | 65 | مبلغ کمتر یا بیشتر | PAY-05 | Phase 1 | Covered | Not Validated |
| CV-063 | 66 | پرداخت پس از مهلت و برای سفارش اشتباه | PAY-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-064 | 67 | برگشت تأیید اشتباه | PAY-12 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-065 | 68 | انطباق حساب مقصد با مقررات بانکی | FIN-02 | Phase 1 | Requires Decision | Not Validated |
| CV-066 | 69 | لغو سفارش | PAY-06 | Phase 1 | Covered | Not Validated |
| CV-067 | 70 | تاریخچه تراکنش‌ها | PAY-11 | Phase 1 | Covered | Not Validated |
| CV-068 | 71 | فهرست و خروجی تراکنش‌ها | FIN-01 | Phase 1 | Covered | Not Validated |
| CV-069 | 72 | بازپرداخت کامل و جزئی | FIN-03 | Phase 1 | Covered | Not Validated |
| CV-070 | 73 | اصلاحیه مالی | FIN-09 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-071 | 74 | ثبت سهم پزشک و تغییر قرارداد | FIN-05 | Phase 1 | Covered | Not Validated |
| CV-072 | 75 | تسویه پزشکان | FIN-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-073 | 76 | گزارش مالی و فروش | RPT-02 | Phase 1 | Covered | Not Validated |
| CV-074 | 77 | رسید و فاکتور | PAY-08 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-075 | 78 | کد تخفیف و کمپین | PKG-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-076 | 79 | درگاه آنلاین | PAY-07 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-077 | 80 | پرداخت کاربران خارج از کشور از مسیر مجاز | PAY-10 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-078 | 81 | تطبیق خودکار تراکنش‌ها | FIN-07 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-079 | 82 | پرونده یکپارچه با اطلاعات پایه، پزشکی، دارو، حساسیت، جراحی، رژیم، عادات، خواب، فعالیت، اهداف | MR-01 | Phase 1 | Covered | Not Validated |
| CV-080 | 83 | فرم‌ساز، انواع فیلد، ضروری/اختیاری، نسخه‌بندی، تخصیص | MR-05 | Phase 1 | Covered | Not Validated |
| CV-081 | 84 | اعتبارسنجی فیلد و پیش‌نمایش فرم | MR-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-082 | 85 | منطق شرطی | MR-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-083 | 86 | ذخیره خودکار و تکمیل مرحله‌ای | MR-02 | Phase 1 | Covered | Not Validated |
| CV-084 | 87 | بررسی، تأیید و درخواست اطلاعات تکمیلی | MR-04 | Phase 1 | Covered | Not Validated |
| CV-085 | 88 | اصلاح اطلاعات با منشأ و تاریخچه | MR-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-086 | 89 | یادداشت بالینی محرمانه | MR-08 | Phase 1 | Covered | Not Validated |
| CV-087 | 90 | آپلود آزمایش، آنالیز بدن، مدارک با دسته و تاریخ | MR-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-088 | 91 | پرونده تکراری | AUTH-10 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-089 | 92 | دسترسی محدود به پرونده | SEC-02 | Phase 1 | Covered | Not Validated |
| CV-090 | 93 | خلاصه پرونده | MR-09 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-091 | 94 | اتصال پرونده حضوری و آنلاین | MR-10 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-092 | 95 | صف، اولویت، مشاهده پرونده | NP-01 | Phase 1 | Covered | Not Validated |
| CV-093 | 96 | تخصیص مسئول تهیه | NP-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-094 | 97 | آپلود، پیش‌نویس، بررسی و تأیید | NP-02 | Phase 1 | Covered | Not Validated |
| CV-095 | 98 | انتشار برای بیمار صحیح و فراخوانی نسخه اشتباه | NP-03 | Phase 1 | Covered | Not Validated |
| CV-096 | 99 | مشاهده، دانلود، بزرگ‌نمایی، توضیحات، تاریخ صدور/اعتبار، سوابق | NP-04 | Phase 1 | Covered | Not Validated |
| CV-097 | 100 | درخواست اصلاح و محدودیت تعداد | NP-05 | Phase 1 | Covered | Not Validated |
| CV-098 | 101 | زمان تعهد تحویل، هشدار و تشدید | ADM-09 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-099 | 102 | برنامه منقضی | NP-04 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-100 | 103 | قالب‌های آماده | NP-07 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-101 | 104 | برنامه تعاملی، بانک غذای ایرانی، جایگزین‌ها، لیست خرید، ابزار رژیم‌نویسی | NP-08 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-102 | 105 | متن، تصویر، فایل، تاریخچه، وضعیت ارسال/خوانده‌شدن، ارسال مجدد | MSG-01 | Phase 1 | Covered | Not Validated |
| CV-103 | 106 | جلوگیری از پیام تکراری | MSG-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-104 | 107 | پیام صوتی | MSG-07 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-105 | 108 | صندوق پیام، بی‌پاسخ‌ها، اولویت، تخصیص، انتقال | MSG-04 | Phase 1 | Covered | Not Validated |
| CV-106 | 109 | پاسخ آماده | MSG-08 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-107 | 110 | ساعات پاسخگویی و پیام خودکار خارج از ساعات | MSG-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-108 | 111 | زمان تعهد پاسخ و تشدید | ADM-09 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-109 | 112 | تیکت، دسته‌بندی، وضعیت، بازگشایی | MSG-05 | Phase 1 | Covered | Not Validated |
| CV-110 | 113 | ثبت شکایت | MSG-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-111 | 114 | نظرسنجی رضایت تیکت | GRW-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-112 | 115 | محدودیت پیام براساس پکیج و پس از انقضا | SUB-05 | Phase 1 | Covered | Not Validated |
| CV-113 | 116 | پیام‌های حساس و اورژانسی | MSG-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-114 | 117 | جست‌وجوی پیام‌ها | MSG-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-115 | 118 | مشاوره صوتی و تصویری | MSG-09 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-116 | 119 | دوره، فصل، جلسه، ویدیو، صوت، مقاله، فایل آموزشی | EDU-01 | Phase 1 | Covered | Not Validated |
| CV-117 | 120 | عنوان، توضیح، کاور، مدت، دسته، ترتیب | EDU-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-118 | 121 | برچسب، زمان‌بندی انتشار، محتوای مرتبط | EDU-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-119 | 122 | کتابخانه مرکزی، استفاده مجدد، جایگزینی فایل | EDU-09 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-120 | 123 | تخصیص یک محتوا به چند پزشک/پکیج | EDU-02 | Phase 1 | Covered | Not Validated |
| CV-121 | 124 | پیش‌نویس، پیش‌نمایش، انتشار، بایگانی | EDU-01 | Phase 1 | Covered | Not Validated |
| CV-122 | 125 | نسخه‌بندی محتوا | EDU-01 | Phase 1 | Not Applicable | Not Validated |
| CV-123 | 126 | رایگان، پولی، پزشک، پکیج، پس از انقضا | EDU-02 | Phase 1 | Covered | Not Validated |
| CV-124 | 127 | دوره‌های من، ادامه یادگیری، تاریخچه، پیشرفت | EDU-04 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-125 | 128 | علاقه‌مندی‌ها | EDU-04 | Phase 2 | Covered (Sub-feature) | Not Validated |
| CV-126 | 129 | جست‌وجو و فیلتر | EDU-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-127 | 130 | انتشار تدریجی و مسیرهای آموزشی | EDU-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-128 | 131 | تمرین و آزمونک | EDU-07 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-129 | 132 | فروش مستقل دوره | EDU-08 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-130 | 133 | گزارش عملکرد محتوا | RPT-05 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-131 | 134 | گواهی پایان دوره | — | — | Not Applicable | Not Validated |
| CV-132 | 135 | آپلود ویدیو/صوت با پیشرفت و ادامه پس از قطع | MED-01 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-133 | 136 | محدودیت حجم/نوع و اعتبارسنجی فایل | MED-01 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-134 | 137 | پردازش، تبدیل فرمت، کیفیت‌های مختلف، نسخه کم‌حجم | MED-01 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-135 | 138 | تصویر بندانگشتی، وضعیت پردازش، پردازش ناموفق و تلاش مجدد | MED-01 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-136 | 139 | میزبانی، ذخیره‌سازی، CDN داخلی و سازگاری با اینترنت ایران | MED-01 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-137 | 140 | لینک موقت امن و کنترل دسترسی سمت سرور | MED-02 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-138 | 141 | مدیریت هزینه پهنای باند و پایش کیفیت پخش | RPT-05 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-139 | 142 | کنترل‌های پایه، زمان سپری/باقی، تمام‌صفحه، سرعت، کیفیت تطبیقی | EDU-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-140 | 143 | ادامه از آخرین موقعیت، بازیابی پس از قطع، خطا و تلاش مجدد | EDU-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-141 | 144 | زیرنویس | EDU-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-142 | 145 | صوت پس‌زمینه و جلسه بعدی | EDU-03 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-143 | 146 | مشاهده آفلاین | EDU-11 | Phase 4 | Gap → Added in V3 | Not Validated |
| CV-144 | 147 | دسترس‌پذیری و سازگاری دستگاه‌ها | PLT-04 | Phase 1 | Covered | Not Validated |
| CV-145 | 148 | ثبت وزن و نمودار | TRK-02 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-146 | 149 | اندازه‌ها و ترکیب بدن | TRK-03 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-147 | 150 | تصاویر پیشرفت خصوصی | TRK-06 | Phase 3 | Gap → Added in V3 | Not Validated |
| CV-148 | 151 | فرم پیگیری دوره‌ای و بازخورد تیم | TRK-01 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-149 | 152 | آب، خواب، فعالیت، پایبندی | HAB-01 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-150 | 153 | گرسنگی/سیری، خلق و استرس | HAB-04 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-151 | 154 | هدف‌گذاری فردی و پزشک | HAB-02 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-152 | 155 | یادآوری و گزارش پیشرفت | HAB-03 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-153 | 156 | کاربران غیرفعال و انگیزه غیرآسیب‌زا | HAB-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-154 | 157 | ملاحظات اختلال خوردن | SAF-04 | Phase 3 | Deferred to planned phase | Not Validated |
| CV-155 | 158 | ابزارهای پوشیدنی | ECO-04 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-156 | 159 | درون‌برنامه، Push، پیامک و مرکز اعلان‌ها | NTF-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-157 | 160 | جلوگیری از ارسال تکراری، تلاش مجدد، لاگ تحویل | NTF-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-158 | 161 | یادآوری پرداخت، پرونده، انقضا، تمدید | NTF-02 | Phase 1 | Covered | Not Validated |
| CV-159 | 162 | تنظیمات اعلان | NTF-03 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-160 | 163 | قالب‌های قابل ویرایش و ساعات سکوت | NTF-01 | Phase 1 | Covered | Not Validated |
| CV-161 | 164 | پیام عمومی عملیاتی | NTF-05 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-162 | 165 | تفکیک ضروری و بازاریابی، رضایت، لغو عضویت | AUTH-03 | Phase 1 | Covered | Not Validated |
| CV-163 | 166 | گزارش تحویل | NTF-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-164 | 167 | صف وظایف تجمیعی | ADM-03 | Phase 1 | Covered | Not Validated |
| CV-165 | 168 | مدیریت کاربران، یادداشت داخلی | ADM-01 | Phase 1 | Covered | Not Validated |
| CV-166 | 169 | جست‌وجوی سراسری و فارسی | ADM-10 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-167 | 170 | فیلتر، مرتب‌سازی، صفحه‌بندی | ADM-01 | Phase 1 | Covered | Not Validated |
| CV-168 | 171 | عملیات گروهی کنترل‌شده | SUB-11 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-169 | 172 | برچسب‌گذاری کاربران | GRW-02 | Phase 2 | Covered (Sub-feature) | Not Validated |
| CV-170 | 173 | خروجی Excel/CSV | FIN-01 | Phase 1 | Covered | Not Validated |
| CV-171 | 174 | ورود اطلاعات از فایل | MR-10 | Phase 2 | Covered (Sub-feature) | Not Validated |
| CV-172 | 175 | تاریخچه اقدامات و دلیل اقدامات حساس | SEC-04 | Phase 1 | Covered | Not Validated |
| CV-173 | 176 | مدیریت خطاهای عملیاتی (کارهای ناموفق) | PLT-11 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-174 | 177 | درخواست‌های استثنایی (بازپرداخت خارج از سیاست، تمدید) | MSG-05 | Phase 1 | Manual process by design | Not Validated |
| CV-175 | 178 | قیمت، مدت، خدمات پکیج، فرم‌ها | PKG-02 | Phase 1 | Covered | Not Validated |
| CV-176 | 179 | دسته‌بندی، ترتیب نمایش، متن‌ها، FAQ | EDU-01 | Phase 1 | Covered | Not Validated |
| CV-177 | 180 | قوانین و رضایت‌نامه‌ها | ADM-05 | Phase 1 | Covered | Not Validated |
| CV-178 | 181 | بنر، اطلاعیه، حالت تعمیرات، Feature Flag | PLT-09 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-179 | 182 | قالب پیامک و اعلان | ADM-05 | Phase 1 | Covered | Not Validated |
| CV-180 | 183 | ساعات کاری، تعطیلات، زمان پاسخ | ADM-05 | Phase 1 | Covered | Not Validated |
| CV-181 | 184 | مهلت پرداخت، پارامترهای یادآوری، اطلاعات تماس | ADM-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-182 | 185 | حساب‌های مقصد | FIN-02 | Phase 1 | Requires Decision | Not Validated |
| CV-183 | 186 | وضعیت پذیرش پزشکان | DOCM-04 | Phase 1 | Covered | Not Validated |
| CV-184 | 187 | نقش‌های ثابت و مجوز ریز، مدیریت کاربران پنل، غیرفعال‌سازی | ADM-02 | Phase 1 | Covered | Not Validated |
| CV-185 | 188 | دسترسی براساس بیمار و پزشک | SEC-02 | Phase 1 | Covered | Not Validated |
| CV-186 | 189 | تفکیک داده پزشکی و مالی | SEC-02 | Phase 1 | Covered | Not Validated |
| CV-187 | 190 | احراز هویت قوی مدیران | SEC-01 | Phase 1 | Covered | Not Validated |
| CV-188 | 191 | ثبت تغییر مجوز و اقدامات حساس | SEC-04 | Phase 1 | Covered | Not Validated |
| CV-189 | 192 | قطع دسترسی کارکنان خارج‌شده | ADM-02 | Phase 1 | Covered | Not Validated |
| CV-190 | 193 | نقش بازاریابی | ADM-02 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-191 | 194 | نقش‌های سفارشی | ADM-06 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-192 | 195 | منبع جذب، UTM، لینک پزشک/پکیج/کمپین | GRW-01 | Phase 1 | Covered | Not Validated |
| CV-193 | 196 | سرنخ‌ها، رهاشده‌ها، پیگیری، تخصیص، یادداشت، وضعیت | GRW-02 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-194 | 197 | بخش‌بندی و کمپین | GRW-04 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-195 | 198 | معرفی دوستان | GRW-03 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-196 | 199 | دلایل عدم خرید و عدم تمدید | GRW-07 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-197 | 200 | اتصال CRM خارجی | GRW-08 | Phase 4 | Gap → Added in V3 | Not Validated |
| CV-198 | 201 | عدم انتقال داده پزشکی به سرویس‌های تبلیغاتی | RPT-01 | Phase 1 | Covered | Not Validated |
| CV-199 | 202 | ثبت‌نام، فعال، تبدیل، فروش، اشتراک فعال، تمدید، ریزش | RPT-02 | Phase 1 | Covered | Not Validated |
| CV-200 | 203 | درآمد و سهم به تفکیک پزشک و پکیج | RPT-02 | Phase 1 | Covered | Not Validated |
| CV-201 | 204 | عملکرد و حجم کار تیم، زمان تحویل و پاسخ | RPT-03 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-202 | 205 | کاربران منتظر و پرونده‌های ناقص | ADM-03 | Phase 1 | Covered | Not Validated |
| CV-203 | 206 | استفاده از محتوا، تکمیل ویدیو/دوره، خطای پخش | RPT-05 | Phase 2 | Gap → Added in V3 | Not Validated |
| CV-204 | 207 | رضایت و بازپرداخت | GRW-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-205 | 208 | کوهورت، CAC، LTV | RPT-04 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-206 | 209 | تعریف استاندارد رویدادها | RPT-01 | Phase 1 | Covered | Not Validated |
| CV-207 | 210 | غربالگری و شرایط پرخطر (بارداری، بیماری زمینه‌ای، اختلال خوردن) | SAF-01 | Phase 1 | Covered | Not Validated |
| CV-208 | 211 | محدودیت خدمات و افراد زیر سن قانونی | SAF-03 | Phase 1 | Covered | Not Validated |
| CV-209 | 212 | صلاحیت پزشکان | DOCM-02 | Phase 1 | Covered | Not Validated |
| CV-210 | 213 | اطلاعات دارویی و پکیج دارویی | SAF-05 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-211 | 214 | گزارش عوارض و رخدادهای ایمنی | SAF-06 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-212 | 215 | ارجاع به مراقبت مناسب (حضوری) | SAF-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-213 | 216 | پیام‌رسان سرویس اورژانس نیست | MSG-01 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-214 | 217 | جلوگیری از انتشار برای بیمار اشتباه | NP-03 | Phase 1 | Covered | Not Validated |
| CV-215 | 218 | تداوم مراقبت هنگام خروج پزشک | DOCM-07 | Phase 2 | Manual process by design | Not Validated |
| CV-216 | 219 | رمزنگاری ارتباطات و داده | SEC-03 | Phase 1 | Covered | Not Validated |
| CV-217 | 220 | فایل‌های پزشکی و لینک امن | PLT-05 | Phase 1 | Covered | Not Validated |
| CV-218 | 221 | کنترل دسترسی سمت سرور و جلوگیری از دسترسی به پرونده دیگران | SEC-02 | Phase 1 | Covered | Not Validated |
| CV-219 | 222 | امنیت API، اعتبارسنجی ورودی، محدودیت درخواست | NFR-14 | Phase 1 | Covered | Not Validated |
| CV-220 | 223 | بررسی فایل‌های بارگذاری‌شده | PLT-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-221 | 224 | مدیریت کلیدها و اسرار، عدم ثبت داده حساس در لاگ | NFR-15 | Phase 1 | Covered | Not Validated |
| CV-222 | 225 | پشتیبان‌گیری و آزمون بازیابی | SEC-07 | Phase 1 | Covered | Not Validated |
| CV-223 | 226 | مدیریت رخداد امنیتی | SAF-06 | Phase 2 | Manual process by design | Not Validated |
| CV-224 | 227 | سیاست نگهداری و حذف/ناشناس‌سازی | SEC-06 | Phase 2 | Requires Decision | Not Validated |
| CV-225 | 228 | امنیت دستگاه مشترک و داده آفلاین | PLT-02 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-226 | 229 | تست امنیت پیش از انتشار | NFR-17 | Phase 1 | Covered | Not Validated |
| CV-227 | 230 | محیط‌های Dev/Test/Prod، انتشار، بازگشت، مهاجرت | PLT-10 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-228 | 231 | صف پردازش، تلاش مجدد، جلوگیری از اجرای تکراری | PLT-11 | Phase 1 | Gap → Added in V3 | Not Validated |
| CV-229 | 232 | پایش خطا، مانیتورینگ، هشدار | PLT-07 | Phase 1 | Covered | Not Validated |
| CV-230 | 233 | قطعی سرویس، بازیابی پس از خرابی، حالت تعمیرات | PLT-09 | Phase 1 | Covered | Not Validated |
| CV-231 | 234 | کارایی، کش، فایل‌های بلااستفاده، فضای ذخیره‌سازی | NFR-01 | Phase 1 | Covered | Not Validated |
| CV-232 | 235 | سازگاری نسخه‌ها و به‌روزرسانی اجباری | PLT-09 | Phase 1 | Covered | Not Validated |
| CV-233 | 236 | اینترنت ضعیف و خطای سرویس‌های خارجی | PLT-02 | Phase 1 | Covered | Not Validated |
| CV-234 | 237 | فارسی، راست‌چین، شمسی، تومان، دسترس‌پذیری | PLT-04 | Phase 1 | Covered | Not Validated |
| CV-235 | 238 | انتشار اپ و سازگاری دستگاه‌ها | PLT-01 | Phase 1 | Covered | Not Validated |
| CV-236 | 239 | اتصال بیماران حضوری | MR-10 | Phase 2 | Deferred to planned phase | Not Validated |
| CV-237 | 240 | نوبت‌دهی و مشاوره آنلاین | ECO-01 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-238 | 241 | آزمایشگاه، داروخانه، مکمل | ECO-02 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-239 | 242 | ورزش، حرکات اصلاحی، جراحی چاقی | ECO-05 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-240 | 243 | API شرکا و ورود/خروج داده | ECO-07 | Phase 5 | Gap → Added in V3 | Not Validated |
| CV-241 | 244 | هوش مصنوعی تحت نظارت انسانی و اتوماسیون | AI-01 | Phase 4 | Deferred to planned phase | Not Validated |
| CV-242 | 245 | دیدن پزشکان و محتوای رایگان بدون ثبت‌نام اجباری | DOC-01 | Phase 1 | Covered | Not Validated |
| CV-243 | 246 | روزانه/هفتگی: مصرف محتوای رایگان، دریافت راهنمایی | EDU-03 | Phase 1 | Covered | Not Validated |
| CV-244 | 247 | خرید، پرداخت، پیگیری وضعیت پرداخت | PAY-01 | Phase 1 | Covered | Not Validated |
| CV-245 | 248 | روزانه: مشاهده رژیم، پیام؛ هفتگی: Check-in (فاز ۲)، آموزش | NP-04 | Phase 1 | Covered | Not Validated |
| CV-246 | 249 | مشاهده سوابق، تمدید، پشتیبانی | SUB-05 | Phase 1 | Covered | Not Validated |
| CV-247 | 250 | شکایت، تغییر پزشک، بازپرداخت | MSG-05 | Phase 1 | Covered (Sub-feature) | Not Validated |
| CV-248 | 251 | روزانه: صف رژیم، صندوق پیام؛ هفتگی: مرور Check-in؛ ماهانه: عملکرد و تسویه؛ استثنا: مرخصی/جانشین | NP-01 | Phase 1 | Covered | Not Validated |
| CV-249 | 252 | روزانه: پاسخ پیام‌های غیربالینی، تنظیم وضعیت‌ها | DOCM-05 | Phase 1 | Requires Decision | Not Validated |
| CV-250 | 253 | روزانه: پیش‌نویس رژیم، پاسخ پیام، درخواست تکمیل پرونده | NP-02 | Phase 1 | Covered | Not Validated |
| CV-251 | 254 | روزانه: تیکت، ارجاع، سرنخ‌ها؛ استثنا: تغییر شماره، مسدودسازی | MSG-05 | Phase 1 | Covered | Not Validated |
| CV-252 | 255 | هفتگی: انتشار محتوا؛ ماهانه: گزارش عملکرد محتوا | EDU-01 | Phase 1 | Covered | Not Validated |
| CV-253 | 256 | روزانه: تأیید پرداخت؛ ماهانه: تسویه؛ استثنا: بازپرداخت، برگشت تأیید، اصلاحیه | PAY-04 | Phase 1 | Covered | Not Validated |
| CV-254 | 257 | هفتگی: لینک‌های کمپین، گزارش کانال‌ها؛ ماهانه: کوهورت | GRW-01 | Phase 1 | Covered | Not Validated |
| CV-255 | 258 | روزانه: صف کار و SLAها؛ استثنا: خروج پزشک، قطعی، تمدید گروهی | ADM-03 | Phase 1 | Covered | Not Validated |
| CV-256 | 259 | هفتگی/ماهانه: داشبورد، فروش، کیفیت پزشکان | RPT-02 | Phase 1 | Covered | Not Validated |
| CV-257 | 260 | کاربران پنل، نقش‌ها، تنظیمات، Audit، حالت تعمیرات | ADM-02 | Phase 1 | Covered | Not Validated |
| CV-258 | 261 | انتشار، پایش، پشتیبان، رسیدگی به خطا | PLT-10 | Phase 1 | Covered | Not Validated |
| CV-259 | 262 | تبادل داده با رضایت | ECO-07 | Phase 5 | Deferred to planned phase | Not Validated |
| CV-260 | 263 | حساب کاربری: ایجاد، ویرایش، مسدودسازی، ادغام، حذف/ناشناس‌سازی | AUTH-01 | Phase 1 | Covered | Not Validated |
| CV-261 | 264 | بیمار/پرونده: ایجاد، ویرایش با تاریخچه، ادغام، خروجی، بدون حذف دستی | MR-01 | Phase 1 | Covered | Not Validated |
| CV-262 | 265 | پزشک: ایجاد، انتشار، توقف پذیرش، غیرفعال‌سازی، خروج | DOCM-01 | Phase 1 | Covered | Not Validated |
| CV-263 | 266 | عضو تیم: افزودن، پروفایل دسترسی، غیرفعال‌سازی فوری | DOCM-05 | Phase 1 | Covered | Not Validated |
| CV-264 | 267 | پکیج: ایجاد، تکثیر، پیش‌نمایش، انتشار، نسخه، توقف، بایگانی | PKG-02 | Phase 1 | Covered | Not Validated |
| CV-265 | 268 | سفارش: ایجاد، انقضا، لغو، بازگشایی کنترل‌شده، جست‌وجو، خروجی | PAY-01 | Phase 1 | Covered | Not Validated |
| CV-266 | 269 | پرداخت: ثبت، تأیید، رد، برگشت تأیید، بازپرداخت، اصلاحیه | PAY-04 | Phase 1 | Covered | Not Validated |
| CV-267 | 270 | اشتراک: ایجاد، فعال، تعلیق، تمدید، لغو، انقضا، تاریخچه | SUB-01 | Phase 1 | Covered | Not Validated |
| CV-268 | 271 | فرم: ایجاد، پیش‌نمایش، انتشار، نسخه، بایگانی | MR-05 | Phase 1 | Covered | Not Validated |
| CV-269 | 272 | برنامه غذایی: پیش‌نویس، تأیید، انتشار، نسخه، فراخوانی، انقضا | NP-03 | Phase 1 | Covered | Not Validated |
| CV-270 | 273 | گفتگو: ایجاد با اشتراک، فقط‌خواندنی پس از انقضا، انتقال با پزشک | MSG-01 | Phase 1 | Covered | Not Validated |
| CV-271 | 274 | تیکت: ایجاد، وضعیت، بازگشایی، بستن، نظرسنجی | MSG-05 | Phase 1 | Covered | Not Validated |
| CV-272 | 275 | فایل: آپلود، بررسی، لینک موقت، جایگزینی، پاک‌سازی بلااستفاده | PLT-05 | Phase 1 | Covered | Not Validated |
| CV-273 | 276 | دوره آموزشی: ایجاد، پیش‌نمایش، انتشار، زمان‌بندی، بایگانی | EDU-01 | Phase 1 | Covered | Not Validated |
| CV-274 | 277 | ویدیو: آپلود، پردازش، تلاش مجدد، جایگزینی، پخش امن | MED-01 | Phase 1 | Covered | Not Validated |
| CV-275 | 278 | اعلان: ایجاد رویداد، ارسال، تلاش مجدد، خوانده‌شدن، لاگ | NTF-01 | Phase 1 | Covered | Not Validated |
| CV-276 | 279 | گزارش: مشاهده، فیلتر، خروجی | RPT-02 | Phase 1 | Covered | Not Validated |
