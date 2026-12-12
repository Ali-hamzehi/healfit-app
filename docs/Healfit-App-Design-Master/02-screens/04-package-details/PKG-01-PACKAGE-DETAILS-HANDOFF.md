# Healfit — PKG-01 Package Details & Purchase | Engineering Design Handoff


> **Master v0.4.0 consolidation note:** Entire original handoff retained below; only asset paths are relocated and this note added. Original byte-exact source package is in `99-archive/v0.4.0-source-handoffs/`. Use [shared Design System](../../01-design-system/DESIGN-SYSTEM.md), [shared components](../../01-design-system/COMPONENTS.md), [navigation](../../01-design-system/NAVIGATION.md), [mock data crosswalk](../../05-engineering-handoff/MOCK-DATA.md) and [open decisions](../../00-project/OPEN-DECISIONS.md) as the consolidated index. Repeated historical token tables are provenance, not separate implementations. Workbook and owner-approved decisions govern; do not silently override unresolved conflicts. Focused purchase-bar exception remains a UX proposal for this route, not a global HOME-02 change.


**Version:** Expressive Service Journey, Final Visual Refinement / Handoff 1.0 — 2026-12-11  
**Status:** Visual direction selected by owner; implementation and functional acceptance not tested.  
**Scope:** Screen 04, patient mobile application, PKG-01 only. P0, Phase 1. Extend the existing frontend; no implementation code, no new project, no PAY-02/PAY-03 design, no redesign of earlier screens.

## 1. Approved visual reference and authority

![Approved PKG-01, refined Concept B](reference.png)

The selected raster is `healfit_30_day_nutrition_journey.png` (853 × 1844). It represents a long scrolling page, not a measured 390 × 844 viewport. Do not implement it as a background or image-based UI, trace its font sizes mechanically, or squeeze its entire content above the fold. Build real, accessible, localized components. Use the original artwork rather than the generator's approximation of the brand.

Continuity references: [Home](../01-home/reference.png), [Directory](../02-doctors-directory/reference.png), [Doctor Profile](../03-doctor-profile/reference.png). Earlier handoffs consulted: `HOME_DESIGN_HANDOFF.md`, `DOC-01-DOCTORS-DIRECTORY-HANDOFF.md`, `DOC-02-DOCTOR-PROFILE-HANDOFF.md`. This document repeats the necessary shared values so no chat access is required.

Authority labels used throughout: **[W]** documented workbook requirement; **[O]** owner-approved visual direction / explicit instruction; **[P]** proposed engineering/UX treatment, not a product rule; **[F]** fictional fixture; **[U]** unresolved decision or missing specification. Business requirements come from the actual `healfit Development Feature List & Roadmap .xlsx` (space before extension). Owner-approved visual changes must not silently override business requirements. If a production contract conflicts with either, surface the discrepancy. Neither visual approval nor this document is an AC pass.

[O] Preserve compact header, matte charcoal hero with restrained crimson organic curve, Mahsa identity, decorative food, duration and price, modular entitlements, payment explanation ABOVE the vertical journey, response/renewal/refund sections, charcoal fixed purchase bar, one crimson «ثبت سفارش» CTA. Refine redundant payment labels, excessive decoration/spacing, unreadable narrow columns, and placeholder terms. The raster omits the exact reminder timing and educational access; add the explicit copy in §7. Do not add an extra icon or duplicated wordmark/tagline. Fixed purchase bar instead of main tabs is explicitly selected for this reference but remains a **proposed UX exception** to HOME-02, pending confirmation for nested purchase routes generally.

## 2. Workbook audit and business rules

Actual worksheets read: 01 — Master Feature List; 02 — MVP; 09 — Acceptance Criteria; 10 — Open Decisions; 12 — Feature Details; 13 — Coverage Matrix; 15 — Edge Cases; 16 — Non-Functional Reqs. References below use one-based physical Excel rows, not sequence numbers. Master columns F/I/J/K = description/expected behavior/business rules/acceptance, P = dependencies. PKG-01 is Master row 35 and MVP row 37 (sequence 36, dev order 310), P0 Phase 1; dependencies PKG-04, DOC-02. PKG-01 has no standalone numbered AC in sheet 09; Master K35 is authoritative. All applicable numbered ACs remain Not Tested.

### 2.1 Feature and dependency map [W]

| ID | Master row / MVP row | Documented behavior, rules and acceptance summary | Dependencies (Master P) |
|---|---|---|---|
| PKG-01 | 35 / 37 | Show current version, doctor packages, price in Toman, duration, entitlement-based services, response/start/renewal/refund terms; refund accessible before purchase; no buy button for unpurchasable package; purchase leads to PAY-01. Marketing copy separate from entitlement facts. | PKG-04, DOC-02 |
| DOC-02 | 19 / 36 | Authorized doctor identity/profile, published packages link into PKG-01, verified qualifications only. | DOCM-01, DOCM-02, PKG-04 |
| DOCM-03 | 130 / 26 | Configured working days/hours, promised response time, leave and automatic leave message; profile/chat reflect real conditions. | DOCM-01 |
| DOCM-04 | 131 / 27 | Capacity ceiling and open/limited/closed acceptance; reaching ceiling blocks new order. Internal 85% admin warning is not patient-facing. | DOCM-01 |
| PKG-02 | 21 / 32 | Configurable price, duration, target group, services, forms, content; «آنچه دریافت می‌کنید» exactly from configured values; no hardcoded price/percentage. Admin publishes; doctor drafts own package; reject contradictory config, support duplication. | DOCM-01, MR-05, EDU-01 |
| PKG-03 | 22 / 33 | Changes to published price/duration/services create new version, new sales use new version, sold versions read-only/no delete (archive only); existing subscription unchanged. | PKG-02 |
| PKG-04 | 23 / 34 | Draft, pending approval, published, stop-sale, archived; only authorized admin publishes/stops. Stop-sale removes package from app and immediately prevents purchase; active subscriptions continue. | PKG-03, ADM-02 |
| PAY-01 | 41 / 40 | Validate capacity, age, active same-area subscription; create unique order from package version; locked amount with unique Rial adjustment (several tens of Toman), destination, 48-hour deadline, attribution copy; unpaid expires/notifies; later price change cannot alter locked order. | PKG-01, FIN-02 |
| PAY-02 | 52 / 42 | After order, exact amount, destination card/IBAN, holder, copy, deadline, illustrated instructions, «پرداخت کردم» → PAY-03; warn exact amount/card. | PAY-01 |
| PAY-03 | 53 / 43 | Tracking number, last four source-card digits, date/time, optional receipt image; at least tracking number OR receipt required; duplicate number/hash flagged; receipt not proof. Submission pending verification with approximate review time. | PAY-02, PLT-05 |
| PAY-04 | 54 / 44 | Finance matches actual bank credit, approves/rejects with reason or requests correction; notification, audit, concurrent/repeat approval prevented; valid approval activates SUB-01; proposed 4 working-hour review SLA not approved. Wrong approval only reversed through PAY-12. | PAY-03, ADM-02, SEC-04, NTF-01 |
| PAY-05 | 55 / 47 | Partial: remaining amount + 48h, complete same order; excess: approve + pending refund; wrong card/invalid receipt: reason and guidance; controlled reopening late payment and audited reassignment to correct order. | PAY-04, FIN-03 |
| PAY-06 | 42 / 41 | User can cancel awaiting-payment order only if no payment registered, with confirmation. After payment use support ticket for refund request. | PAY-01 |
| FIN-02 | 51 / 39 | Authorized active destination for new orders; recorded account preserved on order; legal ownership OD-16; backup account operational only, no splitting to avoid limits. | ADM-02 |
| SUB-01 | 25 / 48 | Valid payment approval creates subscription with doctor + entitlement snapshot, awaiting start, educational access, required forms, notifications; idempotent; one active treatment subscription per area, next purchase queued. | PAY-04, PKG-03 |
| SUB-02 | 26 / 49 | Treatment begins at first plan publication, or configured auto-start (default 14 days after payment approval if record incomplete), notices 3 and 1 days before; end=start+duration, daily state job; UTC/Jalali. | SUB-01 |
| SUB-04 | 28 / 51 | Renew current version or buy another package without new intake; order then valid approval, early renewal queued from day after current end; no automatic renewal, unused balances not transferred unless package allows, short follow-up if configured. | SUB-02, PAY-01 |
| HOME-02 | 106 / 11 | Five-tab shell; care destination becomes doctors/packages for user without subscription; empty/loading/error and Persian retry. | PLT-01 |
| PLT-04 | 153 / 5 | RTL, Persian numerals, Jalali, Toman, readable font and 44px targets; UTC dates, integer amounts; both numeral styles accepted in inputs. | — |

