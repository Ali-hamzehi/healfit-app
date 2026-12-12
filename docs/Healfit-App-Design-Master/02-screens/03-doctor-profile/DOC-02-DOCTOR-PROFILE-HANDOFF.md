# Healfit — DOC-02 Doctor Profile | Engineering Design Handoff


> **Master v0.4.0 consolidation note:** Entire original handoff retained below; only asset paths are relocated and this note added. Original byte-exact source package is in `99-archive/v0.4.0-source-handoffs/`. Use [shared Design System](../../01-design-system/DESIGN-SYSTEM.md), [shared components](../../01-design-system/COMPONENTS.md), [navigation](../../01-design-system/NAVIGATION.md), [mock data crosswalk](../../05-engineering-handoff/MOCK-DATA.md) and [open decisions](../../00-project/OPEN-DECISIONS.md) as the consolidated index. Repeated historical token tables are provenance, not separate implementations. Workbook and owner-approved decisions govern; do not silently override unresolved conflicts. Use the shared 30/60-day mock packages, not inconsistent price/duration text in the generated image.


**Version:** Screen 03 / Expressive Profile selected (Concept B, latest image) / Handoff 1.0 · 2026-12-11  
**Status:** Owner-approved visual direction; implementation refinements below supersede raster defects. Functional acceptance has not been tested.  
**Scope:** DOC-02 only, Phase 1 / P0. Extend the existing Healfit patient frontend; no new application, no redesign of Home or Directory, no implementation of package details, order creation, educational reader/player, referral or admin screens. No frontend code is supplied.  
**Language:** Engineering specification in English, exact UI copy in Persian. All measurements are proposed CSS pixels, not raster pixels.

## 1. Visual authority and decision classification

![Selected Doctor Profile — Concept B](reference.png)

Companion visual references: [Home](../01-home/reference.png) and [Doctors Directory V3](../02-doctors-directory/reference.png). The selected original file is `healfit_doctor_profile_in_persian.png`, 841 × 1870, an extended generated visual, not a measured 390 × 844 artboard. Preserve its composition: compact brand/back row, charcoal hero with organic crimson curve and portrait, two compact qualification/response modules, biography with restrained nutrition imagery, expertise strip, package previews, educational thumbnails, floating charcoal navigation. Render genuine accessible text and controls; never use any screenshot as the screen, background, or a clickable image map.

- **[W]** Workbook requirement or source statement.
- **[O]** Owner-approved visual or explicitly requested refinement.
- **[P]** Proposed implementation specification / UI copy / layout, not a business rule. Use for mock design unless superseded by shared implementation or owner decision.
- **[F]** Fictional fixture; not a medical credential, product price, service commitment, or production schema.
- **[U]** Unresolved product/engineering decision; do not silently make it a production rule.

Workbook controls business requirements; explicit owner refinements control visual presentation. Preserve IDs and original criteria. The previous Home and DOC-01 handoffs establish the shared tokens, identity and navigation; this document repeats necessary values for self-contained use. Inspect actual repository before coding. No implementation evidence or AC result is claimed.

### 1.1 Required corrections to the selected raster [O]

- Compact original wordmark only in header; original icon for app identity/install usage. Do not separately duplicate wordmark, icon and tagline. Maintain brand proportions. Header back arrow points toward the RTL previous direction (right); accessible label «بازگشت به فهرست پزشکان».
- Use existing DOC-01 Mahsa portrait and stable doctor ID, name and title. Do not invent a new face. Use dark hero with matte surfaces, restrained organic crimson curves. No exaggerated portrait or oversized header.
- Keep one credential verification indicator in hero; qualifications list contains verified facts, not a second large verification banner or decorative credential illustration. Move «کاهش وزن، دیابت» out of hero into expertise strip (one occurrence as a structured list). No duplicate expertise row.
- Biography disclosure uses a single «بیشتر بخوانید» / «کمتر» control when needed; no hidden important credentials. Working hours and promised response time are separate labeled values; no appointment implications.
- Package previews must stay legible on narrow screens. The selected raster has different sample prices/durations/services from previous analysis, a numeric sample license and an extra specialty icon; do not hardcode any. Use the consistent explicit mock fixture in §7. Decorative photos are not promised meals or services. No popularity labels, discounts, comparison, or medical guarantees.
- Extra links «مشاهده همه پکیج‌ها» / «مشاهده همه محتواها» in raster are not required destinations; omit unless existing approved navigation supports them. Show every published package through normal scroll. No invented aggregate route.
- Locked card displays actual authorization reason; no unauthorized playback or protected asset exposure. No doctor introduction video (Phase 2).
- Only Doctors and Packages appears selected. The raster incorrectly fills both central Home and Doctors tabs crimson. Home remains physically centered/elevated but visually inactive. Reuse shared nav dimensions and icons. Retaining nav on nested profile is a proposal, not a workbook business rule.

## 2. Source audit and requirement baseline [W]

Read actual workbook `healfit Development Feature List & Roadmap .xlsx` (space before extension). Reviewed sheets 01 Master Feature List, 02 MVP, 06 Development Roadmap, 09 Acceptance Criteria, 10 Open Decisions, 12 Feature Details, 13 Coverage Matrix, 15 Edge Cases, 16 Non-Functional Reqs. References below are physical one-based Excel rows; column F = scope, I = flow, J = business rules, K = acceptance in Master. Source status is not a new code audit.

| Feature | Master row | MVP row | Master dependencies | Applicability |
|---|---:|---:|---|---|
| DOC-02 پروفایل پزشک | 19 | 36 | DOCM-01, DOCM-02, PKG-04 | Primary; doctor display/profile and destination links |
| DOC-01 فهرست پزشکان | 18 | 35 | DOCM-01, DOCM-04 | Parent route and shared public doctor identity |
| DOCM-01 حساب و پروفایل پزشک | 128 | 24 | ADM-02 | Approved public profile data |
| DOCM-02 ثبت و تأیید مدارک پزشک | 129 | 25 | DOCM-01, PLT-05 | Credential authorization |
| DOCM-03 ساعات و شرایط پاسخگویی پزشک | 130 | 26 | DOCM-01 | Working days/hours, SLA, leave |
| DOCM-04 ظرفیت و وضعیت پذیرش پزشک | 131 | 27 | DOCM-01 | Acceptance/availability |
| PKG-01 نمایش پکیج‌ها و صفحه خرید | 35 | 37 | PKG-04, DOC-02 | Package details destination only |
| PKG-02 تعریف پکیج و حق استفاده‌ها | 21 | 32 | DOCM-01, MR-05, EDU-01 | Package fields and entitlement source |
| PKG-04 انتشار و توقف فروش پکیج | 23 | 34 | PKG-03, ADM-02 | Public sale visibility |
| PAY-01 ثبت سفارش با شناسه یکتا | 41 | 40 | PKG-01, FIN-02 | Downstream eligibility/order boundary |
| EDU-02 قواعد دسترسی به محتوا | 90 | 78 | EDU-01, SUB-01 | Content access / restriction reason |
| HOME-02 ساختار اپ و ناوبری | 106 | 11 | PLT-01 | Shared shell, errors/loading/empty |
| PLT-04 فارسی، راست‌چین، تقویم شمسی، تومان و دسترس‌پذیری پایه | 153 | 5 | none listed | Shared localization |

