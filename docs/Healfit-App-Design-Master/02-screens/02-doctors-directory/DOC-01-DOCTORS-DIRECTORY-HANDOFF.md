# Healfit — DOC-01 Doctors Directory | Engineering Design Handoff


> **Master v0.4.0 consolidation note:** Entire original handoff retained below; only asset paths are relocated and this note added. Original byte-exact source package is in `99-archive/v0.4.0-source-handoffs/`. Use [shared Design System](../../01-design-system/DESIGN-SYSTEM.md), [shared components](../../01-design-system/COMPONENTS.md), [navigation](../../01-design-system/NAVIGATION.md), [mock data crosswalk](../../05-engineering-handoff/MOCK-DATA.md) and [open decisions](../../00-project/OPEN-DECISIONS.md) as the consolidated index. Repeated historical token tables are provenance, not separate implementations. Workbook and owner-approved decisions govern; do not silently override unresolved conflicts. 


**Version:** Doctors Directory V3 / Handoff 1.0 · 2026-12-11  
**Status:** Visual reference selected by product owner. Required corrections below supersede screenshot defects. Functional acceptance has not been tested.  
**Scope:** Extend the existing Healfit patient application with DOC-01 only (Phase 1 / P0). No new application, no Home redesign, no implementation of DOC-02, DOC-03 or PKG-01 screens, no frontend code in this document.  
**Design language:** Expressive Balance, inherited from approved Home V5 final refinement.

## 1. Authority and visual references

![Selected Doctors Directory V3](reference.png)

![Approved Home foundation](../01-home/reference.png)

The selected directory raster is the generated file `a_vertical_mobile_app_ui_screenshot_in_persian_rt.png` (984 × 1599). The approved Home reference is `polished_healfit_persian_dashboard.png` (941 × 1672). Neither is a measured 390 × 844 design file. Use them for composition, not pixel tracing or UI backgrounds. Render all text, controls and statuses as real accessible elements. The original logo files are authoritative, not the generated header artwork.

Decision labels used below:

- **[W]** Workbook requirement or source statement.
- **[O]** Explicit owner decision (including selected visual and refinements).
- **[P]** Proposed implementation/UX specification, not a new business rule; use for mock/prototype unless superseded by owner or existing shared implementation.
- **[U]** Unresolved product/engineering decision; do not silently decide for production.

Precedence: workbook is authority for business rules; explicit owner-approved visual and navigation changes govern presentation; proposed values are handoff guidance. Resolve actual business conflicts with owner. Preserve feature IDs. Do not edit workbook or declare acceptance passed.

### 1.1 Selected composition and corrections [O]

Warm-white canvas; compact Home-style header and page title; search/filter row and quick chips; dark referral strip with crimson ribbon; equal doctor entries with organic portrait masks, verified-credential indicator, acceptance label and profile action; floating charcoal navigation. No featured or recommended doctor. Preserve all of these. Only Doctors and Packages is selected; central Home remains elevated but inactive (the raster incorrectly shows it crimson/selected). Remove duplicate logo/app mark; use compact official wordmark as on Home. Keep green semantic acceptance status. Avoid excessive red by optionally using a lighter profile button (proposal, see §5). At narrow widths reflow cards rather than shrink text or clip controls. Do not add a direct purchase action.

## 2. Workbook audit and source map [W]

Actual file read: `healfit Development Feature List & Roadmap .xlsx` (space before extension). Row references are Excel one-based physical rows. Reviewed Master Feature List, MVP, Development Roadmap, Acceptance Criteria, Open Decisions, Feature Details (including sub-features), Coverage Matrix, Edge Cases and Non-Functional Reqs. No fabricated AC or schema identifiers.

| Feature | Sheet 01 Master row | Sheet 02 MVP row / dev order | Documented dependencies (Master) | Scope here |
|---|---:|---|---|---|
| DOC-01 فهرست پزشکان | 18 | 35 / 290 | DOCM-01, DOCM-04 | implement directory only |
| DOC-02 پروفایل پزشک | 19 | 36 / 300 | DOCM-01, DOCM-02, PKG-04 | destination only |
| DOC-03 درخواست راهنمایی برای انتخاب پزشک | 14 | 71 / 750 | ADM-04, NTF-01 | destination only |
| DOCM-01 حساب و پروفایل پزشک | 128 | 24 / 210 | ADM-02 | public data source |
| DOCM-02 ثبت و تأیید مدارک پزشک | 129 | 25 / 220 | DOCM-01, PLT-05 | verification source |
| DOCM-04 ظرفیت و وضعیت پذیرش پزشک | 131 | 27 / 240 | DOCM-01 | acceptance/capacity source |
| PKG-01 نمایش پکیج‌ها و صفحه خرید | 35 | 37 / 310 | PKG-04, DOC-02 | downstream only |
| HOME-02 ساختار اپ و ناوبری | 106 | 11 / 75 | PLT-01 | reuse shell |
| PLT-04 فارسی، راست‌چین، تقویم شمسی، تومان و دسترس‌پذیری پایه | 153 | 5 / 20 | none listed | shared localization |

All nine above are P0 / Phase 1. DOCM-02 is a functional dependency of eligibility even though not explicitly listed in DOC-01's dependency cell. Sheet 06 row 5: Phase 1 release requires P0 Done with confirmed ACs, not visual approval. Sheet 02 reports implementation Unknown / development Backlog for these entries; this is workbook metadata, not a fresh code audit.

### 2.1 Rules and acceptance text

- **DOC-01**: «فهرست پزشکان منتشرشده با فیلتر تخصص/حوزه و نمایش وضعیت پذیرش.» Flow: card with image, name, title, areas, credential mark → filter → profile. «فقط پزشکان «منتشرشده» و دارای مدارک تأییدشده نمایش داده می‌شوند.» Master K18: «فیلتر تخصص درست کار می‌کند. پزشک منتشرنشده نمایش داده نمی‌شود. پزشک تکمیل‌ظرفیت برچسب «ظرفیت تکمیل» دارد و دکمه خرید ندارد.» Full-capacity profile access remains available [O], consistent with directory flow; no buying anywhere for this doctor.
- **DOCM-01**: admin creates account; public edits are published only after admin approval. New doctor appears after publication; unapproved edits do not become public (K128). Do not expose draft data or rely on client hiding to enforce publication.
- **DOCM-02**: admin verifies credentials; warning 30 days before expiry. No verified badge without verified credentials; prescribing qualification is recordable for SAF-05 (K129). Do not infer licensure, specialty or title from photograph; warning is operational, not a public badge. Expired/revoked credential transition rules are not specified here.
- **DOCM-04**: active-patient limit and acceptance states «باز، محدود، بسته»; reaching limit disables package purchases, 85% warning to admin; no new order at limit (K131). No numeric capacity UI [O]. Full capacity is not necessarily synonymous with closed acceptance; mapping of limited/closed is unresolved.
- **DOC-02**: profile includes verified credentials, accurate academic title, license, areas, bio, response hours, packages and content; published packages listed; purchase leads to PKG-01. K19: unverified doctor has no badge, profile fields/published packages appear. DOC-01 still excludes unverified doctors entirely. Do not expand directory with these profile details.
- **DOC-03**: user can submit referral without purchase; human expert proposes 1–2 doctor/package options; notification follows proposal. Referral states «ثبت‌شده، در بررسی، پیشنهاد ارسال شد، بسته‌شده». No immediate result, algorithmic matching, timing promise or new form here.
- **PKG-01** (K35): current package version and refund terms before purchase; non-purchasable package has no purchase button. **PKG-04** (row 23): drafts not shown; stop-sale immediately disables purchase; existing subscriptions continue. **PAY-01** (row 41): validates capacity, age, active same-area subscription at order creation. Do not derive purchase eligibility from an available badge.
- **HOME-02** (K106): correct destination per tab, useful empty copy, Persian network error + retry. Conditional label for user without subscription. **PLT-04** (K153): RTL, Persian display digits, Jalali dates and Toman where relevant, both Persian/English numeric input accepted, touch targets ≥44px; storage UTC and integer amounts. Directory has no date/money content by design.