Related safeguards: SAF-03 (01 r60, 02 r62) restricts under-18 purchases except authorized guardian-approved packages subject to OD-03; do not define final policy. EDU-02 (01 r90, 02 r78) content access per subscription entitlements and content configuration, locked reason/no unauthorized playback, post-expiry per config. NTF-02 (01 r103, 02 r83) reminders for unpaid order at 24h, incomplete record days 1/3/7, automatic start and near expiration 7/2 days; max one noncritical reminder per day, quiet 22–08. FIN-03 (01 r46, 02 r46) is financial refund recording, not an approved refund policy. No actual financial/admin workflow is implemented on PKG-01.

### 2.2 Acceptance criteria index [W]

| Source 09 rows / IDs | Required verification (not a completed test) |
|---|---|
| PKG-02-AC1–4 r26–29 | Configurable complete package, missing doctor/price/duration rejected, doctor draft-only, **exact service summary equals stored entitlements**. |
| PKG-02-AC5–6 r115–116 | Reject contradictions including SLA without messaging, zero duration, drug service without qualified doctor; duplication is new draft. |
| PKG-03-AC1–3 r30–32 | New price creates version; old subscription retains original terms; sold version cannot edit/delete. |
| PAY-01-AC1–4 r33–36 | Unique locked order/destination/48h, expiry and notice, full/stopped purchase rejected with reason, same-area purchase queued. |
| PAY-03-AC1–3 r37–39 | Pending after submission, tracking or receipt minimum, duplicate flagged. |
| PAY-04-AC1–7 r40–46; AC8 r107 | Authorized finance review, valid approval within minute creates subscription/notifies, rejection reason, no second/concurrent approval, role scope and audit, forged receipt rejected if no bank credit. |
| PAY-05-AC1–3 r47–49; AC4–5 r108–109 | Partial/excess, supplemental payment, controlled reopening, audited correction to same user's correct order. |
| SUB-01-AC1–3 r50–52 | Snapshot creation only on approval, immutable prior terms, retry idempotent. |
| SUB-02-AC1–4 r53–56 | First plan dates, auto-start day 14 and notices days 11/13, education immediately on approval, expiry even without app open. |
| EDU-02-AC1–3 r80–82 | Free access, package access only if entitled, protected file access and configured post-expiry behavior. |
| FIN-03-AC1–2 r88–89; AC3 r114 | Full/partial refund effects and required valid recipient/reason; not policy entitlement. |

For DOC-02, DOCM-03/04, PKG-04, PAY-02, PAY-06, FIN-02, SUB-04, HOME-02, PLT-04 use Master K cells rather than invented numbered IDs. UI visual and interaction tests are separate from actual backend financial, security and lifecycle tests.

### 2.3 Sub-features, coverage and exclusions

Sheet 12 rows 29–36: PKG-02.1 basic fields, .2 key/type/value catalog, .3 required forms, .4 content collections, .5 doctor draft/admin publish, .6 validate contradictory config, .7 duplicate, .8 sale-page preview. Rows 44–45 PAY-05.1/.2 late/cross-order payment correction Phase 1. Row 42 PAY-06.1 in-app refund request Phase 2 (MVP support ticket). Row 47 SUB-04.1 unused-service reminder Phase 2. DOC-02.1 introduction video r37 Phase 2. Access layers r207–211 distinguish entitlement, subscription state, doctor configuration and other applicable authorization; do not use a client flag as permission. Events r276–279, 285 order/payment/subscription lifecycle are actual events, not CTA-click analytics substitutes.

Coverage matrix (13): CV-014 r17 age; CV-021 r24 UI technical states; CV-024 r27 directory/profile; CV-030 r33 capacity; CV-032 r35 hours; CV-039–044 r42–47 package config/version/publication/access layers; CV-045–047 r48–50 approval/start/renewal; CV-054 r57 unused balances; CV-057–063 r60–66 order/payment/exceptions; CV-065 r68 bank compliance Requires Decision; CV-066 r69 cancellation; CV-158 r161 reminders; CV-234 r237 localization; CV-265 r268 order lifecycle. All these coverage entries remain Not Validated; Covered is specification coverage only.

Explicitly excluded: PAY-07 online gateway (01 r39 Phase 2); online checkout, bank-card/CVV2/expiry form, fabricated card or exact transfer amount; recurring charges, waitlist DOC-04, ONB-03 formal comparison, drug services (OD-04 and SAF-05 phase conflict), voice/check-in/habits (12 r226–228), clinical guarantees, ratings/reviews/rankings, discounts/urgency, meal delivery, appointment or video booking. Do not design payment instructions, receipt submission, payment review, refund or account management screens in this task.

## 3. Shared Expressive Balance tokens [P, inherited]

Reuse actual shared implementation tokens where already present; below are the existing handoff proposals, in CSS px, not a new brand standard. Preserve artwork colors.

| Token | Value | Usage |
|---|---|---|
| brand.crimson / brand.burgundy | #D71935 / #680B23 | restrained organic ribbon, dark accent |
| brand.action / brand.actionPressed | #BE1230 / #A60F29 | primary CTA with white text |
| brand.darkRed | #8C122C | light focus / strong outline |
| bg.canvas / bg.surface | #FAF8F7 / #FFFFFF | page / cards |
| bg.softRed / bg.softRedPressed | #FCE8EB / #F6D5DC | entitlement tiles and badges |
| bg.charcoal / bg.nav | #202024 / #19191C | hero / purchase-bar family |
| text.primary / text.secondary | #151515 / #59555A | light text roles |
| text.onDark / text.onDarkMuted | #FFFFFF / #D1CDD0 | dark text roles |
| border.light / border.dark | #E6E0E0 / #57545B | subtle dividers |
| focus.light / focus.dark | #8C122C / #FFD4DC | keyboard focus |
| state.warningText / Surface | #754600 / #FFF2DB | pending policy / eligibility notice |
| state.errorText / Surface | #9E1730 / #FCE8EB | error |
| state.disabledText | #666268 | unavailable copy |
| state.acceptingText / Surface | #185B32 / #E4F0E4 | existing semantic available if needed |
| state.fullText / Surface | #4C474C / #EEE9E6 | existing full/neutral status |

Typography: local licensed Vazirmatn variable if available, Tahoma then system sans fallback; use actual text, Persian joining and ZWNJ, no artificial tracking. `fa-IR`, RTL, Persian digits, Toman with group separators. Isolate Latin IDs and mixed numeric strings logically. Never derive amount units or convert a backend value without agreed contract.

| Role | Font size / line height | Weight |
|---|---|---|
| Page/package title | 24 / 36 | 700 |
| Hero price | 22 / 32 | 700–800 |
| Section heading | 18 / 28 | 700 |
| Entitlement quantity | 24 / 36 | 700 |
| Entitlement title / doctor name | 15 / 24 | 600–700 |
| Body / conditions / journey label | 14 / 22 | 400–500 |
| CTA | 15 / 24 | 700 |
| Metadata / unit / badge | 12 / 20 | 500–600 |
| Hint / error | 13 / 22 | 400–500 |
| Fixed-bar price | 18 / 28 | 700 |