All 13 listed entries are P0 / Phase 1; DOC-02 development order 300. Roadmap sheet 06 r16 places doctor/profile/catalog in S3; r5 requires all P0 Done with confirmed ACs and release blockers complete. Related PKG-03 (01 r22, 02 r33) and EDU-03/MED-02 are integration dependencies, not expanded screen scope. DOC-02 does not own admin operations, transaction checks or secure media delivery.

### 2.1 Rules and criteria from Master

- **DOC-02:** F19 «صفحه پزشک: تصویر، مدرک و رتبه علمی، شماره نظام پزشکی/پروانه، حوزه‌ها، معرفی، ساعات پاسخگویی، پکیج‌ها و محتوای پزشک.» I19: public data from DOCM-01; list published doctor packages; purchase destination PKG-01. J19 «اطلاعات صلاحیت فقط پس از تأیید مدارک (DOCM-02)؛ عنوان علمی دقیق و بدون اغراق.» K19 «همه فیلدهای پروفایل و پکیج‌های منتشرشده نمایش داده می‌شوند. پزشک بدون مدرک تأییدشده نشان احراز ندارد.»
- **DOC-01:** J18 only published + verified doctors appear in directory. K18 filters correctly, unpublished doctor excluded, full doctor «ظرفیت تکمیل» and no buy button. Owner requires full profile access preserved. DOC-02 criterion about absent badge does not authorize exposing a private/unpublished profile via direct link. Direct-link visibility after revocation is unresolved; never expose protected/unapproved fields while resolving.
- **DOCM-01:** public changes only after admin approval; newly published doctor becomes visible; unapproved edits not public (I/K128). Use authorized public fields, not draft edit data. **DOCM-02:** admin verifies license/credentials, expiry and prescribing qualification recorded; 30-day expiry warning; no verified badge without verified credentials (F/I/K129). No raw credential uploads, internal alerts, or private clinician data in public profile. Expiry/revocation mapping and public license format need confirmation.
- **DOCM-03:** days, response hours, promised response time, leave and automatic leave message (F/I130). Hours appear correctly in profile and conversation; auto-reply during leave (K130) belongs to messaging, not this screen. Do not infer appointments, live online status, instant consultations, office opening times, or available time slots.
- **DOCM-04:** acceptance «باز، محدود، بسته» and active patient limit. At limit purchase disabled; 85% warning to admin; no new order at limit (F/I/K131). No numeric capacities in public design [O]. Full capacity is a separate condition from closed/limited acceptance; do not assume every closed doctor is full or every open doctor is eligible to buy.
- **PKG-01:** price in Toman, duration, actual entitlements, response/start/renewal/refund terms; open package details and conditions before purchase; current version; non-purchasable package has no buy action (F/I/J/K35). DOC-02 previews only. **PKG-02:** fixed entitlement catalog, configurable values; no hardcoded prices or percentages; service summary derived from values; no doctor/price/duration omission; only own-doctor drafts; conflicting settings rejected (F/I/J/K21). Do not advertise undefined service quantities or infer benefits from package photos or name.
- **PKG-04:** states «پیش‌نویس، در انتظار تأیید، منتشر، توقف فروش، بایگانی»; only admin publishes/stops; stopped package removed from public app; active subscriptions continue; full doctor cannot sell; stop-sale immediately disables buying (F/I/J/K23). Draft, pending, archived and stopped packages excluded from public profile. Published but not purchasable package can show details-only [P], with real reason if authorized; full-capacity profile remains. **PKG-03:** latest sellable version on new purchases, existing subscribers retain purchased versions; no edit/delete of sold version (01 r22). No historical price replacement.
- **PAY-01:** purchase on PKG-01 checks capacity, age, active same-area subscription; order creation uses version, locked amount, unique ID, payment destination and 48-hour deadline (I/J/K41). This screen does not create an order, reserve capacity, simulate payment or decide age/overlap rules. Current offer must be revalidated downstream, including race after UI render.
- **EDU-02:** free, doctor-specific, package-specific, active-subscription access; final access from configured content and subscription entitlement, expiry per `post_expiry_content` (F/I90). Locked item shows title, cover, actual reason, no play. Paid file link short-lived and session-bound (J/K90). Do not send protected media or guess access locally. Free content available to all; guest browsing per coverage. No blanket assumption that subscription unlocks everything.
- **HOME-02:** correct destination per tab, helpful empty states, Persian network error + retry (F/I/K106). Conditional second logical care destination becomes «پزشکان و پکیج‌ها» for users without subscription. Owner changed physical arrangement to centered Home. **PLT-04:** RTL, Persian display digits, Jalali dates, Toman, UTC storage/integer amounts, both numeral input styles, min 44px touch targets (F/J/K153).

### 2.2 Numbered acceptance criteria (sheet 09)

No standalone numbered DOC-02 criterion found; use Master K19. Do not invent DOC-02-AC1. Other applicable Master criteria remain valid regardless of numbering. All listed numbered ACs are **Not Tested**; UI alone cannot establish server-side correctness.

| ID (row) | Original meaning / scope |
|---|---|
| PKG-02-AC1 (26) | Admin configures complete package without code; upstream fixture/source, not profile admin UI. |
| PKG-02-AC2 (27) | Missing doctor, price or duration rejected; upstream validation. |
| PKG-02-AC3 (28) | Doctor can only draft own package, cannot publish. |
| PKG-02-AC4 (29) | «آنچه دریافت می‌کنید» exactly matches saved entitlements on sale page; preview must not contradict source. |
| PKG-02-AC5 (115) | Contradictory config rejected (SLA without messaging, drug package without qualified doctor, zero duration). |
| PKG-02-AC6 (116) | Duplicating package creates new draft with all settings; never public until published. |
| PAY-01-AC1/2 (33–34) | Unique order/locked amount/payment info/48h; expiry and notice; downstream only. |
| PAY-01-AC3 (35) | Full doctor or stopped package purchase blocked, clear message. |
| PAY-01-AC4 (36) | Active same-area subscription results in next-period queued order; downstream rule, not profile logic. |
| EDU-02-AC1 (80) | Free for all; package content only for subscribers to that package. |
| EDU-02-AC2 (81) | Direct paid file URL fails without authorized session. |
| EDU-02-AC3 (82) | After expiry, `post_expiry_content` controls access. |

### 2.3 Sub-features, coverage and scope exclusions

Sheet 12 r37 `DOC-02.1` doctor introduction video (CMS upload) is Phase 2, excluded. PKG-02.1–.8 r29–36: base fields; catalog key/type/value; required forms; content collections; doctor draft/admin publication; config validation; duplication; sale-page preview. These are upstream capabilities only. Sheet 12 r209 doctor configuration includes hours/capacity/team approvals (DOCM-03/04/05), r211 access = AND of applicable layers; feature flags never replace role/entitlement authorization. Entitlement catalog rows 216–225: `plan_count`, `revision_count`, `care_messaging`, `response_sla_hours`, `duration_days`, `start_policy`, `required_forms`, `content_collections`, `post_expiry_content`, `medication_supervised`. Use only approved configured public summary values. Phase 2+ keys r226–228 (voice messages, check-ins, habits) not MVP additions; medication field alone does not authorize drug services (OD-04 pending; roadmap notes SAF-05 moved Phase 2). ONB-03 (01 r37) formal comparison Phase 2. DOC-04 (01 r20) waitlist Phase 2. No ratings, reviews, guarantees, rankings, chat-with-doctor purchase shortcut, booking, video visit, prescribing or nutrition tracker.