Sheet 09 has no standalone numbered AC for DOC-01 or the other eight feature IDs listed above; their criteria are in Master K cells. Related numbered AC: `PAY-01-AC3` (09 row 35), «خرید از پزشک تکمیل‌ظرفیت یا پکیج متوقف ممکن نیست و پیام روشن نمایش داده می‌شود.» Status Not Tested. `PLT-02-AC2` (09 row 87) requires Persian offline status «آفلاین — آخرین به‌روزرسانی …»; Not Tested. `HOME-01-AC1` (09 row 93) applies to nine Home states, not proof of directory implementation. No invented DOC-01-AC1.

### 2.2 Sub-features, coverage and edge cases

Sheet 12 — Feature Details is the sub-feature source. No separate DOC-01 sub-feature was found. Row 37 `DOC-02.1` video introduction is Phase 2, excluded. Row 209 Doctor Configuration references DOCM-03/04/05 (response hours, capacity, team draft approvals); not new directory content. Rows 233–235 specify Home entry messages/actions (newcomer, free without doctor, waiting for referral); row 275 records `referral_requested` event for DOC-03, not banner click analytics. Do not create a new event contract from this row.

Sheet 13: `CV-024` row 27 (directory/profile), `CV-025` row 28 (publication), `CV-026` row 29 (credentials), `CV-027` row 30 (choose/referral), `CV-030` row 33 (capacity/stop acceptance), `CV-031` row 34 (waitlist deferred Phase 2), `CV-043` row 46 (package publication/capacity), `CV-021` row 24 (empty/loading/error), `CV-234` row 237 for localization/accessibility, `CV-242` row 245 (guest can see doctors/free content without mandatory signup), `CV-262` row 265 (doctor lifecycle; deactivate rather than delete). All cited coverage entries are Not Validated. Covered means defined, not implemented. Guest browsing is a source requirement; this screen visual depicts a signed-in non-subscriber. Guest shell/auth routing must be resolved without imposing mandatory registration simply to browse.

Sheet 15: `EC-06` row 9 physician departure — stop sales, resolve subscriptions, notify within 48h, revoke access on end date, preserve history; high risk / Not Tested. Do not implement exit workflow in directory; honor authoritative publication and availability, do not show stale available status after refresh. `EC-31` row 34 network outage — internal network, status banner, group extension after widespread outage (high / Not Tested). Use shared connectivity handling, not automatic changes to acceptance. `EC-32` row 35 second same-area package becomes next period; `EC-43` row 46 unpaid order expiry/reminder; downstream, not directory eligibility rules. No dedicated DOC-01 filter, portrait failure, or zero-results edge-case row found: UI treatments in §8 are proposals derived from HOME-02. Capacity race verification is derived from DOCM-04/PAY-01, not a fabricated EC ID.

Sheet 16 (quantitative goals proposed for Phase 0 confirmation; release gates Yes, Not Verified): NFR-01 row 4 initial PWA 3G <4s cold / <2s cached (first page target, not a measured DOC-01 SLA); NFR-06 row 9 compressed images/weak connection; NFR-09 row 12 RTL, Persian digits, Jalali, Toman; NFR-10 row 13 WCAG 2.1 AA baseline, 44px targets, screen-reader labels and font enlargement; NFR-12 row 15 Android 8+, Safari iOS PWA; desktop browsers listed for panel. No external fonts/images dependency required by screen.

Sheet 10: OD-05 row 6 doctor contracts/licenses Pending (Phase 0); OD-06 row 7 proposed referral SLA one working day and other SLA values Pending; DOC-03 references OD-15, but OD-15 row 16 actually concerns Tracker date format, Pending. Do not silently correct workbook reference or promise a response time. OD-13 row 14 doctor-change policy Pending, not directory action. OD-10 row 11 distribution channels Pending, relevant to platform test matrix only. See §12 for product gaps not assigned fabricated OD IDs.

## 3. Shared Expressive Balance tokens [P, inherited from Home handoff]

Use existing shared tokens and components in the codebase; values below are the approved Home handoff proposals, not a separate design system. Where actual shared values differ, reconcile with existing Home implementation before changing global tokens. All dimensions in CSS pixels.

| Token | HEX | Use |
|---|---|---|
| brand.crimson | #D71935 | ribbon, decorative/selected accent |
| brand.action | #BE1230 | primary/profile action if filled, selected discovery tab |
| brand.actionPressed | #A60F29 | pressed filled action |
| brand.burgundy | #680B23 | soft-surface accent text, deep ribbon |
| brand.darkRed | #8C122C | status/strong outline, focus |
| bg.canvas | #FAF8F7 | main backdrop |
| bg.surface | #FFFFFF | card, search, sheet |
| bg.softRed | #FCE8EB | selected/verified soft surfaces |
| bg.softRedPressed | #F6D5DC | pressed secondary |
| bg.charcoal | #202024 | referral banner |
| bg.nav | #19191C | shared bottom navigation |
| text.primary | #151515 | headings and names |
| text.secondary | #59555A | secondary text |
| text.onDark | #FFFFFF | dark surfaces |
| text.onDarkMuted | #D1CDD0 | muted on dark |
| border.light | #E6E0E0 | dividers, not sole input boundary |
| border.dark | #57545B | dark boundaries |
| focus.light | #8C122C | keyboard focus |
| focus.dark | #FFD4DC | keyboard focus on dark |
| state.warningText / Surface | #754600 / #FFF2DB | shared warnings |
| state.errorText / Surface | #9E1730 / #FCE8EB | shared errors |
| state.disabledText | #666268 | muted unavailable |

**Minimal semantic extension [P]:** `state.acceptingText` #185B32 and `state.acceptingSurface` #E4F0E4; `state.fullText` #4C474C and `state.fullSurface` #EEE9E6. Reuse any existing equivalent semantic tokens instead of defining duplicates. Green is only semantic acceptance, not new brand color. Full capacity gray is informative, not disabled profile access. Verification uses burgundy on soft red and check icon, not green availability. Proposed stronger control border #93858A if shared token lacks sufficient contrast. All text contrasts tested at implementation, not inferred from screenshot.

