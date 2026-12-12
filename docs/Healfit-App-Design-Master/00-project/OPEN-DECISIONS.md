# Open decisions and conflicts — v0.4.0

No decisions silently closed. Workbook OD list kept as-is; final decision/date blank where source blank. Owner may resolve in future.

| Sheet10 row | ID | Subject | Owner | Status | Final decision | Impact |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | OD-01 | زمان شروع فرایند درگاه پرداخت | مالک | Pending | — | زمان PAY-07؛ اهمیت FIN-08 |
| 3 | OD-02 | سیاست لغو و بازپرداخت | مالک + حقوق‌دان | Pending | — | متن PKG-01، رفتار FIN-03 |
| 4 | OD-03 | خدمات زیر ۱۸ سال در MVP | مالک + مدیر پزشکی | Pending | — | منطق SAF-03 |
| 5 | OD-04 | پکیج‌های تحت نظارت دارویی | مالک + حقوق‌دان | Pending | — | فاز SAF-05/SAF-06 |
| 6 | OD-05 | بندهای قرارداد پزشکان و مجوزها | مالک | Pending | — | — |
| 7 | OD-06 | مقادیر SLA و ساعات کاری | مالک + پزشکان | Pending | — | ADM-05، DOCM-03، PKG-02، ADM-09 |
| 8 | OD-07 | استفاده مجدد یا بازنویسی زیرساخت موجود | برنامه‌نویس + مالک | Pending | — | تخمین کل |
| 9 | OD-08 | مدیر پزشکی | مالک | Pending | — | محتوای SAF-01 و فرم‌ها |
| 10 | OD-09 | تعبیر «پیش‌ثبت‌نام» | مالک | Pending | — | AUTH-08 |
| 11 | OD-10 | کانال‌های انتشار اپ | مالک + برنامه‌نویس | Pending | — | PLT-01 |
| 12 | OD-11 | سرویس‌دهندگان زیرساخت (میزبانی، ذخیره‌سازی، Push، تحلیل، مانیتورینگ) | برنامه‌نویس | Pending | — | PLT-03، BB-03/04/09/10 |
| 13 | OD-12 | تخفیف در کمپین انتشار | مالک + بازاریابی | Pending | — | PKG-05 |
| 14 | OD-13 | تغییر پزشک توسط کاربر در MVP | مالک | Pending | — | DOC-05 |
| 15 | OD-14 | سرنوشت ۷ قابلیت P1 قابل تعویق فاز ۱ | مالک + برنامه‌نویس | Pending | — | بخشی از حجم فاز ۱ |
| 16 | OD-15 | سیستم تقویم ستون‌های تاریخ Tracker | مدیر پروژه | Pending | — | فقط فایل |
| 17 | OD-16 | وضعیت حقوقی حساب مقصد کارت‌به‌کارت | مالک + مشاور مالی/حقوقی | Pending | — | FIN-02، FIN-08 |
| 18 | OD-17 | پلتفرم ویدیو | مالک + برنامه‌نویس | Pending | — | MED-01، MED-02 |
| 19 | OD-18 | سرویس پیامک دوم و OTP صوتی | برنامه‌نویس | Pending | — | AUTH-01 |
| 20 | OD-19 | دوره نگهداری سوابق پزشکی، مالی و لاگ | حقوق‌دان | Pending | — | SEC-06 |
| 21 | OD-20 | سیاست رسیدگی به شکایت | مالک | Pending | — | MSG-05 |
| 22 | OD-21 | پروفایل دسترسی اعضای تیم پزشک | مالک + پزشکان | Pending | — | DOCM-05، ADM-02 |
| 23 | OD-22 | تصاویر پیشرفت | مالک + مدیر پزشکی | Pending | — | TRK-06 |
| 24 | OD-23 | چه کسی می‌تواند تأیید پرداخت را برگرداند | مالک | Pending | — | PAY-12 |

## Cross-screen conflicts / implementation proposals

