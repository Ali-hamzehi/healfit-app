# Healfit — AUTH-04 My Account, Profile & Privacy

**Group 13 · Owner-selected references · Package v0.12.0 · 2026-12-12**

Scope: patient-facing installable PWA, not CRM or a new frontend project. Design approval is not functional verification. [W] direct workbook requirement; [O] owner decision; [P] proposed UX/geometry/interface; [F] fictional fixture; [U] unresolved. In conflicts, implement workbook business rules and explicit owner corrections, not raster text. No code, no production API contract, no new imagery. All previous approved screens remain unchanged. Group 12 Education & Content: **Deferred — Visual Design Only** [O]; retain MVP, group number and navigation route. Package revision 0.12.0 is not screen group 12.

## 1. References and source authority

| Screen | Selected image | Source and implementation correction |
|---|---|---|
| 13A — My Account | [PNG](13A-my-account.png) | Second composition, left; exact original pixels, 461×1024. Charcoal identity, red edit CTA, 2×2 access grid, correct physical tabs. |
| 13B — Edit Profile | [PNG](13B-edit-profile.png) | Second composition, middle; exact original pixels, 461×1024. Five fields, six goals, read-only mobile, disabled save. |
| 13C — Privacy & Consents | [PNG](13C-privacy-consents.png) | Existing isolated right-hand reference, 474×1024, exact crop from `a_clean_high_resolution_composite_of_three_vertic.png`. Owner described fourth composition; available fourth candidate has privacy on the left, while this crop matches the explicit separate consent sections and withdrawal button. Selection by matching visual content is provisional as to ordinal provenance, not a redesign. Confirm exact source if ordinal matters. |

All are PNG lossless pixel crops (not rescaled). Source SHA-256 and crop coordinates in [manifest](../../00-project/PACKAGE-MANIFEST.json). Raster dimensions are not the CSS viewport. Preserve original design as visual guidance; implement actual semantic components. Correct back arrow to RTL right; no clipping or smaller tap targets to imitate raster. No new asset or legal copy derived from screenshots.

Source: [original workbook](<../../04-product-requirements/healfit Development Feature List & Roadmap .xlsx>), direct physical worksheet row numbers, read-only OOXML cell values; prior [AUTH handoff](../06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md), [PAY](../07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md), [SUB](../08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md), [MR](../09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md), [MSG](../11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md), [Home](../01-home/HOME-01-HANDOFF.md). Workbook and prior handoffs are authoritative on their respective domain boundaries; shared [tokens](../../01-design-system/DESIGN-TOKENS.json), [navigation](../../01-design-system/NAVIGATION.md), [PWA](../../05-engineering-handoff/PWA-REQUIREMENTS.md) remain canonical.

## 2. Documented business requirements

- [W] AUTH-04 (01 r10, 02 r17, 12 r12, CV-007): view/edit basic info and goal from My Account; save changes; logout invalidates session. Mobile change only AUTH-09. No profile photo or clinical form. AUTH-02 (01 r9) defines a single-stage five-field initial form, incomplete persistence, name and goal gate before Home. It does **not** define that every field is mandatory or a definitive first vs last name requiredness matrix. AUTH-04 has no distinct numbered AC in sheet 09; use Master acceptance text, not fabricated AC. Maintain saved account identity; no reset of onboarding. 
- [W] AUTH-01.4 (12 r8) short-lived token + refresh; AUTH-01 normalization and OTP rules from Group 06 still apply. AUTH-04 requires session invalidation; ordinary logout is current applicable session, not a new all-devices management feature. AUTH-09 successful number change invalidates all existing sessions. AUTH-06 device management is Phase 2.
- [W] AUTH-03 (01 r2; 09 r8–11) three independent consent purposes: registration terms/privacy mandatory to finish signup; remote service + health-data-processing mandatory before first medical form; marketing optional. Text loaded from settings ADM-05; store user/type/document version/acceptance time/device; authorized admin visibility outside this scope. New applicable text version triggers reacceptance at next login. AUTH-03.1 (12 r15) withdraw marketing from account, immediate effect on sends. NTF-03 (01 r104) is Phase 2. Essential notices remain independent (NTF-01 and CV-162). No unrestricted withdrawal of mandatory consent or implied blanket reacceptance of marketing.
- [W] AUTH-09 (01 r5, 09 r98–100, EC-13): support-assisted request; authorized staff verify identity using appropriate evidence, verify OTP at new number, reject if belongs to another account, record reason/evidence and Audit, revoke all sessions. AUTH-10 controlled merge is Phase 2, not a fallback automatic merge. AUTH-09.1 self-service two-sided OTP is Phase 2. No patient-facing staff verification screens.
- [W] AUTH-11 (01 r6, 09 r101–102) Phase 1 P1, deferrable under pending OD-14 (10 r15). Restrict purchase, messaging and upload, revoke sessions; exact restricted message and support path at login. Preserve records; active subscription handled via SUB-10, not an automatic expiry/extension. Recovery restores access subject to real permissions. Don't expose records without authorization while account restricted.
- [W] PAY-11 (01 r43) own orders only; SUB-03.1 (12 r46) period history; SUB-05 (01 r32, 09 r57–59) authorized prior clinical records/plans/conversations remain accessible after expiration, no new therapeutic messages, support available. MR-01 (01 r67) unified persistent patient medical record is separate from basic profile; consent gate applies to medical forms, not invented blanket gate on already-authorized record viewing. MSG-05 (01 r85, 09 r78–79) support available to users without subscription and no clinical record access. Do not duplicate these destinations.
- [W] SAF-03 (01 r60, EC-30) age derived from actual DOB, purchase guard under 18 unless authorized package/policy (OD-03 pending); not a signup ban. Backend determines eligibility at purchase and verifies DOB changes. No clinical flag or diagnosis visible in account.
- [W] SEC-06 (01 r146, CV-012 13 r15, EC-16) dedicated deletion Phase 2, MVP support ticket/manual flow only. No immediate self-service erase or promised deletion date; legal retention under OD-19 pending. SEC-02 server role/patient access checks; SEC-03 TLS/storage encryption; SEC-04 authorized Audit, immutable history; no internal logs/evidence visible to patient.
- [W] HOME-02 (01 r106) five destinations and conditional care/discovery; all screens loading/empty/error/retry. PLT-01 (01 r156) installable PWA web/iOS and Android channels under OD-10; owner confirms browser + standalone PWA. PLT-04 (01 r153) RTL, Persian and Latin digits, Jalali dates, Toman, min44 targets. PLT-02 (01 r158, 09 r86–87) encrypted offline latest plan, subscription summary, 50 recent messages and queue, no silent loss, cleanup at logout. NFR-30 (16 r33) release gate for encryption/purge. No general offline profile or consent mutation, no new general-purpose cache for private data.

## 3. Shared system and responsive geometry [O/P]

Reference 390×844 CSS px, support 320–430 and zoom; page x16 (x12–16 at narrow width using existing shared rules), column width 358 at390. Warm `bg.canvas #FAF8F7`, white `bg.surface #FFFFFF`, `bg.charcoal #202024`, `bg.nav #19191C`, `brand.crimson #D71935`, `brand.action #BE1230`, pressed `#A60F29`, burgundy `#680B23`, soft red `#FCE8EB`, text `#151515`/`#59555A`, on-dark `#FFFFFF`/`#D1CDD0`, border `#E6E0E0`. Semantic green `#185B32`/`#E4F0E4`, warning `#754600`/`#FFF2DB`, error `#9E1730`/`#FCE8EB`, disabled `#666268`/`#EEE9E6`. Use existing tokens, not a second palette. Border/focus contrast test; optional control border #93858A if shared token approved. Decorative curve SVG/CSS uses brand colors, clipped within card, no interference with content; original logo image only. No heavy gradients or extra photos. Font Vazirmatn, fallbacks Tahoma/system per shared tokens. Title 24/36/700; section 18/28/700; name 15/24/600 (hero name proposed 22/32/700); body 14/22/400; CTA 15/24/700; metadata 12/20/400; hint 13/22/400. Nav 11/16/500 active700. Spacing 4/8/12/16/20/24/32/40/48. Hero/card r24, compact r20, button r16, badge r8, pill999; optional surface shadow 0 2 10 rgba(21,21,21,.04), nav 0 4 16 rgba(21,21,21,.12) from existing tokens, otherwise matte. Header logo ~104×43, header row min44, title wraps; compact back/notification touch44. All controls min44, preferred form field/CTA 48–52. Section gap16–24, control gap8–12. Heights content-driven. No screenshot used as page background.

SignatureBottomNavigation exactly existing shared component; physical left→right «حساب من | آموزش | خانه | پیام‌ها | مراقبت من / پزشکان و پکیج‌ها». At390 x8 width374, h64–76, r26, bottom12 + safe inset; center56×56 raised8; house outline white on inactive charcoal. Only account selected on 13A (crimson with text). Avoid RTL reversal via stable explicit physical slots. Tab labels wrap; keep ≥44 hit region and aria-current only actual destination. Dynamic care/discovery service mode, pending/expired ambiguity carried forward. Education tab remains visible/routable per MVP; no new designs or false completion. 13B/C focused subpages hide tabs [P], restore on return. No overlapping bars. Reserve nav base+protrusion+offset+safe inset+16 for scrolling.

## 4. 13A — حساب من

Hierarchy: AppShell → AppHeader (official logo, notification access) → H1 «حساب من» → AccountProfileCard → section «دسترسی سریع» → AccountQuickAccessGrid → section «تنظیمات حساب» → AccountSettingsItem ×4 → standalone logout → SignatureBottomNavigation.

| Region | Layout and exact copy | Data / behavior |
|---|---|---|
| Header | Shared compact brand, 44 notification icon; title «حساب من» | Actual unread count or dot only if >0; authorized Notification Center route; visual coverage outstanding, no fake page |
| Profile | Full width ~358, r24, padding16, gap8–12; charcoal, crimson curve below content, generic user icon circle56–64 soft red. «سارا احمدی»، `09123456789`, «هدف اصلی: کاهش وزن». Crimson full-width CTA «ویرایش اطلاعات شخصی» h48 | Current authenticated profile, full number LTR isolated, goal localized. Missing optional last name/goal: no invented text, use actual value or «ثبت نشده»; required gate from AUTH. No image upload. Open 13B, not 06C onboarding. |
| Quick access | 2 columns (173×~88–104 at390, gap12); neutral/soft-red surfaces, 24 outline icons, wrap text | «سفارش‌ها و پرداخت‌ها» → existing 07G; «سوابق اشتراک‌ها» → 08E; «پرونده پزشکی» → 09B or appropriate existing gate; «پشتیبانی هیل‌فیت» → 11D. No duplicate pages, no lock solely due to expiry. Authorization guard on route. |
| Settings | Four compact full rows min48, gap8, border light, icon20–24, RTL chevron-left for forward | «حریم خصوصی و رضایت‌نامه‌ها» → 13C; «تغییر شماره موبایل» → change request sheet; «راهنمای نصب هیل‌فیت» → existing logical shared installation help (outstanding); «درباره هیل‌فیت» → proposed About entry, content/route not designed. No guaranteed native install prompt. |
| Logout | Separate outlined or soft-red action h48, exit icon, «خروج از حساب» | Opens confirmation sheet; no immediate deletion or auto logout upon navigation. |

Loading: header/skeletons, no previous user's data. Empty/missing field use neutral text, no fake user identity. Error «دریافت اطلاعات حساب انجام نشد.» / «تلاش مجدد». Restricted/expired session route from auth; distinguish ordinary expired subscription. Support path valid for free and expired users; restricted account path from authorized auth response.

## 5. 13B — ویرایش اطلاعات شخصی

Focused AppHeader/back (right arrow) → H1 → ProfileForm (reuse 06C field primitives, not onboarding gate) → ReadOnlyMobileField → change-mobile request → action row. Full-width name fields, gender and date side-by-side if fit, stack at320/large text. Label outside input. Single stage; exactly five editable fields. No medical fields, no avatar, email, password, national ID, address, BMI. Existing mobile information is not a sixth editable field.

| Field | UI text | Validation & data |
|---|---|---|
| first name | «نام»; placeholder «نام خود را وارد کنید» | Initial saved name; name gate required [W], precise field rules [U]. Trim whitespace for required check [P]; preserve Unicode Persian/ZWNJ, no invented regex/limit. |
| last name | «نام خانوادگی»; «نام خانوادگی خود را وارد کنید» | Saved surname, separate. Requiredness not established independently; backend rules authoritative. |
| gender | «جنسیت»; «انتخاب جنسیت»; sample «زن» | Actual user gender, configurable options; optional/required per real contract, no final taxonomy invented. |
| birth date | «تاریخ تولد (شمسی)»; «روز / ماه / سال» | Full Jalali date, no arbitrary prefill; saved date shown. DOB date-only, no timezone drift; validate actual calendar/leap days and nonfuture as proposed. No min age for account inferred. |
| primary goal | «هدف اصلی شما از همراهی با هیل‌فیت چیست؟» | Six documented options: «کاهش وزن»، «افزایش وزن»، «تغذیه ورزشی»، «سلامت متابولیک»، «جراحی چاقی»، «سایر». One primary goal/radio treatment [P]; name+goal onboarding gate preserved. |
| read-only account | «شماره موبایل»; `09123456789`; «درخواست تغییر شماره موبایل» | Current number in bidi-isolated LTR, full digits, no input mutation/copy auto; request sheet. |

Date picker reuse 06C: «انتخاب تاریخ تولد»، day «روز»، month «ماه»، year «سال»، «تأیید تاریخ»، «انصراف». Accessible modal/sheet, keyboard input possible, both digit sets normalized. Commit only valid date, cancel retains previous. Age computed dynamically from DOB and authoritative date/time convention; never an editable field. SAF-03 server-side purchase validation; no bypass via changing date, no automatic new age rule, EC-30 correction path remains clinician/audit boundary. Exact DOB contract, age timezone and allowed range pending. 

GoalSelector 2×3, gap8, h64–80+ (content-driven), icon24, neutral default, selected soft-red + action border/check + text/aria-checked. No implied medical recommendations. Save row «ذخیره تغییرات» primary min48 and «انصراف» secondary, wrap/stack if required; scroll above keyboard, no duplicate footer. Disable Save when no semantic diff, invalid, or in flight; no save on back or selection. Compare normalized values with server baseline; do not strip meaningful Persian characters. Form errors tied to fields, global server error with retry. 