Spacing 4, 8, 12, 16, 20, 24, 32, 40, 48. Page padding 16, section gap 12–16, tile gap 8–12, inner padding 12–16, compact gap 4–8. Hero/cards radius 24, compact module 20, button 16 or pill, badge 8 or 999, bar 26. Optional light surface shadow 0px 2px 10px rgba(21,21,21,0.04); bar 0px 4px 16px rgba(21,21,21,0.12); avoid glossy gradient/strong shadows. Subtle ribbon shading only, solid text backing. Check contrast at rendering.

## 4. Composition and component hierarchy [O/P]

- Shared AppShell (focused detail mode; reuse existing layout, localization, technical states)
  - PackageDetailsHeader (shared AppHeader/BackButton; title + original wordmark, bell only if already part of shell)
  - MainScrollRegion
    - Shared connectivity/error/loading state (conditional)
    - PackageHero: OrganicBrandCurve, DecorativeNutritionPhoto, DoctorIdentity (shared DoctorPortrait), PackageDuration, PackagePrice
    - EntitlementsSection → EntitlementCard (repeat by configured key)
    - PaymentMethodSummary
    - TreatmentJourney → JourneyStep (five informational steps), AutomaticStartNotice, education/start explanation
    - ResponseConditions → configured days/hours, response SLA, leave notice if applicable
    - RenewalConditions
    - RefundConditions (incl. cancellation)
    - AvailabilityNotice / policy warning / changed-offer notice when applicable
  - FixedPurchaseBar → PackagePrice, CreateOrderButton (only authorized available state; otherwise explanatory status or no bar)

At 390 × 844 the content width is 358. Main page is long; scroll remains usable. Target first viewport contains compact header, hero, entitlements and possibly payment section, depending on text scale. Do not promise exact fold. All geometry below is proposed min size/content-driven, add OS safe areas. No standard bottom tabs visible alongside purchase bar.

| Component | Target at 390 CSS px | Alignment |
|---|---|---|
| Header | x16, y12, w358, min-h44 brand row; title row min-h36, gap8 | wordmark ~104×43 original aspect; back 44×44 pointing right for RTL, visible title; notification only via shared behavior |
| Hero | w358, min-h170–192, r24, pad16 | doctor image ~64–72 × 72–80 right, name/title wrap; food left ~70–90 wide max; flexible central/right text; price/duration lower row; no text overlap |
| Section heading | min-h28, gap8–12 | right; optional 3×24 crimson accent |
| Entitlement grid | w358, gap8–12; tile min-h110–132, pad12, r20 | 3 equal-width tiles only when content fits (~111–114 each); right-to-left order; otherwise two or single column, variable count |
| Payment summary | w358, min-h92, pad12–16, r20 | icon22–24 in small blush backing; heading and text right, no repeated payment badge |
| Journey | w358, auto height, r24, pad16 | dark burgundy/charcoal brand frame; readable neutral inner surface; vertical numbered track right; rows min-h36–44, grow on wrap; no large decorative side column |
| Auto-start notice | inner width, auto height, pad12, r16 | blush backing + optional info icon; readable text, no overlay |
| Conditions | w358, auto height, pad12–16, r20 | response 2 columns only if fit; renewal/refund readable stacked text; no hidden essential terms |
| Purchase bar | x8, w374, min-h64–72, r26, pad12, gap12, bottom12 + safe inset | price right, button left flex, CTA min-h44; grow for wrap, price+unit grouped |

Reserve scroll-end space equal to actual measured bar height + bottom offset + safe inset + 16px, rather than a fixed magic height. Header can scroll normally; no two competing fixed bars. At large text / small viewport the fixed bar may grow into two rows; ensure sufficient scrolling area and focus visibility. On unavailable state remove button entirely; optionally replace bar with noninteractive reason if not duplicative; recompute reserve.

## 5. Component-level specifications

All interactive targets ≥44×44, accessible names, focus and pressed styling. Static cards/steps are not interactive. Icon sizes 20–24, same established line weights/icon set; do not add a new library unless existing cannot meet need.

| Component / Feature | Layout, style, exact UI copy | Data & interaction / accessibility |
|---|---|---|
| PackageDetailsHeader — HOME-02, PLT-04 | Shared compact brand row, canvas, title «جزئیات پکیج» 24/36 bold; optional visible «بازگشت»; right-pointing arrow for RTL | Back target Doctor Profile by doctor ID, accessible «بازگشت به پروفایل پزشک»; fallback internal route if direct entry; no accidental external history exit or order creation. Use official logo once; no extra logo/tagline. |
| PackageHero — PKG-01, DOC-02 | Charcoal r24, crimson curve left, white title «دوره تغذیه ۳۰ روزه», muted identity metadata, price blush pill and duration dark-neutral pill | Current authorized package version, linked shared doctor, valid price/duration; heading h1 package name; no fake claim. Decorative layers not focusable. |
| DoctorIdentity — DOC-02, DOCM-01/02 | Shared portrait and title «دکتر مهسا رضایی»، «متخصص تغذیه بالینی»; optional shared verified indicator only if actual verified | Same doctor ID/portrait, name/title, authorized verification; no navigation invented in hero. Adjacent name makes decorative portrait alt empty if redundant. |
| PackageDuration — PKG-01/02 | calendar icon, «مدت دوره: ۳۰ روز» 14/22, fit text | Valid configured duration; no implied purchase-date start. |
| PackagePrice — PKG-01/03, PAY-01 | «۱٬۲۵۰٬۰۰۰ تومان»; hero blush text burgundy, bar white; currency unit readable | Current published price integer with known unit; accessible combined name, no inferred transfer amount or discounts. Missing/malformed is unavailable, never zero. |
| EntitlementsSection — PKG-02-AC4 | heading «آنچه دریافت می‌کنید» 18/28; grid with wrapped modules | Render same version's exact configured public services; no invented values or hidden overflow. Semantic list, no fake selection. |
| EntitlementCard — PKG-02 | blush r20, icon 24, quantity/title and concise description (see §6) | Type/value and approved public label/description; text wraps, equal visual weight; no click, color-only meaning or generic promotional claims. |
| PaymentMethodSummary — PAY-01/02/03/04 | white/light surface r20, bank-card icon, heading «روش پرداخت: کارت‌به‌کارت» and one paragraph | Explains manual transfer outside app and valid approval; no destination info, card fields, direct transfer or redundant «پرداخت دستی» badge. |
| TreatmentJourney — SUB-01/02, PAY-01–04 | heading «مسیر شروع دوره شما»; dark expressive frame, vertical numbered steps on solid warm-white surface | Ordered list of informational future sequence, not status tracker. All numbers ۱–۵ with same style, no checks, selected step, progress bar or completed purchase implication. |
| AutomaticStartNotice — SUB-02 | blush r16, «شروع دوره درمانی» and configured notice (see §7) | Policy value, timing source; no client timer/state mutation. Provide 3/1-day advance notices and 14-day sample when configured; educational access text nearby. |
| ResponseConditions — DOCM-03, PKG-02 | heading «شرایط پاسخگویی»، separated «روزهای پاسخگویی»، «ساعات پاسخگویی»، «زمان پاسخ وعده‌داده‌شده» (prototype: «زمان پاسخ پیشنهادی — نمونه»), optional leave | Days/hours/leave from doctor config, package SLA in working hours; no instant/24/7 promise or appointment booking. Distinguish review SLA from care SLA. |
| RenewalConditions — SUB-04 | heading «شرایط تمدید», body 14/22, refresh icon optional | Configured renewal terms, current version + new order; no automatic renewal. No standalone renewal button here. |
| RefundConditions — PKG-01, PAY-06, FIN-03 | heading «شرایط لغو و بازپرداخت», readable expanded text, optional disclosure for longer approved policy with ≥44 target | Visible core terms before order; final approved policy required for production; placeholder clearly marked, no invented legal percentages/deadlines or forced agreement checkbox. |
| FixedPurchaseBar — PKG-01, HOME-02 | charcoal r26, price label «قیمت پکیج», amount and crimson CTA; no duplicate nav | Persistent only on focused detail mode; same current version as hero; safe-area padding, no content overlap. |
| CreateOrderButton — PAY-01 | «ثبت سفارش» white on action; pending «در حال ثبت سفارش…» | Initiate existing order service once per intended submission; accessible disabled/busy, no optimistic payment success. On confirmed order navigate to PAY-02 by returned order ID. Details §8–9. |

