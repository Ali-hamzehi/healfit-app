# Business rules — workbook extracts

[W] Original workbook copied unchanged. Exact text from Master columns I/J/K; use source for full context, priority and dependency. Do not infer rules from sample images.

| Feature | 01 row | Expected behavior I | Business rules J | Acceptance K | Phase | Dependencies P |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH-03 | 2 | متن هر رضایت از تنظیمات خوانده می‌شود ← کاربر تأیید می‌کند ← سیستم نوع، نسخه متن، زمان و دستگاه را ثبت می‌کند. با انتشار نسخه جدید متن، در ورود بعدی پذیرش مجدد خواسته می‌شود. | سه نوع رضایت جدا: قوانین/حریم خصوصی (الزامی)، خدمات از راه دور و پردازش داده سلامت (الزامی پیش از پرونده)، بازاریابی (اختیاری). | بدون پذیرش قوانین ثبت‌نام کامل نمی‌شود. بدون رضایت خدمات از راه دور فرم پزشکی باز نمی‌شود. سوابق رضایت هر کاربر در پنل قابل مشاهده است. تغییر نسخه متن، پذیرش مجدد را فعال می‌کند. | Phase 1 | AUTH-01, ADM-05 |
| AUTH-01 | 4 | ورود شماره ← ارسال کد ۶ رقمی ← تأیید ← اگر حساب وجود ندارد ایجاد و هدایت به تکمیل اطلاعات (AUTH-02)، وگرنه ورود به خانه. نشست تا خروج یا انقضا فعال می‌ماند. | اعتبار کد ۲ دقیقه؛ حداکثر ۵ تلاش؛ حداکثر ۳ درخواست کد در ۱۰ دقیقه برای هر شماره و محدودیت به ازای IP؛ ارسال مجدد پس از ۶۰ ثانیه. | کد برای شماره معتبر ارسال می‌شود. کد اشتباه/منقضی پیام فارسی روشن می‌دهد. پس از ۵ تلاش ناموفق کد باطل می‌شود. درخواست بیش از حد مسدود و ثبت می‌شود. کاربر جدید به AUTH-02 و کاربر قدیمی به خانه می‌رود. در خطای سرویس پیامک، پیام «ارسال ممکن نشد» با راه تماس با پشتیبانی نمایش داده و رویداد خطا ثبت می‌شود | Phase 1 | PLT-03 |
| AUTH-11 | 6 | ادمین با دلیل مسدود می‌کند ← نشست‌ها باطل ← کاربر هنگام ورود پیام «حساب محدود شده؛ با پشتیبانی تماس بگیرید» و راه تماس می‌بیند. | سوابق پزشکی کاربر حذف نمی‌شود؛ اشتراک فعال با SUB-10 تعیین تکلیف می‌شود؛ Audit. | کاربر مسدود نمی‌تواند خرید، پیام یا آپلود انجام دهد. رفع مسدودی دسترسی را برمی‌گرداند. اقدام با دلیل در Audit ثبت می‌شود. | Phase 1 | ADM-01, SEC-04 |
| AUTH-02 | 9 | پس از اولین ورود، صفحه ۱ مرحله‌ای با ۵ فیلد نمایش داده می‌شود ← ذخیره ← ورود به خانه با محتوای متناسب هدف. اطلاعات ناقص ذخیره و در ورود بعدی ادامه داده می‌شود. | هدف‌ها: کاهش وزن، افزایش وزن، تغذیه ورزشی، سلامت متابولیک، جراحی چاقی، سایر. سن از تاریخ تولد محاسبه و برای SAF-03 استفاده می‌شود. | بدون تکمیل نام و هدف ورود به خانه ممکن نیست. تاریخ تولد با تقویم شمسی وارد می‌شود. خروج از اپ وسط فرم، داده‌های واردشده را حفظ می‌کند. | Phase 1 | AUTH-01, PLT-04 |
| DOC-03 | 14 | کاربر فرم را ارسال می‌کند ← وضعیت «ثبت شد» ← کارشناس در پنل ۱ تا ۲ پیشنهاد پزشک/پکیج ثبت می‌کند ← کاربر اعلان می‌گیرد و از همان صفحه می‌خرد. | وضعیت‌ها: ثبت‌شده، در بررسی، پیشنهاد ارسال شد، بسته‌شده. زمان پاسخ وعده‌داده‌شده (OD-15) نمایش داده می‌شود. | کاربر بدون خرید می‌تواند فرم را ارسال کند. درخواست در صف پنل با زمان انتظار دیده می‌شود. پس از ثبت پیشنهاد، کاربر اعلان می‌گیرد و پیشنهاد در اپ قابل خرید است. | Phase 1 | ADM-04, NTF-01 |
| DOC-01 | 18 | فهرست با کارت پزشک (تصویر، نام، عنوان، حوزه‌ها، نشان احراز) ← فیلتر ← ورود به پروفایل. پزشک با ظرفیت تکمیل نمایش داده می‌شود اما خرید غیرفعال است. | فقط پزشکان «منتشرشده» و دارای مدارک تأییدشده نمایش داده می‌شوند. | فیلتر تخصص درست کار می‌کند. پزشک منتشرنشده نمایش داده نمی‌شود. پزشک تکمیل‌ظرفیت برچسب «ظرفیت تکمیل» دارد و دکمه خرید ندارد. | Phase 1 | DOCM-01, DOCM-04 |
| DOC-02 | 19 | اطلاعات از DOCM-01 خوانده می‌شود؛ پکیج‌های منتشرشده پزشک فهرست می‌شوند؛ دکمه خرید هر پکیج به PKG-01 می‌رود. | اطلاعات صلاحیت فقط پس از تأیید مدارک (DOCM-02)؛ عنوان علمی دقیق و بدون اغراق. | همه فیلدهای پروفایل و پکیج‌های منتشرشده نمایش داده می‌شوند. پزشک بدون مدرک تأییدشده نشان احراز ندارد. | Phase 1 | DOCM-01, DOCM-02, PKG-04 |
| DOC-04 | 20 | کاربر «خبرم کن» را می‌زند؛ با باز شدن ظرفیت به ترتیب صف اعلان می‌رود. | — | باز شدن ظرفیت برای افراد صف اعلان ایجاد می‌کند. | Phase 2 | DOC-01, NTF-01 |
| PKG-02 | 21 | ادمین (یا پزشک به‌صورت پیش‌نویس) پکیج را می‌سازد و برای هر کلید کاتالوگ مقدار تعیین می‌کند (مثلاً plan_count=1، revision_count=2، care_messaging=بله). صفحه فروش «آنچه دریافت می‌کنید» از همین مقادیر ساخته می‌شود. | کاتالوگ MVP: plan_count، revision_count، care_messaging، response_sla_hours، duration_days، required_forms، content_collections، start_policy، post_expiry_content، medication_supervised. افزودن قابلیت جدید = افزودن کلید جدید در کد. هیچ قیمت یا درصدی در کد ثابت نیست. | ادمین بدون تغییر کد پکیج کامل می‌سازد. پکیج بدون پزشک، قیمت یا مدت ذخیره نمی‌شود. «آنچه دریافت می‌کنید» دقیقاً از Entitlementها تولید می‌شود. پزشک فقط پیش‌نویس پکیج خودش را می‌سازد. تنظیمات متناقض با پیام روشن رد می‌شوند. تکثیر پکیج یک پیش‌نویس جدید با همه تنظیمات می‌سازد | Phase 1 | DOCM-01, MR-05, EDU-01 |
| PKG-03 | 22 | ویرایش پکیج منتشرشده ← سیستم نسخه جدید می‌سازد و فروش جدید روی آن انجام می‌شود ← نسخه‌های قبلی فقط‌خواندنی می‌مانند. | نسخه‌ای که حداقل یک فروش دارد قابل ویرایش یا حذف نیست، فقط بایگانی. | تغییر قیمت، نسخه جدید می‌سازد. اشتراک قبلی قیمت و خدمات نسخه خریداری‌شده را نشان می‌دهد. حذف نسخه دارای فروش ممکن نیست. | Phase 1 | PKG-02 |
| PKG-04 | 23 | فقط ادمین مجاز پکیج را منتشر یا متوقف می‌کند؛ پکیج متوقف از اپ حذف می‌شود ولی اشتراک‌های فعالش ادامه دارند. | توقف فروش اثری بر اشتراک‌های فعال ندارد؛ پکیج پزشک تکمیل‌ظرفیت قابل خرید نیست. | پکیج پیش‌نویس در اپ دیده نمی‌شود. توقف فروش فوراً خرید را غیرفعال می‌کند. اشتراک‌های فعال پس از توقف ادامه دارند. | Phase 1 | PKG-03, ADM-02 |
| SUB-01 | 25 | رویداد «پرداخت تأیید شد» ← ایجاد اشتراک در وضعیت «در انتظار شروع» ← فعال‌سازی دسترسی آموزش ← باز شدن فرم‌های پرونده ← اعلان به کاربر و پزشک. | یک پرداخت فقط یک اشتراک ایجاد می‌کند (Idempotent). یک اشتراک درمانی فعال در هر حوزه؛ خرید دوم در صف می‌ماند. | تأیید پرداخت ظرف ۱ دقیقه اشتراک می‌سازد. تأیید دوباره همان پرداخت اشتراک دوم نمی‌سازد. تغییر بعدی پکیج بر اشتراک اثری ندارد. | Phase 1 | PAY-04, PKG-03 |
| SUB-02 | 26 | شروع مدت درمانی = انتشار اولین برنامه غذایی؛ یا ۱۴ روز پس از تأیید پرداخت اگر پرونده تکمیل نشود (با اطلاع ۳ و ۱ روز قبل). پایان = شروع + مدت پکیج. کار زمان‌بندی‌شده روزانه وضعیت‌ها را به‌روز می‌کند. | دسترسی آموزش از تأیید پرداخت. مقدار ۱۴ روز در پکیج قابل تنظیم (start_policy). تاریخ‌ها به UTC ذخیره و شمسی نمایش داده می‌شوند. | انتشار اولین رژیم تاریخ پایان را درست محاسبه می‌کند. بدون تکمیل پرونده، روز ۱۴ دوره خودکار شروع و اطلاع داده می‌شود. پس از تاریخ پایان وضعیت «منقضی» می‌شود. | Phase 1 | SUB-01 |
| SUB-03 | 27 | در «مراقبت من» کارت اشتراک با وضعیت و مانده‌ها نمایش داده می‌شود. | — | مانده‌ها پس از مصرف (مثلاً انتشار رژیم اصلاحی) درست کم می‌شوند. تاریخ‌ها شمسی نمایش داده می‌شوند. | Phase 1 | SUB-01 |
| SUB-04 | 28 | دکمه تمدید ← سفارش جدید (PAY-01) ← پس از تأیید، اگر اشتراک فعال است دوره جدید در صف و از روز بعد از پایان شروع می‌شود. | تمدید خودکار وجود ندارد. مانده‌های مصرف‌نشده منتقل نمی‌شوند مگر پکیج اجازه دهد. فرم پیگیری کوتاه در صورت تعریف در پکیج. | تمدید بدون فرم پذیرش جدید انجام می‌شود. تمدید زودهنگام تاریخ‌ها را هم‌پوشان نمی‌کند. قیمت نسخه فعلی پکیج اعمال می‌شود. | Phase 1 | SUB-02, PAY-01 |
| SUB-06 | 29 | ادمین روز اضافه و دلیل را ثبت می‌کند ← تاریخ پایان به‌روز و کاربر مطلع می‌شود. | ثبت دلیل الزامی؛ Audit. | تمدید جبرانی تاریخ پایان را درست تغییر می‌دهد و در Audit با دلیل ثبت می‌شود. | Phase 1 | SUB-02, SEC-04 |
| SUB-10 | 30 | ادمین وضعیت و دلیل را ثبت می‌کند ← در تعلیق، پیام درمانی و رژیم جدید متوقف ولی سوابق قابل مشاهده‌اند ← رفع تعلیق مدت را به اندازه تعلیق تمدید می‌کند (اختیاری). | دلیل الزامی؛ Audit؛ اطلاع به کاربر و پزشک. | اشتراک تعلیق‌شده پیام درمانی جدید نمی‌پذیرد و در صف رژیم نمی‌آید. رفع تعلیق وضعیت را برمی‌گرداند. لغو قابل بازگشت نیست مگر با خرید جدید. | Phase 1 | SUB-01, SEC-04 |
| SUB-05 | 32 | با انقضا، دکمه ارسال پیام درمانی غیرفعال و پیام «برای ادامه تمدید کنید» نمایش داده می‌شود؛ تیم ۷۲ ساعت برای پاسخ به پیام‌های قبل از انقضا فرصت دارد. | رژیم‌ها، پرونده و گفتگوها هرگز برای اجبار به تمدید قفل نمی‌شوند. | کاربر منقضی رژیم‌ها و گفتگوها را می‌بیند ولی پیام درمانی جدید نمی‌فرستد. تیم تا ۷۲ ساعت پاسخ می‌دهد. پشتیبانی عمومی کار می‌کند. | Phase 1 | SUB-02, MSG-01, EDU-02 |
| PKG-01 | 35 | کاربر پکیج را باز می‌کند ← جزئیات و شرایط ← «خرید» ← PAY-01. | متن بازاریابی آزاد است اما بخش «آنچه دریافت می‌کنید» فقط از Entitlementها. قیمت به تومان. | اطلاعات نسخه فعلی پکیج نمایش داده می‌شود. شرایط بازپرداخت پیش از خرید قابل مشاهده است. پکیج غیرقابل خرید دکمه خرید ندارد. | Phase 1 | PKG-04, DOC-02 |
| PKG-05 | 36 | کاربر کد را در صفحه خرید وارد می‌کند ← اعتبارسنجی ← مبلغ سفارش کاهش می‌یابد. | کسر تخفیف از سهم هیل‌فیت/پزشک/مشترک در خود کد تعریف می‌شود. | کد نامعتبر، منقضی یا تمام‌شده پیام روشن می‌دهد. مبلغ سفارش و سهم پزشک درست محاسبه می‌شود. | Phase 2 | PAY-01, FIN-05 |
| ONB-03 | 37 | انتخاب ۲ تا ۳ پکیج و نمایش جدول مقایسه. | فقط ویژگی‌های اجرایی قابل مقایسه‌اند. | جدول مقایسه مقادیر صحیح Entitlement را نشان می‌دهد. | Phase 2 | PKG-01 |
| PAY-07 | 39 | انتخاب روش پرداخت ← انتقال به درگاه ← بازگشت ← تأیید سمت سرور (Verify) ← SUB-01. | تأیید فقط با Verify سمت سرور؛ جلوگیری از تأیید دوباره در بازگشت مکرر. | پرداخت موفق بدون دخالت انسانی اشتراک را فعال می‌کند. بازگشت ناموفق سفارش را باز نگه می‌دارد. بازگشت تکراری اشتراک دوم نمی‌سازد. | Phase 2 | PAY-01, SUB-01 |
| PAY-01 | 41 | کاربر «خرید» را می‌زند ← بررسی شرایط (ظرفیت پزشک، سن، اشتراک هم‌حوزه فعال) ← سفارش «در انتظار پرداخت» ← صفحه پرداخت (PAY-02). | مهلت پرداخت ۴۸ ساعت سپس «منقضی». مبلغ با کد یکتای ریالی (چند ده تومان متفاوت) برای تطبیق. منبع جذب از GRW-01 در سفارش کپی می‌شود. | هر سفارش شناسه یکتا دارد و در پنل قابل جست‌وجوست. سفارش پرداخت‌نشده پس از ۴۸ ساعت منقضی و کاربر مطلع می‌شود. تغییر بعدی قیمت پکیج مبلغ سفارش را تغییر نمی‌دهد. خرید از پزشک تکمیل‌ظرفیت ممکن نیست. | Phase 1 | PKG-01, FIN-02 |
| PAY-06 | 42 | دکمه لغو ← تأیید ← وضعیت «لغوشده». درخواست بازپرداخت پس از پرداخت از طریق تیکت پشتیبانی ثبت می‌شود. | فقط سفارش بدون پرداخت ثبت‌شده توسط کاربر قابل لغو است. | سفارش پرداخت‌نشده لغو می‌شود. سفارشی که پرداخت آن اعلام شده با این دکمه لغو نمی‌شود. | Phase 1 | PAY-01 |
| PAY-11 | 43 | در «حساب من» فهرست سفارش‌ها؛ ورود به جزئیات هر سفارش. | — | همه سفارش‌های کاربر با وضعیت درست نمایش داده می‌شوند. کاربر سفارش دیگران را نمی‌بیند. | Phase 1 | PAY-01 |
| FIN-03 | 46 | مالی بازپرداخت را ثبت می‌کند ← وضعیت سفارش/اشتراک به‌روز ← سهم منفی در Ledger ← اطلاع به کاربر. | شبا فقط به نام خود کاربر؛ ثبت دلیل الزامی؛ Audit. | ثبت بازپرداخت کامل، اشتراک را لغو می‌کند. رکورد سهم منفی ایجاد می‌شود. کاربر مطلع می‌شود. بازپرداخت جزئی (کمتر از مبلغ سفارش) با مبلغ دلخواه و اثر انتخابی بر اشتراک ثبت می‌شود | Phase 1 | PAY-04, FIN-05 |
| FIN-02 | 51 | مالی حساب‌های مقصد را تعریف و یکی را به‌عنوان فعال انتخاب می‌کند؛ سفارش‌های جدید حساب فعال را نشان می‌دهند. حساب دوم فقط پشتیبان عملیاتی است (مثلاً اختلال بانک). | حساب‌ها فقط به نام کسب‌وکار یا شخص مجاز طبق OD-16؛ تقسیم واریزها میان چند کارت برای ماندن زیر سقف‌های بانکی ممنوع است. کارت ثبت‌شده هر سفارش ذخیره می‌شود. | کارت غیرفعال به سفارش جدید نمایش داده نمی‌شود. هر سفارش کارت مقصد خودش را حفظ می‌کند. فقط نقش مالی/سوپرادمین کارت‌ها را تغییر می‌دهد. | Phase 1 | ADM-02 |
| PAY-02 | 52 | صفحه پرداخت پس از ثبت سفارش؛ دکمه «پرداخت کردم» به PAY-03 می‌رود. | هشدار «فقط همین مبلغ به همین کارت» نمایش داده می‌شود. | مبلغ دقیق و کارت با یک ضربه کپی می‌شوند. اطلاعات کارتِ ثبت‌شده در همان سفارش نمایش داده می‌شود. | Phase 1 | PAY-01 |
| PAY-03 | 53 | کاربر فرم را ارسال می‌کند ← سفارش «در انتظار تأیید» ← زمان تقریبی بررسی نمایش داده می‌شود. | حداقل شماره پیگیری یا تصویر رسید الزامی. شماره پیگیری یا تصویر تکراری (هش) در سفارش دیگر هشدار می‌سازد. تصویر رسید به‌تنهایی اثبات پرداخت نیست. | بدون شماره پیگیری یا رسید ارسال ممکن نیست. پیگیری تکراری در صف بررسی هشدار دارد. پس از ارسال، وضعیت و زمان تقریبی بررسی نمایش داده می‌شود. | Phase 1 | PAY-02, PLT-05 |
| PAY-04 | 54 | مالی صورت‌حساب بانک را با صف تطبیق می‌دهد ← تأیید (SUB-01 اجرا و کاربر مطلع می‌شود) یا رد با دلیل از فهرست (کاربر مطلع می‌شود و می‌تواند مجدداً ارسال کند). | تأیید فقط پس از مشاهده واریز در حساب. تأیید دوباره و هم‌زمان ممکن نیست. هر اقدام در Audit با کاربر و زمان. SLA پیشنهادی ۴ ساعت کاری (OD-15). | مالی رسید و اطلاعات را می‌بیند و تأیید/رد می‌کند. تأیید معتبر اشتراک را فعال می‌کند. پرداخت تأییدشده نمی‌تواند اشتراک دیگری فعال کند. دو کاربر هم‌زمان نمی‌توانند یک پرداخت را تأیید کنند. کاربر از نتیجه مطلع می‌شود. نقش غیرمالی به صف دسترسی ندارد. تأیید اشتباه فقط از مسیر PAY-12 قابل برگشت است | Phase 1 | PAY-03, ADM-02, SEC-04, NTF-01 |
| PAY-05 | 55 | ناقص: «نیازمند مابه‌التفاوت» با مبلغ باقی‌مانده و مهلت ۴۸ ساعت. اضافه: تأیید + ثبت بازپرداخت مازاد (FIN-03). کارت اشتباه/نامعتبر: رد با دلیل و راهنما. | هر حالت قالب پیام استاندارد به کاربر دارد. | پرداخت ناقص سفارش را با مبلغ باقی‌مانده باز نگه می‌دارد و پرداخت تکمیلی همان سفارش را کامل می‌کند. پرداخت اضافه یک رکورد بازپرداخت در انتظار می‌سازد. پرداخت سفارش منقضی با بازگشایی کنترل‌شده تأیید می‌شود. پرداخت ثبت‌شده برای سفارش اشتباه بدون حذف سوابق به سفارش درست منتقل می‌شود | Phase 1 | PAY-04, FIN-03 |
| PAY-12 | 56 | مالی «برگشت تأیید» را با دلیل می‌زند ← اگر خدمتی ارائه نشده اشتراک لغو، وگرنه تعلیق و ارجاع به سوپرادمین ← رکورد سهم منفی ← اطلاع به کاربر با متن استاندارد. | فقط پرداخت‌های تأییدشده؛ هرگز حذف رکورد نیست، فقط رکورد اصلاحی؛ برگشت پرداختی که خدمت دریافت کرده نیاز به تأیید سوپرادمین دارد. | برگشت تأیید رکورد اولیه را حذف نمی‌کند و رکورد اصلاحی با دلیل می‌سازد. اشتراک وابسته لغو/تعلیق و Ledger اصلاح می‌شود. برگشت پرداختِ دارای خدمت بدون تأیید سوپرادمین انجام نمی‌شود. نقش غیرمالی دسترسی ندارد. | Phase 1 | PAY-04, SUB-10, FIN-05, SEC-04 |
| SAF-03 | 60 | در صفحه خرید سن از AUTH-02 بررسی می‌شود؛ در صورت عدم مجوز پیام محترمانه و راهنمای ویزیت حضوری. | — | کاربر زیر ۱۸ سال نمی‌تواند پکیج غیرمجاز بخرد. پیام راهنما نمایش داده می‌شود. | Phase 1 | AUTH-02, PAY-01 |
| SAF-05 | 62 | ادمین پرچم را در پکیج فعال می‌کند؛ سیستم صلاحیت پزشک (DOCM-02) را بررسی می‌کند. | هیچ مسیر خرید یا توزیع دارو در اپ نیست. فقط اگر OD-04 تأیید شود چنین پکیجی منتشر می‌شود. | پکیج دارویی به پزشک بدون صلاحیت تجویز قابل تخصیص نیست. فرم سابقه دارویی برای این پکیج الزامی است. | Phase 2 | PKG-02, DOCM-02 |
| MR-01 | 67 | بیمار نسخه خودش را (بدون یادداشت‌های داخلی) می‌بیند. پزشک در پنل تب‌های اطلاعات، فرم‌ها، مدارک، رژیم‌ها، یادداشت‌ها، پیام‌ها را می‌بیند. | پرونده متعلق به بیمار و تحت مدیریت هیل‌فیت است؛ با تغییر پزشک باقی می‌ماند. اصلاح اطلاعات توسط تیم درمان با ثبت مقدار قبلی در Audit. | پزشک فقط پرونده بیماران تخصیص‌یافته را باز می‌کند. بیمار یادداشت‌های داخلی را نمی‌بیند. اصلاح یک فیلد، مقدار قبلی را در سوابق نگه می‌دارد. | Phase 1 | SEC-02, SEC-04, MR-05 |
| MR-02 | 68 | پس از فعال‌سازی اشتراک، کارت «تکمیل پرونده» ← مراحل فرم ← ذخیره هر مرحله در سرور ← ارسال ← وضعیت «ارسال‌شده» و ورود به صف پزشک. | پیش‌شرط: رضایت خدمات از راه دور (AUTH-03). پاسخ‌های قبلی از پرونده پیش‌پر می‌شوند. | فقط فرم‌های تخصیص‌یافته به پکیج نمایش داده می‌شوند. بستن اپ و بازگشت از آخرین مرحله ادامه می‌دهد. فیلد ضروری خالی با خطای کنار فیلد مشخص می‌شود. قطع اینترنت هنگام ذخیره پیام روشن و تلاش مجدد دارد. | Phase 1 | MR-01, AUTH-03, SUB-01 |
| MR-04 | 70 | پزشک «درخواست تکمیل» با فهرست موارد ثبت می‌کند ← بیمار اعلان می‌گیرد و فقط همان موارد را کامل می‌کند ← پرونده به صف بازمی‌گردد. | در وضعیت «نیازمند تکمیل» شمارش زمان انتظار رژیم متوقف است. | بیمار دقیقاً موارد خواسته‌شده را می‌بیند. ارسال تکمیلی پرونده را به صف برمی‌گرداند. هر تغییر وضعیت اعلان می‌فرستد. | Phase 1 | MR-02, NTF-01 |
| NP-03 | 79 | پزشک «انتشار» را می‌زند ← نمایش نام و شناسه بیمار برای تأیید ← انتشار ← اعلان به بیمار ← اولین انتشار شروع مدت درمانی (SUB-02). | رژیم اصلاحی یک واحد از revision_count کم می‌کند؛ اصلاح ناشی از خطای پزشک از سهمیه کم نمی‌شود. با سهمیه صفر انتشار نیازمند تأیید «خارج از سهمیه». | انتشار اعلان درون‌برنامه و پیامک بدون اطلاعات پزشکی می‌فرستد. نسخه‌های قبلی در سوابق می‌مانند. سهمیه درست کم می‌شود. عضو تیم نمی‌تواند پرونده پرچم‌دار را منتشر کند. | Phase 1 | NP-02, SUB-02, NTF-01, SAF-01 |
| NP-04 | 81 | «مراقبت من» ← برنامه فعلی ← مشاهده/دانلود؛ سوابق زیر آن. | آخرین برنامه برای مشاهده آفلاین ذخیره می‌شود (PLT-02). | برنامه فعلی و قبلی قابل مشاهده و دانلودند. آخرین برنامه بدون اینترنت باز می‌شود. بیمار فقط برنامه‌های خودش را می‌بیند. | Phase 1 | NP-03, PLT-02 |
| MSG-05 | 85 | کاربر موضوع (پرداخت/فنی/پزشک/بازپرداخت/سایر) را انتخاب و پیام می‌دهد ← وضعیت‌ها: باز، در حال رسیدگی، منتظر کاربر، بسته. | پشتیبانی به پرونده پزشکی و گفتگوی درمانی دسترسی ندارد. | کاربر رایگان تیکت ثبت می‌کند. پشتیبانی پاسخ می‌دهد و کاربر اعلان می‌گیرد. پشتیبانی پرونده پزشکی را نمی‌بیند (آزمون منفی دسترسی). تیکت شکایت فقط برای نقش‌های مدیریتی قابل مشاهده است. تیکت بسته‌شده تا ۷ روز با پاسخ کاربر بازگشایی می‌شود | Phase 1 | ADM-02, NTF-01 |
| MSG-01 | 86 | یک گفتگو برای هر اشتراک. پیام در اینترنت ضعیف در صف می‌ماند و وضعیت «در حال ارسال/ارسال نشد» دارد. پاسخ‌دهنده (پزشک یا تیم) با نام نمایش داده می‌شود. | فقط با اشتراک فعال (SUB-05). فقط پزشک تخصیص‌یافته و تیم او. ارتباط درمانی فقط در این کانال (بند قرارداد پزشک). پیام ثابت اورژانس با ۱۱۵. | بیمار بدون اشتراک فعال پیام درمانی جدید نمی‌فرستد ولی سوابق را می‌بیند. پیام ارسال‌نشده دکمه تلاش مجدد دارد. فقط پزشک و تیم تخصیص‌یافته گفتگو را می‌بینند (آزمون API). تصویر/فایل با سقف حجم ارسال می‌شود. شمارنده خوانده‌نشده درست است. ارسال مجدد پس از قطع اتصال پیام تکراری نمی‌سازد. پیام خارج از ساعات پاسخگویی پاسخ خودکار با زمان پاسخ بعدی می‌گیرد | Phase 1 | SUB-01, SEC-02, PLT-05, NTF-01 |
| EDU-02 | 90 | دسترسی هر محتوا از Entitlement اشتراک و تنظیمات محتوا محاسبه می‌شود؛ پس از انقضا طبق post_expiry_content. | لینک فایل‌های پولی موقت و وابسته به نشست. | محتوای قفل با عنوان، کاور و دلیل قفل نمایش داده و پخش نمی‌شود. لینک مستقیم محتوای پولی بدون نشست مجاز کار نمی‌کند. | Phase 1 | EDU-01, SUB-01 |
| EDU-03 | 91 | باز کردن جلسه ← دریافت لینک امن (MED-02) ← پخش تطبیقی HLS ← ثبت موقعیت پخش؛ در قطع اتصال، پخش متوقف و با بازگشت اتصال از همان نقطه ادامه می‌یابد. | — | پخش، توقف، جابه‌جایی، زمان سپری/باقی‌مانده، تمام‌صفحه و سرعت پخش کار می‌کنند. کیفیت به‌صورت خودکار با شبکه تطبیق می‌یابد و قابل انتخاب دستی است. خطای پخش پیام فارسی و دکمه تلاش مجدد دارد. صوت در پس‌زمینه ادامه می‌یابد. انقضای دسترسی حین پخش، پخش جلسه بعدی را متوقف می‌کند ولی جلسه جاری تا پایان لینک امن پخش می‌شود. | Phase 1 | EDU-02, MED-02 |
| EDU-01 | 97 | مدیر محتوا محتوا را می‌سازد و برای هر مورد سطح دسترسی (EDU-02) تعیین و منتشر می‌کند. | ویدیوها روی سرور/CDN داخلی با نسخه کم‌حجم. | همه انواع محتوا قابل ایجاد، مرتب‌سازی و انتشارند. محتوای پیش‌نویس در اپ دیده نمی‌شود. پیش‌نمایش پیش از انتشار کار می‌کند. | Phase 1 | PLT-05, ADM-02, MED-01 |
| EDU-06 | 99 | مدیر محتوا برای هر جلسه زمان آزادسازی (روز X پس از شروع اشتراک) تعیین می‌کند. | — | محتوا براساس «روز پس از شروع اشتراک» یا تاریخ مشخص باز و اعلان می‌شود. محتوای قفل‌شده زمان باز شدن را نشان می‌دهد. | Phase 2 | EDU-02, SUB-02 |
| NTF-01 | 102 | رویداد ← قالب ← کانال‌ها. رویدادهای حیاتی (تأیید/رد پرداخت، انتشار رژیم، درخواست تکمیل، پاسخ پیام) اگر Push تا ۵ دقیقه تحویل نشود با پیامک ارسال می‌شوند. | متن پیامک و اعلان قفل صفحه هیچ اطلاعات پزشکی ندارد. Push خارجی کانال تکمیلی است. | هر رویداد کلیدی اعلان درون‌برنامه می‌سازد. شکست Push پیامک جایگزین می‌فرستد. قالب‌ها در پنل قابل ویرایش‌اند. متن پیامک‌ها اطلاعات پزشکی ندارند. هر رویداد فقط یک بار به هر کانال ارسال می‌شود حتی اگر رویداد تکرار شود. ارسال ناموفق تا ۳ بار تلاش مجدد و در لاگ تحویل ثبت می‌شود | Phase 1 | PLT-03 |
| NTF-02 | 103 | کار زمان‌بندی‌شده روزانه یادآوری‌ها را ارسال می‌کند. | حداکثر یک یادآوری غیرحیاتی در روز؛ ساعات سکوت ۲۲ تا ۸. | هر یادآوری در زمان درست و فقط یک بار ارسال می‌شود. در ساعات سکوت ارسال نمی‌شود. | Phase 1 | NTF-01, SUB-02 |
| HOME-02 | 106 | ساختار ثابت تب‌ها؛ وضعیت‌های خالی (Empty state)، بارگذاری و خطا برای همه صفحات. | — | هر تب صفحه درست را باز می‌کند. صفحات بدون داده پیام راهنما دارند. خطای شبکه پیام فارسی و تلاش مجدد دارد. | Phase 1 | PLT-01 |
| HOME-01 | 107 | سیستم وضعیت را از سفارش، اشتراک و پرونده تعیین می‌کند و کارت مربوط را نمایش می‌دهد. ماتریس ۹ وضعیت در شیت 12. | هر وضعیت دقیقاً یک اقدام اصلی دارد. | برای هر ۹ وضعیت کارت و دکمه درست نمایش داده می‌شود. تغییر وضعیت (مثلاً تأیید پرداخت) با بازخوانی صفحه دیده می‌شود. | Phase 1 | SUB-01, MR-04, PAY-04, HOME-02 |
| DOCM-01 | 128 | ادمین حساب می‌سازد؛ پزشک پروفایل را ویرایش می‌کند؛ تغییرات عمومی پس از تأیید ادمین منتشر می‌شود. | — | پزشک جدید پس از انتشار در فهرست دیده می‌شود. ویرایش پزشک تا تأیید ادمین عمومی نمی‌شود. | Phase 1 | ADM-02 |
| DOCM-02 | 129 | ادمین مدارک را بررسی و «تأییدشده» می‌زند؛ ۳۰ روز پیش از انقضا هشدار. | — | پزشک بدون مدرک تأییدشده نشان احراز ندارد. صلاحیت تجویز برای SAF-05 قابل ثبت است. | Phase 1 | DOCM-01, PLT-05 |
| DOCM-03 | 130 | اطلاعات در پروفایل و گفتگو نمایش داده می‌شود؛ در مرخصی پیام خودکار ارسال می‌شود. | — | ساعات در پروفایل و گفتگو درست نمایش داده می‌شود. پیام کاربر در مرخصی پاسخ خودکار می‌گیرد. | Phase 1 | DOCM-01 |
| DOCM-04 | 131 | با رسیدن به سقف، خرید پکیج‌های پزشک غیرفعال؛ در ۸۵٪ ظرفیت هشدار به ادمین. | — | در سقف ظرفیت سفارش جدید ثبت نمی‌شود. هشدار ۸۵٪ ارسال می‌شود. | Phase 1 | DOCM-01 |
| DOCM-07 | 134 | ادمین تاریخ پایان همکاری را ثبت می‌کند ← توقف فروش ← فهرست اشتراک‌های فعال با گزینه ادامه تا پایان دوره/انتقال/بازپرداخت ← اطلاع‌رسانی به بیماران ظرف ۴۸ ساعت ← قطع دسترسی پزشک و تیم در تاریخ پایان. | پرونده‌ها نزد هیل‌فیت باقی می‌مانند. | همه اشتراک‌های فعال پزشک تعیین تکلیف می‌شوند پیش از قطع دسترسی. | Phase 2 | PKG-04, ADM-04, FIN-03 |
| PLT-03 | 150 | اپ و پنل روی شبکه داخلی (در قطعی اینترنت بین‌الملل) کار می‌کنند. | Push خارجی فقط کانال تکمیلی. | با قطع دسترسی بین‌الملل در محیط آزمایشی، ورود، خرید، پیام و رژیم کار می‌کنند. | Phase 1 | — |
| PLT-11 | 152 | هر کار با کلید یکتا ثبت می‌شود؛ شکست موقت تا سقف تلاش مجدد می‌شود؛ شکست نهایی در فهرست خطاها برای عملیات/فنی دیده می‌شود. | عملیات حساس (فعال‌سازی اشتراک، تمدید گروهی، پرداخت) Idempotent هستند. | اجرای دوباره یک کار با همان کلید اثر تکراری ندارد. کار ناموفق تا ۳ بار تلاش مجدد و سپس در فهرست خطا ثبت می‌شود. | Phase 1 | PLT-03 |
| PLT-04 | 153 | همه صفحات اپ و پنل از اجزای مشترک بومی‌سازی استفاده می‌کنند. | ذخیره تاریخ به UTC و مبلغ به عدد صحیح. | همه تاریخ‌ها شمسی و همه مبالغ با جداکننده تومان نمایش داده می‌شوند. ورود اعداد فارسی و انگلیسی هر دو پذیرفته می‌شود. اهداف لمسی حداقل ۴۴px. | Phase 1 | — |
| PLT-05 | 154 | همه ماژول‌ها فایل را از این سرویس ذخیره و دریافت می‌کنند. | بدون URL عمومی دائمی؛ حذف متادیتای مکان تصاویر. | فایل بدون نشست مجاز قابل دانلود نیست. لینک پس از انقضا کار نمی‌کند. فایل با نوع غیرمجاز رد می‌شود. | Phase 1 | PLT-03 |
| PLT-01 | 156 | کاربر iOS از صفحه نصب PWA و کاربر اندروید از فروشگاه یا APK نصب می‌کند. | کانال‌های انتشار طبق OD-10. | اپ روی اندروید ۸+ و Safari iOS (PWA) نصب و اجرا می‌شود. راهنمای نصب PWA در وب موجود است. | Phase 1 | PLT-03, PLT-04 |
| PLT-02 | 158 | در قطع اتصال، داده ذخیره‌شده با برچسب «آخرین به‌روزرسانی» نمایش داده می‌شود. | هیچ داده‌ای بی‌صدا از دست نمی‌رود. داده آفلاین روی دستگاه رمزنگاری‌شده است و با خروج از حساب پاک می‌شود | آخرین رژیم و ۵۰ پیام اخیر بدون اینترنت قابل مشاهده‌اند. وضعیت اتصال به فارسی نمایش داده می‌شود. | Phase 1 | PLT-01 |