Coverage Matrix: CV-024 r27 directory/profile; CV-025 r28 publication; CV-026 r29 credentials; CV-030 r33 capacity; CV-032 r35 work/leave; CV-039 r42 multiple packages; CV-040/041 r43/44 duplication/config validation; CV-043 r46 stop-sale/capacity; CV-044 r47 access layer distinction; CV-120 r123 content collection association; CV-123 r126 access; CV-021 r24 technical states; CV-234 r237 localization; CV-242 r245 guests can view doctors/free content without mandatory signup; CV-262 r265 doctor lifecycle (deactivate rather than delete). All cited rows Not Validated. Guest access must not be arbitrarily blocked by mock shell; exact guest/nested route policy [U].

### 2.4 Edge cases and non-functional requirements

| Source | Documented issue | Profile implication / boundary |
|---|---|---|
| EC-06 r9 | Doctor leaves; stop sales, resolve subscriptions, notify within 48h, revoke access at end date, preserve history | Refresh public visibility/availability. Do not expose old sale offers. Exit workflow outside profile; direct-link policy unresolved. |
| EC-07 r10 | Doctor transfer with consent, previous provider loses access | Public profile is not medical record or transfer flow. No cross-patient data. |
| EC-09 r12 | Subscription expires during playback; current session until token expiry, next locked with renewal | Respect server access on new content navigation; player/renewal out of scope. Do not invent override of expiry policy. |
| EC-19 r22 | Changed package creates new version, old subscription unchanged | Preview current public version only; no mutation of purchased entitlements. |
| EC-22 r25 | Storage/video outage, playback retry, rest of app works | Broken thumbnails/content fetch should not crash profile. Media retry handled downstream. |
| EC-31 r34 | Network outage, status banner and operational extension after widespread outage | Use shared connectivity state; no automatic sales/availability changes or duration extension here. |

All cited EC rows Not Tested. No dedicated missing-biography/portrait, removed direct-link profile, or profile-empty edge-case rule found; state handling in §8 is proposed. NFR-01 (16 r4) first-page PWA 3G target <4s cold/<2s cached (not a measured profile SLA); NFR-06 r9 compressed images/weak networks; NFR-09 r12 localization; NFR-10 r13 WCAG 2.1 AA, contrast, screen-reader labels, 44px targets, font enlargement; NFR-12 r15 Android 8+, Safari iOS PWA, desktop browsers for panel. All cited NFR release gates Yes, Not Verified. Test on real supported environment; no promise of performance/compliance based on raster.

## 3. Shared Expressive Balance design tokens [P, inherited]

Reuse existing actual shared tokens if implemented; do not fork or rename globals unnecessarily. Exact proposed values from Home and DOC-01, no new palette. Units CSS px.

| Token | HEX | Use |
|---|---|---|
| brand.crimson | #D71935 | organic ribbon |
| brand.action | #BE1230 | package action, current nav |
| brand.actionPressed | #A60F29 | pressed |
| brand.burgundy | #680B23 | accent text on blush |
| brand.darkRed | #8C122C | focus/strong outline |
| bg.canvas | #FAF8F7 | main |
| bg.surface | #FFFFFF | module/cards |
| bg.softRed | #FCE8EB | verification/response highlight/chips |
| bg.softRedPressed | #F6D5DC | pressed secondary |
| bg.charcoal | #202024 | hero, safe text backing |
| bg.nav | #19191C | shared nav |
| text.primary | #151515 | primary text |
| text.secondary | #59555A | secondary text |
| text.onDark | #FFFFFF | dark surfaces |
| text.onDarkMuted | #D1CDD0 | dark metadata |
| border.light | #E6E0E0 | dividers |
| border.dark | #57545B | dark boundaries |
| focus.light | #8C122C | focus on light |
| focus.dark | #FFD4DC | focus on dark |
| state.warningText / Surface | #754600 / #FFF2DB | leave warning if applicable |
| state.errorText / Surface | #9E1730 / #FCE8EB | errors |
| state.disabledText | #666268 | unavailable |
| state.acceptingText / Surface | #185B32 / #E4F0E4 | DOC-01 semantic available |
| state.fullText / Surface | #4C474C / #EEE9E6 | DOC-01 full, neutral locked styling if appropriate |

Use matte surfaces; optional minimal shading inside ribbon only. Contrast must be tested including compositing; status text + icon, never color-only. No new locked-content color token needed; reuse neutral full/disabled surface or existing shared access indicator.

**Typography:** existing local Vazirmatn (licensed variable if available), fallback Tahoma/system sans. `fa-IR`, RTL, correct Persian joining and ZWNJ; avoid tracking and raster text. Use established role scale with following mapping (new roles, not a new system):

| Role | Size / line-height | Weight |
|---|---|---|
| Hero doctor name / page heading | 24 / 36 | 700 |
| Section heading | 18 / 28 | 700 |
| Package name / content title | 15 / 24 | 600–700 |
| Price | 18 / 28 | 700 |
| Body / biography / hero professional title | 14 / 22 | 400–500 |
| CTA / back | 15 / 24 | 700 (compact 14/22, 600) |
| Badge / expertise / metadata | 12 / 20 | 500–600 |
| Error / hint / credential label | 13 / 22 | 400–500 |
| Nav | 11 / 16 | 500, selected 700 |

Persian digits, Jalali dates (leave date if configured), Toman integer formatting «۱٬۲۵۰٬۰۰۰ تومان»; no invented currency conversion. Isolate mixed identifiers/Latin sequences with directional isolation, preserve leading zeros in license strings. Do not convert an identifier into numeric value. Do not localize opaque route IDs. Font asset not included; use approved locally served font already in repo.

**Spacing:** 4, 8, 12, 16, 20, 24, 32, 40, 48; page pad16, group gap12, inner padding12–16, inline8, compact4. Radii: cards24, hero24, nav26, compact modules20, buttons16 or pill, statuses/chips999, badges8. Optional surface shadow 0px 2px 10px rgba(21,21,21,0.04); nav 0px 4px 16px rgba(21,21,21,0.12). No routine heavy shadows/gradients. Same shared focus/pressed tokens, not independent component-specific palette.

## 4. Composition, hierarchy and dimensions [O/P]

At 390 × 844, main usable width 358 with 16px side padding, excluding safe insets. Target geometry is content-driven; use vertical scroll, not a scaled-down entire screenshot. The hero, modules and biography may occupy most of first viewport; packages and content continue below. Do not force them above fold. Page has no invented sticky purchase bar. Base nav fixed, content padded below it.

- AppShell (shared)
  - ProfileHeader (shared AppHeader wordmark, new BackButton variant)
  - MainScrollRegion (shared)
    - ConnectionStatus / technical state (conditional)
    - DoctorProfile (loaded public data)
      - DoctorProfileHero
        - OrganicBrandCurve (shared decorative)
        - DoctorPortrait (DOC-01)
        - DoctorIdentity (h1 name + title)
        - CredentialVerificationIndicator (DOC-01)
        - DoctorAcceptanceStatus (DOC-01)
      - ProfileInfoGrid (qualification + availability)
        - ProfessionalQualifications
        - ResponseAvailability / LeaveNotice (conditional)
      - DoctorBiography (disclosure, optional decorative food photo)
      - ExpertiseChips
      - DoctorPackagesSection
        - PackagePreviewCard (repeat by package ID)
      - DoctorContentSection
        - EducationalContentCard (repeat by content ID)
          - ContentAccessIndicator
    - LoadingSkeleton / ErrorState / UnavailableState (conditional)
  - SignatureBottomNavigation (shared, nested retention [P])