## 6. Data requirements and entitlement rendering

View-data checklist, not a production schema or API contract. Reuse existing shared entities/services; inspect actual code before defining interfaces. No duplicate doctor or package record, no inferred authorization from UI labels. IDs are mock identifiers only, not proposed production format.

| Field/group | Source / required behavior | Fixture [F] |
|---|---|---|
| Doctor ID, name, title, portrait | DOC-02/DOCM-01/02; same DOC-01/02 entity | `demo-doctor-01`, دکتر مهسا رضایی، متخصص تغذیه بالینی، `portrait-mahsa-reference.jpg` |
| Package ID, linked doctor, current published version identity | PKG-01/03/04; resolve current version on entry | `demo-package-mahsa-01`, existing shared 30-day fixture; version reference from mock service (not new format) |
| Name, optional description, target group | PKG-02; marketing not entitlement | دوره تغذیه ۳۰ روزه; no invented target criteria |
| Current price, currency/unit, duration | PKG-01/02 | 1250000 Toman, 30 days |
| Publication / purchase availability / reason | PKG-04, DOCM-04, PAY-01; authoritative source | published, accepting, eligible in happy-path mock |
| Entitlements | PKG-02 catalog; version-bound | plan_count=1; revision_count=2; care_messaging=true |
| Response | DOCM-03 + response_sla_hours | شنبه تا چهارشنبه، ۹ تا ۱۷، ۲۴ ساعت کاری (provisional) |
| Start policy | SUB-02 and 12 r221 | first plan / configured default 14-day auto-start |
| Education/required forms/renewal carryover | actual approved config only | unspecified in fixture unless explicit test variant; no exclusive collection claim |
| Policy text/status | OD-02/06 and approved configuration | provisional refund/SLA; no legal terms or production order with unapproved terms |
| Current user's eligibility and same-area subscription | SAF-03, PAY-01, SUB-01/04 | separate mocked eligibility states; no local age/area rules invented |
| Order result | PAY-01; returned ID, version, exact locked amount, destination, deadline at downstream boundary | deterministic mock result only for testing; no real bank details or amounts fabricated for display here |

Entitlement catalog (12 r216–225) is the authority; render variable quantity/value and map each supported configured key into its appropriate visible section. Distinguish actual service entitlements from lifecycle/configuration metadata; no dropping a configured public service just because screenshot has three cards.

| Key / source row | Display rule and sample |
|---|---|
| plan_count / 216 | «۱ برنامه غذایی اختصاصی»; description proposal «برنامه غذایی متناسب با شرایط شما» only if approved as service description. Quantity from source. |
| revision_count / 217 | «۲ نوبت اصلاح رژیم»; description «اصلاح برنامه غذایی در طول دوره» [P]. No unlimited edits. |
| care_messaging / 218 | «گفتگوی درمانی درون‌برنامه‌ای»; description «ارتباط با تیم درمان طبق شرایط پکیج» [P]. No unlimited/instant access. |
| response_sla_hours / 219 | ResponseConditions, value in working hours; only with valid messaging configuration. |
| duration_days / 220 | PackageDuration and lifecycle; one consistent authoritative value. |
| start_policy / 221 | AutomaticStartNotice, configured auto-start condition and time. |
| required_forms / 222 | Explain required forms only if appropriate public data is configured; not a service count and no form submission here. |
| content_collections / 223 | Display configured collection entitlement when present, not universal exclusive access; actual access per EDU-02. |
| post_expiry_content / 224 | Approved post-expiry condition in terms when relevant, no guessing. |
| medication_supervised / 225 | Catalog says Phase 1, but SAF-05 moved Phase 2 and OD-04 pending; do not offer in this prototype. Escalate configured drug-service mismatch, never silently advertise or hide a material production entitlement. |

[P] Explicit zero/false is not an included service; omit tile or state non-inclusion when needed for transparent terms, verify final zero-display mapping. Missing/unknown is not zero/false. Unrecognized configured key or missing required price/duration/policy is an integration issue; do not silently publish a materially incomplete offer or fabricate a value. Long descriptions wrap; additional tiles append in meaningful source/config order (ordering proposal, no ranking). Optional count not fixed to 3; no carousels required. Keep published marketing copy separate from «آنچه دریافت می‌کنید». Validate exact summary against version using fixtures with 0/1/2/3/5+ services, changed quantities, absent messaging, optional content, long labels and invalid configs. Do not alter purchased snapshot when viewing new offer. See PKG-02-AC4 and PKG-03 ACs.

## 7. Exact Persian copy and lifecycle explanation

Use the following as the canonical prototype copy, not the raster's generated text. Values in brackets below are substitutions, not literal interface strings. Preserve text semantics when values change. All sample commitments marked [F]. Do not add a legal consent mechanism unless approved separately.

| Location | Persian UI copy | Authority |
|---|---|---|
| Header | جزئیات پکیج | O |
| Back accessible name | بازگشت به پروفایل پزشک | P |
| Hero | دوره تغذیه ۳۰ روزه | F |
| Doctor | دکتر مهسا رضایی — متخصص تغذیه بالینی | F, shared fixture |
| Duration | مدت دوره: ۳۰ روز | F |
| Price | ۱٬۲۵۰٬۰۰۰ تومان | F |
| Entitlements | آنچه دریافت می‌کنید | W |
| Included services | ۱ برنامه غذایی اختصاصی / ۲ نوبت اصلاح رژیم / گفتگوی درمانی درون‌برنامه‌ای | F, from configured values |
| Payment heading | روش پرداخت: کارت‌به‌کارت | O/W |
| Payment text | پس از ثبت سفارش، اطلاعات واریز نمایش داده می‌شود. اشتراک شما پس از بررسی و تأیید پرداخت فعال خواهد شد. | O/P |
| Additional payment clarification | واریز خارج از هیل‌فیت انجام می‌شود. مهلت پرداخت سفارش ۴۸ ساعت است. مبلغ دقیق واریز پس از ثبت سفارش مشخص می‌شود. | P from W |
| Journey heading | مسیر شروع دوره شما | O |
| Step 1 | ثبت سفارش | O |
| Step 2 | کارت‌به‌کارت و ثبت اطلاعات واریز | O |
| Step 3 | تأیید پرداخت و فعال‌سازی اشتراک | O |
| Step 4 | تکمیل پرونده | O |
| Step 5 | انتشار اولین رژیم و شروع دوره | O |
| Start clarification | مدت دوره درمانی از انتشار اولین برنامه غذایی محاسبه می‌شود، نه از تاریخ ثبت سفارش یا واریز. | P from W, normal case |
| Automatic start — default fixture | اگر پرونده تا ۱۴ روز پس از تأیید پرداخت تکمیل نشود، دوره به‌صورت خودکار شروع می‌شود. در روزهای ۱۱ و ۱۳ (۳ و ۱ روز پیش از شروع خودکار) به شما اطلاع داده می‌شود. | P from W, configured default |
| Education | پس از تأیید پرداخت، دسترسی به محتوای آموزشی مجازِ اشتراک فعال می‌شود؛ شروع دوره درمانی زمان جداگانه‌ای دارد. | P from W |
| Response heading | شرایط پاسخگویی | O/W |
| Days / hours | روزهای پاسخگویی: شنبه تا چهارشنبه؛ ساعات پاسخگویی: ۹ تا ۱۷ | F |
| Response SLA | زمان پاسخ پیشنهادی: ۲۴ ساعت کاری — نمونه، در انتظار تأیید | F/U |
| Leave | مرخصی پزشک: [بازه و پیام تأییدشده] | P, conditional authorized values only |
| Renewal heading | شرایط تمدید | O/W |
| Renewal text | تمدید خودکار نیست. تمدید با قیمت نسخه فعلی پکیج و ثبت سفارش جدید انجام می‌شود. پس از تأیید پرداخت، تمدید زودهنگام در صف قرار می‌گیرد و از روز بعد از پایان دوره فعلی شروع می‌شود. | P from W |
| Renewal balance | مانده خدمات استفاده‌نشده منتقل نمی‌شود، مگر اینکه شرایط پکیج اجازه دهد. | P from W |
| Renewal form | برای تمدید نیازی به تکمیل مجدد فرم پذیرش نیست؛ در صورت تعریف در پکیج، فرم پیگیری کوتاه تکمیل می‌شود. | P from W |
| Refund heading | شرایط لغو و بازپرداخت | O/W |
| Cancellation | سفارش در انتظار پرداخت، در صورتی که پرداختی برای آن ثبت نشده باشد، قابل لغو است. پس از پرداخت، درخواست بازپرداخت از طریق تیکت پشتیبانی ثبت می‌شود. | P from W |
| Provisional refund | سیاست بازپرداخت هنوز تأیید نهایی نشده است (نمونه طراحی). | F/U, prototype only |
| Production policy | [متن کامل شرایط مصوب و قابل دسترس پیش از ثبت سفارش] | U; do not ship placeholder as approved terms |
| Purchase bar | قیمت پکیج — ۱٬۲۵۰٬۰۰۰ تومان | O/F |
| Primary | ثبت سفارش | O |