**Typography:** existing local Vazirmatn, fallback Tahoma/system sans; no font binary supplied. Root fa-IR / RTL, no artificial tracking, proper joining and ZWNJ. Do not use raster-generated Persian lettering. Inherit Home typography and role weights; use the following mapping, not a new font scale.

| Role | Size / line-height | Weight |
|---|---|---|
| Page title (Home greeting role) | 24 / 36 | 700 |
| Section / sheet heading | 18 / 28 | 700 |
| Doctor name | 15 / 24 (16 / 24 optional at 400+) | 600–700 |
| Search / main body / filter labels | 14 / 22 | 400–500 |
| Profile / referral CTA | 15 / 24 | 700 (compact CTA 14 / 22, 600 if needed) |
| Specialty / expertise | 12 / 20 | 400–500 |
| Credential / acceptance label | 12 / 20 | 600 |
| Hint / error | 13 / 22 | 400 |
| Nav | 11 / 16 | 500, current 700 |

**Spacing:** 4, 8, 12, 16, 20, 24, 32, 40, 48. Page pad16 at 390; section gap12; card pad12–16; inline8; tight4. Radii: cards24, referral20 or 24, search16 or pill, filter chips999, buttons16 or pill, status999, nav26, small badge8. Matte surfaces; 1px subtle border on doctor cards; optional existing light shadow 0px 2px 10px rgba(21,21,21,0.04); shared nav shadow 0px 4px 16px rgba(21,21,21,0.12). No glossy gradients or individually promoted card.

## 4. Component hierarchy and target layout

Reuse AppShell, existing Home header/wordmark and notification button, shared PageTitle/greeting typography, controls, status primitives and SignatureBottomNavigation. Names here describe roles, not required source file/class names. Inspect actual repository before creating components.

- AppShell (shared)
  - AppHeader (shared): OfficialWordmark, NotificationButton
  - MainScrollRegion (shared)
    - PageTitle
    - ConnectionStatus (conditional, shared)
    - DiscoveryControls
      - DoctorSearchField
      - FilterButton
      - SpecialtyFilterChips (horizontal logical RTL scroll)
      - AppliedFilterIndicators / ClearFilters (conditional)
    - DoctorReferralBanner
    - DoctorDirectory (list or technical state)
      - DoctorCard (same visual weight for each doctor)
        - DoctorPortrait (decorative for adjacent name)
        - DoctorIdentity (name, professional title, areas)
        - CredentialVerificationIndicator
        - DoctorAcceptanceStatus
        - ProfileButton
      - LoadingSkeleton / EmptyState / ErrorState (conditional)
  - SignatureBottomNavigation (shared)
  - DoctorFilterSheet (modal, conditional; shared sheet foundation if present)

Target at 390 × 844 (no OS insets, dynamic heights). Main usable width 358. Do not force all three entries above fold. Page scrolls, nav stays available.

| Component | Target geometry | Notes |
|---|---|---|
| AppHeader | x16, y12, w358, h44 | Home wordmark ~104 × 43 at right; bell 44 × 44 left |
| PageTitle | x16, y64, w358, min-h36 | right aligned; optional 3 × 24 crimson accent with 8 gap |
| Search + Filter row | x16, y112, w358, h44–48 | search right flex, filter left ~96–104, gap8 |
| Quick filters | y168 approx, h44 | horizontal scroll, 8 gap, no page overflow |
| Applied filters | conditional, min-h44 | clear action and chips wrap/scroll, no empty spacer |
| Referral banner | y224 approx, w358, min-h56 | pad12, full row action |
| Doctor directory | y292 approx, w358 | 12 gap between entries |
| DoctorCard | w358, min-h156 (typical 156–180) | pad12, content-driven height; equal treatment |
| Portrait | 88 × 96 at 390 | right side; can shrink or stack at narrow width |
| ProfileButton | min-h44, w auto/full remaining | always readable; no forced narrow fixed column |
| Bottom navigation | x8, w374, base h64, bottom 12 + safe inset | center Home 56px, raised 8px; same as Home |

Positions after title approximate; actual heights depend on text wrapping, chips and sheet state. Use at least nav base height + protrusion + bottom offset + bottom safe area + 16px bottom padding (about 100px + inset at reference); recompute when nav grows. Never cover final card. No fake OS status bar or fixed screenshot-like absolute layout.

## 5. Component-by-component specifications

All copy shown is exact intended Persian UI copy; sample doctor names/titles/areas are fictional, not claims. Labels not quoted in workbook are [P] except owner-approved copy noted. Icons refer to existing shared outline set (e.g. Lucide if used already); do not add a second library.