The raster places response at left, qualifications right; keep that reading sequence in RTL. At narrower widths stack qualifications then availability. Biography photo at left with text at right; expertise strip has right title and flexible wrapped chips. Packages use repeated horizontal previews of equal weight, no featured tile. Content tiles can form two columns if text/targets fit, otherwise one column. No independent scroll within biography or package card.

| Component | 390px target | Alignment / behavior |
|---|---|---|
| ProfileHeader | x16, y12, w358, h44 | wordmark ~104×43 right; back ≥44×44 left; no duplicate branding |
| DoctorProfileHero | x16, y68, w358, min-h164–184 | pad16; portrait right 100–112 × 120–128; flexible text left, RTL; status wrap |
| ProfileInfoGrid | w358, gap12, auto height | qualifications right ~184–196, availability left remainder; both min-width 0, content-driven; stack if needed |
| ProfessionalQualifications | min-h148, pad12 | compact label/value rows, no giant award illustration |
| ResponseAvailability | min-h148, pad12 | separate day/hour/SLA rows; conditional leave wraps |
| DoctorBiography | w358, min-h104–128, pad12–16 | photo left ~28–32% if available; text right; auto height |
| ExpertiseChips | w358, min-h52, pad12 | wrap, gap8; no truncation |
| Section heading | min-h28, gap12 to list | right aligned; optional small icon only if useful |
| PackagePreviewCard | w358, min-h152–176 | pad12, photo 72–88×88–104 on right, flex text; price/CTA in lower row or left where space allows |
| Package action | min-h44, width content/flex | no squeezed button; full width on narrow layout |
| EducationalContentCard | ~173 wide each at 390, auto height | image aspect 16:9 or 4:3; readable title below/solid overlay, access reason, card link target ≥44 if allowed |
| Bottom navigation | x8, w374, base h64 (may grow to76), bottom12 + safe inset | center56×56 raised8; same five slots as Home |

## 5. Component-by-component specifications

Unless noted, all interactive controls use shared 44px minimum hit areas, visible focus, native semantic links/buttons, proper RTL reading order and reduced motion. All text reflows; do not infer missing data from image. Feature IDs specify traceability, not source-file names.

| Component / IDs | Purpose, visual style & dimensions | Data, interaction and accessibility |
|---|---|---|
| ProfileHeader — HOME-02 / PLT-04 | shared logo row; canvas; 44h, side pad16; original wordmark no distortion; back icon20–24, title/label 14/22 | Back label «بازگشت به فهرست پزشکان»; visible «بازگشت» optional; right-pointing arrow (RTL). Navigate back to directory, not arbitrary external history. Name heading in hero. No new bell requirement on nested page. |
| DoctorProfileHero — DOC-02 / DOCM-01/02/04 | charcoal, r24, pad16, restrained crimson/burgundy ribbon left behind solid text; portrait right, name24/36 bold white, title14/22 muted; badges below, gap8 | authorized public name/title/photo/status only, one h1. No purchase/medical claim/rating. Text cannot overlap portrait or ribbon with poor contrast. |
| DoctorPortrait — DOC-01/02 | same Mahsa image reference, reusable organic mask, 100–112 × 120–128 target, softRed backing | `portraitAsset` from shared doctor; adjacent name identifies, decorative alt empty unless actual image adds information. Missing/broken uses neutral shared placeholder [P], not another person's face. |
| CredentialVerificationIndicator — DOCM-02 | reuse blush pill, burgundy check + text12/20 600, h28, r999 | «مدارک تأییدشده» only if explicit verified state; no fake check; noninteractive. Do not repeat long verification text in qualifications. |
| DoctorAcceptanceStatus — DOCM-04 | DOC-01 available green or full neutral pill, h28, 12/20 600, dot/check + text | «پذیرش فعال» / «ظرفیت تکمیل»; open/not-full fixture only; not a purchase guarantee. Unknown/limited/closed mapping [U]; no numeric counts or color-only cues. |
| ProfessionalQualifications — DOC-02 / DOCM-02 | surface, r20, pad12, compact label/value rows with border.light; heading18/28, label13/22, value14/22 | «صلاحیت حرفه‌ای», «مدرک علمی»، «رتبه علمی»، «شماره پروانه» or «شماره نظام پزشکی» as applicable. Verified authorized fields only. Use definition list or semantic equivalent; no invented academic rank, no link to raw documents. |
| ResponseAvailability — DOCM-03 | warm white/softRed highlight, r20, pad12, heading18/28, rows14/22, SLA hint13/22 | «ساعات پاسخگویی»، «روزهای پاسخگویی»، «ساعات پاسخگویی»، «زمان پاسخ وعده‌داده‌شده». Actual days/time ranges/SLA unit/leave. Clock/calendar icons optional decorative. No booking controls. Leave copy uses actual authorized schedule/message; not automatically disable buying. |
| DoctorBiography — DOC-02 | r24, surface, organic decorative photo left, body14/22, heading18/28; text column may widen with no image | «درباره پزشک»، «بیشتر بخوانید» / «کمتر». Collapse only if long; ~3–4 lines proposed, expand inline preserving focus; accessible expanded state and controlled region; full approved biography, no fabricated guarantees. |
| ExpertiseChips — DOC-02 / DOCM-01 | strip softRed or canvas, r20, pad12, pill background white, 12/20–14/22, gap8 wrap | «حوزه‌های تخصصی»، «کاهش وزن»، «دیابت». Display-only list, not filters/actions; no duplicate hero chips or category added merely for visual balance. |
| DoctorPackagesSection — DOC-02 / PKG-01/02/04 | heading18/28, vertical list gap12; equal card styling, no compare carousel requirement | «پکیج‌های پزشک». All current published packages belonging to this doctor. No “see all” without destination. Count may vary; meaningful empty status. |
| PackagePreviewCard — PKG-01/02/04 | white, r24, pad12, border.light; title15/24, price18/28 burgundy, duration12/20; photo right, short entitlement lines, CTA ≥44 | name, actual current Toman price/duration/entitlements, purchase availability; «جزئیات و خرید» only when sellable; «مشاهده جزئیات» proposed details-only when allowed. Link with package ID, no order side effect; accessible name includes package name. Omit unsupported summary keys, do not claim guarantees. |
| DoctorContentSection — DOC-02 / EDU-02 | heading18/28, 1–2-column layout, gap12, cards r20 | «محتوای پزشک». Authorized doctor-related metadata; show free and permitted locked previews with real reasons. No introduction video. No unsupported all-content link. |
| EducationalContentCard — EDU-02 | cover16:9, r16/20, title15/24; solid backing for readable text, small type/duration if configured | content ID/type/title/cover/duration/access. Allowed content opens appropriate existing destination; locked is informative, no play/direct media. Avoid nested interactive controls. |
| ContentAccessIndicator — EDU-02 | compact pill12/20 600, Lock icon16 and text; reuse neutral status or existing warning surface | actual access reason, e.g. «ویژه مشترکین این پکیج» only if configured. Free label «رایگان» only if genuinely free. Unknown ≠ free; no new unlock purchase path. |
| BottomNavigation — HOME-02 | shared charcoal floating nav; no independent visual redesign | see §9; physical centered Home inactive, only parent discovery selected for depicted user. |