| State | Copy and behavior |
|---|---|
| Initial loading | «در حال دریافت اطلاعات…» skeleton, no editable stale account fields. |
| No change | Show actual saved values and disabled «ذخیره تغییرات». |
| Valid modified | Enable Save; action submits only five permitted fields or patch according to real service. |
| Invalid | «لطفاً اطلاعات مشخص‌شده را بررسی کنید.» Field-specific errors from contract; required name/goal cannot be empty. Preserve all drafts. |
| Saving | «در حال ذخیره…» disabled save, prevent duplicate request, preserve data. |
| Confirmed save | «تغییرات ذخیره شد.» Update canonical profile cache, refresh Home/Account; return to account [P] after acknowledgment, no re-onboarding or new account. |
| Failed/unknown | «ذخیره تغییرات انجام نشد.» / «تلاش مجدد»; if unknown outcome, reconcile via fetch before retry. Retain draft. |
| Unsaved/back | Proposed dialog «تغییرات ذخیره نشده‌اند. از این صفحه خارج می‌شوید؟» / «خروج بدون ذخیره» / «ادامه ویرایش». No silent discard. Browser back consistent; page reload preservation for sensitive draft unresolved. |
| Offline | «برای ذخیره تغییرات به اینترنت متصل شوید.» No optimistic success or offline mutation queue; preserve current in-memory edits securely. |

## 6. 13C — حریم خصوصی و رضایت‌نامه‌ها

Focused header/back → H1 → RegistrationConsent section → MedicalConsent section → MarketingConsentCard → deletion support action. Clear distinctions; no mandatory medical consent during registration despite any screenshot label. No general notification settings. Document links open actual authorized current/accepted versions; accessible text viewer (not screenshot); placeholder copy explicitly «نمونه — متن حقوقی تأیید نشده است». No approved policy fabricated.

| Group | Exact UI copy and layout | Data and interaction |
|---|---|---|
| Registration | «رضایت‌نامه‌های ثبت‌نام (الزامی)»; «پذیرش قوانین استفاده و سیاست حریم خصوصی برای تکمیل ثبت‌نام الزامی است.»; rows «قوانین استفاده» and «سیاست حریم خصوصی» | One registration consent purpose may reference two documents; display accepted version/date for each where actual data exists. Reuse 06D for reacceptance. No fabricated consent or toggle to revoke mandatory terms. |
| Medical | «رضایت‌نامه خدمات پزشکی»; «پذیرش این رضایت‌نامه پیش از ورود به نخستین فرم پزشکی الزامی است.»; one row «رضایت‌نامه خدمات از راه دور و پردازش اطلاعات سلامت» | Separate purpose, gate 09A only when applicable. Never label medical consent as signup requirement. Not accepted may link to applicable consent flow; no mandatory acceptance just by visiting account. |
| Marketing | «پیام‌های بازاریابی و پیشنهادها»; «رضایت شما فعال است.» when granted; outlined crimson button «لغو رضایت بازاریابی»; helper «لغو این رضایت، تأثیری بر اعلان‌های ضروری مربوط به حساب و خدمات درمانی ندارد.» | Optional independent purpose. Withdraw explicit intent online; immediate suppression of marketing sends per AUTH-03.1 after server records; no delayed batch policy or silent re-enable. No global categories toggle. If declined/withdrawn: «رضایت بازاریابی فعال نیست.» no withdrawal button. Re-grant UX not approved; do not add. |
| Deletion | «درخواست حذف حساب از طریق پشتیبانی»; «درخواست شما از طریق پشتیبانی بررسی می‌شود؛ حذف حساب بلافاصله انجام نمی‌شود.» | Open existing 11E or support path with optional draft context [P]; no direct deletion, no clinical/financial erase promises or retention duration. No auto submit. |

ConsentDocumentCard: white/neutral row r16–20, padding12, min64, icon24, forward chevron; titles wrap 2+ lines; metadata 12/20. Accepted version and date from actual record, sample «نسخه ۱٫۰ (نمونه) · تاریخ پذیرش: ۱۴۰۵/۰۷/۱۰ (نمونه)» only design data, not legal event. Do not invent version if missing. Current vs accepted version distinct. StatusIndicator text+icon, no color-only. 

| State | UI copy & behavior |
|---|---|
| Accepted current | «پذیرفته شده» + accepted version and date; optional check icon. |
| Not accepted | «پذیرفته نشده»; registration prerequisite enforced; medical only before first form; marketing optional. |
| Updated version | «نسخه جدید در دسترس است؛ پذیرش مجدد لازم است.» applicable required re-consent at next login per AUTH-03; enforce current medical gate when opening form. Precise simultaneous gate priority unresolved. Do not infer consent based on old acceptance. |
| Loading/failed record | «در حال دریافت رضایت‌نامه‌ها…» / «دریافت اطلاعات رضایت‌نامه انجام نشد.» Retry; do not treat missing response as declined/accepted. |
| Document inaccessible | «نمایش متن ممکن نیست. دوباره تلاش کنید.» Never ask acceptance of unreadable unavailable current text. |
| Withdrawing | «در حال ثبت لغو رضایت…» prevent duplicates. No fabricated success. |
| Withdrawn confirmed | «رضایت بازاریابی لغو شد.» update record immediately, marketing disabled. Operational and clinical messages unaffected. |
| Failed/unknown withdrawal | «لغو رضایت ثبت نشد. دوباره تلاش کنید.» Reconcile server if uncertain; show actual known status, no local-only success. |

Record user ID, purpose/type, document version, acceptance timestamp, device data exactly as required AUTH-03-AC1; server audit/authorization, only own applicable safe projection displayed, not raw device fingerprint or internal logs. Versioned texts must come from authorized settings ADM-05. Separate consent record and profile; no auto merge of independent purposes, no checkbox preselection. Retention and legal wording unresolved; no legal compliance claim.

## 7. Additional interaction sheets / restricted account

### ChangeMobileRequestSheet [P] with AUTH-09 [W]
Title «تغییر شماره موبایل»; copy «برای تغییر شماره، درخواست پشتیبانی ثبت کنید. پس از احراز هویت، شماره جدید با کد تأیید بررسی می‌شود.» CTA «ثبت درخواست پشتیبانی» secondary «انصراف». Display current number if useful, read-only. Open existing support creation with proposed optional subject/category suggestion (no forced new category or auto ticket); user confirms. If no access to prior number, auth recovery/support contact from 06A, do not require authenticated route only. Staff verification/OTP belongs to authorized operations flow: ticket → verify identity with reason/evidence → OTP new mobile → uniqueness check → replace number on same account → revoke all existing sessions → record Audit → reauthenticate. Account/patient ID, orders, subscriptions, record and messages unchanged. Collision: deny, «این شماره قبلاً برای حساب دیگری ثبت شده است.» with support route; AUTH-10 Phase 2 referral, no merge. No self-service two-number form or new OTP rules invented. Failed/unknown change: no local identity switch; reconcile authoritative state. Avoid exposing verification evidence to general UI or collecting clinical detail in ticket. Exact recovery channel when unauthenticated pending.

### LogoutConfirmationSheet [P] with AUTH-04/PLT-02/NFR-30 [W]
Title «از حساب خارج می‌شوید؟»; body «با خروج از حساب، اطلاعات آفلاین ذخیره‌شده هیل‌فیت از این دستگاه پاک می‌شود. سوابق ثبت‌شده شما در حساب باقی می‌ماند.» Buttons «خروج از حساب» and «انصراف». Modal bottom aligned, r24 top, pad16/24, focus trap/escape/cancel, min44 controls, safe inset. If pending messages/drafts/uploads exist, show «هنوز اطلاعات ارسال‌نشده دارید.» and offer cancel/return to relevant existing queue, not silent discard. Online: reconcile pending sends (no unauthorized retry), confirm applicable data-loss choice only once policy approved, revoke session server-side, stop refresh/inflight/outbox workers, clear credentials and account-scoped memory/storage/keys/private cached files; remove pending data per approved policy, clear UI/back navigation and route to 06A. Prevent stale callbacks restoring user data after logout. Cross-tab coordination and account isolation; new account never sees previous data. Server-side records not deleted. Offline: local privacy lock/purge and server revocation reconciliation are separate; cannot claim revocation while offline. Exact pending-data handling, offline revocation mechanism, refresh invalidation and multi-tab policy [U] security gate; no silent loss or retained plaintext. If session revoke fails, keep protected UI blocked as appropriate and explicit status/recovery, not fabricated success. Never force insecure token retention to retry logout.

### RestrictedAccountNotice [W/P]
Exact «حساب محدود شده؛ با پشتیبانی تماس بگیرید». Support action «تماس با پشتیبانی» (actual permitted contact route). In restricted auth state no purchasing, messaging or uploading per AUTH-11; backend denies direct API/deep links and queued retries. Revoke sessions; retain medical history server-side. Access to clinical history while restricted requires authoritative policy/authorization (do not equate restriction to expiry or promise read access). SUB-10 determines subscription treatment separately. On authorized unblocking refetch state, no deletion or duplicate account. OD-14 possible deferral still pending; no administrative restriction UI here. No fabricated suspension reason, duration or unlock promise.

## 8. Component specifications [P except explicit requirements]

All components use tokens in §3; text and layouts in §§4–7. All require keyboard/focus visible, semantic labels, screen-reader status/errors, min44 hit targets, RTL text and isolated LTR numbers, text wrapping, no horizontal overflow. Icons from existing shared outline set; decorative icons aria-hidden. State source is service or user input, never screenshot.

| Component | Purpose, geometry, typography, icons | Data, variants, validation & interaction |
|---|---|---|
| AccountProfileCard | r24 full width/pad16/gap8; charcoal, brand curve clipped, name22/32/700, body14/22, user-round56 in circle, edit CTA48 | profile, phone, goal; loading/partial/error; canonical identity only, edit → 13B; wrap long name; no avatar upload |
| AccountQuickAccessGrid | 2 columns, gap12, min88 card r20–24; icon24, label15/24/600; at320 wrap/stack if large text | four explicit destinations, route permissions; loading no fake counts, accessible link names; section «دسترسی سریع» |
| AccountSettingsItem | h48+ r16, border/pad12, icon20, body14/22/600; chevron-left forward | settings label+route; no repeated logos; full row link, disabled only with meaningful explanation; wrap privacy label |
| ProfileForm | full-width scrollable form, field groups gap16, inputs48–52 r16, label15/24, field errors13/22 | five editable fields, canonical saved baseline, semantic dirty, server validation and save states, no duplicates; split name inputs reuse 06C |
| GoalSelector | reuse GoalSelectionGroup/Card, 2×3 r16, gap8, min64, icon24, label14/22 | six fixed documented labels, selected/unselected/error, one goal [P], radio keyboard, check and aria-checked |
| JalaliDatePicker | reuse 06C, field48/calendar20, accessible sheet r24 | complete DOB, day/month/year, valid Jalali dates, normalize digits, cancel/confirm; stack at320; no age field |
| ReadOnlyMobileField | neutral r16 row h48, phone/lock icon20, LTR text15/24 | full account number, read-only, no mutation; separate request CTA; label «شماره موبایل» |
| ConsentDocumentCard | r16–20, pad12 min64, file/shield icon24, label15/24, metadata12/20 | purpose, title, accepted/current version, dates, link; loading/missing/outdated/error; open actual text, no invented version |
| ConsentStatusIndicator | semantic text+icon pill r8, 12/20/600; adequate contrast | accepted/not accepted/outdated/unknown; actual consent, no guessed data; text not color only |
| MarketingConsentCard | soft red/white r24 pad12–16, heading18/28, megaphone24, explanatory copy | marketing state only, granted/withdrawn/never granted/unknown; no mandatory consent toggle, show withdrawal only if eligible |
| MarketingConsentWithdrawal | outlined action min48 r16, 15/24/700 | «لغو رضایت بازاریابی», in flight/confirmed/error; immediate server-confirmed suppression, no silent re-grant; accessible status announcement |
| ChangeMobileRequestSheet | shared modal/sheet r24 pad16, title18/28, phone icon20 | current number read-only, request support/close; no direct edit/OTP issuance by sheet, focus restoration |
| LogoutConfirmationSheet | same sheet, title18/28, two min48 actions | pending count/known state, consent to approved discard policy if needed, cancel/revoke/cleanup/failure; no silent loss, no deletion |
| AccountDeletionRequest | row min56 r16, trash icon20, subdued red label | support manual request only; open existing 11E, no auto deletion or guaranteed retention outcome |
| RestrictedAccountNotice | shared error surface r20 pad16, alert icon24, 15/24 and 14/22 | auth restriction response/support access, no private data exposure or bypass; blocked and recovery states |

## 9. Canonical mock data and engineering boundaries [F/P]

Existing shared synthetic patient identity `demo-patient-01` where applicable (or repository equivalent); use the existing registry key, not another patient. Keep independent `demo-onboarding-user-01` scenario unchanged. Group 06 restored example used surname «نمونه» and account fixture earlier phone examples may differ; owner now specifies display name «سارا احمدی» and `09123456789` for all three account views. Update the shared account scenario/projection for Group13; prior images/handoffs immutable, onboarding fresh scenario stays blank, restored onboarding example may remain independent or project fixture alias mapped explicitly. Never duplicate production account or send real OTP to sample number. Sample DOB ۱۳۷۵/۰۸/۲۱, gender «زن», goal «کاهش وزن»; age computed at mock clock ۳ دی ۱۴۰۵ = 30 completed years. Active subscription scenario from Group08/10/11, not hardcoded account card; user without subscription alternate. Existing demo-doctor-01 and order HF-140509-0231 and support ticket HF-45821 retained. Registration and medical consents fixture accepted independently; optional marketing previously granted, withdrawal scenario after confirmed mutation. Sample doc versions 1.0; registration consent ۱۰ مهر ۱۴۰۵, medical consent ۲۰ مهر ۱۴۰۵ before the historical treatment period (illustrative, not evidence); marketing grant only synthetic. If older image shows same acceptance date, fixture and actual records govern. No actual legal document generated. Unknown/updated/not accepted variants derive from service, not fabricated date. Keep sample chronology at or before mock now. No user account creation on edit.

Proposed frontend projections (descriptive, no final DTO/routes/code):