## HOME-01 exact nine states (sheet12)

| Row | State | Main message | Raw action(s) |
| --- | --- | --- | --- |
| 233 | تازه‌وارد | به هیل‌فیت خوش آمدید | مشاهده پزشکان / کمک در انتخاب |
| 234 | رایگان بدون پزشک | پزشکان مناسب هدف شما | پزشکان پیشنهادی + محتوای رایگان |
| 235 | منتظر معرفی پزشک | درخواست شما در حال بررسی است | مشاهده وضعیت |
| 236 | سفارش پرداخت‌نشده | سفارش HF-… منتظر پرداخت است | پرداخت / لغو |
| 237 | منتظر تأیید پرداخت | پرداخت شما در حال بررسی است | مشاهده جزئیات |
| 238 | پرونده ناقص | برای شروع، پرونده را کامل کنید (x از y) | ادامه تکمیل پرونده |
| 239 | منتظر رژیم | پزشک در حال آماده‌سازی برنامه شماست | شروع آموزش هفته اول |
| 240 | اشتراک فعال | روز x از y — برنامه فعلی | مشاهده رژیم / پیام به تیم |
| 241 | رو به انقضا / منقضی | دوره شما … روز دیگر تمام می‌شود / تمام شد | تمدید / مشاهده سوابق |