## 6. Exact Persian copy and content behavior [O/P/F]

| Element | Text | Classification |
|---|---|---|
| Back accessible name | بازگشت به فهرست پزشکان | P |
| Doctor name / title | دکتر مهسا رضایی / متخصص تغذیه بالینی | O/F, shared DOC-01 |
| Verification | مدارک تأییدشده | O, only verified |
| Acceptance | پذیرش فعال / ظرفیت تکمیل | O/W condition |
| Qualifications heading | صلاحیت حرفه‌ای | O |
| Degree | مدرک علمی: دکتری تخصصی علوم تغذیه | F |
| Rank | رتبه علمی: استادیار | F |
| License | شماره پروانه: نمونه نمایشی (غیرواقعی) | F; no numeric real-looking placeholder |
| About heading | درباره پزشک | O |
| About text | دکتر مهسا رضایی در زمینه تغذیه بالینی، مدیریت وزن و تغذیه در دیابت فعالیت می‌کند. | F; short sample, no guarantee |
| Disclosure | بیشتر بخوانید / کمتر | P |
| Expertise | حوزه‌های تخصصی / کاهش وزن / دیابت | O/F |
| Response heading | ساعات پاسخگویی | O |
| Days | روزهای پاسخگویی: شنبه تا چهارشنبه | F |
| Hours | ساعات پاسخگویی: ۹ تا ۱۷ | F |
| SLA | زمان پاسخ وعده‌داده‌شده: حداکثر ۲۴ ساعت کاری | F; OD-06 unresolved |
| Leave label | مرخصی | P; actual approved dates/message only |
| Packages | پکیج‌های پزشک | O |
| Duration | ۳۰ روز / ۶۰ روز | F, dynamic |
| Purchase navigation | جزئیات و خرید | O; navigates to PKG-01 |
| Details-only | مشاهده جزئیات | P; if allowed, no buy |
| Unavailable | در حال حاضر امکان خرید پکیج وجود ندارد. | P; actual reason required |
| Content | محتوای پزشک | O |
| Free content | راهنمای تغذیه در دیابت / رایگان | F |
| Locked content | اصول شروع کاهش وزن / ویژه مشترکین این پکیج | F, configured reason |
| Retry | تلاش مجدد | P/W retry behavior |

No published-credential claims using demo records in production. Use a test/development-only fixture clearly identified as fictional in demo environment; avoid inserting a production-facing badge into live UI to label every sample. Exact text in selected raster is subordinate to this copy and live authorized data. No clinical advice or treatment result generated by this screen.

## 7. Data requirements, shared mock entities and package previews

This is a view-data checklist, not a production DTO, API schema, database model, endpoint or new business logic. Follow actual code contracts. Stable opaque identifiers are engineering necessities, not workbook-defined formats. Reuse DOC-01 existing shared mock/data service and `demo-doctor-01`; no copied divergent doctor object or second source of identity.

| Data | Source | Mock representation [F/P] |
|---|---|---|
| Doctor ID / name / portrait / title / specialty / areas | DOCM-01, DOC-01/02 | `demo-doctor-01`, دکتر مهسا رضایی, `portrait-mahsa-reference.jpg`, متخصص تغذیه بالینی, تغذیه بالینی, کاهش وزن/دیابت |
| Publication / verification | DOCM-01/02 | published=true, verified=true only in fixture; authoritative public field/credential eligibility needed in live |
| Academic degree, rank, public license kind/value | DOC-02, DOCM-02 | دکتری تخصصی علوم تغذیه; استادیار; پروانه / نمونه نمایشی (غیرواقعی) |
| Biography | DOC-02 | §6 sample; extra approved fixture paragraph to exercise disclosure |
| Response days/hours, promised response unit/value | DOCM-03 | شنبه تا چهارشنبه, ۹–۱۷, ۲۴ working hours (fixture) |
| Leave info | DOCM-03 | absent in main fixture; alternate configured leave/date/message |
| Acceptance state and full flag | DOCM-04 | باز/not full, or separate full variant; no internal capacity counts displayed |
| Package list associated with doctor | DOC-02, PKG-01/02/04 | stable package ID plus doctor ID, current version reference if existing model supports |
| Package name, duration, integer Toman price | PKG-01/02 | table below; configurable, not constants in render |
| Configured entitlements | PKG-02, sheet12 r216–225 | exact allowed public summary values, use existing formatter; do not expose private forms/config data unnecessarily |
| Publication, purchase availability and reason | PKG-04, DOCM-04, PKG-01, PAY-01 | published, can buy true in main fixture; full/stopped/unknown variants; use authoritative decision for production |
| Content ID and doctor association; title, cover, type, optional duration | DOC-02, EDU-02 (EDU-01 dependency) | 2 sample content cards; type/duration only if actually supplied |
| Content access and reason | EDU-02 | allowed/free or restricted with actual reason; do not infer from user subscription boolean alone |

### 7.1 Main profile fixture [F]

Use existing shared directory ID `demo-doctor-01` and non-subscriber app-shell user. Fixtures shown in design review originally used 30/60-day courses; selected image generated differing 4/6-week prices/titles. For deterministic mock continuity the earlier explicit 30/60-day data is chosen below [P], not approved pricing. All entitlement values are fictional; no numerical capacity indicator.

| Mock package ID | Doctor | Name | Duration | Current price (Toman) | Configured summary entitlements | Publication / purchase |
|---|---|---|---:|---:|---|---|
| demo-package-mahsa-01 | demo-doctor-01 | دوره تغذیه ۳۰ روزه | 30 | 1250000 | plan_count=1; revision_count=2; care_messaging=true | published / eligible in mock |
| demo-package-mahsa-02 | demo-doctor-01 | دوره تغذیه ۶۰ روزه | 60 | 2300000 | plan_count=2; revision_count=4; care_messaging=true | published / eligible in mock |

Render price with Persian separators and تومان; duration from authoritative duration_days or agreed equivalent; never show separate contradictory duration value. Service lines «۱ برنامه غذایی»، «۲ نوبت اصلاح رژیم»، «گفتگوی درمانی» / corresponding counts. Do not infer unlimited chat, instant replies, included medication, guaranteed weight loss or consultations. If summary unknown, omit claim and preserve section; missing required price/duration is malformed data, not zero/free. If plan_count/revision_count explicitly zero, do not present as included service; zero-display semantics for sale page remain downstream. `response_sla_hours` is package-specific working-hour entitlement; do not override doctor configured hours with sample SLA or infer precedence of conflicting values. Full package details/policies/price/version validation belong to PKG-01. Stopped packages not shown even if cached.

| Mock content ID | Title | Type | Access fixture |
|---|---|---|---|
| demo-content-mahsa-01 | راهنمای تغذیه در دیابت | article | free/allowed; open existing article destination |
| demo-content-mahsa-02 | اصول شروع کاهش وزن | article | locked, package-specific; reason «ویژه مشترکین این پکیج»; no playback |