| Component / ID | Purpose and layout | Dimensions / style / icon | Data, exact copy, interaction and accessibility |
|---|---|---|---|
| AppHeader — HOME-02, PLT-04, NTF-01 | Shared logo right, notification left | Home 44 row, wordmark 104 × 43 contain, bell 20–24, hit44; canvas | Official wordmark includes tagline; no separate app icon. Bell accessible «اعلان‌ها»; dot only if actual/mock notification unread, not decorative. Opens existing notification destination, not a new screen here. Logo noninteractive unless shared behavior already defined. |
| PageTitle — DOC-01, PLT-04 | Visible h1, RTL | 24/36 700, primary text, optional crimson accent decorative | «پزشکان و پکیج‌ها». No subtitle, promotional waves or duplicated branding. |
| DoctorSearchField — DOC-01 [P] | Search query input, logical right | h44–48, pad12, radius16/pill; surface, readable control outline; Search 20, clear X hit44 when populated | Placeholder «جست‌وجوی پزشک»; accessible label «جست‌وجوی پزشک» independent of placeholder. Free-text query, keyboard search/clear; no microphone, no invented server query API. See §7. |
| FilterButton — DOC-01 [P] | Open advanced filtering | h44–48, min-w96 at 390, pad12, radius999, blush/burgundy, SlidersHorizontal 20 | «فیلترها»; accessible expanded/dialog trigger, visible count only if known applied count (Persian digits). Focus restored on close. |
| SpecialtyFilterChips — DOC-01 | Quick specialty choices [P control] | 44 hit height, pad12, gap8, pill; active action/white or softRed/burgundy + check; inactive surface/border | «همه تخصص‌ها»، «تغذیه بالینی»، «تغذیه ورزشی» (sample taxonomy). Use same applied filter source as sheet; expose selected via pressed/radio semantics appropriate to approved selection model. No conflicting filters. RTL scroll; keyboard reach all. |
| DoctorFilterSheet — DOC-01 [P] | Specialty and area selection | modal bottom sheet, radius24 top, surface; pad16, h auto with internal scroll max ~85% available viewport, sticky action area + safe inset; Close 20 hit44 | «فیلتر پزشکان»، «تخصص»، «حوزه تخصصی»، «پاک کردن همه»، «اعمال فیلترها»، «بستن». Draft selections until apply; see §7. Label controls, focus management, Esc/back. |
| DoctorReferralBanner — DOC-03 | Compact secondary discovery path | min-h56, pad12, radius20, charcoal; ribbon clipped left; white 14–15/22–24 600–700; Headset 20 and ChevronLeft 20 | Exact «برای انتخاب پزشک کمک می‌خواهم». Entire row single link, route to referral entry; accessible label same. No instant/AI match or response-time promise. |
| DoctorDirectory — DOC-01, HOME-02 | Semantic list of eligible doctors | gap12, width100%; no ranking, all items same weight | render authoritative eligible results; optional count «۳ پزشک» only if count known [P]; not required in selected screenshot. Keep filters/referral usable for empty results. |
| DoctorCard — DOC-01 | Compare peers; article/list item | w100%, min-h156, pad12, radius24, border.light, white, no heavy shadows. RTL right portrait + flexible text; left status/action region at roomy widths or second row | All cards show same fields; only status changes. Stable doctor ID. Card not second nested click target if ProfileButton is link; no ratings, prices, capacity count or purchase. |
| DoctorPortrait — DOC-01 | Recognize doctor | 88×96 at 390, 68×76 at 320, max100×108 at 430; object-fit cover with organic mask; soft red backing | Actual approved public photo; adjacent text names doctor, empty alt for redundant portrait (or meaningful alt if photo separately informative). On image failure neutral silhouette placeholder, not a random different doctor. No clickable photo needed. |
| DoctorIdentity — DOC-01, DOCM-01, DOC-02 | Name, exact title, expertise | name15/24 600–700; title and areas12/20 400, secondary; align right, gap4; use comma «،» or subdued separator | Published display name, approved title, taxonomy labels. Do not prepend «دکتر» if not in approved name/title; never invent credential. Wrap all essential fields. Areas text, not separate interactive chips. |
| CredentialVerificationIndicator — DOCM-02, DOC-01 | Show actual verified status | pill h24–28, pad8, 12/20 600, softRed/burgundy; CheckCircle 14–16 | «مدارک تأییدشده». Only when authoritative credential status verified; not a tooltip-only mark. Noninteractive, no false badge. If unverified or unknown exclude from eligible list; see §6. |
| DoctorAcceptanceStatus — DOCM-04, DOC-01 | Distinguish acceptance from credentials | pill h24–28, pad8, 12/20 600; accepting green token, full neutral token; dot 6–8 decorative | «پذیرش فعال» / «ظرفیت تکمیل». Text carries meaning; no numeric counter or red-green only. Other acceptance mappings unresolved. |
| ProfileButton — DOC-02, DOC-01 | Open doctor's profile | h44 min, radius16/pill, 14–15/22–24 600–700, ChevronLeft 16–20 | «مشاهده پروفایل». Link accessible name includes doctor's name, e.g. «مشاهده پروفایل دکتر مهسا رضایی». Same enabled action for full capacity. Screenshot filled red; suggested lighter softRed/burgundy or outlined action for all cards [P], validate with owner; not a business difference. Never label this «خرید». |
| BottomNavigation — HOME-02 | Shared physical navigation | See §9; no independent new styling | Exactly five destinations; route-derived current marker; no fabricated unread badges. |

**Card internal layout [P]:** reference has right photo, middle info, left two stacked status pills + action. At 390, do not squeeze all into rigid three columns: use a right photo column (~88px), flexible identity column (~234px), and a lower row spanning the card for status chips and profile link if the three-column arrangement cannot maintain legibility. In 400–430 widths, use three zones only if full labels fit at minimum sizes. Keep image/identity aligned top, status/action below or to logical left, same consistent treatment for all. This is a responsive interpretation, not a visual redesign. Allow card growth; no line-clamp of name, title or required expertise. If exceptionally long lists need disclosure, owner approval required; default wrap all labels.

## 6. Data, domain eligibility and fictional fixtures

Required rendering information (conceptual fields only, not a proposed production API or database schema). Public directory service must enforce visibility, returning only approved public data; frontend must not be sole enforcement. No raw license documents, draft fields, admin warnings, internal counts, patient data or sensitive credential metadata in public payload.

| Information | Source and reason | Mock representation [P] |
|---|---|---|
| Doctor identifier | DOCM-01 account/profile; needed stable list key and DOC-02 route; exact format unspecified | opaque string `demo-doctor-01` |
| Full display name | DOC-01 flow, DOCM-01 | `displayName` string |
| Public photograph | DOC-01 flow / DOC-02 public data | `portraitAsset` reference, optional fallback |
| Professional title | DOC-01 and DOC-02 accurate approved title | `professionalTitle` string |
| Specialty | DOCM-01, DOC-01 filter | `specialty` sample key/label or list if actual model supports; cardinality unknown |
| Areas of expertise | DOCM-01, DOC-01 filter | `expertiseAreas` list of mock labels/keys |
| Credential verification | DOC-01, DOCM-02 | `credentialsVerified` boolean in fixtures only, unknown test separately |
| Publication state | DOCM-01 | `isPublished` mock boolean; no assumed production enum |
| Acceptance status | DOCM-04 | mock raw open/limited/closed concept labels «باز/محدود/بسته» |
| Full capacity | DOCM-04 | `isAtCapacity` mock boolean; no numerical capacity shown or computed in browser |

Eligibility [W]: published AND verified. Unknown/missing flag is not affirmative verification/publication; never fabricate verification (conservative proposed handling: omit malformed/unconfirmed entry and use local error or refresh as appropriate). In production use authorized public service, avoid leaking unpublished/unverified payloads even if hidden in DOM. Capacity full does not exclude a valid published, verified doctor. Directory always offers profile only; downstream purchase must be checked authoritatively and race-safe at transaction time. An open badge does not guarantee ability to buy. No client-side calculations of patient limit. Backend contract for capacity vs acceptance state conflicts, closed/limited labels, credential expiry/revocation and publication refresh is [U]. Do not map all closed doctors to full capacity.

### 6.1 Populated main fixture

All three doctors and qualifications are fictional visual placeholders, not actual professionals or verified credentials. Only the mock dataset treats them as published/verified; never ship fixtures as real directory entries.

| ID | Display name | Professional title | Specialty (example) | Expertise examples | Published / verified | Acceptance / capacity |
|---|---|---|---|---|---|---|
| demo-doctor-01 | دکتر مهسا رضایی | متخصص تغذیه بالینی | تغذیه بالینی | کاهش وزن، دیابت | yes / yes | باز / not full → پذیرش فعال |
| demo-doctor-02 | دکتر آرمان صادقی | متخصص تغذیه ورزشی | تغذیه ورزشی | تغذیه ورزشکاران، عضله‌سازی | yes / yes | باز / not full → پذیرش فعال |
| demo-doctor-03 | دکتر نازنین شریفی | متخصص تغذیه | تغذیه | تغذیه زنان، سلامت متابولیک | yes / yes | بسته (fixture only) / full → ظرفیت تکمیل |