| Issue | Resolution status and action |
|---|---|
| Mock identity collision | HOME §14 uses `demo-doctor-01` for دکتر نیلوفر احمدی, DOC-01/02/PKG use it for دکتر مهسا رضایی. Preserve both visuals; propose `demo-doctor-home-01` for Niloofar in separate active fixture, keep Mahsa original ID. Not production ID policy. Verify existing fixtures first; owner review. |
| DOC-02 image vs package mock | Image has 4/6-week other prices/titles; DOC-02 handoff proposed 30/60 days and 1,250,000/2,300,000 Toman; later owner explicitly used 30-day first package in PKG-01. Use canonical mock data, no production pricing. |
| Navigation active mismatch | DOC-01 and DOC-02 rasters show Home red too. Owner requires inactive center and only discovery selected. Correct at implementation; no regenerated reference. |
| Navigation proposal | Workbook says without subscription; owner used without active subscription. Pending/queued/expired/suspended and guest eligibility unresolved. DOC-02 nested tabs and PKG-01 focused bar are proposed route-specific treatments, not global HOME-02 modification. |
| Numeric design values | Same inherited HEX palette in all four docs. Values are proposed exact CSS tokens, no design approval of each dimension. Header ~104×43 and nav center56; 56–60 wide and 64–76 nav height are responsive proposals, not separate systems. Lighter directory profile button optional. Reconcile actual repository tokens before global changes. |
| OD-15 incorrect link | DOC-03 and PAY-04 refer to OD-15 for SLA; actual OD-15 is Tracker calendar. OD-06 is SLA topic; workbook not edited. |
| Medication phase | PKG-02 catalog medication_supervised Phase1, SAF-05 Phase2; OD-04 Pending. No medication entitlement offered in current design; escalate configured conflict. |
| Home state resolution | Multiple orders/subs, near-expiry threshold, first-day/elapsed rounding, auto start while record incomplete, non-active action priority unresolved. Not guessed. |
| Directory taxonomy | Actual taxonomy, search scope, order/pagination, multi-filter AND/OR, sheet apply/draft behavior, guest routing unresolved/proposed. |
| Credentials/capacity | Expiry/revocation, publication/cache refresh, limited/closed vs at-capacity mapping, direct profile/package links and profile departure behavior unresolved. Full remains visible with profile access; buy blocked. |
| Package/legal/payment | OD-02/03/06/16/23 release dependencies; exact rial adjustment vs Toman display, version changed confirmation, authoritative eligibility, recovery of ambiguous create-order result, secure idempotency, actual route/API unresolved. |
| Lifecycle/content | Queue precedence vs auto-start, nondefault N reminder timing, SLA precedence, zero/unknown entitlement display, actual access/leave/restricted reason. No client-side policy. |
| Assets and verification | Clean independent doctor/food photos, package/education covers and licensed font absent; crops mock-only. No current frontend repo inspection, no device/a11y/functional tests. All acceptance statuses unchanged. |

See full per-screen open decisions for detail. Do not convert prototype copy to legal commitments. No additional product requirement created.

## DOC-03 additional open decisions — v0.5.0
| Issue | Status / proposed treatment |
| --- | --- |
| SLA OD-15 vs OD-06 | Workbook row14 J refers to OD-15, actual sheet10 row16 Tracker calendar; row7 OD-06 one working day referral proposed, Pending. Display configured timing only; fallback not hardcoded. |
| Required fields and goals | Required/optional, lengths/cardinality, AUTH-02 reuse/prefill, actual taxonomy (including bariatric surgery) unresolved; no production defaults. |
| Budget/gender | Range IDs, numeric/custom amount/limits, validation and defaults unresolved. |
| Requests | Duplicate, active/multiple requests, editing, cancellation, reopening, closure, unknown submission recovery contract unresolved. Do not infer rules from support tickets. |
| Recommendations | Same/different doctor 1–2 supported by owner; doctor-only mapping, ordering, stale historical display, current version/price change, missing recs unresolved. No purchase on stopped/full. |
| Privacy | Guest vs authenticated free user, ownership, authorized staff access to special-condition text and retention unresolved; referral permissions do not authorize medical records/chat. |
| Notifications | Referral event key and safe deep-link, critical SMS fallback classification unresolved. No sensitive lock-screen text. |
| Navigation | Focused form and status/recs shared tabs owner selected; route-scoped only; actual route ownership/history and conditional eligibility open. |
| Assets/implementation | Original images PNG (approval named WebP), preserved unchanged; no independent new photo assets, current codebase not inspected or tested. |
See [DOC-03](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md). All previous OD statuses remain unchanged.

## AUTH-01/02/03 additions — v0.6.0
| Issue | Status / implementation guidance |
| --- | --- |
| AUTH-01 OD-13 reference | Master 01 r4 Y cites OD-13 for domestic SMS; actual 10 r14 concerns doctor changes. OD-18 r19 concerns second-provider/voice (Pending), not provider selection. Preserve original workbook; confirm domestic SMS vendor/support route. |
| OD-03 / OD-14 / OD-18 / OD-19 | All remain Pending; under-18 purchase policy not registration ban; AUTH-11 P1 possible deferral not approved; second-provider/voice Phase 2; retention policy unresolved. |
| AUTH prerequisites | Profile vs consent ordering, restricted-account precedence, session expiry/resume and return/deep-link behavior unresolved; enforce all applicable gates, proposed 06C then 06D. |
| OTP service | Canonical number format/valid ranges, IP thresholds, clock/deadline contract, old challenge after resend, ambiguous request recovery, session refresh/revocation and support config unresolved. Never use client timer as security control. |
| Profile | Name/goal required in source; detailed per-field validation, gender taxonomy, DOB bounds/date-only representation, goal cardinality, persisted draft/retention/conflict behavior unresolved. No arbitrary prefill. |
| Consent | Final approved terms/privacy/clinical text, versions/applicability and metadata device definition, rejection/exit/reaccept behavior unresolved. Legal approval is release dependency. AUTH-03.1 immediate withdrawal in MVP; NTF-03 preference screen Phase 2. |
| Visual corrections | Preserve selected PNGs; implementation uses official original logo on contrasting inset if no approved white variant; 06B normalized 11-digit synthetic test number (no real SMS), right RTL back, condensed help, disabled empty OTP; 06C no default DOB/goal; 06D required label and separate optional unchecked. |
| Assets | White wordmark variant, independent matching welcome nutrition photo and licensed font not included. No missing approved references. |
See [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md). No OD closed, no acceptance status changed.