Use static placeholder metadata/covers only, not actual clinical articles or video. No direct paid media URL in fixture UI. Additional tests: authorized package content, doctor-specific restriction, active-subscription restriction, expired access true/false per configured post_expiry_content, unknown permission, no content, failed cover. Never infer unlock from portrait, package selection or route.

## 8. Interface states (business vs technical)

Business states are independent axes (publication/verification, acceptance/capacity, package sale state, content access), not a newly invented precedence machine. Consume authorized current state; unknown is not affirmative. Maintain same visual composition for valid profile; technical state is not a doctor status.

| Business/content state | Visible / hidden | Behavior and copy [P unless quoted rule] |
|---|---|---|
| Available, published/verified doctor | Hero, authorized qualifications, optional biography/areas/hours, all published packages, content | «پذیرش فعال»; eligible previews link «جزئیات و خرید» to PKG-01. No direct order. |
| Full capacity | Same public profile; full label neutral, published packages may remain readable | «ظرفیت تکمیل»; no buy action. Details-only link «مشاهده جزئیات» if approved downstream read-only route supports it; otherwise no action and clear reason. Authoritative purchase denial required downstream. No waitlist. |
| Limited/closed not full | Authorized profile; no invented label mapping | Use actual public status; unknown mapping unresolved. Do not derive can-buy from badge. Block unsupported purchase affordance until explicit valid availability. |
| No published packages | Profile remains, no fake offers | «در حال حاضر پکیجی برای خرید در دسترس نیست.» No order or waitlist. |
| Published but not purchasable | Show authorized preview if still published | Actual reason; no «جزئیات و خرید». Details-only proposal. Stopped/draft/pending/archive excluded entirely. |
| Optional info missing | Keep required authorized identity; hide empty optional biography/leave or empty field where appropriate | No fabricated rank, hours, specialty, leave or claim. Missing required public credential/identity handled as incomplete data, not a valid new business state. |
| Unverified credential or unknown | No verified badge or unauthorized qualification values | Directory excludes unverified. If direct-link profile allowed by future policy, only authorized fields; conservative unavailable fallback otherwise. No production authorization decision made here. |
| Free or authorized content | Title, cover, access label if applicable | Link to existing content destination; no player built here. |
| Locked content | Title, allowed cover, actual reason, lock | No playback, no paid file link; not a disabled fake button pretending to play. No generic «نیاز به اشتراک» if reason differs. |
| No content | Omit empty optional module or use «در حال حاضر محتوایی برای نمایش وجود ندارد.» | Use consistent policy; proposal, not new requirement. |

| Technical state | Behavior and exact proposed copy |
|---|---|
| Initial loading | Keep shell/back/nav, skeleton approximates hero/modules/cards; «در حال بارگذاری پروفایل پزشک…» accessible status; no false verification, acceptance, price or content permission. |
| Network error | Preserve back, shared nav; «دریافت اطلاعات پزشک انجام نشد.» + «تلاش مجدد». Retry fetch, no order side effect; prevent duplicate in-flight requests. |
| Partial error (if data contract supports) | Keep confirmed authorized sections; «دریافت پکیج‌ها انجام نشد.» / «دریافت محتوا انجام نشد.» + retry relevant section. Never show “no packages” for failed fetch. |
| Offline/stale | Shared connectivity pattern; no current-sale guarantee from cache. Show offline status/last update if available, revalidate eligibility/access before exposing action; no new offline purchase feature. |
| Profile no longer available | «این پزشک در حال حاضر در دسترس نیست.» + «بازگشت به فهرست پزشکان». Clear stale public/private data as applicable; no details or buying from unconfirmed profile. Proposed safe UX, actual direct-link and historical access policy [U]. |
| Broken photo/cover | Shared neutral image fallback; text remains readable; no different doctor's photo and no blank entire page. |
| Retry successful | Re-render authoritative state and preserve stable scroll/focus where sensible; changed acceptance/publication/access reflected. |

## 9. Navigation, interactions and motion

Semantic routes only; inspect existing router and reuse route identifiers. No hardcoded production URL/API paths. Route parameter is stable doctor ID, package ID or content ID as appropriate; verify association to doctor in source. Deep link/back behavior must not bypass access checks.

| Entry / action | Destination / behavior |
|---|---|
| Doctors Directory «مشاهده پروفایل» | DOC-02 using same doctor ID; preserve directory filters/query/scroll on return [P]. |
| Header back | Existing directory route; use in-app history if correct, deterministic directory fallback on direct link [P]. RTL right-pointing arrow. |
| «جزئیات و خرید» | PKG-01 for selected package/current version; details/conditions first. No PAY-01 call from profile. If missing route, document boundary and use approved dev-only stub if necessary; no fake successful purchase. |
| «مشاهده جزئیات» | Proposed read-only PKG-01 when package details are authorized but buying unavailable; confirm policy. |
| Allowed educational card | Existing EDU-03/education destination for selected content ID; reauthorize server-side. No new reader/player. |
| Locked educational card | Expose real restriction reason without triggering playback. Any unlock/renewal navigation outside this design, unresolved. |
| Biography disclosure | Inline expand/collapse, no modal; focus remains on button, announce expanded state. |

**Shared BottomNavigation [O/P]:** owner-approved physical order RTL: 1 «پزشکان و پکیج‌ها» (selected parent for depicted non-subscriber), 2 «پیام‌ها», 3 «خانه» CENTER (inactive), 4 «آموزش», 5 «حساب من». For subscription context apply existing shared label mapping «مراقبت من» according to authoritative shared eligibility; no separate profile-specific rules. Retaining bottom nav on nested details is proposed [P/U] as shown in approved visual, not explicit workbook requirement; if retained use same route-derived parent selection and no separate shell. Subscriber/guest parent-state handling unresolved; don't force non-subscriber label for everyone.

Geometry inherited: #19191C base, r26, x8/w374 at 390, h64 may grow to76 for wrapped labels, bottom12 + safe inset; central 56×56 raised8, same silhouette, inactive raised charcoal with subtle crimson outline if shared variant, white outline house. Only Doctors tab crimson #BE1230 current indicator; no central filled active crimson, no FAB/add semantics. Icons existing user-round/book-open/house/message-circle/heart-pulse (or actual shared equivalent), 22px, nav label11/16, selected weight700; long label wraps 2–3 lines, no truncation. Five equal logical slots, min44 targets, route-based current/parent indication exposed to AT. Avoid new notifications/unread dots not supported. Reserve nav height + protrusion + bottom offset + safe inset +16 (at least ~100px plus inset, recompute if height grows). No scroll obstruction.

**Micro-interactions [P]:** reuse shared press/focus feedback, 120–180ms opacity/color transitions; disclosure 150–200ms if useful, no bouncing hero or photo animations, no autoplay. Reduced motion disables movement and layout transitions; status/action updates immediate and accessible. Do not move focus unexpectedly on background refresh.

## 10. Responsive, localization and accessibility

| Viewport | Layout guidance |
|---|---|
| 320–359 | outer pad12–16 per shared shell; hero portrait ~80–92×96–108, wrap title/status; stack modules qualifications then response if two-column text cramped; biography image reduce/stack if required; package photo ~64–72 and CTA full width lower row; one content column when labels/reasons wrap; nav labels up to 3 lines, grow base height rather than shrink below readable type. |
| 360–399 | reference pad16; portrait100–112; two modules if minimum readable widths fit, otherwise stack; packages flexible text + portrait and lower action; two content columns if accessible. |
| 400–430 | pad16–20, portrait max120×132, module pair can breathe; keep same typography, avoid oversized picture/CTA; two content cards where practical. |