| Entity | Minimal semantic fields / boundary |
|---|---|
| AccountIdentity | existing opaque account/user ID, canonical mobile, display info; no new account ID derived from phone |
| BasicProfile | same user/patient linkage, first/last name, configured gender, civil DOB, primary goal, saved revision if supported; no clinical measurements |
| ProfileDraft | baseline + five editable values, dirty/validation/save state, optional version/conflict handling; not persisted insecurely |
| ConsentDocument | purpose, document ID/version, full authorized text locator, current applicability; not approved from mock |
| ConsentRecord | user ID/type/document version/acceptance timestamp/device info server-side; safe own status projection with accepted/current versions and withdrawal status |
| MarketingPreference | authoritative grant/withdrawal state and time, no notification-category settings |
| SessionState | authenticated/restricted/expired, revoke outcome, account namespace; no credentials displayed |
| LogoutPendingData | local unsent counts/ack state, policy eligibility; only minimal safe metadata |
| ChangeMobileRequest | existing support ticket reference, authorized recovery state; no direct staff actions in patient UI |

Inspect actual repo, auth service and route contracts; mock service adapters return confirmed responses and errors, no production endpoint inventions. Update same account/profile queries and HOME-01 personalization; server validates changes and reconsent, direct authorization and Audit, no UI-only guards. Do not replace existing identity with screenshots. Test race conditions: duplicate save, save after signout, concurrent profile edit, number change revocation across sessions, outdated legal version, marketing suppression and repeat withdrawal, account switch private storage, unauthorized history and restricted deep links. 

## 10. Navigation and integration

13A → 13B → successful save/cancel → 13A; 13A → 13C → document viewer or appropriate existing re-consent (06D / 09A) → account; 13A/B → mobile request sheet → 11E → actual created ticket 11F; 13C deletion request → 11E → returned ticket; 13A → 07G / 08E / 09B / 11D (authorized routes only), return to originating account where appropriate. 13A notification → authorized center (outstanding); install/About proposed entries not new feature designs. 13A logout → sheet → session invalidation and cleanup → 06A; restricted login → notice/support. Deep links require current session, ownership and consent where applicable. Preserve original route history, RTL back arrow right, forward chevron left, internal fallback to actual parent; no reset navigation on edit save failure. Do not create literal production route names from this document. Education remains original tab, deferred design only, no unapproved new page.

## 11. PWA / accessibility / testing

Browser and standalone; use dynamic viewport and safe-area insets, keyboard scroll into view, stable focused forms, no native-only date control (Jalali accessible web picker), no hover dependency, avoid fixed footer overlapping keyboard and content. 320/360/390/430 widths, 200% zoom/reflow, long labels and names, mixed Persian/Latin numbers, complete LTR mobile. Contrast target WCAG 2.1 AA per NFR-10 (normal text 4.5:1, large 3:1, control/focus boundary 3:1 where applicable); actual rendered contrast test, status labels with text, focus order logical RTL, semantic headings/buttons/radio group, aria-live for errors/status without excessive announcements. Reduced motion respects user preference, only short existing transition ~150–200ms [P]; no motion required for selection. Modal focus trap and restore, accessible keyboard and screen-reader labels, real target min44. No success before server ACK; network error in Persian and retry; no account or consent writes queued offline. Encrypted offline existing PLT-02 data only, clear on logout, isolate account, revalidate permissions at reconnect, NFR-30 security gate. No generalized Service Worker storage for sensitive records, no silent loss. Tests cover Safari iOS PWA/Android target (PLT-01), browser/installed, low bandwidth, disabled save, DOB leap/birthday, RTL phone, navigation physical order, gate and reauth, consent versions, negative access and privacy. No real functional/security/PWA tests performed by design handoff.

## 12. Scope exclusions and unresolved dependencies

[W] Phase 2 AUTH-06 device/session management, AUTH-09.1 direct mobile change, AUTH-10 controlled merge, NTF-03 category preferences, SEC-05 data export, SEC-06 dedicated deletion, SEC-09 PIN/biometric lock, PAY-08 invoice; Phase 3 PAY-09 wallet; Phase 4 AUTH-07 family accounts. MVP manual deletion via support remains. No password management for OTP patients, unsupported dark mode/language switching/profile image, no new medical form or clinical record duplication. No Education visual design. 

[U] OD-10 distribution channels pending; install help screen separately outstanding. OD-19 retention periods/legal review (including SEC-04 retention note subject to legal approval, NFR-25 Phase2); OD-03 guardian purchase policy pending; OD-14 AUTH-11 P1 possible deferral pending. Exact name requiredness first/last, gender options, DOB policy/date storage, validation limits, profile version/concurrent edit contract; legal texts/version semantics/re-consent precedence; device-info minimization; marketing withdrawal API and suppression confirmation; pending local outbox/draft logout decision, offline revocation/keys/cleanup/cross-tab policy; support-assisted unauth recovery route and restricted read-access policy; account deletion manual workflow retention; optional support subject/order ref from previous MSG handoff; About copy, installation guide, Notification Center and restricted screen coverage pending. Do not mark any of these resolved by design. Release readiness LR-13 legal consent, LR-18 security, LR-26 install, LR-28/29 critical tests, LR-32 required decisions remain actual gates. Source EC-13 is High release gate; verify same history across number change. 

## 13. Requirements traceability and source evidence

All rows below are traceable to physical workbook sheet/row, original ID or Master criteria. Acceptance status stays Not Tested/Not Validated/Not Verified as workbook; mappings and verification methods are proposed test plans, not test results. Cross-module references indicate boundaries only, not added screens. Exact source extracts follow.