### 7.1 Lifecycle facts, not a local state machine [W]

1. PAY-01 creates an order in awaiting payment; locked amount, assigned destination, deadline. This is NOT subscription activation or payment.
2. PAY-02/PAY-03: transfer externally and submit evidence; submitted state is «در انتظار تأیید», not approved. Receipt image alone is not evidence of actual bank credit.
3. PAY-04: finance verifies real credit. A valid approval triggers SUB-01 snapshot subscription in «در انتظار شروع», access to permitted education, required medical forms, notifications. Activation and treatment start are distinct.
4. Complete configured medical record/forms. SUB-02 treatment period normally starts when first plan is published. If incomplete after configured maximum (default 14 days **after approval**, not order/receipt date), auto-start condition applies. End = start + duration; scheduled job updates expiry even if app closed.
5. SUB-02 Master I26 explicitly states notices 3 and 1 days before; 09 r54 SUB-02-AC2 explicitly states days 11 and 13 for default day 14. Both agree. For another configured N, 3/1-day relative reminder presentation is grounded in Master; exact short-N handling/validation and job scheduling remain upstream unresolved, not frontend arithmetic. NTF-02 incomplete-record reminders days 1/3/7 are separate from auto-start notices; unpaid order reminder at 24h and near-expiry 7/2 days separate too. Do not fire or schedule notifications on this screen.
6. SUB-01/SUB-04 same-area second purchase queues a later period. Do not present the normal first-purchase sequence as guaranteed timing for early renewal; use configured queue explanation if relevant. Actual precedence between queued period and auto-start must be resolved upstream. A completed record without first plan is not the incomplete-record auto-start condition; do not make physician delay consume user days by inventing a deadline. EC-05 handles SLA delay operationally.

The informational journey never displays completed-state checks, a countdown, a progress percentage, actual user progress, exact future dates or an active status. Use numbered future steps. Approval may still lead to activation retry (EC-03), not a reason to initiate another order. Access to education at approval does not imply all content is free or all package collections are included (EDU-02). Do not imply the 30 days start at payment.

## 8. Payment boundary and order creation interaction

**Flow [W]:** DOC-01 Directory → DOC-02 Profile → PKG-01 Details → PAY-01 order creation → PAY-02 instructions → PAY-03 submit → PAY-04 manual review → SUB-01. Only PKG-01 UI and its order-service boundary are in scope. Do not implement downstream pages/forms, actual bank destination management or financial state mutations. Do not navigate directly to subscription, payment success or Home active state.

- Read current authorized offer and purchase eligibility from service; the UI may not invent a capacity count or derive sellability only from publication. Full capacity/stopped/otherwise unavailable => no purchase action, not merely cosmetic disable. Revalidate authoritative conditions at order creation, including racing price/version/capacity changes. Guest/account entry policy must use existing auth flow (unresolved exact purchase auth routing), not force sign-up for public browsing.
- A single primary button invokes PAY-01 using existing package/version context. UI must not send authoritative price/eligibility chosen by client as truth. Service generates unique order, locks amount and destination, deadline 48h and reconciliation adjustment. Package price can differ from final exact transfer; unique adjustment in Rial (PAY-01 J41) is computed downstream; no hardcoded amount delta, client rounding or fake account. Toman display follows PLT-04, preserve exact authoritative payable precision in future PAY-02; unresolved Rial-to-Toman fractional reconciliation presentation must be settled before payment implementation.
- [P] On click, disable repeated taps/keyboard activation immediately, preserve displayed price and scroll, announce pending, do not navigate before a confirmed result. This is a frontend protection, not a claim PAY-01 already specifies an idempotency key. Use actual service request identity/idempotency/reconciliation if supported; contract is unresolved. For a timeout with unknown outcome, do not blindly retry a non-idempotent create request; recover existing order via authoritative status/reconciliation, or offer safe support/retry only after confirmed no order. Never fabricate an order identifier. On confirmed success navigate exactly once to PAY-02 with the returned order identifier, not package price passed as payable amount. If future route unavailable in codebase, document and use a clearly marked mock navigation boundary, no invented payment screen or actual funds movement.
- [P] Changed offer: show explicit message, fetch current public version, refresh all price/duration/entitlements/policies atomically, require a fresh deliberate CTA. Never silently submit new price, partially update terms or mutate a prior locked order. Exact server conflict handling and policy version acknowledgment are [U].
- No forced click-through terms checkbox, automatic renewal, countdown pressure or unrelated add-on. Final approved policies must be readable before production creation. Unapproved prototype terms may be explored in isolated mock flow only; prevent production sales based on pending policy text. This production safeguard implements transparency and is a release recommendation, not a new age/eligibility policy.

### 8.1 Downstream requirements to preserve, not design

PAY-02 displays exact payable amount, card and IBAN, account holder, copy actions, deadline and warning; «پرداخت کردم» leads to PAY-03. PAY-03 requires at least tracking or receipt, records four source-card digits/date/time, optional receipt image, duplicate detection. PAY-04 manually verifies against statement and permits reasoned rejection/correction; no approval from receipt upload. PAY-05 handles partial/excess/wrong/late/cross-order corrections; PAY-06 unpaid cancellation, post-payment support ticket; FIN-02 legal active destination stored per order. Do not send users to PAY-07 gateway in MVP, no bank credential capture or CVV2. The future payment UI must not accidentally use public current price after the order is locked.

## 9. Interface states and recovery

Business axes: publication/version, doctor's acceptance/capacity, eligibility, configured policy availability. Do not create a precedence algorithm from the table; use authoritative reason/state and test simultaneous cases. Technical states are separate. Copy below is proposed Persian UX; adapt to actual safe localized reasons without exposing internal data. Non-public offers excluded from catalog; public direct-link behavior is unresolved; safe placeholder/error rather than showing unauthorized details is proposed.