All specialties/areas above are fictional taxonomy examples; no medical claims. Initial query empty, all specialties, no areas selected; all three rows appear. Additional fixtures: unpublished + verified (hidden); published + unverified (hidden); unpublished + unverified (hidden); missing status (not trusted); a long name/title/5+ areas, missing/broken portrait; a full-only filtered result; no match; eligible list empty; loading; failure then retry succeeds; stale fetch response; changed publication/verification/availability after refresh. Use a shared non-subscriber app-shell fixture; subscriber/guest variants only for integration tests. No production-visible fixture toggles.

## 7. Search and filters — behavior specification

Documented [W]: filter by specialty and area of expertise, results correctly reflect filters. Search, chips, filter sheet, clear actions and applied indicators are owner-selected UX improvements [O/P], not independent new business features. Search production scope and taxonomy remain unconfirmed. Keep a single source of applied filter/query state; no conflicting chip and sheet selection.

- Search [P]: trim surrounding whitespace, support Persian typing and keyboard search. Match name (and optionally approved public specialty/title/area text if owner approves); no transliteration, clinical inference, ranking, fuzzy algorithm or production query semantics assumed. In small mock use deterministic literal match and normalize common Arabic/Persian ي/ی and ك/ک for search only (do not change displayed names). Optional ~250ms debounce for remote requests, respect IME composition; ignore stale results, retain active query on retry. Clear icon resets query only. Search behavior must not filter out eligible full-capacity doctors simply because full.
- Quick chips [P]: tap «همه تخصص‌ها» clears specialty selection only; a sample specialty chip updates applied specialty immediately and refreshes results. Area and query remain unless explicitly cleared. For mock choose a single specialty plus a single area at a time; this is a fixture convention for exercising controls, not production taxonomy or cardinality. Combined filters must use an agreed domain adapter; no fixed AND/OR rule for multiple selections without owner approval. For unapproved combinations, use explicit precomputed result fixtures or test each axis independently; do not silently pick a production semantic.
- FilterButton opens sheet initialized from currently applied criteria. Changes are draft until apply. Dismiss/back cancels uncommitted changes. Apply updates applied criteria, syncs quick chips, refreshes results once. Clear all in sheet clears draft specialty/area; apply commits. Query clearing is separate unless a global «پاک کردن فیلترها» reset is explicitly defined; proposed no-results reset clears both specialty/area while query remains, with separate «پاک کردن جست‌وجو» and optional «نمایش همه پزشکان» reset both. Do not present unclear behavior. Show applied area indicators when not visible in chips, with remove affordance (44px hit), plus «پاک کردن فیلترها» when filters active. Count, if implemented, counts actual applied values, not draft or inferred results. If result count unknown omit it.
- Results retain source ordering; no recommendation or personal ranking. Sorting, paging, infinite scrolling and server/client split are unresolved; use a simple mock list with vertical scroll, do not assume production dataset size. No forced signup to browse (CV-242). Filter state should persist on return from profile/referral within same session if router supports it [P]; clear/retain on account change according to shared state policy, never expose another user's private state.

### 7.1 Bottom-sheet wireframe [P, not selected-image content]

This is wireframe-level proposal only. No new high-fidelity design or feature implementation. On 390w, sheet spans available mobile width, top corners radius24, max height ~85% of current visual viewport, internal scroll. Backdrop dark translucent, no blur. Real modal with title and close button, not drag-only.

```text
╭────────────────────────────────────╮
│      فیلتر پزشکان           [بستن] │
│                                    │
│                              تخصص │
│  [همه تخصص‌ها] [تغذیه بالینی]      │
│  [تغذیه ورزشی] [تغذیه]             │
│                                    │
│                        حوزه تخصصی │
│  [همه حوزه‌ها] [کاهش وزن] [دیابت]  │
│  [سلامت متابولیک] [تغذیه زنان]      │
│                                    │
│ [پاک کردن همه]  [اعمال فیلترها]    │
╰────────────────────────────────────╯
```

Diagram reading order is logical RTL (not a pixel drawing). Group labels 15/24 600, controls min44 with visible selected check/outline, gap8; groups gap16. Header title18/28; footer clear as lower-emphasis and apply brand.action, h48; stack actions at 320 or enlarged fonts if required. No capacity filter, sort, price filter or multi-select semantics introduced. Use accessible group legends, correct radio vs checkbox only after selection model confirmed, modal accessible name, focus trap and return, Esc/back dismiss; allow scrolling with keyboard open and safe insets. Taxonomy, single/multi selection, AND/OR, search scope, global-clear behavior and sheet layout require owner/product confirmation before production. Main design is approved; this secondary state is not independently visually approved.

## 8. Required states and error handling

Keep business status separate from transport/UI status. Never equate an unsuccessful fetch with no doctors, or a full-capacity doctor with an inaccessible profile. Unless global shell itself is unavailable, maintain the same header and bottom navigation throughout. These state treatments are implementation proposals consistent with HOME-02; only populated view was selected visually.

| State | Visible content and behavior | Persian copy / action | Data or verification |
|---|---|---|---|
| Populated directory | Controls, referral, eligible list; no featured ordering | Standard copy in §5 | 3 eligible fictional doctors |
| Available doctor (business) | Verified badge, green acceptance, enabled profile | «پذیرش فعال» / «مشاهده پروفایل» | verified + published, authoritative open and not full fixture |
| Full capacity (business) | Same card and profile access, gray capacity pill; no buy/waitlist | «ظرفیت تکمیل» / «مشاهده پروفایل» | verified + published, authoritative full status |
| Filtered results | Applied filters, remaining matching entries; preserve full doctors if matching | «پاک کردن فیلترها» when filters active | independent filter fixtures / confirmed combination semantics |
| No matches | No stale cards; controls, applied indicators, referral remain; compact inline empty message, not network error | «پزشکی با این فیلترها پیدا نشد.» / «پاک کردن فیلترها»; for query-only «پزشکی با این جست‌وجو پیدا نشد.» / «پاک کردن جست‌وجو»; combined optional «نمایش همه پزشکان» | successful request, zero matches with criteria |
| Empty directory | Successful unfiltered zero eligible doctors; neutral message, referral remains available if destination enabled | «در حال حاضر پزشکی برای نمایش وجود ندارد.» / «برای انتخاب پزشک کمک می‌خواهم» (existing banner only; do not duplicate) | successful unfiltered zero |
| Initial loading | Retain shell; static skeleton 2–3 cards with portrait/text slots; no fake credentials/status; prevent duplicate requests | Screen-reader status «در حال دریافت فهرست پزشکان…» | pending response |
| Refresh/filter loading | Keep controls and show a small loading state near list; either replace prior list with skeleton or clearly label old data as updating, never label stale results as new | «در حال به‌روزرسانی فهرست…» | request generation, latest only |
| Network error | Show Persian inline error, retry, retain query/filters, shell; no false empty result | «دریافت فهرست پزشکان انجام نشد. دوباره تلاش کنید.» / «تلاش مجدد» | rejected fetch / transport failure |
| Retry pending / success | Same query/filters, one request; busy feedback then replace with authoritative data | «در حال تلاش مجدد…»; on success restore list; on failure error with retry | failure then success fixture |
| Offline | Shared offline banner, no new directory offline-cache promise; cached listing only if existing policy explicitly permits, clearly dated/stale; don't guarantee current acceptance | «آفلاین — آخرین به‌روزرسانی …» when last update known; else «آفلاین» + retry | PLT-02-AC2; directory caching not mandated |
| Image unavailable | Maintain card layout; neutral silhouette / initials only, no false image of another doctor | no intrusive error; adjacent name preserved | missing/broken image |
| Removed doctor / changed eligibility after navigation | On next refresh remove no-longer eligible doctor; if profile route returns unavailable, respect destination's error handling and return to current list | proposed shared message «این پزشک در حال حاضر در دسترس نیست.» | publication/verification state change; no new lifecycle rule |