| Feature ID | Workbook sheet/row | AC / Source ID | Documented requirement | Screen | Component | Business / UI state | Expected interaction | Verification method | Outstanding issue | Source status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AUTH-03 | 01 r2 | Master criterion | بدون پذیرش قوانین ثبت‌نام کامل نمی‌شود. بدون رضایت خدمات از راه دور فرم پزشکی باز نمی‌شود. سوابق رضایت هر کاربر در پنل قابل مشاهده است. تغییر نسخه متن، پذیرش مجدد را فعال می‌کند. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Phase 1 | Not tested |
| AUTH-01 | 01 r4 | Master criterion | کد برای شماره معتبر ارسال می‌شود. کد اشتباه/منقضی پیام فارسی روشن می‌دهد. پس از ۵ تلاش ناموفق کد باطل می‌شود. درخواست بیش از حد مسدود و ثبت می‌شود. کاربر جدید به AUTH-02 و کاربر قدیمی به خانه می‌رود. در خطای سرویس پیامک، پیام «ارسال ممکن نشد» با راه تماس با پشتیبانی نمایش داده و رویداد خطا ثبت می‌شود | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not tested |
| AUTH-09 | 01 r5 | Master criterion | بدون تأیید OTP شماره جدید تغییر انجام نمی‌شود. شماره متعلق به حساب دیگر رد می‌شود. همه نشست‌های قبلی باطل و اقدام در Audit ثبت می‌شود. فقط نقش‌های مجاز گزینه را می‌بینند. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel; Phase 1 | Not tested |
| AUTH-11 | 01 r6 | Master criterion | کاربر مسدود نمی‌تواند خرید، پیام یا آپلود انجام دهد. رفع مسدودی دسترسی را برمی‌گرداند. اقدام با دلیل در Audit ثبت می‌شود. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access; Phase 1 | Not tested |
| AUTH-10 | 01 r7 | Master criterion | ادغام همه سوابق را به حساب اصلی منتقل می‌کند و حساب دوم قابل ورود نیست. بدون تأیید پزشک، بخش بالینی ادغام نمی‌شود. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| AUTH-06 | 01 r8 | Master criterion | خروج از راه دور نشست دستگاه دیگر را باطل می‌کند. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| AUTH-02 | 01 r9 | Master criterion | بدون تکمیل نام و هدف ورود به خانه ممکن نیست. تاریخ تولد با تقویم شمسی وارد می‌شود. خروج از اپ وسط فرم، داده‌های واردشده را حفظ می‌کند. | 13B; 06C | ProfileForm / GoalSelector | initial/dirty/invalid | five fields; name+goal gate; date and age | requiredness, Jalali and persistence tests | name granularity, gender and date rules; Phase 1 | Not tested |
| AUTH-04 | 01 r10 | Master criterion | ویرایش و ذخیره اطلاعات پایه کار می‌کند. خروج حساب، نشست را باطل می‌کند. | 13A/B | AccountProfileCard / ProfileForm | saved/dirty/logout | edit only basic info; revoke session | save + refresh; no duplicate identity; logout | profile service contract; Phase 1 | Not tested |
| AUTH-07 | 01 r12 | Master criterion | برای عضو جدید خرید و پرونده مستقل ممکن است و داده‌ها مخلوط نمی‌شوند. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 4 | Not tested |
| SUB-03 | 01 r27 | Master criterion | مانده‌ها پس از مصرف (مثلاً انتشار رژیم اصلاحی) درست کم می‌شوند. تاریخ‌ها شمسی نمایش داده می‌شوند. | 13A → 08E | AccountQuickAccessGrid | historical/active | reuse existing subscription domain | period and permissions tests | none new; Phase 1 | Not tested |
| SUB-10 | 01 r30 | Master criterion | اشتراک تعلیق‌شده پیام درمانی جدید نمی‌پذیرد و در صف رژیم نمی‌آید. رفع تعلیق وضعیت را برمی‌گرداند. لغو قابل بازگشت نیست مگر با خرید جدید. | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy; Phase 1 | Not tested |
| SUB-05 | 01 r32 | Master criterion | کاربر منقضی رژیم‌ها و گفتگوها را می‌بیند ولی پیام درمانی جدید نمی‌فرستد. تیم تا ۷۲ ساعت پاسخ می‌دهد. پشتیبانی عمومی کار می‌کند. | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not tested |
| PAY-11 | 01 r43 | Master criterion | همه سفارش‌های کاربر با وضعیت درست نمایش داده می‌شوند. کاربر سفارش دیگران را نمی‌بیند. | 13A → 07G | AccountQuickAccessGrid | own orders/empty | open existing own-order history | authorized and cross-account navigation test | none new; Phase 1 | Not tested |
| PAY-08 | 01 r44 | Master criterion | رسید با اطلاعات صحیح سفارش تولید می‌شود. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| PAY-09 | 01 r50 | Master criterion | استفاده از اعتبار مبلغ سفارش را کم و مانده را درست ثبت می‌کند. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 3 | Not tested |
| SAF-03 | 01 r60 | Master criterion | کاربر زیر ۱۸ سال نمی‌تواند پکیج غیرمجاز بخرد. پیام راهنما نمایش داده می‌شود. | 13B → PKG/PAY | JalaliDatePicker | DOB changed/under18 | derive age; backend purchase restriction | birthdate boundary and direct purchase API tests | OD-03 and date convention; Phase 1 | Not tested |
| MR-01 | 01 r67 | Master criterion | پزشک فقط پرونده بیماران تخصیص‌یافته را باز می‌کند. بیمار یادداشت‌های داخلی را نمی‌بیند. اصلاح یک فیلد، مقدار قبلی را در سوابق نگه می‌دارد. | 13A → 09B | AccountQuickAccessGrid | authorized history | separate clinical record from profile | IDOR and confidential notes negative test | no duplicate record; Phase 1 | Not tested |
| MSG-05 | 01 r85 | Master criterion | کاربر رایگان تیکت ثبت می‌کند. پشتیبانی پاسخ می‌دهد و کاربر اعلان می‌گیرد. پشتیبانی پرونده پزشکی را نمی‌بیند (آزمون منفی دسترسی). تیکت شکایت فقط برای نقش‌های مدیریتی قابل مشاهده است. تیکت بسته‌شده تا ۷ روز با پاسخ کاربر بازگشایی می‌شود | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not tested |
| NTF-01 | 01 r102 | Master criterion | هر رویداد کلیدی اعلان درون‌برنامه می‌سازد. شکست Push پیامک جایگزین می‌فرستد. قالب‌ها در پنل قابل ویرایش‌اند. متن پیامک‌ها اطلاعات پزشکی ندارند. هر رویداد فقط یک بار به هر کانال ارسال می‌شود حتی اگر رویداد تکرار شود. ارسال ناموفق تا ۳ بار تلاش مجدد و در لاگ تحویل ثبت می‌شود | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not tested |
| NTF-03 | 01 r104 | Master criterion | خاموش کردن یک دسته ارسال آن را متوقف می‌کند. اعلان‌های حیاتی در تنظیمات قابل خاموش کردن نیستند. | 13C exclusion | MarketingConsentCard | deferred | no category preference UI | scope audit | Phase 2; Phase 2 | Not tested |
| HOME-02 | 01 r106 | Master criterion | هر تب صفحه درست را باز می‌کند. صفحات بدون داده پیام راهنما دارند. خطای شبکه پیام فارسی و تلاش مجدد دارد. | 13A/B/C | SignatureBottomNavigation / AppShell | selected/loading/error | fixed physical slots and retry, preserve Education | 320–430 nav and route tests | expired-only mode unresolved; Phase 1 | Not tested |
| ADM-05 | 01 r123 | Master criterion | تغییر قالب پیام در پیام بعدی اعمال می‌شود. تغییر متن قوانین نسخه جدید رضایت می‌سازد. | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not tested |
| SEC-02 | 01 r142 | Master criterion | پزشک A به پرونده بیمار پزشک B از API دسترسی ندارد (۴۰۳). نقش‌های پشتیبانی/مالی/محتوا پاسخ فرم‌ها را دریافت نمی‌کنند. دسترسی اضطراری بدون دلیل ممکن نیست و Audit و اعلان می‌سازد. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not tested |
| SEC-04 | 01 r143 | Master criterion | مشاهده هر پرونده رکورد Audit می‌سازد. تغییر یک فیلد پرونده مقدار قبلی را ثبت می‌کند. سوپرادمین هم نمی‌تواند رکورد را حذف کند. | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention; Phase 1 | Not tested |
| SEC-03 | 01 r144 | Master criterion | ارتباط HTTP رد/هدایت می‌شود. دیسک و پشتیبان‌ها رمزنگاری‌شده‌اند. | 13A/B/C | transport/storage boundary | all | secure transport and storage | TLS/storage config review | actual security implementation; Phase 1 | Not tested |
| SEC-06 | 01 r146 | Master criterion | درخواست با وضعیت قابل پیگیری ثبت می‌شود. داده‌های قابل حذف حذف و موارد نگه‌داشته‌شده با دلیل به کاربر اعلام می‌شوند. ورود مجدد با همان شماره حساب جدید می‌سازد. | 13C → 11E | AccountDeletionRequest | manual request | existing support ticket only | no direct delete; manual followup test | OD-19; full Phase2; Phase 2 | Not tested |
| SEC-05 | 01 r147 | Master criterion | فایل فقط با احراز و لینک موقت قابل دانلود است و همه بخش‌های اعلام‌شده را دارد. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| SEC-09 | 01 r148 | Master criterion | اپ قفل‌شده بدون PIN/بیومتریک محتوایی نمایش نمی‌دهد. فراموشی PIN با OTP حل می‌شود. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| PLT-04 | 01 r153 | Master criterion | همه تاریخ‌ها شمسی و همه مبالغ با جداکننده تومان نمایش داده می‌شوند. ورود اعداد فارسی و انگلیسی هر دو پذیرفته می‌شود. اهداف لمسی حداقل ۴۴px. | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Phase 1 | Not tested |
| PLT-01 | 01 r156 | Master criterion | اپ روی اندروید ۸+ و Safari iOS (PWA) نصب و اجرا می‌شود. راهنمای نصب PWA در وب موجود است. | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Phase 1 | Not tested |
| PLT-02 | 01 r158 | Master criterion | آخرین رژیم و ۵۰ پیام اخیر بدون اینترنت قابل مشاهده‌اند. وضعیت اتصال به فارسی نمایش داده می‌شود. | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Phase 1 | Not tested |
| PLT-04 | 02 r5 | MVP inclusion | فارسی، راست‌چین، تقویم شمسی، تومان و دسترس‌پذیری پایه — Platform Enabler — RTL کامل، اعداد فارسی، انتخابگر تاریخ شمسی، قالب تومان، فونت خوانا، کنتراست و اندازه لمسی مناسب. | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Phase 1 | Not tested |
| SEC-03 | 02 r7 | MVP inclusion | رمزنگاری ارتباطات و داده‌ها — Platform Enabler — TLS برای همه ارتباطات؛ رمزنگاری پایگاه داده و فایل‌ها در حالت ذخیره؛ نگهداری کلید جدا. | 13A/B/C | transport/storage boundary | all | secure transport and storage | TLS/storage config review | actual security implementation; Phase 1 | Not tested |
| PLT-01 | 02 r10 | MVP inclusion | اپ PWA و نسخه اندروید — Platform Enabler — یک کد پایه موبایل‌محور: PWA برای iOS و وب، بسته اندروید برای بازار/مایکت و دانلود مستقیم. | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Phase 1 | Not tested |
| HOME-02 | 02 r11 | MVP inclusion | ساختار اپ و ناوبری — User Feature — ناوبری پایین ۵ بخشی: خانه \| مراقبت من \| پیام‌ها \| آموزش \| حساب من؛ «مراقبت من» برای کاربر بدون اشتراک به پزشکان و پکیج‌ها تبدیل می‌شود. | 13A/B/C | SignatureBottomNavigation / AppShell | selected/loading/error | fixed physical slots and retry, preserve Education | 320–430 nav and route tests | expired-only mode unresolved; Phase 1 | Not tested |
| PLT-02 | 02 r14 | MVP inclusion | دسترسی آفلاین و صف ارسال — Platform Enabler — ذخیره آفلاین آخرین برنامه غذایی، خلاصه اشتراک و پیام‌های اخیر؛ صف ارسال پیام‌ها؛ نمایش وضعیت اتصال. | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Phase 1 | Not tested |
| AUTH-01 | 02 r15 | MVP inclusion | ورود و ثبت‌نام با موبایل و رمز یک‌بارمصرف (OTP) — User Feature — ورود و ثبت‌نام یکپارچه با شماره موبایل و کد پیامکی؛ بدون رمز عبور. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not tested |
| AUTH-02 | 02 r16 | MVP inclusion | تکمیل اطلاعات اولیه و ثبت هدف — User Feature — دریافت نام، نام خانوادگی، جنسیت، تاریخ تولد (شمسی) و هدف اصلی پس از اولین ورود؛ بدون فرم پزشکی. | 13B; 06C | ProfileForm / GoalSelector | initial/dirty/invalid | five fields; name+goal gate; date and age | requiredness, Jalali and persistence tests | name granularity, gender and date rules; Phase 1 | Not tested |
| AUTH-04 | 02 r17 | MVP inclusion | مدیریت پروفایل کاربر — User Feature — مشاهده و ویرایش اطلاعات پایه و هدف، خروج از حساب. | 13A/B | AccountProfileCard / ProfileForm | saved/dirty/logout | edit only basic info; revoke session | save + refresh; no duplicate identity; logout | profile service contract; Phase 1 | Not tested |
| SEC-02 | 02 r20 | MVP inclusion | تفکیک دسترسی به اطلاعات پزشکی — Platform Enabler — پزشک و تیمش فقط بیماران تخصیص‌یافته؛ نقش‌های غیربالینی بدون دسترسی به پرونده و گفتگوی درمانی؛ دسترسی اضطراری سوپرادمین با دلیل. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not tested |
| SEC-04 | 02 r21 | MVP inclusion | ثبت سوابق اقدامات (Audit Log) — Platform Enabler — ثبت اقدامات مدیریتی و مشاهده/تغییر داده حساس با مقدار قبل/بعد؛ غیرقابل ویرایش؛ جست‌وجو برای سوپرادمین. | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention; Phase 1 | Not tested |
| ADM-05 | 02 r22 | MVP inclusion | تنظیمات عمومی — Admin/Ops Feature — متن‌های قانونی و رضایت‌نامه‌ها، ساعات کاری، تعطیلات رسمی (شمسی)، قالب پیام‌ها و اعلان‌ها، پارامترهای مهلت‌ها. | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not tested |
| AUTH-03 | 02 r23 | MVP inclusion | پذیرش قوانین و رضایت‌نامه‌های نسخه‌دار — User Feature — پذیرش قوانین استفاده و حریم خصوصی هنگام ثبت‌نام؛ رضایت آگاهانه خدمات از راه دور پیش از اولین فرم پزشکی؛ رضایت اختیاری پیام بازاریابی. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Phase 1 | Not tested |
| NTF-01 | 02 r38 | MVP inclusion | سرویس اعلان (درون‌برنامه، Push، پیامک) — Platform Enabler — ارسال اعلان درون‌برنامه، Push و پیامک برای رویدادهای کلیدی با قالب‌های قابل ویرایش. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not tested |
| SUB-03 | 02 r50 | MVP inclusion | نمایش وضعیت اشتراک و خدمات باقی‌مانده — User Feature — نمایش پزشک، تاریخ شروع/پایان، روزهای باقی‌مانده و مانده هر حق استفاده (مثلاً ۱ از ۲ اصلاح). | 13A → 08E | AccountQuickAccessGrid | historical/active | reuse existing subscription domain | period and permissions tests | none new; Phase 1 | Not tested |
| SUB-10 | 02 r53 | MVP inclusion | تعلیق و لغو اشتراک توسط ادمین — Admin/Ops Feature — تغییر وضعیت اشتراک به «تعلیق» (موقت، با دلیل) یا «لغو» (دائم) برای بازپرداخت، برگشت پرداخت، ارجاع حضوری یا سوءاستفاده. | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy; Phase 1 | Not tested |
| PAY-11 | 02 r55 | MVP inclusion | سوابق سفارش و پرداخت کاربر — User Feature — فهرست سفارش‌ها با وضعیت، مبلغ، تاریخ، شماره پیگیری و دلیل رد. | 13A → 07G | AccountQuickAccessGrid | own orders/empty | open existing own-order history | authorized and cross-account navigation test | none new; Phase 1 | Not tested |
| MR-01 | 02 r58 | MVP inclusion | پرونده پزشکی یکپارچه — User Feature — پرونده واحد هر بیمار شامل اطلاعات پایه، پاسخ فرم‌ها (سوابق بیماری، دارو، مکمل، حساسیت، تغذیه، خواب، فعالیت، اندازه‌ها)، مدارک، رژیم‌ها و یادداشت‌ها؛ مستقل از پزشک. | 13A → 09B | AccountQuickAccessGrid | authorized history | separate clinical record from profile | IDOR and confidential notes negative test | no duplicate record; Phase 1 | Not tested |
| SAF-03 | 02 r62 | MVP inclusion | کنترل خرید کاربران زیر ۱۸ سال — User Feature — جلوگیری از خرید پکیج درمانی برای زیر ۱۸ سال مگر پکیج‌های مجاز با تأیید ولی (طبق OD-03). | 13B → PKG/PAY | JalaliDatePicker | DOB changed/under18 | derive age; backend purchase restriction | birthdate boundary and direct purchase API tests | OD-03 and date convention; Phase 1 | Not tested |
| AUTH-09 | 02 r73 | MVP inclusion | تغییر شماره موبایل و بازیابی حساب — Admin/Ops Feature — ابزار پنل برای تغییر شماره کاربری که به شماره قبلی دسترسی ندارد، پس از احراز هویت. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel; Phase 1 | Not tested |
| AUTH-11 | 02 r74 | MVP inclusion | مسدودسازی و تعلیق حساب کاربر — Admin/Ops Feature — مسدودسازی موقت یا دائم حساب به دلیل سوءاستفاده، رسید جعلی مکرر یا رفتار نامناسب با تیم. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access; Phase 1 | Not tested |
| MSG-05 | 02 r77 | MVP inclusion | تیکت پشتیبانی عمومی — User Feature — گفتگو با پشتیبانی هیل‌فیت برای خرید، پرداخت، فنی و درخواست بازپرداخت؛ برای همه کاربران؛ جدا از گفتگوی درمانی. | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not tested |
| SUB-05 | 02 r81 | MVP inclusion | دسترسی پس از انقضا — User Feature — پس از انقضا: سوابق قابل مشاهده، پیام درمانی جدید بسته، محتوای پولی طبق پکیج، پشتیبانی عمومی باز. | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not tested |
| AUTH-01 | 09 r2 | AUTH-01-AC1 | کاربر شماره معتبر وارد می‌کند و ظرف ۳۰ ثانیه (در شرایط عادی اپراتور) کد ۶ رقمی دریافت می‌کند. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r3 | AUTH-01-AC2 | کاربر جدید پس از تأیید کد به «تکمیل اطلاعات» و کاربر قدیمی به «خانه» هدایت می‌شود. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r4 | AUTH-01-AC3 | کد اشتباه پیام «کد نادرست است» و کد منقضی پیام «کد منقضی شده؛ دوباره درخواست کنید» نشان می‌دهد. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r5 | AUTH-01-AC4 | پس از ۵ تلاش ناموفق، کد باطل می‌شود و کاربر باید کد جدید بخواهد. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r6 | AUTH-01-AC5 | درخواست بیش از ۳ کد در ۱۰ دقیقه برای یک شماره، تا پایان بازه مسدود و در لاگ امنیتی ثبت می‌شود. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r7 | AUTH-01-AC6 | شماره با ارقام فارسی یا با پیشوند ۹۸+ به شکل استاندارد ذخیره می‌شود و حساب تکراری نمی‌سازد. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-03 | 09 r8 | AUTH-03-AC1 | برای هر رضایت، شناسه کاربر، نوع، نسخه متن، زمان و دستگاه ذخیره و در پنل نمایش داده می‌شود. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence | Not Tested |
| AUTH-03 | 09 r9 | AUTH-03-AC2 | بدون پذیرش قوانین، دکمه ادامه ثبت‌نام غیرفعال است. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence | Not Tested |
| AUTH-03 | 09 r10 | AUTH-03-AC3 | انتشار نسخه جدید متن قوانین، در ورود بعدی پذیرش مجدد را الزامی می‌کند. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence | Not Tested |
| AUTH-03 | 09 r11 | AUTH-03-AC4 | بدون رضایت خدمات از راه دور، فرم پذیرش پزشکی باز نمی‌شود. | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence | Not Tested |
| SEC-02 | 09 r19 | SEC-02-AC1 | پزشک A با شناسه بیمار پزشک B از API پرونده، فرم‌ها، مدارک و گفتگو دسترسی نمی‌گیرد (۴۰۳). | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration | Not Tested |
| SEC-02 | 09 r20 | SEC-02-AC2 | نقش‌های پشتیبانی، مالی و محتوا هیچ‌کدام پاسخ فرم پزشکی یا گفتگوی درمانی را دریافت نمی‌کنند. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration | Not Tested |
| SEC-02 | 09 r21 | SEC-02-AC3 | عضو تیم پزشک فقط بیماران همان پزشک را می‌بیند. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration | Not Tested |
| SEC-02 | 09 r22 | SEC-02-AC4 | دسترسی اضطراری بدون ثبت دلیل ممکن نیست و رکورد Audit و اعلان به مسئول حریم خصوصی می‌سازد. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration | Not Tested |
| SEC-04 | 09 r23 | SEC-04-AC1 | مشاهده هر پرونده پزشکی یک رکورد Audit با کاربر، نقش، زمان و IP ایجاد می‌کند. | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention | Not Tested |
| SEC-04 | 09 r24 | SEC-04-AC2 | تغییر هر فیلد پرونده یا وضعیت پرداخت، مقدار قبل و بعد را ثبت می‌کند. | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention | Not Tested |
| SEC-04 | 09 r25 | SEC-04-AC3 | هیچ نقشی، حتی سوپرادمین، نمی‌تواند رکورد Audit را ویرایش یا حذف کند. | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention | Not Tested |
| SUB-05 | 09 r57 | SUB-05-AC1 | کاربر منقضی رژیم‌ها، پرونده و گفتگوها را می‌بیند. | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode | Not Tested |
| SUB-05 | 09 r58 | SUB-05-AC2 | کاربر منقضی نمی‌تواند پیام درمانی جدید بفرستد (هم در اپ و هم با API). | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode | Not Tested |
| SUB-05 | 09 r59 | SUB-05-AC3 | تیم درمان تا ۷۲ ساعت پس از انقضا می‌تواند به پیام‌های قبل از انقضا پاسخ دهد. | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode | Not Tested |
| MSG-05 | 09 r78 | MSG-05-AC1 | کاربر بدون اشتراک تیکت ثبت می‌کند و پاسخ پشتیبانی را با اعلان دریافت می‌کند. | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path | Not Tested |
| MSG-05 | 09 r79 | MSG-05-AC2 | کارشناس پشتیبانی به پرونده پزشکی و گفتگوی درمانی دسترسی ندارد. | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path | Not Tested |
| NTF-01 | 09 r83 | NTF-01-AC1 | رویدادهای کلیدی اعلان درون‌برنامه ایجاد می‌کنند. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding | Not Tested |
| NTF-01 | 09 r84 | NTF-01-AC2 | اگر Push ظرف ۵ دقیقه تحویل نشود، رویداد حیاتی با پیامک ارسال می‌شود. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding | Not Tested |
| NTF-01 | 09 r85 | NTF-01-AC3 | متن پیامک و اعلان قفل صفحه هیچ اطلاعات پزشکی (بیماری، دارو، وزن) ندارد. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding | Not Tested |
| PLT-02 | 09 r86 | PLT-02-AC1 | آخرین رژیم و ۵۰ پیام اخیر بدون اینترنت قابل مشاهده‌اند. | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation | Not Tested |
| PLT-02 | 09 r87 | PLT-02-AC2 | در قطع اتصال، نوار وضعیت فارسی «آفلاین — آخرین به‌روزرسانی …» نمایش داده می‌شود. | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation | Not Tested |
| AUTH-01 | 09 r96 | AUTH-01-AC7 | در خطای سرویس پیامک پیام «ارسال ممکن نشد» با راه تماس نمایش داده و رویداد خطا ثبت می‌شود. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-01 | 09 r97 | AUTH-01-AC8 | حدس زدن کد با درخواست‌های پشت‌سرهم از IPهای متفاوت با محدودیت نرخ شماره مسدود می‌شود. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract | Not Tested |
| AUTH-09 | 09 r98 | AUTH-09-AC1 | پشتیبانی پس از احراز و OTP شماره جدید، شماره حساب را تغییر می‌دهد و همه نشست‌ها باطل می‌شوند. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel | Not Tested |
| AUTH-09 | 09 r99 | AUTH-09-AC2 | شماره متعلق به حساب دیگر رد و به مسیر ادغام (AUTH-10) ارجاع داده می‌شود. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel | Not Tested |
| AUTH-09 | 09 r100 | AUTH-09-AC3 | نقش‌های غیرمجاز گزینه تغییر شماره را نمی‌بینند و API آن ۴۰۳ می‌دهد. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel | Not Tested |
| AUTH-11 | 09 r101 | AUTH-11-AC1 | کاربر مسدود نمی‌تواند سفارش، پیام یا آپلود ثبت کند و پیام تماس با پشتیبانی می‌بیند. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access | Not Tested |
| AUTH-11 | 09 r102 | AUTH-11-AC2 | رفع مسدودی همه دسترسی‌ها را بدون از دست رفتن سوابق برمی‌گرداند. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access | Not Tested |
| SUB-10 | 09 r110 | SUB-10-AC1 | اشتراک تعلیق‌شده پیام درمانی جدید نمی‌پذیرد و در صف رژیم نمی‌آید؛ سوابق قابل مشاهده‌اند. | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy | Not Tested |
| SUB-10 | 09 r111 | SUB-10-AC2 | رفع تعلیق وضعیت را برمی‌گرداند و تمدید اختیاری برابر مدت تعلیق ثبت می‌شود. | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy | Not Tested |
| NTF-01 | 09 r130 | NTF-01-AC4 | تکرار رویداد (Retry) اعلان تکراری به کاربر ارسال نمی‌کند. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding | Not Tested |
| SEC-02 | 09 r133 | SEC-02-AC5 | تغییر شناسه بیمار در URL یا API (IDOR) برای همه منابع پزشکی ۴۰۳ می‌دهد. | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration | Not Tested |
| OD-03 | 10 r4 | OD-03 | خدمات زیر ۱۸ سال در MVP — الف یا ب | 13B | JalaliDatePicker | minor | no frontend-only eligibility | clinical/legal review | Pending | Pending |
| OD-10 | 10 r11 | OD-10 | کانال‌های انتشار اپ — همه | 13A | AccountSettingsItem | install guide | retain open decision | owner approval / device tests | Pending | Pending |
| OD-14 | 10 r15 | OD-14 | سرنوشت ۷ قابلیت P1 قابل تعویق فاز ۱ — نگه داشتن GRW-01، RPT-01، SUB-11؛ بقیه براساس تخمین | 13A restricted | RestrictedAccountNotice | P1 possible deferral | retain requirement until approved change | owner decision | Pending | Pending |
| OD-19 | 10 r20 | OD-19 | دوره نگهداری سوابق پزشکی، مالی و لاگ — تعیین با حقوق‌دان | 13C/logout | AccountDeletionRequest / LogoutConfirmationSheet | retention | manual process; no retention promise | legal review | Pending | Pending |
| AUTH-01.4 | 12 r8 | AUTH-01.4 | مدیریت نشست و خروج — توکن کوتاه‌عمر + تمدید | 13A | LogoutConfirmationSheet | logout | revoke applicable session; cleanup | invalidate token/refresh; account switch tests | offline revocation and pending-data policy; Phase 1 | Not tested |
| AUTH-04.1 | 12 r12 | AUTH-04.1 | ویرایش اطلاعات پایه — | 13B | ProfileForm | dirty/invalid/saving | save validated permitted basic fields | diff, error, ack and unchanged account ID | field validation matrix; Phase 1 | Not tested |
| AUTH-03.1 | 12 r15 | AUTH-03.1 | پس‌گرفتن رضایت پیام بازاریابی — از «حساب من»؛ اثر فوری بر ارسال‌ها | 13C | MarketingConsentWithdrawal | granted/withdrawn | immediate withdrawal; essential notifications retained | send-suppression and repeated withdrawal tests | re-grant UX not approved; Phase 1 | Not tested |
| SUB-03.1 | 12 r46 | SUB-03.1 | تاریخچه اشتراک‌ها — فهرست همه دوره‌های قبلی با پزشک، پکیج و تاریخ | 13A → 08E | AccountQuickAccessGrid | historical/active | open existing subscription history | history route and ownership test | none new; Phase 1 | Not tested |
| AUTH-09.1 | 12 r58 | AUTH-09.1 | تغییر شماره توسط خود کاربر با OTP دوطرفه — | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not tested |
| MSG-05 | 12 r286 | MSG-05 | category, minutes_to_solve — کیفیت پشتیبانی | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path | Not tested |
| NTF-01 | 12 r287 | NTF-01 | channel, error_code — سلامت اعلان‌ها | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding | Not tested |
| AUTH-01 | 13 r4 | CV-001 | ثبت‌نام و ورود با OTP — — | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Validated |
| AUTH-01 | 13 r5 | CV-002 | ارسال مجدد کد و محدودیت درخواست — زیرقابلیت‌های AUTH-01 | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Validated |
| AUTH-01 | 13 r6 | CV-003 | خطای سرویس پیامک و مسیر جایگزین — زیرقابلیت خطا (فاز ۱) و Failover (فاز ۲)؛ OD-18 | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Validated |
| AUTH-09 | 13 r7 | CV-004 | بازیابی حساب و تغییر شماره موبایل — AUTH-09 | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel; Phase 1 | Not Validated |
| AUTH-06 | 13 r8 | CV-005 | مدیریت دستگاه‌ها و خروج از همه دستگاه‌ها — فاز ۲؛ در MVP خروج و انقضای نشست | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Validated |
| AUTH-02 | 13 r9 | CV-006 | تکمیل اطلاعات اولیه و هدف — — | 13B; 06C | ProfileForm / GoalSelector | initial/dirty/invalid | five fields; name+goal gate; date and age | requiredness, Jalali and persistence tests | name granularity, gender and date rules; Phase 1 | Not Validated |
| AUTH-04 | 13 r10 | CV-007 | مدیریت پروفایل — — | 13A/B | AccountProfileCard / ProfileForm | saved/dirty/logout | edit only basic info; revoke session | save + refresh; no duplicate identity; logout | profile service contract; Phase 1 | Not Validated |
| AUTH-10 | 13 r11 | CV-008 | حساب تکراری و ادغام کنترل‌شده — AUTH-10 (فاز ۲، همراه دعوت مراجعان حضوری) | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Validated |
| AUTH-11 | 13 r12 | CV-009 | مسدودسازی و تعلیق حساب — AUTH-11 | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access; Phase 1 | Not Validated |
| AUTH-03 | 13 r13 | CV-010 | رضایت‌نامه‌ها و نسخه‌بندی قوانین — — | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Phase 1 | Not Validated |
| AUTH-03 | 13 r14 | CV-011 | پس‌گرفتن رضایت بازاریابی و لغو عضویت — زیرقابلیت AUTH-03 | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Phase 1 | Not Validated |
| SEC-06 | 13 r15 | CV-012 | درخواست حذف حساب — فاز ۲؛ در MVP از طریق تیکت و فرایند دستی | 13C → 11E | AccountDeletionRequest | manual request | existing support ticket only | no direct delete; manual followup test | OD-19; full Phase2; Phase 2 | Not Validated |
| SEC-05 | 13 r16 | CV-013 | دریافت نسخه اطلاعات — فاز ۲ | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Validated |
| SAF-03 | 13 r17 | CV-014 | کاربران زیر سن قانونی — — | 13B → PKG/PAY | JalaliDatePicker | DOB changed/under18 | derive age; backend purchase restriction | birthdate boundary and direct purchase API tests | OD-03 and date convention; Phase 1 | Not Validated |
| AUTH-07 | 13 r18 | CV-015 | حساب خانواده — فاز ۴؛ مدل داده MVP، Patient را از User جدا نگه می‌دارد | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 4 | Not Validated |
| HOME-02 | 13 r24 | CV-021 | وضعیت‌های خالی، بارگذاری و خطا — — | 13A/B/C | SignatureBottomNavigation / AppShell | selected/loading/error | fixed physical slots and retry, preserve Education | 320–430 nav and route tests | expired-only mode unresolved; Phase 1 | Not Validated |
| AUTH-02 | 13 r25 | CV-022 | ادامه فرایند نیمه‌تمام — — | 13B; 06C | ProfileForm / GoalSelector | initial/dirty/invalid | five fields; name+goal gate; date and age | requiredness, Jalali and persistence tests | name granularity, gender and date rules; Phase 1 | Not Validated |
| ADM-05 | 13 r35 | CV-032 | ساعات کاری، تعطیلات و مرخصی — — | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| SUB-10 | 13 r53 | CV-050 | تعلیق و لغو اشتراک — SUB-10 | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy; Phase 1 | Not Validated |
| SUB-05 | 13 r58 | CV-055 | دسترسی پس از انقضا — — | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not Validated |
| SUB-03 | 13 r59 | CV-056 | تاریخچه اشتراک‌ها — زیرقابلیت SUB-03 | 13A → 08E | AccountQuickAccessGrid | historical/active | reuse existing subscription domain | period and permissions tests | none new; Phase 1 | Not Validated |
| PAY-11 | 13 r70 | CV-067 | تاریخچه تراکنش‌ها — — | 13A → 07G | AccountQuickAccessGrid | own orders/empty | open existing own-order history | authorized and cross-account navigation test | none new; Phase 1 | Not Validated |
| PAY-08 | 13 r77 | CV-074 | رسید و فاکتور — فاز ۲ | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Validated |
| MR-01 | 13 r82 | CV-079 | پرونده یکپارچه با اطلاعات پایه، پزشکی، دارو، حساسیت، جراحی، رژیم، عادات، خواب، فعالیت، اهداف — محتوای فیلدها با فرم‌های پایه (OD-08) | 13A → 09B | AccountQuickAccessGrid | authorized history | separate clinical record from profile | IDOR and confidential notes negative test | no duplicate record; Phase 1 | Not Validated |
| MR-01 | 13 r88 | CV-085 | اصلاح اطلاعات با منشأ و تاریخچه — زیرقابلیت منشأ + Audit با قبل/بعد | 13A → 09B | AccountQuickAccessGrid | authorized history | separate clinical record from profile | IDOR and confidential notes negative test | no duplicate record; Phase 1 | Not Validated |
| AUTH-10 | 13 r91 | CV-088 | پرونده تکراری — AUTH-10 | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Validated |
| SEC-02 | 13 r92 | CV-089 | دسترسی محدود به پرونده — — | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not Validated |
| MSG-05 | 13 r112 | CV-109 | تیکت، دسته‌بندی، وضعیت، بازگشایی — — | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| MSG-05 | 13 r113 | CV-110 | ثبت شکایت — دسته شکایت با ارجاع به مدیر عملیات؛ سیاست در OD-20 | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| SUB-05 | 13 r115 | CV-112 | محدودیت پیام براساس پکیج و پس از انقضا — — | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not Validated |
| PLT-04 | 13 r147 | CV-144 | دسترس‌پذیری و سازگاری دستگاه‌ها — — | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Phase 1 | Not Validated |
| NTF-01 | 13 r159 | CV-156 | درون‌برنامه، Push، پیامک و مرکز اعلان‌ها — زیرقابلیت NTF-01 | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Validated |
| NTF-01 | 13 r160 | CV-157 | جلوگیری از ارسال تکراری، تلاش مجدد، لاگ تحویل — زیرقابلیت‌ها و AC | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Validated |
| NTF-03 | 13 r162 | CV-159 | تنظیمات اعلان — فاز ۲ | 13C exclusion | MarketingConsentCard | deferred | no category preference UI | scope audit | Phase 2; Phase 2 | Not Validated |
| NTF-01 | 13 r163 | CV-160 | قالب‌های قابل ویرایش و ساعات سکوت — — | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Validated |
| AUTH-03 | 13 r165 | CV-162 | تفکیک ضروری و بازاریابی، رضایت، لغو عضویت — — | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Phase 1 | Not Validated |
| NTF-01 | 13 r166 | CV-163 | گزارش تحویل — فاز ۲ | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Validated |
| SEC-04 | 13 r175 | CV-172 | تاریخچه اقدامات و دلیل اقدامات حساس — — | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention; Phase 1 | Not Validated |
| MSG-05 | 13 r177 | CV-174 | درخواست‌های استثنایی (بازپرداخت خارج از سیاست، تمدید) — تیکت + ابزارهای موجود با دلیل؛ سیاست در OD-02 | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| ADM-05 | 13 r180 | CV-177 | قوانین و رضایت‌نامه‌ها — — | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| ADM-05 | 13 r182 | CV-179 | قالب پیامک و اعلان — — | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| ADM-05 | 13 r183 | CV-180 | ساعات کاری، تعطیلات، زمان پاسخ — — | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| ADM-05 | 13 r184 | CV-181 | مهلت پرداخت، پارامترهای یادآوری، اطلاعات تماس — زیرقابلیت پارامترهای عملیاتی | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| SEC-02 | 13 r188 | CV-185 | دسترسی براساس بیمار و پزشک — — | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not Validated |
| SEC-02 | 13 r189 | CV-186 | تفکیک داده پزشکی و مالی — — | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not Validated |
| SEC-04 | 13 r191 | CV-188 | ثبت تغییر مجوز و اقدامات حساس — — | 13B/C and recovery | audit boundary | authorized change | server-side applicable Audit; no internal log UI | reason, actor, immutability tests | OD-19 retention; Phase 1 | Not Validated |
| SAF-03 | 13 r211 | CV-208 | محدودیت خدمات و افراد زیر سن قانونی — — | 13B → PKG/PAY | JalaliDatePicker | DOB changed/under18 | derive age; backend purchase restriction | birthdate boundary and direct purchase API tests | OD-03 and date convention; Phase 1 | Not Validated |
| SEC-03 | 13 r219 | CV-216 | رمزنگاری ارتباطات و داده — — | 13A/B/C | transport/storage boundary | all | secure transport and storage | TLS/storage config review | actual security implementation; Phase 1 | Not Validated |
| SEC-02 | 13 r221 | CV-218 | کنترل دسترسی سمت سرور و جلوگیری از دسترسی به پرونده دیگران — — | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Phase 1 | Not Validated |
| AUTH-01 | 13 r222 | CV-219 | امنیت API، اعتبارسنجی ورودی، محدودیت درخواست — NFR-14 + آزمون نفوذ | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Validated |
| SEC-06 | 13 r227 | CV-224 | سیاست نگهداری و حذف/ناشناس‌سازی — OD-19 | 13C → 11E | AccountDeletionRequest | manual request | existing support ticket only | no direct delete; manual followup test | OD-19; full Phase2; Phase 2 | Not Validated |
| PLT-02 | 13 r228 | CV-225 | امنیت دستگاه مشترک و داده آفلاین — رمزنگاری کش (فاز ۱) + قفل اپ (فاز ۲) | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Phase 1 | Not Validated |
| PLT-02 | 13 r236 | CV-233 | اینترنت ضعیف و خطای سرویس‌های خارجی — — | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Phase 1 | Not Validated |
| PLT-04 | 13 r237 | CV-234 | فارسی، راست‌چین، شمسی، تومان، دسترس‌پذیری — — | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Phase 1 | Not Validated |
| PLT-01 | 13 r238 | CV-235 | انتشار اپ و سازگاری دستگاه‌ها — — | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Phase 1 | Not Validated |
| SUB-05 | 13 r249 | CV-246 | مشاهده سوابق، تمدید، پشتیبانی — — | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not Validated |
| MSG-05 | 13 r250 | CV-247 | شکایت، تغییر پزشک، بازپرداخت — — | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| MSG-05 | 13 r254 | CV-251 | روزانه: تیکت، ارجاع، سرنخ‌ها؛ استثنا: تغییر شماره، مسدودسازی — — | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| ADM-05 | 13 r260 | CV-257 | کاربران پنل، نقش‌ها، تنظیمات، Audit، حالت تعمیرات — — | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Phase 1 | Not Validated |
| AUTH-01 | 13 r263 | CV-260 | حساب کاربری: ایجاد، ویرایش، مسدودسازی، ادغام، حذف/ناشناس‌سازی — حذف فقط طبق سیاست نگهداری | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Validated |
| MR-01 | 13 r264 | CV-261 | بیمار/پرونده: ایجاد، ویرایش با تاریخچه، ادغام، خروجی، بدون حذف دستی — حذف دستی پرونده پزشکی مجاز نیست | 13A → 09B | AccountQuickAccessGrid | authorized history | separate clinical record from profile | IDOR and confidential notes negative test | no duplicate record; Phase 1 | Not Validated |
| SUB-10 | 13 r270 | CV-267 | اشتراک: ایجاد، فعال، تعلیق، تمدید، لغو، انقضا، تاریخچه — — | 13A restricted boundary | RestrictedAccountNotice | suspended/cancelled | respect backend subscription disposition | negative access and retained data test | no client policy; Phase 1 | Not Validated |
| SUB-05 | 13 r273 | CV-270 | گفتگو: ایجاد با اشتراک، فقط‌خواندنی پس از انقضا، انتقال با پزشک — حذف پیام توسط کاربر پشتیبانی نمی‌شود (سابقه درمانی) | 13A → 08E/09B/11D | AccountQuickAccessGrid | expired | retain authorized historical access and support | expired account route and no new care message tests | expired navigation mode; Phase 1 | Not Validated |
| MSG-05 | 13 r274 | CV-271 | تیکت: ایجاد، وضعیت، بازگشایی، بستن، نظرسنجی — — | 13A/B/C → 11D/E/F | AccountSettingsItem / ChangeMobileRequestSheet | free/expired/support | support access without active subscription; privacy isolation | ticket and negative clinical access test | unauth recovery path; Phase 1 | Not Validated |
| NTF-01 | 13 r278 | CV-275 | اعلان: ایجاد رویداد، ارسال، تلاش مجدد، خوانده‌شدن، لاگ — — | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Validated |
| AUTH-09 | 15 r16 | EC-13 | شماره موبایل کاربر تغییر کند — تغییر با احراز پشتیبانی و OTP شماره جدید؛ باطل شدن نشست‌ها. — حساب و سوابق با شماره جدید در دسترس است. | 13A/B → 11E | ChangeMobileRequestSheet | recovery/collision | authorized support, new OTP, unique mobile, revoke all sessions | identity unchanged, collision deny, role negative test | unauthenticated recovery channel; Phase 1 | Not Tested |
| AUTH-10 | 15 r17 | EC-14 | دو پرونده برای یک بیمار ایجاد شود — فاز ۱: جلوگیری با شماره یکتا و انتقال دستی توسط فنی؛ فاز ۲: ادغام کنترل‌شده. — پس از ادغام یک پرونده با همه سوابق باقی می‌ماند. | 13 scope exclusion | not implemented | deferred | retain workbook phase, no new UI | scope review | future phase; Phase 2 | Not Tested |
| SEC-06 | 15 r19 | EC-16 | کاربر درخواست حذف اطلاعات بدهد — فاز ۱: تیکت و فرایند دستی طبق OD-19؛ فاز ۲: SEC-06. — پاسخ با فهرست داده‌های حذف‌شده و نگه‌داشته‌شده و دلیل. | 13C → 11E | AccountDeletionRequest | manual request | existing support ticket only | no direct delete; manual followup test | OD-19; full Phase2; Phase 2 | Not Tested |
| NTF-01 | 15 r21 | EC-18 | اعلان چند بار ارسال شود — کلید یکتای رویداد مانع ارسال تکراری است. — هر رویداد به هر کانال حداکثر یک بار ارسال می‌شود. | 13A/C | notification entry / MarketingConsentCard | unread/withdrawn | essential events unaffected by marketing consent | event and privacy regression tests | center visual outstanding; Phase 1 | Not Tested |
| AUTH-01 | 15 r24 | EC-21 | سرویس پیامک قطع شود — پیام خطا و راه تماس؛ اعلان‌ها در صف تلاش مجدد؛ فاز ۲ سرویس‌دهنده دوم. — کاربر پیام روشن می‌بیند و رویداد خطا پایش می‌شود. | 06A/B; 13A logout | SessionState | authenticated/expired | reuse normalized identity and session | session revoke/refresh + OTP regression | offline revocation contract; Phase 1 | Not Tested |
| AUTH-11 | 15 r29 | EC-26 | رسید جعلی یا ویرایش‌شده — رد پس از عدم مشاهده در حساب؛ تکرار → مسدودسازی. — رسید رد شده با دلیل ثبت و تکرار آن قابل گزارش است. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access; Phase 1 | Not Tested |
| SAF-03 | 15 r33 | EC-30 | سن کاربر زیر ۱۸ با تاریخ تولد نادرست ثبت شده باشد — پزشک در بررسی پرونده می‌تواند سن را اصلاح و مسیر SAF-03 را فعال کند. — اصلاح سن در Audit ثبت و خرید آینده محدود می‌شود. | 13B → PKG/PAY | JalaliDatePicker | DOB changed/under18 | derive age; backend purchase restriction | birthdate boundary and direct purchase API tests | OD-03 and date convention; Phase 1 | Not Tested |
| AUTH-11 | 15 r37 | EC-34 | کاربر رفتار توهین‌آمیز با تیم داشته باشد — گزارش پیام (فاز ۲)، هشدار، مسدودسازی با دلیل. — مسدودسازی ارسال پیام را متوقف و سوابق را حفظ می‌کند. | 06A / 13A boundary | RestrictedAccountNotice | restricted/unblocked | deny purchase/message/upload; preserve history | API and deep link denial; recovery test | OD-14, restricted read access; Phase 1 | Not Tested |
| PLT-01 | 16 r4 | NFR-01 | بارگذاری صفحه اول PWA روی 3G — کمتر از ۴ ثانیه بار اول، کمتر از ۲ ثانیه با کش | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Release gate: Yes | Not Verified |
| PLT-02 | 16 r9 | NFR-06 | حجم و رفتار در شبکه ضعیف — تصاویر فشرده، آپلود با تلاش مجدد، صف پیام، ویدیو ۳۶۰p | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Release gate: Yes | Not Verified |
| PLT-04 | 16 r12 | NFR-09 | RTL، اعداد فارسی، شمسی، تومان — همه صفحات؛ ذخیره UTC و عدد صحیح | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Release gate: Yes | Not Verified |
| PLT-04 | 16 r13 | NFR-10 | پایه WCAG 2.1 AA — کنتراست، هدف لمسی ۴۴px، برچسب صفحه‌خوان، بزرگ‌نمایی فونت | 13A/B/C | shared localization / form | RTL/narrow | Persian/Latin inputs, Jalali, min44 | visual/keyboard/screen-reader/date tests | rendered contrast not tested; Release gate: Yes | Not Verified |
| PLT-01 | 16 r15 | NFR-12 | پلتفرم‌های هدف — اندروید ۸+، Safari iOS (PWA)، Chrome/Edge/Firefox دسکتاپ برای پنل | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Release gate: Yes | Not Verified |
| SEC-03 | 16 r16 | NFR-13 | TLS و رمزنگاری در حالت ذخیره — TLS 1.2+؛ پایگاه داده، فایل‌ها و پشتیبان رمزنگاری‌شده | 13A/B/C | transport/storage boundary | all | secure transport and storage | TLS/storage config review | actual security implementation; Release gate: Yes | Not Verified |
| SEC-02 | 16 r17 | NFR-14 | امنیت API و ورودی — اعتبارسنجی همه ورودی‌ها، محدودیت نرخ، مرجع OWASP ASVS سطح ۲ | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Release gate: Yes | Not Verified |
| SEC-02 | 16 r20 | NFR-17 | آزمون امنیت پیش از انتشار — تست نفوذ پایه؛ رفع همه موارد بحرانی و بالا | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Release gate: Yes | Not Verified |
| SEC-06 | 16 r28 | NFR-25 | سیاست نگهداری و حذف — دوره‌ها طبق OD-19؛ حذف خودکار پس از دوره | 13C → 11E | AccountDeletionRequest | manual request | existing support ticket only | no direct delete; manual followup test | OD-19; full Phase2; Release gate: No | Not Verified |
| PLT-02 | 16 r33 | NFR-30 | رمزنگاری کش دستگاه — پاک شدن با خروج | 13A/B/C | LogoutConfirmationSheet / AppShell | offline/logout | encrypted authorized cache, no silent data loss, purge | offline logout, reconnect, account isolation tests | secure storage and revocation; Release gate: Yes | Not Verified |
| PLT-01 | 18 r5 | LR-02 | آزمون پایان‌به‌پایان چرخه کامل ثبت‌نام تا تمدید | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |
| ADM-05 | 18 r10 | LR-07 | قالب پیام‌های استاندارد (رد پرداخت، درخواست تکمیل، تأخیر، مسدودسازی) | 13C | ConsentDocumentCard | version updated | actual configured texts/version | new legal version integration test | approved legal text; Major | Not Started |
| AUTH-03 | 18 r16 | LR-13 | قوانین، حریم خصوصی، رضایت خدمات از راه دور و سیاست بازپرداخت تأییدشده | 13C; 06D; 09A | ConsentDocumentCard / ConsentStatusIndicator | accepted/missing/outdated | separate consent purposes and reconsent | version/authorization/gate tests | approved legal text and precedence; Blocker | Not Started |
| SEC-02 | 18 r21 | LR-18 | 2FA پنل و آزمون منفی دسترسی همه نقش‌ها | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Blocker | Not Started |
| SEC-02 | 18 r22 | LR-19 | تست نفوذ پایه و رفع موارد بحرانی/بالا | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Blocker | Not Started |
| SEC-02 | 18 r24 | LR-21 | بازبینی SDKها و عدم ارسال داده سلامت به ثالث | 13A/B/C | authorization boundary | unauthorized/restricted | own data only, no clinical data to support | negative API role and IDOR tests | backend integration; Blocker | Not Started |
| PLT-01 | 18 r26 | LR-23 | آزمون روی گوشی رده پایین، iOS PWA و 3G | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |
| PLT-01 | 18 r29 | LR-26 | انتشار اندروید در فروشگاه‌ها و صفحه نصب PWA | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |
| PLT-01 | 18 r31 | LR-28 | همه AC حیاتی شیت 09 Pass | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |
| PLT-01 | 18 r32 | LR-29 | همه Edge Caseهای High شیت 15 Pass | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |
| PLT-01 | 18 r35 | LR-32 | تصمیم‌های OD لازم برای فاز ۱ تأییدشده | 13A | AccountSettingsItem / AppShell | browser/installed | installation guide destination; web compatible | iOS PWA/Android device tests | OD-10; install guide outstanding; Blocker | Not Started |