| State / type | Visible content and actions | Feedback / recovery and verification |
|---|---|---|
| Published, available [business] | All current terms and entitlement modules; bar with «ثبت سفارش» | Happy path fixture, exact package ID/version, no downstream mutation before click. |
| Full doctor [business] | If public details permitted, identity/terms and «ظرفیت پزشک تکمیل است»; no purchase CTA, no waitlist | Back to profile accessible; reject direct/racing create, preserve full doctor profile. |
| Stopped/unpublished/archived [business] | Excluded from public catalog; direct entry proposed safe «این پکیج در حال حاضر در دسترس نیست» | «بازگشت به پروفایل پزشک» or directory if doctor also unavailable; no stale cached offer or CTA. Direct-link policy [U]. |
| Other unavailable [business] | Authorized reason, no CTA; no numerical capacity | «امکان ثبت سفارش برای این پکیج وجود ندارد» fallback if safe; return to profile. Reason source required. |
| Eligibility restriction [business] | Actual authorized reason, no CTA | Under-age restriction per SAF-03/OD-03; respectful guidance including in-person visit when applicable, never guess guardian rules. |
| Same-area active subscription [business] | If eligible, terms + queue explanation «دوره بعدی پس از پایان دوره فعلی شروع می‌شود» [P]; not automatically forbidden | PAY-01-AC4/SUB-04; authoritative queued state, verify no overlapping active periods. |
| Price/version changed [business/data] | Old offer no longer actionable; notice «اطلاعات این پکیج تغییر کرده است. لطفاً شرایط جدید را بررسی کنید.» | Reload authoritative current offer and require new click [P]. No historical mutation. If already stopped, show unavailable instead of retry. |
| Missing required data/policy [technical/config] | Do not show fake zero price or invented policy; show safe notice «اطلاعات پکیج کامل نیست» | Refresh or back; production sale held until terms valid [P]. Clearly marked mock-only preview allowed. |
| Loading [technical] | Skeleton header/hero/tiles/conditions; no active buy | Accessible loading status; shared shell; no infinite fake animation with reduced motion. |
| Network error [technical] | «دریافت اطلاعات پکیج انجام نشد»; «تلاش مجدد»; back | Retry fetch only; preserve safe prior state if indicated stale, no order on unverified offer. |
| Offline [technical] | «اتصال به اینترنت برقرار نیست»; existing shared connectivity banner if available | No create on unverified state; retry after connectivity. No automatic offline order queue or payment success. |
| Order creation in progress [technical] | Bar pending «در حال ثبت سفارش…» disabled; content retained | Accessible busy, no duplicate request or navigation; handle route/unmount safely. |
| Order creation rejected [technical/business reason] | «ثبت سفارش انجام نشد» + actual safe reason | If capacity/version/eligibility changed update offer; retry only when appropriate. |
| Order creation failed, no order confirmed [technical] | «ثبت سفارش انجام نشد. دوباره تلاش کنید.» | Restore CTA only after confirmed no order and fresh eligibility; safe retry. |
| Unknown order result [technical] | «نتیجه ثبت سفارش هنوز مشخص نیست. وضعیت سفارش را بررسی کنید.» | Resolve via existing authoritative order status/service [U]; no blind repeat or success assumption. |
| Confirmed order success [transition] | Navigate to PAY-02 for returned order, not payment success | Single navigation; verify actual order identity, awaiting payment and locked values; no activation. |

## 10. Edge cases, non-functional requirements and tests [W/P]

| Edge case (sheet 15 row) | Documented behavior and PKG-01 implication |
|---|---|
| EC-03 r6 | Approved payment without activation: retry job, operational error alert, «در حال فعال‌سازی» downstream; no new payment/order or false active subscription. |
| EC-05 r8 | Physician late plan: manual follow-up in MVP and compensation workflow, automated escalation Phase 2. Do not replace start rule with invented physician deadline. |
| EC-06 r9 | Doctor leaves: stop sales, resolve subscriptions, notify within 48h, cut access and preserve history; profile offer must not remain actionable. |
| EC-19 r22 | New version, existing subscriptions stay unchanged; compare current offer vs purchased snapshot. |
| EC-20 r23 | Refund support ticket → policy review → full/partial financial recording; no unconditional refund claim. |
| EC-25 r28 | Valid late payment controlled reopening with locked price; no new duplicate order. |
| EC-26 r29 | Fake/edited receipt rejected if not in bank statement; finance downstream, no automatic approval. |
| EC-27 r30 | Destination receiving limit handling is Phase 2 in edge-case row; don't invent a Phase 1 alternate gateway or split accounts; OD-16 release dependency. |
| EC-30 r33 | Incorrect under-18 age may be corrected with audit and future purchase restriction; eligibility authoritative. |
| EC-31 r34 | Internal network continuity and operational outage compensation; no frontend extension of subscription or stale purchase promise. |
| EC-32 r35 | Two same-area packages: second period queued, no concurrent active subscriptions in area. |
| EC-39 r42 / EC-40 r43 / EC-41 r44 | Underpayment does not activate until complete; overpayment pending refund; wrong destination handled by finance with reason. |
| EC-42 r45 / EC-43 r46 | Concurrent approval only first succeeds; unpaid deadline expires and one reminder. |

All cited ECs Not Tested. No dedicated UI rule for changed-offer confirmation, unknown create-order timeout, direct-link behavior or optional policy field handling found; proposed recovery in §8–9, not documented backend behavior.

NFR sheet 16: r4 NFR-01 first PWA page on 3G target <4s cold/<2s cached (not measured PKG-01 SLA); r5 NFR-02 ordinary API p95 <800ms; r7 NFR-04 internal-network operation including purchase; r9 NFR-06 compressed images/weak-network retry; r12 NFR-09 localization; r13 NFR-10 WCAG 2.1 AA and 44px; r15 NFR-12 Android 8+, iOS Safari PWA; r16–18 NFR-13/14/15 transport/storage protection, validation, safe logs; r21 NFR-18 no health data to third parties; r22 NFR-19 version compatibility; r23 NFR-20 sensitive operations idempotent (listed activation/approval etc., not an explicit PAY-01 request-key specification); r25 NFR-22 fictional non-sensitive fixtures; r30 NFR-27 automated tests of payment/subscription/entitlements; r32 NFR-29 timeout/retry/user-friendly error; r33 NFR-30 encrypted offline cache and logout clearing. These are release gates Yes and Not Verified, with quantitative targets subject to confirmation per sheet r2. No measured compliance claimed. Use local approved images/fonts; no third-party clinical data/financial credentials in logs or mock. Avoid stale sale offers from cache; current authority before purchase.

## 11. Responsive, localization, accessibility and motion

| Viewport | Proposed reflow |
|---|---|
| 320–359 | Existing shell side pad12–16; hero reduce food footprint or move decorative photo to edge; name/title wrap, portrait ~56–64×64–72, price/duration stack if needed. Entitlements 1–2 columns (one for long text); response modules stack, timeline full width without decorative column; bar price and button stack if necessary, preserve 44px button. |
| 360–399 | Page pad16; flexible hero; 2-column entitlement grid or 3 only if all titles/descriptions fit readable size; odd final tile may span full row [P]; conditions auto-height; fixed bar width viewport−16. |
| 400–430 | Same system, 3 tiles when appropriate, no arbitrary max count; no hero/typography inflation. Layout should scale fluidly, not stretched raster. |

No horizontal overflow at 320–430, increased fonts or long Persian text; responsive DOM order remains logical RTL (right first). Do not use ellipsis for service quantities, price, eligibility reason, conditions or policy. Wrap long doctor titles/description, preserve whole identifiers and units; long approved terms may use accessible disclosure with key financial terms visible and full content reachable before CTA. No scroll-in-scroll for mandatory terms. Price unit can sit on separate readable line but accessible combined price. Real text with Persian digits, e.g. «۱٬۲۵۰٬۰۰۰ تومان», Jalali date if shown and UTC storage according to existing contracts. No fabricated bank data, conversion or rounding. Display actual configured working-hour units, not generic elapsed hours.