Content-driven layout, no fixed height clipping; long doctor name and professional title wrap, no forced ellipsis for identity/credentials. Long biography expands fully; expertise chips wrap (not interactive). Multiple working intervals and leave dates wrap, no inferred day ranges or timezone. Multiple packages/content use vertical flow; no artificial cap or fake “view all”. Price and Toman stay readable, line-wrap intentionally with full accessible name. Long license preserved as string, isolate LTR when needed. At text zoom/reflow, stack modules, preserve all content. Real 390×844 is viewport not full scroll height; don't scale raster proportions mechanically.

WCAG 2.1 AA target (NFR-10): normal text ≥4.5:1, large text ≥3:1, meaningful non-text boundaries/icons/focus ≥3:1 where applicable. Verify actual rendered contrast (esp. photo overlays and disabled/locked explanations), not only token pairs. 44×44 minimum for all interactive controls incl. back, package link, disclosure and nav; display-only badge not button. Logical RTL reading and keyboard order; one h1 doctor name, h2 sections, list/article semantics, definition list qualifications, meaningful link names including package/content title, current nav indication, accessible loading/error live messages, focus visible and not obscured. Decorative curves/photo have no accessible action, avoid duplicate announcements; lock reason visible and announced; no color-only state. No fake accessible labels for hidden protected data. Test screen reader and keyboard on mobile/PWA; respect reduced motion, font enlargement, mobile top/bottom safe areas, orientation and device OS bars (do not duplicate). All typography real DOM, never flatten to image.

## 11. Asset handoff

| Asset | File / treatment | Availability |
|---|---|---|
| Selected profile | `reference.png` | supplied unchanged; visual only |
| Approved prior screens | `../01-home/reference.png`, `../02-doctors-directory/reference.png` | supplied unchanged; visual comparison only |
| Official wordmark | `../../03-assets/brand/healfit-logo.webp` | supplied original; preserve proportions/transparency/tagline; do not redraw |
| Official app icon | `../../03-assets/brand/apple-icon.webp` | supplied original; shared app install/identity, not repeated in profile header |
| Mahsa portrait | `../../03-assets/doctors/portrait-mahsa-reference.jpg` | same file from DOC-01, cropped mock reference; organic edge/background partly baked in; use shared path/entity, do not create new portrait |
| Package photos | independent decorative licensed/mock food photographs | not supplied as clean standalone source assets; use placeholders until approved replacements; no implication of prescribed meals or included services |
| Biography photo | optional small decorative nutrition photo | reuse approved shared licensed asset if present; omit if missing rather than enlarge hero or crop screenshot |
| Content covers | metadata-authorized thumbnail per item; mock placeholders | no standalone final thumbnails supplied; use neutral placeholders or approved fictional images; no protected media exposure |
| Organic hero ribbon / portrait mask | CSS/SVG using shared Home/DOC-01 primitives | decorative, scalable, clipped within card, no distortion of logo; no text in vector artwork |
| Shared icons | existing icon set (back ChevronRight/ArrowRight for RTL, check, status dot, clock/calendar optional, lock, book, nav) | reuse existing library and weights; no new logo-like symbol or redundant icons |

The brand curve is inspiration, not a recreation/distortion of official logo. Hero ribbon runs along left/top edge, ~15–24% decorative footprint, crimson/burgundy, low opacity if behind text; keep solid text backing. Portrait uses same organic silhouette as directory, object-fit cover, face fully recognizable, consistent crop, no oversized overlap. Package/biography masks use shared soft organic curved corner/clip; no decorative photos inside credential module. Images compressed/responsive, local or approved hosting; lazy load below fold, stable aspect ratio to avoid layout shift. Never use screenshot crop containing Persian text/buttons as UI; prior portrait crop mock-only. No font files supplied; existing licensed font required.

## 12. Requirements traceability and verification plan

Each row specifies expected verification, not a result. All functional checks below remain unexecuted; numbered ACs remain Not Tested. Source abbreviation `01 K19` means Master physical cell, `09 r35` Acceptance Criteria row, `13 CV-xxx` coverage entry. Tests must distinguish UI checks, integration and server authorization.

| Feature | Documented requirement / source | Component / state | Expected interaction | Verification method | Outstanding issue |
|---|---|---|---|---|---|
| DOC-02 | F/I/K19; 13 CV-024: all profile fields/published packages | Hero, qualifications, biography, areas, response, packages/content; populated | open correct profile from directory | fixture + route test, compare authorized fields | actual public DTO, optional field contract |
| DOC-02 / DOCM-02 | J/K19, K129; CV-026: verified credentials only | Badge/qualifications; verified/unverified/unknown | only authorized approved title/degree/rank/license | negative fixtures + backend public payload authorization | expiry/revocation and direct link policy |
| DOC-01 | I/J/K18, CV-024 | Directory → Profile, full-capacity | same doctor ID, full profile available | navigation regression + full fixture | actual route |
| DOCM-01 | I/K128; CV-025, CV-262 | Profile data; unpublish/edit | only approved published fields | publish/unpublish and draft negative API tests | direct-link historical policy |
| DOCM-03 | F/I/K130; CV-032 | ResponseAvailability/leave | show actual days/hours/SLA separately | compare source config, multi-interval/leave fixture; messaging auto-reply test elsewhere | OD-06, timezone/holiday policy |
| DOCM-04 | I/K131; CV-030 | AcceptanceStatus/full | full label, no buy, profile stays | full fixture + negative order integration; 85% admin alert outside scope | closed/limited mapping |
| PKG-01 | F/I/J/K35 | PackagePreviewCard, eligible/unavailable | correct current price, open correct package details before order | route/ID/version tests, assert no order call | real PKG-01 route, terms OD-02 |
| PKG-02 | F/J/K21; 09 PKG-02-AC4 r29; 12 r216–225; CV-039 | entitlement summary | dynamic configured counts/booleans, no unsupported promises | data-driven render test, compare detail summary | summary mapping/actual public fields |
| PKG-02 | AC1–3 r26–28, AC5–6 r115–116 | upstream dependency, malformed/draft | do not surface draft or invalid as public | admin/config tests separately, negative profile fixture | actual admin service |
| PKG-04 | I/J/K23; CV-043 | package list; stopped/draft/archived/full | omit nonpublic/stopped, remove purchase immediately | negative fixture + revalidation + purchase rejection | availability refresh strategy |
| PKG-03 | 01 r22; EC-19 r22 (15) | current offer | new public version, historical subs untouched | version-change fixture and downstream history test | real version ID |
| PAY-01 | K41, 09 PAY-01-AC3 r35 | no direct order; full/stopped race | block buy in downstream authoritative system | backend transaction/negative test, no profile order mutation | downstream implementation |
| PAY-01 | AC1/2/4 r33/34/36 | order boundary | creation/expiry/queued next period elsewhere | integration tests outside DOC-02 | eligibility and OD-03 |
| EDU-02 | F/I/K90; AC1 r80; CV-123 | content cards free/locked | free accessible, restricted reason actual | access fixture incl guest/non-subscriber; integration authorization | actual access response and reasons |
| EDU-02 | J/K90, AC2 r81 | restricted playback | no protected direct URL/play | server negative authorized session test, inspect network | secure media implementation |
| EDU-02 | I90, AC3 r82; EC-09 r12 | expired content | follow post_expiry_content on new access | expiry variants + server recheck | actual configuration |
| DOC-02.1 | 12 r37 Phase2 | content list | no intro video | scope inspection | deferred |
| HOME-02 | F/I/K106; CV-021 | shell, loading/error/empty | correct routes, Persian retry | keyboard/route/failure-retry tests | nested nav proposal |
| HOME-02 | F106 + owner center-order change | navigation | only parent current, Home physically center inactive | visual/AT state tests + Home/DOC-01 regression | guest/subscriber parent mapping |
| PLT-04 | F/J/K153; NFR-09/10 | all | Persian RTL/digits, Jalali/Toman, 44px | 320/390/430 viewport, zoom, keyboard, screen reader, contrast audit | actual implementation |
| DOC-01/EDU-02 | CV-242 r245 | guest browsing | doctors and free content not blocked by mandatory signup | guest route/API tests | shell/auth routing |
| NFR-06/12 | 16 r9/r15 | images/scroll/technical | compressed assets, weak-network resilience, supported PWA | network/device test | asset/real environment |