### Source master fields (direct extraction; headings correspond to workbook columns)

#### AUTH-03 — 01 — Master Feature List r2

- **Feature Name**: پذیرش قوانین و رضایت‌نامه‌های نسخه‌دار
- **Description**: پذیرش قوانین استفاده و حریم خصوصی هنگام ثبت‌نام؛ رضایت آگاهانه خدمات از راه دور پیش از اولین فرم پزشکی؛ رضایت اختیاری پیام بازاریابی.
- **Expected Behavior**: متن هر رضایت از تنظیمات خوانده می‌شود ← کاربر تأیید می‌کند ← سیستم نوع، نسخه متن، زمان و دستگاه را ثبت می‌کند. با انتشار نسخه جدید متن، در ورود بعدی پذیرش مجدد خواسته می‌شود.
- **Business Rules**: سه نوع رضایت جدا: قوانین/حریم خصوصی (الزامی)، خدمات از راه دور و پردازش داده سلامت (الزامی پیش از پرونده)، بازاریابی (اختیاری).
- **Acceptance Criteria**: بدون پذیرش قوانین ثبت‌نام کامل نمی‌شود. بدون رضایت خدمات از راه دور فرم پزشکی باز نمی‌شود. سوابق رضایت هر کاربر در پنل قابل مشاهده است. تغییر نسخه متن، پذیرش مجدد را فعال می‌کند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: AUTH-01, ADM-05
- **Notes**: متن‌ها نیازمند تأیید حقوقی.