Accessibility [W/P]: WCAG 2.1 AA target: normal text 4.5:1, large 3:1, meaningful control borders/icons/focus 3:1 where applicable; verify composited contrast and active/pressed/disabled states. ≥44×44 every interactive target, not merely visual icon size; clear visible focus not hidden by fixed bar. `fa-IR` and RTL on root, h1 package name, h2 sections, list for entitlements and ordered list for journey, definition pairs for terms. Link/button roles match actions, no decorative icon announced twice, no click on status or tile. Announce changed offer and order pending/error with suitable live region; focus on changed-offer/error notice where appropriate without jumping during read. Back and CTA keyboard operable; actual state labels beyond color. Images decorative alt empty when adjacent label conveys identity; no image containing text used as UI. Safe-area top/bottom, page scroll and measured footer reserve; avoid duplicate OS bars. Test mobile browser/PWA, keyboard, screen reader, zoom and 320/390/430 widths. Test long Persian labels and fallback font.

[P] Motion: shared CTA pressed feedback 120–160ms, simple state fade 150–200ms; no curve looping, parallax, purchase confetti, countdown or progress animation. Reduced-motion preference disables nonessential animation, skeleton pulse and smooth scrolling; state changes remain visible. No new motion system needed.

## 12. Asset handoff and visual construction

| Asset / file | Use and constraints |
|---|---|
| `reference.png` | Selected final raster, visual reference only. Never use as whole screen or crop UI/text/button from it. |
| `../../03-assets/brand/healfit-logo.webp` | Original official wordmark (unchanged), preserve aspect/transparency; shared header, no logo recreation. |
| `../../03-assets/brand/apple-icon.webp` | Original official app/install icon, unchanged; reuse existing shell asset, no extra header icon. |
| `../../03-assets/doctors/portrait-mahsa-reference.jpg` | Same DOC-01/02 portrait crop, fictional placeholder only; reuse exact shared entity/asset path. Mask already partly baked in; independent portrait master needed before production. |
| `../../03-assets/nutrition/package-nutrition-photo-reference.jpg` | Small crop from selected hero's food-only area; provisional mock/reference, limited resolution and edge artifacts possible. Replace with independent approved decorative nutrition photo with comparable crop. Not prescribed meals or additional entitlement. |
| `../01-home/reference.png`, `../02-doctors-directory/reference.png`, `../03-doctor-profile/reference.png` | Continuity references only, never render as application. |
| OrganicBrandCurve / photo mask | CSS or SVG using existing shape pattern: continuous curved ribbon at left/top of hero, crimson/burgundy, ≤~20–25% decorative footprint, clipped to hero radius, never cover title or price. Organic mask left food edge, no distortion of logo. Responsive clipping and matte solids; no extra screenshot assets needed. |
| Service/payment/journey icons | Reuse existing line icons (clipboard/list, repeat/refresh, message, calendar, bank card, clock, info, shield, RTL back). SVG/CSS or current icon library, 20–24px. Journey numbers real text + CSS/SVG track; no image, no checkmarks. |
| Font | Existing approved locally served Vazirmatn; font file not bundled. |

Hero image decorative only; no meal delivery implied. Use compressed responsive image asset, stable aspect and cropping, lazy-load noncritical imagery when applicable, no external dependency for primary display. Missing photo can collapse photo area with text retained, no random replacement doctor. Verify all paths against existing project assets rather than duplicating them.

## 13. Navigation and continuous codebase integration

Extend the existing patient app only; inspect actual routes, components, state and mock providers before any implementation. No separate repository/framework, no copied AppShell, no second doctor/package dataset. Reuse Home AppShell, AppHeader/BackButton from DOC-02, original branding, tokens, buttons, heading/technical-state primitives, OrganicBrandCurve, DOC-01 DoctorPortrait/status if applicable, DOC-02 shared doctor/package view data and response rendering. New feature components listed in §4; extract reusable variants where natural, not a separate design system.

Route semantics (not new URLs or API contract): existing doctor profile uses shared doctor ID; package preview opens PKG-01 using package ID and correct linked doctor; current version resolved through existing service. Back returns to same doctor's profile, preserving existing scroll when supported [P]; fallback directory if unavailable. PAY-01 result is order ID for PAY-02; use actual route params and authenticated state. Direct links/history and auth redirects must preserve correct package, not auto-create order. If future routes absent, document integration boundary; mock-only transition must be clearly isolated. Reuse eligibility/availability/version state across profile and detail; no invented routes, REST paths, DTOs or persisted schema. Keep mock fixtures deterministic and non-sensitive, extend `demo-package-mahsa-01` and `demo-doctor-01`; one source for price/duration/services. Cache invalidation/refetch on version/publication changes as supported, handle stale responses when changing package.

Physical main navigation right-to-left (owner-approved prior screens): care or «پزشکان و پکیج‌ها» when without subscription, «پیام‌ها», «خانه» center, «آموزش», «حساب من». Home selected only on Home. On this focused purchase screen standard tab bar is temporarily hidden and only the fixed purchase bar shown, proposed nested-route UX exception; restore normal shared nav on exit, no global shell modification. When purchase CTA absent, maintain back and safe scroll, not a second fixed navigation bar. Explicitly confirm exception before generalizing to other purchase screens.

Regression checklist (not completed): Home nine state messages/CTA and centered nav unchanged; directory eligibility/portrait/profile routes unchanged; DOC-02 preview values equal PKG-01 current offer, full profile remains available, stopped package not public; route back correctly and no automatic order; exactly one create on deliberate tap and safe recovery on timeout; historical snapshot unchanged; changed offer refresh; no payment approval/active subscription from receipt or order click; no hidden duplicate footer; 320/390/430 reflow; no production mock data/controls; a11y contrast/focus/labels; no PHI or banking secrets in fixtures/logs; tests for policy missing and unsupported entitlement mapping. Functional backend ACs require integration/e2e tests with relevant service, not screenshot review.

## 14. Requirements traceability and verification matrix

Sheet notation 01 = Master, 09 = Acceptance Criteria, 12 = Feature Details, 13 = Coverage, 15 = Edge Cases, 16 = NFR. Rows are physical worksheet rows. Every verification is **planned / not executed**. Master K is acceptance text where no numbered AC exists. Downstream tests are explicitly not implementation scope of this handoff.