One primary required. Active «مشاهده رژیم» primary and «پیام به تیم» secondary accepted in visual; other multiple-action splits proposed; no precedence inferred.

## Entitlement catalog (sheet12 rows216–228)

| Row | Key | Type | Meaning | Example | Phase |
| --- | --- | --- | --- | --- | --- |
| 216 | plan_count | عدد | تعداد برنامه غذایی اصلی | 1 | Phase 1 |
| 217 | revision_count | عدد | تعداد اصلاح رژیم | 2 | Phase 1 |
| 218 | care_messaging | بله/خیر | گفتگوی درمانی | بله | Phase 1 |
| 219 | response_sla_hours | عدد (ساعت کاری) | زمان پاسخ وعده‌داده‌شده | 24 | Phase 1 |
| 220 | duration_days | عدد | مدت خدمات درمانی | 30 | Phase 1 |
| 221 | start_policy | انتخاب | شروع مدت: اولین رژیم یا حداکثر N روز | first_plan / 14 | Phase 1 |
| 222 | required_forms | فهرست | فرم‌های پذیرش الزامی | عمومی + ورزشی | Phase 1 |
| 223 | content_collections | فهرست | مجموعه‌های محتوای اختصاصی | شروع درست | Phase 1 |
| 224 | post_expiry_content | انتخاب | دسترسی محتوا پس از انقضا | قفل / باز | Phase 1 |
| 225 | medication_supervised | بله/خیر | پکیج تحت نظارت دارویی (SAF-05) | خیر | Phase 1 |
| 226 | voice_messages | بله/خیر | پیام صوتی (MSG-07) | بله | Phase 2 |
| 227 | checkin_interval | عدد (روز) | دوره Check-in (TRK-01) | 7 | Phase 2 |
| 228 | habit_tracking | فهرست | عادت‌های فعال (HAB-01) | آب، خواب | Phase 3 |