#### AUTH-01 — 01 — Master Feature List r4

- **Feature Name**: ورود و ثبت‌نام با موبایل و رمز یک‌بارمصرف (OTP)
- **Description**: ورود و ثبت‌نام یکپارچه با شماره موبایل و کد پیامکی؛ بدون رمز عبور.
- **Expected Behavior**: ورود شماره ← ارسال کد ۶ رقمی ← تأیید ← اگر حساب وجود ندارد ایجاد و هدایت به تکمیل اطلاعات (AUTH-02)، وگرنه ورود به خانه. نشست تا خروج یا انقضا فعال می‌ماند.
- **Business Rules**: اعتبار کد ۲ دقیقه؛ حداکثر ۵ تلاش؛ حداکثر ۳ درخواست کد در ۱۰ دقیقه برای هر شماره و محدودیت به ازای IP؛ ارسال مجدد پس از ۶۰ ثانیه.
- **Acceptance Criteria**: کد برای شماره معتبر ارسال می‌شود. کد اشتباه/منقضی پیام فارسی روشن می‌دهد. پس از ۵ تلاش ناموفق کد باطل می‌شود. درخواست بیش از حد مسدود و ثبت می‌شود. کاربر جدید به AUTH-02 و کاربر قدیمی به خانه می‌رود. در خطای سرویس پیامک، پیام «ارسال ممکن نشد» با راه تماس با پشتیبانی نمایش داده و رویداد خطا ثبت می‌شود
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-03
- **Notes**: سرویس پیامک داخلی (OD-13).