## v0.7.0 payment and PWA additions
- OD-02 refund policy, OD-03 minor purchases, OD-06 four-business-hour review proposal, OD-16 legal account release blocker, OD-23 reversal authority remain Pending. PAY-04 references OD-15 (actual Tracker calendar), not correct OD-06; OD-19 retention and OD-10 platform channels pending. Do not silently resolve. EC-03 one-minute creation target distinct from 15-minute alert boundary. EC-27 authorized alternatives only; no Phase 2 gateway assumed. 
- Reconciliation algorithm, exact unit/Rial remainder/copy contract, other PAY-03 required fields and allowed file constraints, supplemental deadline trigger/expiry handling, authoritative rejection/correction/state transitions, post-expiry/stopped-order behavior, support route, timezone contract, actual API/authorization/idempotency contracts remain open. Filters/date range are proposed. 
- PWA confirmed by owner. PLT-01 Android distribution path not cancelled; OD-10 unresolved. EC-01 draft persistence and PLT-02 encrypted, authorized clinical offline data require security design; no general-purpose private cache or offline financial mutation. See [PWA requirements](../05-engineering-handoff/PWA-REQUIREMENTS.md).

## Group 08 unresolved (v0.8.0)
OD-06 still pending; no plan/message SLA hardcoded. OD-14 includes SUB-11 P1 deferral, OD-02/03/04/05/10/19/23 remain. Post-expiration education is **configured** per post_expiry_content (12 r224), not unresolved global policy; actual snapshot value/session edge case remain. Date boundary/timezone (SUB-02 start+duration vs SUB-04 day after end), queue vs automatic-start, extension shifting queue, near-expiry UI threshold (7/2 reminders documented), nonactive nav and cancelled access, configured follow-up/carryover, queue depth, service consumption contract, medical consent texts, secure offline design. Home different doctor preserved as separate fixture. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
OD-08 medical lead/protocols and final field/requiredness/thresholds (LR-16), OD-06 SLA (LR-06), approved medical consent text/versions (LR-13), OD-19 retention, OD-21 team permissions, OD-03 minors and OD-05 contracts remain Pending. No clinically approved questionnaire; no SLA hardcoded. Additional: assignment/version/prefill resolution and progress denominator; patient-visible history/edit permissions; exact state returned after resubmission, request revision and conflict handling; in-person patient guidance; file size/metadata/TTL and secure draft recovery after reload; SUB-02 incomplete vs request/queue/date boundaries, no clock pause inferred; expired-only nav. MR-06/03.1/09 and SAF-02/TRK-01/02 Phase2 unchanged. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
OD-06 pending SLA; OD-08 clinical protocols; OD-04 SAF-06 conditional Phase2 but EC-08 immediate recall/incident required Phase1; OD-19 retention, OD-21 roles, OD-10 install distribution. Open: offline encryption/key/retention/freshness/revalidation, recall while disconnected and exported copies, entitlement restoration/override on recall, current pointer after recall, reason cardinality and validation/duplicate pending, secure unsent draft, actual date validity semantics and expired navigation. Do not waive NFR-30 or invent queue for revisions. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md) §14.


## Group 11 — v0.11.0
OD-06, OD-20, OD-21 remain Pending. Confirm support attachment/read receipts (omitted), optional subject/order ref, category/message constraints, exact reopening timestamp boundary, transition permissions, schedule precedence, offline 50 scope/lease/key isolation/purge/outbox ACK/revalidation, support queue not assumed, cancellation/expired nav, notification center visual outstanding. OD-14/AUTH-11 and OD-19 retention, OD-02 refunds remain open. See [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md) §13.


## Group 13 — v0.12.0
OD-10 install channels, OD-19 retention, OD-03 guardian purchase policy, OD-14 potential AUTH-11 deferral remain Pending. Required name granularity/gender/DOB rules, legal text and version applicability, reconsent precedence, marketing re-grant (not implemented), support-assisted recovery route, restricted history access, logout pending outbox/draft handling and offline revocation/keys/cross-tab cleanup open. Group12 visual deferral is explicit owner decision, not a feature deferral. 13C exact fourth ordinal not verifiable; content match selected, confirm provenance if needed. Install/About/Notification Center/restricted visuals outstanding. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
OD-06/10/11/18/19/02 remain Pending. Scheduler timezone, anchors, priority/day cap and quiet-hour deferral/critical policy, exact delivery confirmation and fallback origin, provider/backoff, NP-03 SMS/fallback conflict, EC-43 variable deadline conflict, critical support reply classification, normal start and status-only ticket notification semantics unresolved. Proposed read-all snapshot, individual mark, counter synchronization/cursor, event refresh transport and shared-route selection to confirm. No persistent notification cache or offline mutation queue. Notification Center populated visual done; prior “outstanding” mentions superseded; Group12 visual deferred, install help/About/restricted state still outstanding. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