Use polite live region for loading/results/error changes and status changes; avoid announcing every keystroke. Do not trap focus on retry. Do not simulate acceptance changes, referral submissions, success toasts or purchases. For restricted/unauthorized errors respect shared auth handling, not generic empty state; guest directory browsing remains a documented requirement (CV-242), exact guest shell unresolved. No offline signup/purchase behavior is defined here.

## 9. Navigation and user flow [O/W]

Semantic destinations only; no fixed URL/API contract has been provided. Inspect existing router, navigation identifiers and authentication policy. Preserve approved Home shell. All destinations except directory are integration boundaries, not instructions to design or implement those screens now.

| Entry | Action | Destination / behavior |
|---|---|---|
| Home newcomer/free user | existing doctor discovery CTA | DOC-01 directory, selects rightmost nav destination |
| Home / other screen | bottom «پزشکان و پکیج‌ها» | DOC-01, retain application shell |
| Directory | «مشاهده پروفایل» | DOC-02 with opaque doctor ID; full capacity allowed |
| Doctor Profile (future) | published package access | PKG-01 Package Details; buying gated by authoritative eligibility |
| Directory | «برای انتخاب پزشک کمک می‌خواهم» | DOC-03 referral entry; no form or submission in DOC-01 |
| Shared bell | «اعلان‌ها» | existing notification destination, NTF-01 |
| Back | existing shared router/back | restore directory query, filters and scroll if practical [P]; preserve deep-link behavior if supported |

If destination does not yet exist, use existing routing conventions and explicit mock/test boundary; don't invent a fake profile, package screen, referral form or checkout. A temporary route contract or development-only stub must be recorded as unimplemented; do not claim end-to-end AC passed. Do not add a separate packages tab or category switcher inside this page (not approved).

### 9.1 Signature Bottom Navigation — exact shared order