## Sub-features (sheet12)

| Row | Feature | Sub-feature ID | Name | Detail | Effective phase |
| --- | --- | --- | --- | --- | --- |
| 3 | PLT-05 | PLT-05.1 | بررسی محتوای فایل (نوع واقعی و بدافزار) | — | Phase 1 |
| 4 | PLT-05 | PLT-05.2 | پاک‌سازی فایل‌های بلااستفاده | — | Phase 2 |
| 5 | AUTH-01 | AUTH-01.1 | ارسال و تأیید OTP | کد ۶ رقمی، اعتبار ۲ دقیقه | Phase 1 |
| 6 | AUTH-01 | AUTH-01.2 | محدودیت نرخ (Rate limit) | به ازای شماره و IP | Phase 1 |
| 7 | AUTH-01 | AUTH-01.3 | ارسال مجدد کد | پس از ۶۰ ثانیه | Phase 1 |
| 8 | AUTH-01 | AUTH-01.4 | مدیریت نشست و خروج | توکن کوتاه‌عمر + تمدید | Phase 1 |
| 9 | AUTH-01 | AUTH-01.5 | پیام خطای سرویس پیامک و راه تماس جایگزین | ثبت رویداد خطا برای پایش | Phase 1 |
| 10 | AUTH-01 | AUTH-01.6 | پرشدن خودکار کد (one-time-code / WebOTP) | کاهش خطای ورود کد | Phase 1 |
| 11 | AUTH-01 | AUTH-01.7 | ارسال از سرویس‌دهنده دوم یا تماس صوتی (Failover) | در صورت خرابی سرویس اصلی | Phase 2 |
| 15 | AUTH-03 | AUTH-03.1 | پس‌گرفتن رضایت پیام بازاریابی | از «حساب من»؛ اثر فوری بر ارسال‌ها | Phase 1 |
| 24 | EDU-01 | EDU-01.1 | دسته‌بندی محتوا | — | Phase 1 |
| 25 | EDU-01 | EDU-01.2 | فایل آموزشی قابل دانلود (PDF) | — | Phase 1 |
| 26 | EDU-01 | EDU-01.3 | برچسب‌گذاری | — | Phase 2 |
| 27 | EDU-01 | EDU-01.4 | زمان‌بندی انتشار | — | Phase 2 |
| 28 | EDU-01 | EDU-01.5 | محتوای مرتبط (دستی) | — | Phase 2 |
| 29 | PKG-02 | PKG-02.1 | فیلدهای پایه پکیج | نام، توضیح، قیمت (تومان)، مدت، گروه هدف | Phase 1 |
| 30 | PKG-02 | PKG-02.2 | کاتالوگ حق استفاده‌ها | کلید + نوع + مقدار | Phase 1 |
| 31 | PKG-02 | PKG-02.3 | اتصال فرم‌های الزامی | از MR-05 | Phase 1 |
| 32 | PKG-02 | PKG-02.4 | اتصال مجموعه محتوا | از EDU-01 | Phase 1 |
| 33 | PKG-02 | PKG-02.5 | پیش‌نویس پزشک | انتشار با ادمین | Phase 1 |
| 34 | PKG-02 | PKG-02.6 | اعتبارسنجی تنظیمات و جلوگیری از تناقض | مثلاً SLA بدون پیام‌رسان، پکیج دارویی با پزشک فاقد صلاحیت، مدت صفر | Phase 1 |
| 35 | PKG-02 | PKG-02.7 | تکثیر پکیج (Duplicate) | ساخت پکیج مشابه برای پزشک دیگر | Phase 1 |
| 36 | PKG-02 | PKG-02.8 | پیش‌نمایش صفحه فروش پیش از انتشار | — | Phase 1 |
| 37 | DOC-02 | DOC-02.1 | ویدیوی معرفی پزشک | آپلود از CMS | Phase 2 |
| 38 | NTF-01 | NTF-01.1 | مرکز اعلان‌ها با وضعیت خوانده‌شدن | — | Phase 1 |
| 39 | NTF-01 | NTF-01.2 | جلوگیری از ارسال تکراری (کلید یکتای رویداد) | — | Phase 1 |
| 40 | NTF-01 | NTF-01.3 | تلاش مجدد و ثبت وضعیت تحویل هر کانال | — | Phase 1 |
| 41 | NTF-01 | NTF-01.4 | گزارش تحویل و خطا | — | Phase 2 |
| 42 | PAY-06 | PAY-06.1 | درخواست بازپرداخت از داخل اپ | در MVP از طریق تیکت | Phase 2 |
| 44 | PAY-05 | PAY-05.1 | پرداخت پس از انقضای مهلت سفارش | بازگشایی کنترل‌شده سفارش منقضی با قیمت قفل‌شده و ثبت دلیل | Phase 1 |
| 45 | PAY-05 | PAY-05.2 | پرداخت برای سفارش اشتباه | انتقال پرداخت به سفارش درست همان کاربر با Audit | Phase 1 |
| 46 | SUB-03 | SUB-03.1 | تاریخچه اشتراک‌ها | فهرست همه دوره‌های قبلی با پزشک، پکیج و تاریخ | Phase 1 |
| 47 | SUB-04 | SUB-04.1 | یادآوری خدمات استفاده‌نشده پیش از انقضا | مثلاً «۱ اصلاح رژیم استفاده نشده» | Phase 2 |
| 48 | SUB-06 | SUB-06.1 | توقف موقت (Pause) توسط خود کاربر | حداکثر ۱۴ روز در دوره | Phase 2 |
| 49 | MR-01 | MR-01.1 | منشأ داده هر فیلد | بیمار، تیم درمان، کلینیک حضوری، سنجش رایگان | Phase 1 |
| 53 | NP-03 | NP-03.1 | فراخوانی (Recall) نسخه اشتباه | با Audit و اطلاع به بیمار | Phase 1 |
| 54 | NP-04 | NP-04.1 | برچسب «منقضی» و یادآوری بازبینی برنامه | — | Phase 2 |
| 59 | MSG-01 | MSG-01.1 | پیام متنی و وضعیت خوانده‌شدن | — | Phase 1 |
| 60 | MSG-01 | MSG-01.2 | ارسال تصویر و فایل | — | Phase 1 |
| 61 | MSG-01 | MSG-01.3 | نمایش ساعات و زمان پاسخ | از DOCM-03 | Phase 1 |
| 62 | MSG-01 | MSG-01.4 | پیام ثابت اورژانس | — | Phase 1 |
| 63 | MSG-01 | MSG-01.5 | صف ارسال در اینترنت ضعیف | — | Phase 1 |
| 64 | MSG-01 | MSG-01.6 | جلوگیری از ارسال تکراری | شناسه یکتای پیام سمت کاربر (Idempotency) | Phase 1 |
| 65 | MSG-01 | MSG-01.7 | پیام خودکار خارج از ساعات پاسخگویی | براساس DOCM-03 | Phase 1 |
| 66 | MSG-01 | MSG-01.8 | گزارش پیام نامناسب/سوءاستفاده | — | Phase 2 |
| 67 | MSG-01 | MSG-01.9 | جست‌وجو در گفتگو | — | Phase 3 |
| 69 | MSG-05 | MSG-05.1 | دسته شکایت و ارجاع به مدیر عملیات | شکایت از پزشک یا خدمت با مسیر جدا | Phase 1 |
| 70 | MSG-05 | MSG-05.2 | بازگشایی تیکت تا ۷ روز پس از بستن | پس از آن تیکت جدید با ارجاع به قبلی | Phase 1 |
| 71 | MSG-05 | MSG-05.3 | وضعیت «منتظر کاربر» با توقف زمان‌سنج | — | Phase 2 |
| 72 | EDU-03 | EDU-03.1 | کنترل‌های پایه | پخش/توقف، جابه‌جایی، زمان سپری/باقی‌مانده، تمام‌صفحه | Phase 1 |
| 73 | EDU-03 | EDU-03.2 | سرعت پخش و انتخاب کیفیت/کیفیت تطبیقی | — | Phase 1 |
| 74 | EDU-03 | EDU-03.3 | ادامه از آخرین موقعیت روی همان دستگاه | — | Phase 1 |
| 75 | EDU-03 | EDU-03.4 | بازیابی پس از قطع اینترنت و تلاش مجدد | — | Phase 1 |
| 76 | EDU-03 | EDU-03.5 | پخش صوت در پس‌زمینه و جلسه بعدی | — | Phase 1 |
| 77 | EDU-03 | EDU-03.6 | زیرنویس فارسی | — | Phase 2 |
| 78 | EDU-03 | EDU-03.7 | ادامه پخش بین دستگاه‌ها | از EDU-04 | Phase 2 |
| 79 | NTF-02 | NTF-02.1 | یادآوری کاربران غیرفعال | — | Phase 2 |
| 80 | NTF-02 | NTF-02.2 | یادآوری تمدید پس از انقضا | روز ۳ و ۱۴ پس از انقضا؛ یک بار | Phase 2 |