#### AUTH-09 — 01 — Master Feature List r5

- **Feature Name**: تغییر شماره موبایل و بازیابی حساب
- **Description**: ابزار پنل برای تغییر شماره کاربری که به شماره قبلی دسترسی ندارد، پس از احراز هویت.
- **Expected Behavior**: کاربر تیکت می‌دهد ← پشتیبانی با سؤالات احراز (نام، آخرین سفارش، پزشک) تأیید می‌کند ← شماره جدید با OTP به شماره جدید تأیید و جایگزین می‌شود ← همه نشست‌ها باطل.
- **Business Rules**: ثبت دلیل و مدرک احراز الزامی؛ Audit؛ شماره جدید نباید متعلق به حساب دیگری باشد (در غیر این صورت AUTH-10).
- **Acceptance Criteria**: بدون تأیید OTP شماره جدید تغییر انجام نمی‌شود. شماره متعلق به حساب دیگر رد می‌شود. همه نشست‌های قبلی باطل و اقدام در Audit ثبت می‌شود. فقط نقش‌های مجاز گزینه را می‌بینند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: ADM-01, SEC-04
- **Notes**: —

#### AUTH-11 — 01 — Master Feature List r6

- **Feature Name**: مسدودسازی و تعلیق حساب کاربر
- **Description**: مسدودسازی موقت یا دائم حساب به دلیل سوءاستفاده، رسید جعلی مکرر یا رفتار نامناسب با تیم.
- **Expected Behavior**: ادمین با دلیل مسدود می‌کند ← نشست‌ها باطل ← کاربر هنگام ورود پیام «حساب محدود شده؛ با پشتیبانی تماس بگیرید» و راه تماس می‌بیند.
- **Business Rules**: سوابق پزشکی کاربر حذف نمی‌شود؛ اشتراک فعال با SUB-10 تعیین تکلیف می‌شود؛ Audit.
- **Acceptance Criteria**: کاربر مسدود نمی‌تواند خرید، پیام یا آپلود انجام دهد. رفع مسدودی دسترسی را برمی‌گرداند. اقدام با دلیل در Audit ثبت می‌شود.
- **Priority**: P1
- **Phase**: Phase 1
- **Dependencies**: ADM-01, SEC-04
- **Notes**: —

#### AUTH-10 — 01 — Master Feature List r7

- **Feature Name**: شناسایی و ادغام کنترل‌شده حساب و پرونده تکراری
- **Description**: شناسایی حساب‌های احتمالاً تکراری (نام، تاریخ تولد، شماره قبلی، دعوت کلینیک) و ادغام دستی با بازبینی ادمین.
- **Expected Behavior**: سیستم موارد مشکوک را فهرست می‌کند ← ادمین مقایسه کنار هم ← انتخاب حساب اصلی ← انتقال سفارش‌ها، اشتراک‌ها، پرونده و گفتگوها ← بایگانی حساب دوم.
- **Business Rules**: ادغام پرونده پزشکی نیازمند تأیید پزشک فعلی است؛ هیچ داده‌ای حذف نمی‌شود؛ Audit کامل.
- **Acceptance Criteria**: ادغام همه سوابق را به حساب اصلی منتقل می‌کند و حساب دوم قابل ورود نیست. بدون تأیید پزشک، بخش بالینی ادغام نمی‌شود.
- **Priority**: P1
- **Phase**: Phase 2
- **Dependencies**: ADM-01, MR-01, SEC-04, MR-10
- **Notes**: —

#### AUTH-06 — 01 — Master Feature List r8

- **Feature Name**: مدیریت دستگاه‌ها و نشست‌ها
- **Description**: مشاهده دستگاه‌های فعال و خروج از راه دور.
- **Expected Behavior**: فهرست دستگاه‌ها با آخرین فعالیت؛ دکمه خروج از دستگاه/همه.
- **Business Rules**: —
- **Acceptance Criteria**: خروج از راه دور نشست دستگاه دیگر را باطل می‌کند.
- **Priority**: P2
- **Phase**: Phase 2
- **Dependencies**: AUTH-01
- **Notes**: —

#### AUTH-02 — 01 — Master Feature List r9

- **Feature Name**: تکمیل اطلاعات اولیه و ثبت هدف
- **Description**: دریافت نام، نام خانوادگی، جنسیت، تاریخ تولد (شمسی) و هدف اصلی پس از اولین ورود؛ بدون فرم پزشکی.
- **Expected Behavior**: پس از اولین ورود، صفحه ۱ مرحله‌ای با ۵ فیلد نمایش داده می‌شود ← ذخیره ← ورود به خانه با محتوای متناسب هدف. اطلاعات ناقص ذخیره و در ورود بعدی ادامه داده می‌شود.
- **Business Rules**: هدف‌ها: کاهش وزن، افزایش وزن، تغذیه ورزشی، سلامت متابولیک، جراحی چاقی، سایر. سن از تاریخ تولد محاسبه و برای SAF-03 استفاده می‌شود.
- **Acceptance Criteria**: بدون تکمیل نام و هدف ورود به خانه ممکن نیست. تاریخ تولد با تقویم شمسی وارد می‌شود. خروج از اپ وسط فرم، داده‌های واردشده را حفظ می‌کند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: AUTH-01, PLT-04
- **Notes**: —

#### AUTH-04 — 01 — Master Feature List r10

- **Feature Name**: مدیریت پروفایل کاربر
- **Description**: مشاهده و ویرایش اطلاعات پایه و هدف، خروج از حساب.
- **Expected Behavior**: کاربر از «حساب من» اطلاعات پایه و هدف را ویرایش و ذخیره می‌کند. تغییر شماره موبایل با AUTH-09 انجام می‌شود.
- **Business Rules**: —
- **Acceptance Criteria**: ویرایش و ذخیره اطلاعات پایه کار می‌کند. خروج حساب، نشست را باطل می‌کند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: AUTH-02
- **Notes**: —

#### AUTH-07 — 01 — Master Feature List r12

- **Feature Name**: حساب خانواده (پرونده‌های وابسته)
- **Description**: مدیریت چند پرونده (مثلاً والدین) زیر یک حساب با پرونده و رضایت جدا.
- **Expected Behavior**: کاربر عضو وابسته اضافه می‌کند و برای هر عضو جداگانه خرید و پرونده دارد.
- **Business Rules**: هر عضو رضایت و پرونده مستقل دارد؛ زیر ۱۸ سال تابع SAF-03.
- **Acceptance Criteria**: برای عضو جدید خرید و پرونده مستقل ممکن است و داده‌ها مخلوط نمی‌شوند.
- **Priority**: P3
- **Phase**: Phase 4
- **Dependencies**: MR-01, SUB-01, SAF-03
- **Notes**: تغییر مدل User/Patient؛ مدل داده MVP باید Patient را جدا از User نگه دارد.

#### SUB-03 — 01 — Master Feature List r27

- **Feature Name**: نمایش وضعیت اشتراک و خدمات باقی‌مانده
- **Description**: نمایش پزشک، تاریخ شروع/پایان، روزهای باقی‌مانده و مانده هر حق استفاده (مثلاً ۱ از ۲ اصلاح).
- **Expected Behavior**: در «مراقبت من» کارت اشتراک با وضعیت و مانده‌ها نمایش داده می‌شود.
- **Business Rules**: —
- **Acceptance Criteria**: مانده‌ها پس از مصرف (مثلاً انتشار رژیم اصلاحی) درست کم می‌شوند. تاریخ‌ها شمسی نمایش داده می‌شوند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: SUB-01
- **Notes**: —

#### SUB-10 — 01 — Master Feature List r30

- **Feature Name**: تعلیق و لغو اشتراک توسط ادمین
- **Description**: تغییر وضعیت اشتراک به «تعلیق» (موقت، با دلیل) یا «لغو» (دائم) برای بازپرداخت، برگشت پرداخت، ارجاع حضوری یا سوءاستفاده.
- **Expected Behavior**: ادمین وضعیت و دلیل را ثبت می‌کند ← در تعلیق، پیام درمانی و رژیم جدید متوقف ولی سوابق قابل مشاهده‌اند ← رفع تعلیق مدت را به اندازه تعلیق تمدید می‌کند (اختیاری).
- **Business Rules**: دلیل الزامی؛ Audit؛ اطلاع به کاربر و پزشک.
- **Acceptance Criteria**: اشتراک تعلیق‌شده پیام درمانی جدید نمی‌پذیرد و در صف رژیم نمی‌آید. رفع تعلیق وضعیت را برمی‌گرداند. لغو قابل بازگشت نیست مگر با خرید جدید.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: SUB-01, SEC-04
- **Notes**: —

#### SUB-05 — 01 — Master Feature List r32

- **Feature Name**: دسترسی پس از انقضا
- **Description**: پس از انقضا: سوابق قابل مشاهده، پیام درمانی جدید بسته، محتوای پولی طبق پکیج، پشتیبانی عمومی باز.
- **Expected Behavior**: با انقضا، دکمه ارسال پیام درمانی غیرفعال و پیام «برای ادامه تمدید کنید» نمایش داده می‌شود؛ تیم ۷۲ ساعت برای پاسخ به پیام‌های قبل از انقضا فرصت دارد.
- **Business Rules**: رژیم‌ها، پرونده و گفتگوها هرگز برای اجبار به تمدید قفل نمی‌شوند.
- **Acceptance Criteria**: کاربر منقضی رژیم‌ها و گفتگوها را می‌بیند ولی پیام درمانی جدید نمی‌فرستد. تیم تا ۷۲ ساعت پاسخ می‌دهد. پشتیبانی عمومی کار می‌کند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: SUB-02, MSG-01, EDU-02
- **Notes**: —

#### PAY-11 — 01 — Master Feature List r43

- **Feature Name**: سوابق سفارش و پرداخت کاربر
- **Description**: فهرست سفارش‌ها با وضعیت، مبلغ، تاریخ، شماره پیگیری و دلیل رد.
- **Expected Behavior**: در «حساب من» فهرست سفارش‌ها؛ ورود به جزئیات هر سفارش.
- **Business Rules**: —
- **Acceptance Criteria**: همه سفارش‌های کاربر با وضعیت درست نمایش داده می‌شوند. کاربر سفارش دیگران را نمی‌بیند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PAY-01
- **Notes**: قابلیت جدید V2 (در V1 جا افتاده بود).

#### PAY-08 — 01 — Master Feature List r44

- **Feature Name**: رسید/فاکتور قابل دانلود
- **Description**: صدور رسید PDF سفارش.
- **Expected Behavior**: دکمه دانلود در جزئیات سفارش.
- **Business Rules**: —
- **Acceptance Criteria**: رسید با اطلاعات صحیح سفارش تولید می‌شود.
- **Priority**: P2
- **Phase**: Phase 2
- **Dependencies**: PAY-11
- **Notes**: —

#### PAY-09 — 01 — Master Feature List r50

- **Feature Name**: اعتبار حساب (کیف پول)
- **Description**: اعتبار از پرداخت اضافه، بازپرداخت جزئی یا جبران؛ قابل استفاده در خرید بعدی.
- **Expected Behavior**: اعتبار در صفحه پرداخت قابل استفاده است.
- **Business Rules**: دفتر دوطرفه؛ غیرقابل انتقال.
- **Acceptance Criteria**: استفاده از اعتبار مبلغ سفارش را کم و مانده را درست ثبت می‌کند.
- **Priority**: P2
- **Phase**: Phase 3
- **Dependencies**: FIN-03
- **Notes**: —

#### SAF-03 — 01 — Master Feature List r60

- **Feature Name**: کنترل خرید کاربران زیر ۱۸ سال
- **Description**: جلوگیری از خرید پکیج درمانی برای زیر ۱۸ سال مگر پکیج‌های مجاز با تأیید ولی (طبق OD-03).
- **Expected Behavior**: در صفحه خرید سن از AUTH-02 بررسی می‌شود؛ در صورت عدم مجوز پیام محترمانه و راهنمای ویزیت حضوری.
- **Business Rules**: —
- **Acceptance Criteria**: کاربر زیر ۱۸ سال نمی‌تواند پکیج غیرمجاز بخرد. پیام راهنما نمایش داده می‌شود.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: AUTH-02, PAY-01
- **Notes**: —

#### MR-01 — 01 — Master Feature List r67