| Feature ID | Documented requirement | Source / AC | Component / interface state | Expected behavior | Verification method | Outstanding issue |
|---|---|---|---|---|---|---|
| PKG-01 | Current offer, services, conditions before purchase, no buy if unavailable | 01 r35 F/I/J/K; 02 r37 | Hero/terms/bar; available/unavailable | Render complete current version and readable refund before CTA | Fixture comparison, interaction/reflow, negative availability | OD-02/06; actual offer DTO |
| DOC-02 | Published linked packages, verified identity | 01 r19 I/J/K; 13 r27 CV-024 | DoctorIdentity; populated/back | Same doctor/package ID, correct destination | Cross-route fixture test | Actual routing |
| DOCM-03 | Working days/hours, SLA, leave | 01 r130 F/I/K; 13 r35 CV-032 | ResponseConditions; present/leave | Show configured fields, no booking/instant promise | Config variants, compare profile/chat | OD-06, precedence |
| DOCM-04 | Full ceiling blocks orders | 01 r131 I/K; 13 r33 CV-030 | AvailabilityNotice/bar; full | Hide buy, preserve profile, service rejects race | Full fixture, backend negative test | Limited/closed mapping |
| PKG-02 | Complete config, exact entitlement summary | 01 r21; 09 r26–29 AC1–4; 12 r29–36/216–225 | EntitlementCard/conditions; variable counts | Match actual version's configured facts | Parametric fixtures and config integration | Unknown/zero display, medication conflict |
| PKG-02 | Reject conflicts and duplicate draft | 09 r115–116 AC5–6 | Invalid/nonpublic offer | No sellable invalid draft | Backend config tests | Upstream only |
| PKG-03 | New version, old terms unchanged, sold version immutable | 01 r22; 09 r30–32 AC1–3; 15 r22 EC-19 | Hero/bar; changed version | Refresh offer, preserve historical snapshot | Version regression, race tests | Conflict/acknowledgment contract |
| PKG-04 | Draft/stopped not public, stop-sale immediate, active continues | 01 r23 I/J/K; 13 r46 CV-043 | Catalog/detail; stopped | No sale CTA or stale public offer | Visibility/service negative test | Direct link policy |
| PAY-01 | Unique order/locked amount/destination/48h | 01 r41; 09 r33–34 AC1–2 | CreateOrderButton; pending/success | Service creates order and route to PAY-02 | Integration result, expiry job (downstream) | Actual request contract and recovery |
| PAY-01 | Full/stopped block, same-area queue | 09 r35–36 AC3–4; 15 r35 EC-32 | Eligibility/bar; blocked/queued | No buy if invalid; valid second period queued | Negative, same-area integration | Age and queue precedence |
| PAY-02 | Exact assigned card/amount after order | 01 r52 I/J/K; 13 r61 CV-058 | PaymentMethodSummary; success boundary | Route by order ID, no bank details here | Boundary test; downstream copy test | Precision and route |
| PAY-03 | Evidence minimum, pending verification, duplicates | 01 r53; 09 r37–39 AC1–3 | Payment explanation/journey | No immediate approval implied | Copy QA; downstream validation | Review SLA |
| PAY-04 | Manual bank verification, valid approval, audit, no repeats | 01 r54; 09 r40–46/107 AC1–8 | Journey step 3; informational | No activation on transfer/submission | Downstream authorized/concurrent tests | OD-06/23, bad OD-15 reference |
| PAY-05 | Partial/excess/wrong/late payment handling | 01 r55; 09 r47–49/108–109 AC1–5; 15 r28/42–44 | Payment summary, downstream boundary | No alternate invented payment logic | Financial exception integration | Out of UI scope |
| PAY-06 | Cancel unpaid only, refund via support | 01 r42; 12 r42 PAY-06.1 | RefundConditions | Accessible cancellation policy, no in-app refund form | Copy QA; downstream cancel test | OD-02 |
| FIN-02 | Legal active assigned account retained | 01 r51; 13 r68 CV-065 | Order boundary | No destination pre-order; existing order retains card | Service authorization/account rotation | OD-16 blocker |
| SUB-01 | Approval snapshot, awaiting start, education, idempotency | 01 r25; 09 r50–52 AC1–3; 15 r6 EC-03 | Journey; explanatory | No subscription created by CTA, snapshot after approval | Downstream retry/snapshot tests | Activation contract |
| SUB-02 | First plan start or configured auto-start, 11/13 reminders, education, expiry | 01 r26; 09 r53–56 AC1–4 | Timeline/notice | Correct default wording; education at approval, no progress checks | Copy/config tests; scheduler downstream | Nondefault short N/queued rules |
| SUB-04 | No auto renewal, current version, queued next day, balances | 01 r28 I/J/K; 12 r47 SUB-04.1 Phase 2 | RenewalConditions | Correct readable terms, no recurring charges | Copy QA; early-renewal integration | Config carryover/queue |
| SAF-03 | Underage nonauthorized package blocked | 01 r60; 13 r17 CV-014; 15 r33 | Eligibility notice | Actual restriction and guidance | Negative fixture/service test | OD-03 |
| EDU-02 | Access per entitlement and settings | 01 r90; 09 r80–82 AC1–3 | Education note/terms | No promise all content unlocked | Copy QA; access integration | Configured collections |
| NTF-02 | Lifecycle reminders | 01 r103; 13 r161 CV-158 | Auto-start note | Do not confuse reminders with notification scheduling | Copy check, downstream scheduler | Nondefault timing |
| FIN-03 | Refund accounting effects, not final policy | 01 r46; 09 r88–89/114 AC1–3; 15 r23 | RefundConditions | No invented refund promises | Policy review, financial tests downstream | OD-02 |
| HOME-02 | Correct destinations, empty/loading/error/retry | 01 r106 K; 13 r24 CV-021 | AppShell/header/bar; loading/error | Back works, only one fixed surface, main tabs preserved on exit | Navigation regression/keyboard | Nested nav exception proposed |
| PLT-04 | RTL/Persian/Toman/Jalali/44px | 01 r153; 16 r12–13 NFR-09/10; 13 r237 CV-234 | All components/states | Locale, contrast, readable reflow, focus | Real device/a11y checks | Font/precision contract |

## 15. Open decisions, release dependencies and design-system delta

| ID / issue | Status and action |
|---|---|
| OD-02 (10 r3) | Pending. Final cancellation/refund legal policy with owner/lawyer; no recommended option is approval. Production terms prerequisite. |
| OD-03 (10 r4) | Pending. Under-18 policy and permitted guardian packages; rely on SAF-03/authoritative eligibility only. |
| OD-04 (10 r5) | Pending. Medication catalog Phase 1 vs SAF-05 Phase 2; no medication offering in current design; clarify before such config can sell. |
| OD-06 (10 r7) | Pending. SLA and working schedules; proposed values incl. care 24h and finance review 4h are not approved; distinguish work hours, response duration, leave, payment verification. |
| OD-01 (10 r2) | Pending gateway preparation timing; PAY-07 remains Phase 2, manual transfer only in scope. |
| OD-16 (10 r17) | Pending, explicitly launch blocker: legal destination ownership with financial/legal advisor. Do not invent account or split transfers. |
| OD-23 (10 r24) | Pending reversal authority; PAY-12 downstream; no refund/reversal control on detail. |
| PAY-04 cross-reference | Master J54 calls proposed review SLA OD-15, but 10 r16 OD-15 is Tracker calendar format; OD-06 is actual SLA topic. Record mismatch, do not silently edit workbook. |
| Start/queue rules | SUB-02 default 14 and notices 11/13 verified; configurable nondefault N and precedence with queued subscriptions/physician delay need upstream confirmation. |
| Purchase price precision | Rial adjustment vs Toman display; downstream exact amount contract/format, not a local conversion policy. |
| Direct links, eligibility and availability | Stopped/nonpublic detail behavior, limited/closed doctor status mapping, guest-to-purchase auth, simultaneous state precedence, no-order recovery, actual API/version and route contracts not defined here. |
| Terms and entitlement copy | Final approved terms, zero/unknown key behavior, SLA vs doctor config precedence, actual authorized public summary and legal acknowledgment flow. |
| Focused navigation | Owner selected this composition; temporarily replacing tabs with purchase bar is [P] exception to HOME-02, confirm before generalizing. |
| Assets / implementation | Independent high-resolution nutrition photo and portrait master, font availability, actual codebase tokens/routes/services. Cropped photo is mock-only. No actual frontend inspection or functional testing performed in this visual handoff. |

**Minimal Design System additions:** no new color, typography, icon library or shell. Reusable variants: `EntitlementCard` (quantity/value + icon + description with responsive grid), `PaymentMethodSummary` (information surface), `TreatmentJourney`/`JourneyStep` (numbered informational timeline), `PolicySection`/`AutomaticStartNotice` (readable terms/notice), `FixedPurchaseBar` (focused shell variant with price + existing primary button), and `PackageHero` (shared charcoal/curve/portrait treatment). Existing shared `DoctorIdentity`, `ResponseAvailability`/response rows, status indicator and price formatter should be reused, not independently redefined. Numeric values are implementation proposals, not measured approval. Use existing token aliases if implemented.

**Done condition for future Codex session:** implement only PKG-01 in existing app with shared data, correct visible terms, responsive accessible UI and safe order-service boundary; report any missing route/service/policy, run available visual and functional tests, do not label downstream acceptance passed without evidence. No additional screens or actual payment collection are authorized by this handoff.