## Lifecycle guardrails
PAY-07 online gateway is Phase 2; no auto-renewal. PAY-01 creates order with locked amount and destination; 48h deadline. PAY-02 shows exact order bank instructions, PAY-03 submission, PAY-04 manual valid approval; SUB-01 creates one snapshot awaiting start and education access per entitlement. SUB-02 first plan starts treatment; if record incomplete at configured default 14 days after approval, start automatically, reminders 3 and 1 days before (default day11/13, AC2 row54); no client-side invented queue precedence. SUB-04 manual renewal uses current version, early paid renewal queued next day after end; balances not transferred unless allowed. No terms fabricated for OD-02 or OD-06. See open decisions.

## DOC-03 integration note (v0.5.0)
Master row14: four form categories, free submission, authorized staff records 1–2 recommendations, four exact states and configured response time, notification then purchase. No automatic matching/assignment/order/subscription. Form cardinality/validation, duplicate/edit/cancel/reopen/closure not defined. OD-15 reference mismatch vs pending OD-06 one working day proposal; do not treat as commitment. HOME matrix row235 exact waiting message/action. SEC-02 nonclinical medical-form/chat restrictions; specific referral free text authorization unresolved. Stopped/full cannot buy; PKG-01 terms before PAY-01; no direct purchase. See [DOC-03 handoff](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md).