- **Feature Name**: پرونده پزشکی یکپارچه
- **Description**: پرونده واحد هر بیمار شامل اطلاعات پایه، پاسخ فرم‌ها (سوابق بیماری، دارو، مکمل، حساسیت، تغذیه، خواب، فعالیت، اندازه‌ها)، مدارک، رژیم‌ها و یادداشت‌ها؛ مستقل از پزشک.
- **Expected Behavior**: بیمار نسخه خودش را (بدون یادداشت‌های داخلی) می‌بیند. پزشک در پنل تب‌های اطلاعات، فرم‌ها، مدارک، رژیم‌ها، یادداشت‌ها، پیام‌ها را می‌بیند.
- **Business Rules**: پرونده متعلق به بیمار و تحت مدیریت هیل‌فیت است؛ با تغییر پزشک باقی می‌ماند. اصلاح اطلاعات توسط تیم درمان با ثبت مقدار قبلی در Audit.
- **Acceptance Criteria**: پزشک فقط پرونده بیماران تخصیص‌یافته را باز می‌کند. بیمار یادداشت‌های داخلی را نمی‌بیند. اصلاح یک فیلد، مقدار قبلی را در سوابق نگه می‌دارد.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: SEC-02, SEC-04, MR-05
- **Notes**: در V1 L بود؛ با جدا شدن فرم‌ساز و Audit ساده‌تر شد.

#### MSG-05 — 01 — Master Feature List r85

- **Feature Name**: تیکت پشتیبانی عمومی
- **Description**: گفتگو با پشتیبانی هیل‌فیت برای خرید، پرداخت، فنی و درخواست بازپرداخت؛ برای همه کاربران؛ جدا از گفتگوی درمانی.
- **Expected Behavior**: کاربر موضوع (پرداخت/فنی/پزشک/بازپرداخت/سایر) را انتخاب و پیام می‌دهد ← وضعیت‌ها: باز، در حال رسیدگی، منتظر کاربر، بسته.
- **Business Rules**: پشتیبانی به پرونده پزشکی و گفتگوی درمانی دسترسی ندارد.
- **Acceptance Criteria**: کاربر رایگان تیکت ثبت می‌کند. پشتیبانی پاسخ می‌دهد و کاربر اعلان می‌گیرد. پشتیبانی پرونده پزشکی را نمی‌بیند (آزمون منفی دسترسی). تیکت شکایت فقط برای نقش‌های مدیریتی قابل مشاهده است. تیکت بسته‌شده تا ۷ روز با پاسخ کاربر بازگشایی می‌شود
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: ADM-02, NTF-01
- **Notes**: —

#### NTF-01 — 01 — Master Feature List r102

- **Feature Name**: سرویس اعلان (درون‌برنامه، Push، پیامک)
- **Description**: ارسال اعلان درون‌برنامه، Push و پیامک برای رویدادهای کلیدی با قالب‌های قابل ویرایش.
- **Expected Behavior**: رویداد ← قالب ← کانال‌ها. رویدادهای حیاتی (تأیید/رد پرداخت، انتشار رژیم، درخواست تکمیل، پاسخ پیام) اگر Push تا ۵ دقیقه تحویل نشود با پیامک ارسال می‌شوند.
- **Business Rules**: متن پیامک و اعلان قفل صفحه هیچ اطلاعات پزشکی ندارد. Push خارجی کانال تکمیلی است.
- **Acceptance Criteria**: هر رویداد کلیدی اعلان درون‌برنامه می‌سازد. شکست Push پیامک جایگزین می‌فرستد. قالب‌ها در پنل قابل ویرایش‌اند. متن پیامک‌ها اطلاعات پزشکی ندارند. هر رویداد فقط یک بار به هر کانال ارسال می‌شود حتی اگر رویداد تکرار شود. ارسال ناموفق تا ۳ بار تلاش مجدد و در لاگ تحویل ثبت می‌شود
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-03
- **Notes**: —

#### NTF-03 — 01 — Master Feature List r104

- **Feature Name**: تنظیمات اعلان کاربر
- **Description**: روشن/خاموش کردن دسته‌های غیرحیاتی.
- **Expected Behavior**: در «حساب من» دسته‌های غیرحیاتی (آموزش، یادآوری عادت، پیشنهادها) روشن/خاموش می‌شوند.
- **Business Rules**: اعلان‌های حیاتی قابل خاموش کردن نیستند.
- **Acceptance Criteria**: خاموش کردن یک دسته ارسال آن را متوقف می‌کند. اعلان‌های حیاتی در تنظیمات قابل خاموش کردن نیستند.
- **Priority**: P2
- **Phase**: Phase 2
- **Dependencies**: NTF-01
- **Notes**: —

#### HOME-02 — 01 — Master Feature List r106

- **Feature Name**: ساختار اپ و ناوبری
- **Description**: ناوبری پایین ۵ بخشی: خانه | مراقبت من | پیام‌ها | آموزش | حساب من؛ «مراقبت من» برای کاربر بدون اشتراک به پزشکان و پکیج‌ها تبدیل می‌شود.
- **Expected Behavior**: ساختار ثابت تب‌ها؛ وضعیت‌های خالی (Empty state)، بارگذاری و خطا برای همه صفحات.
- **Business Rules**: —
- **Acceptance Criteria**: هر تب صفحه درست را باز می‌کند. صفحات بدون داده پیام راهنما دارند. خطای شبکه پیام فارسی و تلاش مجدد دارد.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-01
- **Notes**: —

#### ADM-05 — 01 — Master Feature List r123

- **Feature Name**: تنظیمات عمومی
- **Description**: متن‌های قانونی و رضایت‌نامه‌ها، ساعات کاری، تعطیلات رسمی (شمسی)، قالب پیام‌ها و اعلان‌ها، پارامترهای مهلت‌ها.
- **Expected Behavior**: تغییر تنظیمات بدون انتشار نسخه جدید اپ اعمال می‌شود.
- **Business Rules**: تغییرات در Audit.
- **Acceptance Criteria**: تغییر قالب پیام در پیام بعدی اعمال می‌شود. تغییر متن قوانین نسخه جدید رضایت می‌سازد.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: ADM-02, SEC-04
- **Notes**: —

#### SEC-02 — 01 — Master Feature List r142

- **Feature Name**: تفکیک دسترسی به اطلاعات پزشکی
- **Description**: پزشک و تیمش فقط بیماران تخصیص‌یافته؛ نقش‌های غیربالینی بدون دسترسی به پرونده و گفتگوی درمانی؛ دسترسی اضطراری سوپرادمین با دلیل.
- **Expected Behavior**: هر درخواست API داده پزشکی، رابطه نقش-بیمار را بررسی می‌کند. دسترسی اضطراری (Break-glass) با ثبت دلیل و اعلان.
- **Business Rules**: اصل حداقل دسترسی؛ کنترل در لایه سرور.
- **Acceptance Criteria**: پزشک A به پرونده بیمار پزشک B از API دسترسی ندارد (۴۰۳). نقش‌های پشتیبانی/مالی/محتوا پاسخ فرم‌ها را دریافت نمی‌کنند. دسترسی اضطراری بدون دلیل ممکن نیست و Audit و اعلان می‌سازد.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: ADM-02
- **Notes**: —

#### SEC-04 — 01 — Master Feature List r143

- **Feature Name**: ثبت سوابق اقدامات (Audit Log)
- **Description**: ثبت اقدامات مدیریتی و مشاهده/تغییر داده حساس با مقدار قبل/بعد؛ غیرقابل ویرایش؛ جست‌وجو برای سوپرادمین.
- **Expected Behavior**: هر رویداد: کاربر، نقش، اقدام، موجودیت، مقدار قبل/بعد، زمان، IP.
- **Business Rules**: هیچ نقشی رکورد را ویرایش/حذف نمی‌کند. نگهداری حداقل ۲ سال (تأیید حقوقی).
- **Acceptance Criteria**: مشاهده هر پرونده رکورد Audit می‌سازد. تغییر یک فیلد پرونده مقدار قبلی را ثبت می‌کند. سوپرادمین هم نمی‌تواند رکورد را حذف کند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: ADM-02
- **Notes**: MR-07 نسخه V1 (تاریخچه تغییرات پرونده) ادغام شد.

#### SEC-03 — 01 — Master Feature List r144

- **Feature Name**: رمزنگاری ارتباطات و داده‌ها
- **Description**: TLS برای همه ارتباطات؛ رمزنگاری پایگاه داده و فایل‌ها در حالت ذخیره؛ نگهداری کلید جدا.
- **Expected Behavior**: —
- **Business Rules**: —
- **Acceptance Criteria**: ارتباط HTTP رد/هدایت می‌شود. دیسک و پشتیبان‌ها رمزنگاری‌شده‌اند.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-03
- **Notes**: —

#### SEC-06 — 01 — Master Feature List r146

- **Feature Name**: حذف حساب کاربری
- **Description**: درخواست حذف/ناشناس‌سازی داده در چارچوب دوره نگهداری سوابق.
- **Expected Behavior**: کاربر درخواست حذف را ثبت می‌کند ← احراز ← اطلاعات غیرضروری فوراً حذف/ناشناس و سوابق بالینی و مالی تا پایان دوره نگهداری قانونی (OD-19) نگه داشته و سپس حذف می‌شوند ← اطلاع به کاربر.
- **Business Rules**: سوابق بالینی و مالی طبق دوره قانونی حفظ.
- **Acceptance Criteria**: درخواست با وضعیت قابل پیگیری ثبت می‌شود. داده‌های قابل حذف حذف و موارد نگه‌داشته‌شده با دلیل به کاربر اعلام می‌شوند. ورود مجدد با همان شماره حساب جدید می‌سازد.
- **Priority**: P1
- **Phase**: Phase 2
- **Dependencies**: SEC-04
- **Notes**: در MVP از طریق تیکت.

#### SEC-05 — 01 — Master Feature List r147

- **Feature Name**: دریافت نسخه اطلاعات
- **Description**: خروجی PDF/ZIP از پرونده، رژیم‌ها و گفتگوهای کاربر.
- **Expected Behavior**: کاربر درخواست می‌دهد ← فایل ZIP (PDF پرونده، رژیم‌ها، گفتگوها) ظرف ۷ روز کاری با لینک موقت آماده می‌شود.
- **Business Rules**: —
- **Acceptance Criteria**: فایل فقط با احراز و لینک موقت قابل دانلود است و همه بخش‌های اعلام‌شده را دارد.
- **Priority**: P2
- **Phase**: Phase 2
- **Dependencies**: MR-01
- **Notes**: —

#### SEC-09 — 01 — Master Feature List r148

- **Feature Name**: قفل اپ با رمز یا اثر انگشت
- **Description**: قفل اختیاری اپ با PIN یا بیومتریک دستگاه برای محافظت از اطلاعات سلامت روی گوشی مشترک.
- **Expected Behavior**: با فعال‌سازی، اپ پس از بازگشت از پس‌زمینه (بیش از ۵ دقیقه) قفل می‌شود.
- **Business Rules**: فراموشی PIN با ورود مجدد OTP.
- **Acceptance Criteria**: اپ قفل‌شده بدون PIN/بیومتریک محتوایی نمایش نمی‌دهد. فراموشی PIN با OTP حل می‌شود.
- **Priority**: P2
- **Phase**: Phase 2
- **Dependencies**: AUTH-01
- **Notes**: —

#### PLT-04 — 01 — Master Feature List r153

- **Feature Name**: فارسی، راست‌چین، تقویم شمسی، تومان و دسترس‌پذیری پایه
- **Description**: RTL کامل، اعداد فارسی، انتخابگر تاریخ شمسی، قالب تومان، فونت خوانا، کنتراست و اندازه لمسی مناسب.
- **Expected Behavior**: همه صفحات اپ و پنل از اجزای مشترک بومی‌سازی استفاده می‌کنند.
- **Business Rules**: ذخیره تاریخ به UTC و مبلغ به عدد صحیح.
- **Acceptance Criteria**: همه تاریخ‌ها شمسی و همه مبالغ با جداکننده تومان نمایش داده می‌شوند. ورود اعداد فارسی و انگلیسی هر دو پذیرفته می‌شود. اهداف لمسی حداقل ۴۴px.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: —
- **Notes**: PLT-06 نسخه V1 (دسترس‌پذیری) ادغام شد.

#### PLT-01 — 01 — Master Feature List r156

- **Feature Name**: اپ PWA و نسخه اندروید
- **Description**: یک کد پایه موبایل‌محور: PWA برای iOS و وب، بسته اندروید برای بازار/مایکت و دانلود مستقیم.
- **Expected Behavior**: کاربر iOS از صفحه نصب PWA و کاربر اندروید از فروشگاه یا APK نصب می‌کند.
- **Business Rules**: کانال‌های انتشار طبق OD-10.
- **Acceptance Criteria**: اپ روی اندروید ۸+ و Safari iOS (PWA) نصب و اجرا می‌شود. راهنمای نصب PWA در وب موجود است.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-03, PLT-04
- **Notes**: —

#### PLT-02 — 01 — Master Feature List r158

- **Feature Name**: دسترسی آفلاین و صف ارسال
- **Description**: ذخیره آفلاین آخرین برنامه غذایی، خلاصه اشتراک و پیام‌های اخیر؛ صف ارسال پیام‌ها؛ نمایش وضعیت اتصال.
- **Expected Behavior**: در قطع اتصال، داده ذخیره‌شده با برچسب «آخرین به‌روزرسانی» نمایش داده می‌شود.
- **Business Rules**: هیچ داده‌ای بی‌صدا از دست نمی‌رود. داده آفلاین روی دستگاه رمزنگاری‌شده است و با خروج از حساب پاک می‌شود
- **Acceptance Criteria**: آخرین رژیم و ۵۰ پیام اخیر بدون اینترنت قابل مشاهده‌اند. وضعیت اتصال به فارسی نمایش داده می‌شود.
- **Priority**: P0
- **Phase**: Phase 1
- **Dependencies**: PLT-01
- **Notes**: —

## 14. Asset handoff and completion checklist

Reuse [official logo](../../03-assets/brand/healfit-logo.webp) and [app icon](../../03-assets/brand/apple-icon.webp); do not recreate or share font binaries. Use existing licensed font dependency, icon registry, CSS/SVG curves, no portraits or decorative photo required. Approved references only; no screenshot as UI. Engineering checklist: inspect existing repository, reuse all prior destination modules and tokens, implement service boundaries and tests, preserve original workbook, do not mark any AC passed without runtime evidence. 12 deferred, notification/install/restricted screens outstanding.