Reference state: signed-in user without active subscription. Physical order right-to-left (owner explicit override of workbook's original order, same destinations):

| Physical slot | Persian label | Shared icon | State on DOC-01 |
|---|---|---|---|
| 1 right | پزشکان و پکیج‌ها | same care/discovery icon mapping as Home shell; HeartPulse if existing | selected |
| 2 | پیام‌ها | MessageCircle | inactive |
| 3 center | خانه | House outline | inactive, elevated |
| 4 | آموزش | BookOpen | inactive |
| 5 left | حساب من | UserRound | inactive |

When applicable, replace rightmost with «مراقبت من» for subscribed user according to shared HOME-02 resolver. Do not decide pending, suspended, expired or historical access from this screen. The owner specified non-active user for this design; exact eligibility of intermediate subscription states remains unresolved from Home handoff. Preserve historical access policies. If an active subscriber opens a directory deep link, resolve selection and navigation using agreed shared routing rules, not a local override.

Reuse Home geometry: base charcoal #19191C, radius26, x8/w374 at 390, height64 (may grow to 76 when label wraps), bottom12 + safe inset; 5 equal logical slots. Central 56×56 raised 8px; same silhouette when inactive, charcoal raised surface, subtle crimson border/accent, white outline house; no filled crimson selection, no FAB/add behavior. **Only slot 1 selected** using shared current indicator (crimson surface #BE1230 with white icon/label or existing shared equivalent). In screenshot both Home and directory look active; required correction. Each item ≥44×44, icon22 and label11/16, active weight700; long label wraps to 2–3 lines, no truncation. Semantic nav links with current-page indication, not arbitrary ARIA tabs. No duplicated unread count/dot on nav; notification unread belongs to header. Respect bottom inset, recompute scroll reserve when nav grows; no overlay on cards or sheet actions.

## 10. Responsive behavior, accessibility and motion

| Width | Layout specification [P] |
|---|---|
| 320–359 | Outer12, gaps8–12; search/filter flexible, stack if needed at larger font sizes. Portrait68×76; identity wraps, statuses below identity or in full-width wrap row; profile full width when necessary. Nav inset4–6, height76–88 as needed, Home52, 5 slots ~60px, right label 2–3 lines. No horizontal overflow outside chip row. |
| 360–399 | Reference pad16, portrait88×96, nav Home56, base64–76; flexible two-column card + lower row, not fixed 3 columns. |
| 400–430 | Pad16–20, portrait max100×108, optional three-zone layout if exact labels fit; nav Home56–60 (same shared behavior), don't upscale headings proportionally. |
| Larger text / 200% zoom | Allow stacked doctor layout and increased card height, wraps for all content, vertically scrollable sheet, no clipping. If shared nav requires more height, increase reserve; maintain equal slots and central Home position. |

- Language/direction: root fa-IR / RTL, logical start/end padding, physical right-to-left nav order, leftward chevrons for forward detail entry. Do not manually reverse text or mixed IDs. Display Persian digits; keep IDs stable and isolate Latin tokens when needed. Use real font; no Persian character spacing or faux bold that breaks joins.
- WCAG 2.1 AA baseline (NFR-10): target ≥4.5:1 normal text, ≥3:1 large text and meaningful control/icon boundaries; check composited colors incl. opacity/pressed/disabled/status. Green status always paired with text, verified indicator with text + check, full status text + neutral visual. Do not rely on color. Profile remains high contrast even for full doctors. Focus visible against both surfaces.
- Targets ≥44×44 for bell, filter, chip controls, search clear, profile, referral, nav, sheet close/apply/remove. Noninteractive status pills may be smaller. No nested interactive links, no clickable empty areas. Native input semantics, programmatic label, semantic list, heading hierarchy, accessible name per doctor profile link; image alt policy in §5.
- Keyboard: logical RTL reading/tab order, controls reachable without dragging, sheet traps focus and returns it, Esc/back closes; touch and keyboard filtering same behavior. On filter results update announce count if known or concise result message; don't move focus to first card automatically. Loading/refresh live announcements should be restrained.
- Safe areas: shared AppShell owns top/bottom insets; scroll region reserves nav height + protrusion + bottom offset + inset +16. Use current visual viewport for sheet/keyboard, ensure input/actions visible. Don't double apply insets or duplicate fixed nav. Scroll full page independently of horizontal chips. No hard-coded 844px document height.
- Motion proposal: 100–120ms press feedback; 160–200ms shared nav selection transition; sheet ~200ms ease-out if existing primitive allows; static skeleton or subtle pulse, not infinite decorative motion. Reduced motion disables translation/scaling/shimmer and updates state instantly. No parallax or animated clinical/status badge.
- Performance: compress locally hosted responsive portrait assets (WebP preferred), explicit aspect ratio to avoid layout shift, defer offscreen images if supported; first visible images not blocked by external services. Test simulated 3G and low-end device, Android 8+ / iOS Safari PWA as applicable. NFR-01 targets are proposed first-PWA-page targets, not claims about measured directory performance.

## 11. Asset handoff

| Asset / file | Role and use | Status |
|---|---|---|
| `../../03-assets/brand/healfit-logo.webp` | Original transparent 1942×809 wordmark including Life in Balance; contain, preserve ratio, warm-white background | copied original, unmodified |
| `../../03-assets/brand/apple-icon.webp` | Original 180×180 app icon; identity/install surfaces, not repeated in header | copied original, unmodified |
| `reference.png` | Approved visual reference (984×1599), not app UI image | supplied |
| `../01-home/reference.png` | Shared visual reference (941×1672), not app UI image | supplied |
| `../../03-assets/doctors/portrait-mahsa-reference.jpg`, `portrait-arman-reference.jpg`, `portrait-nazanin-reference.jpg` | Cropped fictional photographic regions from approved raster; reference or temporary mock-only imagery | supplied; organic edge/background partly baked in; not clean production portrait masters |
| standalone approved fictional placeholder portraits | Prefer independent clean portrait photographs, ~400×400 or larger, consistent lighting and background, licensed/approved | not supplied; source separately before final visual implementation; neutral placeholder acceptable in mock until supplied |
| portrait organic mask | CSS border-radius/clip-path or normalized SVG clip path; mirror consistently | implement as vector/layout, no bitmap needed |
| referral crimson curve | shared Home-inspired decorative SVG/CSS shape, clipped within charcoal strip | implement as vector; do not trace logo |
| icons | existing shared outline set: Bell, Search, X, SlidersHorizontal, Headset, ChevronLeft, CheckCircle, House, MessageCircle, BookOpen, UserRound, existing care/discovery icon; optional neutral user silhouette | use existing icon library, not separate assets |
| Vazirmatn font | shared local font (licensed) | not supplied here; reuse existing font, no external dependency |

**Mask guidance:** use same silhouette on all doctor cards, not distinct masks suggesting rank. Portrait boundary with rounded top-right/bottom-left and gentle asymmetric S-like sweep toward lower inner edge; aim for soft shape (roughly 88×96 at reference), keep face centered and unobstructed. Use object-fit cover; adjust focal point only to preserve face, not to change importance. Soft blush accent behind portrait may extend 4–8px within reserved image region, never over name/status/action. At narrow widths simplify curves to avoid lost faces. If using supplied cropped references, do not double mask/crop face; use clean replacement images for real implementation. Never display full screenshot or crop text/status/actions from it.

**Referral curve:** matte charcoal surface; leftmost ~28–35% clipped crimson/burgundy ribbon sweeps from lower left to upper inner edge, width ~12–20px, restrained opacity; keep text on solid charcoal, arrow clear. Decorative shapes and redundant icons hidden from assistive technology. No decorative header waves, extra emblem, generated logo or photo-based controls. Production directory photographs must be actual approved public doctor photos, not AI fictional placeholders representing real doctors.

## 12. Outstanding decisions and implementation risks

These are not new workbook OD IDs. Resolve with owner or existing domain contract, not arbitrary UI rules.

| Topic | What is unresolved / action required |
|---|---|
| Taxonomy | Actual specialty/area vocabulary, cardinality, taxonomy IDs and localization; fictional fixtures only. |
| Filter semantics | Multiple specialty/area selections, AND/OR within/across axes, matching behavior; single-axis mock demonstration only until confirmed. |
| Search | Whether production search is included now, searchable fields, exact matching, normalization/debounce and API support; owner selected visual search, not full search contract. |
| Sheet UX | Wireframe, clear semantics, apply/dismiss, applied indicators/count, back restoration proposed; approve before production. |
| Ordering and scale | Default order, pagination, list count, cache/freshness strategy not specified; no ranking. |
| Acceptance states | DOCM-04 open/limited/closed vs at-capacity; public labels and purchase gating for limited/closed; distinguish full from closed. |
| Credential lifecycle | Expiry, revocation, unpublication timing, invalidation of cached profile/list; authoritative backend and admin approval required; OD-05 Pending. |
| Referral | OD-06 SLA Pending; DOC-03 references unrelated OD-15. No response-time claim. Guest referral authentication and in-progress referral entry routing not specified. |
| Guest shell and subscription | CV-242 allows guest browse; resolve guest header/nav and login gates, active/pending/suspended/expired rightmost tab mapping, subscriber directory deep links. |
| Route/API | Real paths, identifiers, DTOs, error handling, cache updates, destination readiness; inspect repository/contracts. Don't invent endpoints. |
| Visual optional refinements | lighter profile button, exact mask, card wrapping and filter sheet are proposed, not separately selected imagery; preserve shared tokens. |
| Assets | standalone clean portrait images missing, font file not supplied; approved reference has incorrect Home active styling and generated logo, both corrected in spec. |
| Testing | Functional/visual/device/accessibility acceptance not run; all cited AC/NFR/coverage statuses remain as source. |

## 13. Requirements traceability and verification plan

All rows below are **not tested / not verified** in this design handoff. Source references are exact workbook IDs or row coordinates; proposed tests are not newly numbered workbook ACs. UI mock checks cannot prove backend publication, credential, or purchase enforcement.

| Feature ID | Requirement | Workbook source | Component | State | Expected interaction | Verification method | Outstanding issue |
|---|---|---|---|---|---|---|---|
| DOC-01 | Public cards show photo/name/title/areas/verification | 01 F18/I18; 02 row35 | Directory/Card/Identity/Portrait | populated | inspect each eligible doctor, open correct profile | fixture + visual + click/route test | public payload contract |
| DOC-01 | Filter specialty and area; specialty correct | 01 F18/K18 | FilterChips/FilterSheet | filtered/no results | change each filter → matching entries only | independent-axis test; combined test after rule confirmed | taxonomy/AND-OR |
| DOC-01 | Only published and verified | 01 J18/K18 | Directory data boundary | populated/empty | hidden fixture never rendered; verified only | UI negative + service/API negative test for public leakage | production contract |
| DOC-01 | Full remains visible, «ظرفیت تکمیل», no buy | 01 I18/K18 | AcceptanceStatus/ProfileButton | full | profile opens, no buy/waitlist | render and route test; downstream negative purchase | destination readiness |
| DOCM-01 | New approved publication appears; unapproved edits not public | 01 I128/K128; 13 CV-025 | Directory adapter/Identity | refresh | refresh shows approved version only | integration test draft vs public revision | publication/cache policy |
| DOCM-02 | No false verification badge, verified data only | 01 I129/K129; 13 CV-026 | CredentialIndicator | verified/unverified/changed | only verified public data rendered | UI negative + authoritative status test | expiry/revocation policy |
| DOCM-04 | Full capacity blocks new order; 85% warning internal | 01 I131/K131; 02 row27; 13 CV-030 | AcceptanceStatus; downstream boundary | full/changed | see full; cannot purchase downstream | backend race/negative test + UI display | limited/closed mapping; alert not in directory |
| DOC-02 | Correct doctor profile and approved public data | 01 I19/J19/K19 | ProfileButton | available/full | navigate with opaque doctor ID | route test; future profile AC separately | destination not designed |
| DOC-03 | Referral without purchase, human expert process | 01 I14/K14; 13 CV-027 | ReferralBanner | any eligible directory UI state | navigate to referral, not auto-submit | route test; future referral integration | SLA and auth |
| PKG-01 / PKG-04 / PAY-01 | Unavailable packages not purchasable; capacity rechecked | 01 K35, J23/K23, K41; 09 PAY-01-AC3 row35 | downstream route boundary | full/stop-sale | no directory purchase; blocked order downstream | negative backend purchase/race + future UI message | outside DOC-01 implementation |
| HOME-02 | Five destinations, conditional rightmost | 01 F106/K106; 02 row11; owner center-order change | AppShell/BottomNavigation | all | navigate; only route current selected | responsive navigation + shared Home regression test | subscription/guest mapping |
| HOME-02 | Empty, loading, Persian error/retry | 01 I106/K106; 13 CV-021 row24 | Directory technical state | empty/error/loading | retry retains criteria and restores list | mocked transport tests incl. stale response | cache/retry contract |
| DOC-01 | Guest can see doctors without signup | 13 CV-242 row245 | AppShell/route boundary | guest | browse without forced signup | guest route/API test | guest shell policy |
| PLT-04 | RTL, Persian labels/digits, ≥44px | 01 K153; 16 NFR-09/10 rows12–13 | all | all | keyboard/touch/text enlargement | device + accessibility checks | actual font/geometry |
| PLT-02 | Offline status banner | 09 PLT-02-AC2 row87; 15 EC-31 row34 | shared ConnectionStatus | offline | see honest offline status/retry | network simulation | directory caching undefined |
| DOCM-07 / PKG-04 | Departure stops sale, preserves history | 15 EC-06 row9; 01 row23 | directory refresh boundary | changed eligibility | honor public state, not stale sale | authoritative integration test | lifecycle owner; no directory exit flow |
| NFR-06 / NFR-12 | weak network image behavior, supported platforms | 16 rows9,15 | Portrait/AppShell | all | stable layout and load on devices | 3G and device matrix | real assets and device tests |
| DOC-04 | Waitlist Phase 2, not MVP | 01 row20; 13 CV-031 row34 | Directory/Card | full | no «خبرم کن» | negative UI scope test | deferred by source |

### 13.1 Codex completion checklist (proposed implementation checks)

- At 390×844, recognizable selected V3 composition; compare with both approved references. At 320, 360, 390, 430 and enlarged text, no overlap/clipping, complete profile link, correct nav center and active state.
- Shared header, tokens, font, navigation and icon mapping unchanged on approved Home; Home route still selects Home; directory route only selects discovery. No duplicate shell or isolated new app. Verify physical RTL order, safe-area bottom and last-card scroll.
- All documented public eligibility tests including unverified and unpublished negative cases; full remains visible, profile enabled, no purchase or waitlist. Do not treat mock tests as proof of production domain enforcement.
- Single-axis filter tests, no results vs empty, loading/error/retry, out-of-order response, missing portrait, long texts, back/return state. Only add combined semantics after confirmed contract.
- Verify exact Persian copy, normal and status contrast, keyboard focus, 44px targets, modal focus/dismiss, screen reader, reduced motion. Check local assets and network simulation. Report pass/fail evidence and unresolved blockers individually, not a blanket acceptance claim.

## 14. Continuous codebase integration / Design System delta

Implement inside existing Healfit patient frontend, not the unrelated clinic staff CRM, and do not scaffold a new application. The repository/implementation state is not verified by this design task. Codex should inspect the actual frontend, existing route registry, AppShell, Home components, localization, token definitions, shared icon set and mock/data layer before changes. Reuse actual names/paths; the component names in this document are design roles. If a shared component is currently private to Home, extract it only as necessary while retaining Home visuals/behavior and tests. Do not introduce production mock toggles, visible developer controls, new global theme or unapproved data schema.

| Reuse unchanged or minimally share | Feature-specific additions [P] |
|---|---|
| AppShell, header/logo, notification access, safe-area scroll, SignatureBottomNavigation and route selection | Doctors Directory route integration and Directory content |
| Expressive Balance canvas, charcoal/ribbon style, action colors, spacing/radii, Vazirmatn, Persian localization | DoctorCard composition, organic portrait mask, identity block |
| Shared buttons, status chips, focus treatment, icons and technical-state primitives | CredentialVerificationIndicator, DoctorAcceptanceStatus using semantic green/full-neutral variants |
| Shared dialog/sheet, search input and chip primitives if present | Specialty/area filter UI and mock filter adapter, DoctorFilterSheet |
| Home dark hero ribbon geometry approach | Compact DoctorReferralBanner, not a new business matching feature |

**Concise Design System additions:** semantic accepting green (#185B32 / #E4F0E4), full neutral (#4C474C / #EEE9E6), shared verified pill variant (existing blush/burgundy), reusable compact portrait mask and directory-card composition, compact filter controls and modal pattern (proposed), lower-emphasis profile button variant (proposed). Reuse existing equivalent values/components first. No additional brand palette, typography family, independent nav style or global token override. Selected red nav variant and inactive center were already specified in Home handoff, not new components.

**Integration dependencies:** future DOC-02 doctor-profile route, DOC-03 referral entry, PKG-01 package detail, published/verified public provider data from DOCM-01/02, acceptance data DOCM-04, HOME-02 shell, NTF-01 notification route, PLT-04 shared localization. For mock phase, one shared user subscription fixture and explicit directory fixtures; do not create divergent subscription logic in Directory. Use the same route-selected destination state across pages. Don't mutate existing patient mock state when opening a profile or referral; no simulated clinical, purchase or referral result. Regression risks: duplicate nav, dual selected states, long label truncation, Home header restyling, global red/green palette drift, duplicate network fetches, stale results or acceptance, guest browsing blocked, fake verified badge, hidden-but-leaked private doctor data, routing to unintended package/purchase behavior. Add targeted tests around these risks.

**Implementation boundary:** this handoff authorizes engineering of DOC-01 visual interface and behavior described above after applicable decisions are confirmed; it does not authorize implementation of the profile, package detail, referral form, backend doctor management or payment policy. Report missing real assets, routes and domain contracts rather than inventing them. Keep approved screenshot and this handoff as references only. The visual exploration is complete; functional validation remains future engineering work.