## AUTH onboarding integration — v0.6.0
Master 01 r4 AUTH-01: no password, SMS OTP 6 digits, 120s validity, resend after60, five failed attempts invalidate, 3 requests/10min per number + IP limit, server enforcement, session until logout/expiry; AC1–8 09 r2–7/96–97. AUTH-01.1–.6 12 r5–10 (Phase1), .7 second provider/voice Phase2. AUTH-02 01 r9: one stage five fields, exact six goals, name and goal gate, Jalali DOB, draft persists/resumes, age for SAF-03 purchase (OD-03 pending). AUTH-03 01 r2: mandatory terms/privacy before registration completion, separate remote healthcare/health data consent before medical intake, optional marketing (withdrawal AUTH-03.1 12 r15 immediate), version records user/type/version/time/device, updated applicable terms next login; 09 r8–11. ADM-05 configured documents/contact, no invented legal terms; NTF-03 is Phase2. AUTH-09 support recovery + new OTP, unique identity/revoke sessions; AUTH-11 authorized restrictions, no medical deletion; no auto ban based on OTP error. No local UI-only security; all tests pending. HOME state source unchanged. See [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md).

## Group 07 canonical update
Manual external card-to-card, receipt not proof. PAY-01 locks order version/amount/assigned account/deadline 48h, expiry and eligibility server-authoritative; PAY-06 cancellation only before evidence submitted. PAY-03 tracking OR receipt, no unsupported reported amount; PAY-04 valid bank match only; pending never approved. SUB-01 create within 1min idempotently; EC-03 intermediate «در حال فعال‌سازی», escalation 15min; SUB-02 period distinct; AUTH-03 clinical consent first, education per actual access. PAY-05 supplementary same order 48h, excess pending refund, wrong/late controlled ops; PAY-12 reversal preserves records, SUB-10/FIN-03 actual effects. FIN-02 assigned account preserved. PAY-11 own history and separate domain states. PAY-07/08/06.1 excluded Phase2. No refund policy or SLA invented. PWA owner requirement: no financial offline submission or general-purpose sensitive cache; PLT-02 separate protected clinical offline boundary. Full rules/source evidence: [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md).