## 13. Continuous codebase integration and regression checklist

Implement in existing **patient application**, not clinic CRM. Do not scaffold new React/Vite project, install a new independent theme, add global routing duplicate or invent production endpoints. Inspect actual repository's AppShell, shared tokens/typography, router, Home/DOC-01 implementation and existing tests before changes. Names in §4 are semantic component roles; use actual naming where available. If a shared component is private, extract only as necessary without altering approved previous screen behavior. Keep the same data/authorization boundaries.

| Reuse from Home / DOC-01 | Feature-specific additions (not separate design system) |
|---|---|
| AppShell, shared scroll/safe-area, header logo, SignatureBottomNavigation, route-derived selection, localization, button/status/focus tokens, technical states, organic ribbon | ProfileHeader back variant, DoctorProfileHero, ProfileInfoGrid, ProfessionalQualifications, ResponseAvailability, DoctorBiography disclosure |
| Doctor entity and stable ID, DoctorPortrait/organic mask, verification/acceptance badges, same mock data service | ExpertiseChips display-only, DoctorPackagesSection + PackagePreviewCard, DoctorContentSection + EducationalContentCard + ContentAccessIndicator |
| Shared subscription/guest context, existing formatting helpers, shared icon system | Package/content mock relations keyed by doctor/package/content ID; use upstream services when available |

Do not duplicate doctor records: select existing `demo-doctor-01` in shared fixtures and extend its authorized detail data or associate by same ID; directory and profile must reflect same changes. Use single current user/entitlement context for access. Use existing route params and cache invalidation; revalidate after refresh, route change, publication/availability change. Avoid leaking draft credential fields or protected media into client cache. Never introduce production-visible mock toggles or fabricate an available price/eligibility if missing. Future PKG-01/EDU-03 routes and admin/secure media data may not yet exist: record unimplemented boundaries rather than create fake full screens. Return to directory with filter state/scroll where supported; no duplicate fetch races.

Regression/test checklist (not run):

- Home still has selected center Home only, same header/nav/colors and original flow; directory still lists same eligible doctor and full profile entry, filtering preserved on return; profile only parent discovery selected.
- Exact shared Mahsa portrait/name/title/areas/ID; no second doctor database; other doctor profile routes use their own actual data (do not hardcode Mahsa globally).
- Full-capacity and stopped scenarios cannot buy; published-but-unavailable no buy CTA; no order call from profile; stale eligibility rechecked downstream. Current version no mutation of prior subscriptions.
- Unverified, expired/unknown credentials never fabricate badge or expose private data; unpublished edits not visible; unavailable profile safely handled without data leak.
- Locked content reasons accurately reflect source, no unauthorized playback/network file access, expired/guest/subscription variants covered.
- 320/360/390/430 widths, text zoom, long names/rank/license/biography/areas, zero/one/many packages/content, missing/broken images, loading/retry/focus, nav safe-area and final content fully reachable.
- No Phase 2 intro video, waitlist, package comparison, ratings, discounts, recommendation ranking, clinical guarantee, schedule booking or direct checkout. No new design tokens unless shared existing equivalents missing.

## 14. Outstanding decisions, assumptions and minimal Design System additions

### Workbook open decisions [W/U]

| ID / sheet 10 row | Status and implication |
|---|---|
| OD-02 r3 | Pending refund policy; do not promise terms in preview; PKG-01 must show agreed terms before purchase. |
| OD-03 r4 | Pending under-18 policy; PAY-01/SAF-03 authoritative downstream, no profile inference. |
| OD-04 r5 | Pending drug-supervision policy; SAF-05 moved Phase2 in roadmap; do not advertise from catalog key alone. |
| OD-05 r6 | Pending doctor contracts/licenses; legal/public authorization not inferred from fictional credentials. |
| OD-06 r7 | Pending SLA/hours; 24 working hours is example/proposal only, actual doctor/package configuration and precedence unresolved. |
| OD-07 r8 | Pending reuse/rebuild audit; inspect existing application, do not assume implementation status. |
| OD-10 r11 | Pending release channels; platform test matrix downstream. |

### Further unresolved decisions (no fabricated OD IDs)

- Public direct-link behavior for unverified/unpublished/removed doctor; credential expiry/revocation, missing required data, actual public license fields. Conservative no unauthorized exposure; not new access policy.
- Acceptance limited/closed vs full, purchase availability signals and error/revalidation contract. Details-only links for published unavailable packages require owner/backend agreement; no purchase bypass.
- Working days/timezone/calendar holidays, overlapping doctor/package SLA and leave display wording; no invented response commitments.
- Optional profile information/empty content behavior, biography disclosure threshold, ordering of packages/content, content access reason mapping and locked-card interaction. No assumed popularity sort, unlock or payment route.
- Retain nested bottom nav [P], guest/auth/subscriber parent destination logic; real route registry/API contracts/version IDs/return state policy. Visual parent selection rule is not authorization.
- Independent doctor portrait master, package photography/content covers and font licensing/availability. Cropped reference is mock-only, not production credential/portrait. Raster logo/photo not authoritative; use provided original assets.
- Sample values in selected raster conflict with earlier illustrative fixture; this handoff deliberately uses consistent 30/60-day examples and visibly fictional license text. Owner approval of visual does not approve pricing, service entitlements or medical title as real.

### Necessary additions to existing Expressive Balance system [P]

No new palette, font scale, nav or separate design system. Reuse Home/DOC-01 tokens and semantic acceptance/verification styles. Add only reusable component variants: RTL back header, compact professional definition-list module, response availability module, biography disclosure, read-only expertise chips, package preview card, educational content card/lock reason. These are view components, not new product features. Locked badge reuses existing neutral/warning tokens; no brand green extension. Keep shared icon/portrait/curve primitives. Actual engineering may adapt names/geometry to existing shared code without altering approved composition or business rules.

**Completion boundary:** visual design approved and engineering handoff prepared; implementation and all AC/NFR validation remain future work. No frontend code generated. Do not proceed to Package Details, Doctor Referral, purchase flow or education player until owner requests next screen.