## Group 08 — subscription lifecycle
Valid approval → one subscription snapshot, waiting/queued; EC-03 pending activation distinct, 1 min expected creation; 15-min alert condition. SUB-02 first plan starts, default 14 days only if record incomplete from approval, notices day11/13, configurable. No doctor-delay auto-start inference. End=start+duration; next starts day after end per SUB-04; timestamp vs last covered day contract unresolved, see fixture convention. Server-authoritative dates and balances, consumption after actual service not opening. No active same-area overlap, no recurring charge, unused not carried unless explicitly allowed, short follow-up if configured. SUB-05 records remain, patient cannot send new care messages, team-only 72h pre-expiry replies, general support, education configured post_expiry_content. SUB-06/11 authoritative extensions, no user date edits; SUB-10 suspension stops new service, history retained, cancellation irreversible except new purchase, not refund. PAY-12 reversal preserves records. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
- MR-01 one persistent patient record across doctors; provenance MR-01.1, immutable before/after Audit internal. No patient confidential notes MR-08 or internal SAF flags.
- AUTH-03 medical consent separate before first applicable form, current version checked server-side, user/type/version/time/device; no fake legal text.
- MR-02/05 render assigned immutable versioned templates with configured field types/order/validation; autosave ack, last saved step, retry with retained data, no MR-06 conditional logic.
- MR-03 five categories, date, JPG/PNG/PDF 10MB/file, compression, actual progress, retry whole (true resume Phase2), temporary authorized links, file signature/malware/location metadata validation.
- MR-04 exact five states, request branch not mandatory; only requested fields, supplementary returns queue, notification each change; pause NP-01 waiting time only, no subscription pause or auto approval.
- SAF-01 positive configured answers flag internally, physician-only flagged plan publication, doctor-determined in-person path to admin; no automated diagnosis. OD-08/06 pending.
- SUB-02 start on first plan or configurable default 14 days incomplete after approval; reminders 11/13; no doctor-delay auto-start invention. SUB-05 history remains available. SEC-02/03/04 server enforced, no general private PWA cache. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
NP-03/04/05: only authorized published files; original PDF/image and history, no draft/recall; first valid publication starts term per SUB-02 (auto-start exception), revision does not restart. Request does not consume, actual non-physician-error revised publication consumes one; zero guidance and no standard request, staff override only. Preserve history after expiry. MR-04 pause only queue clock. PLT-02 latest encrypted local plan, clear on logout; queue is for messages, not revision; recall revocation online and revalidation on reconnect; no promise of remote deletion offline or exported files. SAF-06 Phase2 vs EC-08 Phase1 incident dependency open. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
MSG-01/04/05, 12 r59–71: one thread per subscription; active + care entitlement for new care messages; history retained after expiry, team may answer eligible pre-expiry messages within 72h; no patient sending. Support free users, selected text only on referral, no clinical access; complaint manager-only staff workflow; reopen within 7 days from closure or create new referenced ticket. Support refund ticket ≠ refund, payment acknowledgement ≠ approval. PLT-02 encrypted latest 50 messages + queue, stable client ID and revalidate on reconnect; no support offline mutation assumed. Scope Phase 2+ deferred per Handoff. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
AUTH-04 basic profile + goal, five editable fields only; mobile read-only, AUTH-09 support-assisted new OTP/unique phone/same account/all sessions revoked/Audit. AUTH-02 name+goal gate, no all-five mandatory assumption; DOB→SAF-03 backend purchase. AUTH-03 registration and medical gates distinct; optional marketing immediate withdrawal AUTH-03.1, NTF-03 Phase2. SEC-06 Phase2, MVP support ticket/manual retention per OD-19; no direct erase. AUTH-11 restrict operations, revoke sessions, preserve history; OD-14 pending. Logout revocation and PLT-02 encrypted cleanup, no silent loss; offline handling open. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
NTF-01/01.1–3 + NTF-02: key events in-app, supplementary Push, critical SMS fallback if Push not delivered in 5 min, dedup per event/channel, up to 3 retries, channel-specific logs. Read status independent of delivery and domain state. Reminders 24h, 1/3/7, configurable auto-start N−3/N−1 (11/13 default), 7/2 expiry, max1 noncritical/day, quiet22–08. Backend scheduler only. NTF-01.4/02.1/02.2/03/05 Phase2; CV-163 and CV-158 discrepancies preserved. NP-03 direct SMS vs fallback and EC-43 timing exceptions unresolved. Consent withdrawal immediate, generic external content, backend access checks, no new notification offline cache. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
