# Healfit — Home Dashboard | Engineering Design Handoff


> **Master v0.4.0 consolidation note:** Entire original handoff retained below; only asset paths are relocated and this note added. Original byte-exact source package is in `99-archive/v0.4.0-source-handoffs/`. Use [shared Design System](../../01-design-system/DESIGN-SYSTEM.md), [shared components](../../01-design-system/COMPONENTS.md), [navigation](../../01-design-system/NAVIGATION.md), [mock data crosswalk](../../05-engineering-handoff/MOCK-DATA.md) and [open decisions](../../00-project/OPEN-DECISIONS.md) as the consolidated index. Repeated historical token tables are provenance, not separate implementations. Workbook and owner-approved decisions govern; do not silently override unresolved conflicts. The source fixture ID `demo-doctor-01` conflicts with DOC-01; use the proposed mock-only alias in MOCK-DATA.md after repository check, preserving the approved Home name.


**Version:** HOME V5 Final Refinement / handoff 1.0 · 2026-12-11  
**Status:** Visual direction approved by product owner; implementation refinements below are required. Non-active state layouts and numeric tokens are implementation proposals, not separately approved visuals or new business rules.  
**Scope:** Patient mobile app Home and shared navigation shell only. No redesign, no implementation of other pages, no frontend code in this handoff.  
**Primary IDs:** HOME-01, HOME-02, PLT-04 · P0 · Phase 1 (MVP).

## 1. Reference and authority

![Approved Home visual, active subscription](reference.png)

The above is the actual selected final image (`polished_healfit_persian_dashboard.png`, 941 × 1672 raster), not a 390 × 844 measured design file. It is an aesthetic reference only; use the specifications below for actual CSS-pixel geometry and text, not pixel-perfect raster tracing. Never render the screenshot as the interface. The owner approved its direction, not every generated glyph, gradient, or dimension. Use original brand files rather than the generated reproduction of the logo.

Authority: (1) business requirements in `healfit Development Feature List & Roadmap .xlsx` (actual project filename, including trailing space before extension); (2) explicit owner decisions, including the new centered navigation order and one primary plan CTA; (3) this handoff's proposed engineering measurements, copy for otherwise unspecified states, and component behaviors. If business rules conflict, escalate instead of silently overriding the workbook. The navigation order change is explicit owner approval, not a change to destinations or access permissions.

### Source map (Excel row numbers, one-based)

| Sheet | Rows / IDs | Relevant evidence |
|---|---|---|
| 01 — Master Feature List | 106 HOME-02; 107 HOME-01; 153 PLT-04 | Functional baseline, rules, acceptance text |
| 02 — MVP | 5 PLT-04; 11 HOME-02; 82 HOME-01 | P0 / Phase 1; build order 20, 75, 890 respectively |
| 06 — Development Roadmap | 14 S1; 19 S6 | Shell/localization in S1; Home, communication, education, notifications in S6 |
| 09 — Acceptance Criteria | 93 HOME-01-AC1 | Nine correct cards and main buttons; Not Tested |
| 10 — Open Decisions | 3 OD-02; 7 OD-06; 14 OD-13; 16 OD-15; 24 OD-23 | Payment/refund policy, SLA, doctor change, cross-reference inconsistency, reversal authority |
| 12 — Feature Details | 231–241 (matrix), data rows 233–241 | Exact nine state names, messages, raw actions |
| 13 — Coverage Matrix | 21 CV-018; 23 CV-020; 24 CV-021; 237 CV-234; 247–248 CV-244/245 | Coverage is defined, not implemented; validation not completed |
| 15 — Edge Cases | EC-03/05/06/08/09/17/32/39/42/43 | Activation delay, care delays, doctor/plan exceptions, message failure, multiple subscriptions/orders |
| 16 — Non-Functional Reqs | 4 NFR-01; 12 NFR-09; 13 NFR-10; 15 NFR-12 | Proposed release targets, localization, accessibility, platforms |

## 2. Approved visual concept and implementation deltas

**Expressive Balance** — quiet warm-white canvas, small official burgundy wordmark, charcoal subscription hero, continuous crimson graphic inside the hero, compact text-only doctor row, editorial nutrition photograph masked by a flowing organic shape, crimson plan action, blush communication strip, matte charcoal floating navigation with centered crimson Home. No doctor photo/avatar. No new features, tracking widgets, calories, daily check-ins, prescribed-meal previews, hamburger menu, or additional destination. Do not substitute generic green or generic SaaS cards.

Required refinements compared with raster: reduce top whitespace; do not repeat icon + wordmark + separate tagline; use real Persian text; remove redundant progress paragraph and 60% label; show one accurate 40% elapsed indication; remove doctor chevron; scale nutrition title to functional size; use only one messaging icon and count; moderate gradients/shadows; center Home physically and make its selected state route-driven. The official wordmark includes its tagline, so do not typeset a duplicate. Use the icon in app identity/install surfaces, not as an extra header mark by default.

## 3. Proposed design tokens

All values below are exact proposed implementation values (not extracted brand standards). Units are CSS px, not raster pixels. Preserve official artwork colors unmodified.

| Token | HEX | Usage |
|---|---|---|
| brand.crimson | #D71935 | decorative curve, selected accents, non-text emphasis |
| brand.action | #BE1230 | primary CTA, selected central Home; white text |
| brand.actionPressed | #A60F29 | pressed CTA |
| brand.burgundy | #680B23 | deep end of curve; blush text accent |
| brand.darkRed | #8C122C | status chip background |
| bg.canvas | #FAF8F7 | page background |
| bg.surface | #FFFFFF | plan content / surfaces |
| bg.softRed | #FCE8EB | communication / subtle accent |
| bg.softRedPressed | #F6D5DC | secondary action feedback |
| bg.charcoal | #202024 | hero |
| bg.nav | #19191C | navigation |
| text.primary | #151515 | headings / primary body |
| text.secondary | #59555A | metadata on light surfaces |
| text.onDark | #FFFFFF | dark surface headings |
| text.onDarkMuted | #D1CDD0 | secondary text on dark |
| border.light | #E6E0E0 | low-emphasis separators (not sole boundary for controls) |
| border.dark | #57545B | hero divider |
| progress.track | #79757D | remaining track on dark |
| progress.elapsed | #F04A63 | elapsed segment |
| focus.light | #8C122C | visible keyboard focus on light |
| focus.dark | #FFD4DC | visible keyboard focus on dark |
| state.warningText | #754600 | warning copy |
| state.warningSurface | #FFF2DB | warning surface |
| state.errorText | #9E1730 | error copy |
| state.errorSurface | #FCE8EB | error surface |
| state.disabledText | #666268 | disabled label on light |

Use flat matte colors. Only a very subtle shading within the brand curve is permissible; not full-hero glossy gradients. Text should never sit across a variable photo or decorative curve without a solid backing. Check actual composited contrast including focus and opacity. No color-only status differentiation.

## 4. Typography and localization

Use Vazirmatn (locally served licensed font, preferably variable), fallback Tahoma then system sans-serif. Font file is not supplied in this package; obtain approved licensed distribution separately. Do not bake Persian text into images. No artificial letter-spacing on Persian; use correct joining, ZWNJ (نیم‌فاصله), and native RTL text flow. Root language `fa-IR`, direction RTL; isolate mixed Latin IDs, percentages and dates appropriately. Do not reverse strings manually.

| Role | Size / line height | Weight | Notes |
|---|---|---|---|
| Page greeting | 24 / 36 | 700 | single line when feasible; wrap long name |
| Remaining days | 28 / 42 | 800 | largest metric, no larger than 30px at 430 |
| Plan title | 22 / 32 | 700 | max two lines normally |
| Status / state title | 18 / 28 | 700 | for non-active state message |
| Doctor name | 15 / 24 | 600 | exact published title/name; no photo |
| Body / current period | 14 / 22 | 500 | use onDarkMuted when dark |
| CTA | 15 / 24 | 700 | primary and secondary |
| Status label | 12 / 20 | 600 | text + check icon |
| Metadata / specialty | 12 / 20 | 400 | allow wraps |
| Progress label | 12 / 20 | 500 | one explicit elapsed percentage |
| Navigation label | 11 / 16 | 500; selected 700 | 2 lines allowed; never truncate long conditional label |
| Inline error / hint | 13 / 22 | 400 | meaningful Persian copy |

Numbers displayed in Persian digits (including dates/progress), Jalali dates; e.g. «۱۸ آذر ۱۴۰۵». Toman with separators where money is relevant, e.g. «۱٬۲۵۰٬۰۰۰ تومان». Store/consume dates in UTC and amounts as integers according to PLT-04; no conversion of authoritative amounts without an agreed data contract. Preserve mixed order identifiers as LTR isolated text (e.g. HF-140509-0231); don't alter identifiers or leading zeros. Accept Persian and English numeric input in destination forms (out of Home scope).

## 5. Spacing, radii, shadows and 390 × 844 layout

Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48. Default outer page padding 16; inter-section gap 12; card internal padding 16; inline gap 8; group gap 12. Radii: status chips 999; actions 16 (or pill for the plan CTA); hero 24; plan 24; communication 20; nav 26; small badges 8. No routine shadows on hero, messaging, or status chips. Optional plan edge: 0px 2px 10px rgba(21,21,21,0.04); navigation: 0px 4px 16px rgba(21,21,21,0.12). Matte surface predominates.

The following is a **target geometry**, not a fixed-height screen. Text growth/localization takes priority. Main area 358 wide at 390. Coordinates below assume no OS safe-area inset; add top inset to content and bottom inset to nav. Use vertical scroll, never force fit.

| Component | Target geometry at 390 | Alignment / detail |
|---|---|---|
| Header brand row | x16, y12, w358, h44 | right original logo ~104 × 43 (preserve intrinsic 1942:809); left bell 44 × 44; no separate icon/tagline |
| Greeting | x16, y64, w358, h36 | right aligned; optional 3 × 24 crimson accent right with 8 gap; no decorative background wave |
| SubscriptionHero | x16, y112, w358, min-h224 | pad16; status first, day line, remaining metric, bar, label, divider, doctor |
| Status chip | min-h28; auto width | right aligned; text + check (16) |
| Progress track | w326, h10 | full available inner width; 40% = 130.4px of 326; starts from right |
| Doctor line | min-h24 | right name, left specialty or inline separator; no chevron; wrap when necessary |
| NutritionPlan | x16, y348, w358, min-h212 | approx 38–42% left photo / 58–62% right text; pad16 on text side |
| Plan primary CTA | h48, available text column width | minimum 44; title/action readable; left-pointing arrow optional |
| CommunicationStrip | x16, y572, w358, min-h64 | right count, left secondary action; one chat icon maximum; pad12 |
| Floating navigation | x8, w374, h64, bottom 12 + safe inset | base matte charcoal; center Home protrudes 8px; nav item hit area ≥44 × 44 |
| Central Home | circle/organic silhouette 56 × 56 | centered x195; no disconnected FAB; icon 22, label below/within as space allows |

Section start positions are approximate and recomputed from actual content height. Don't add empty padding merely to fill screen. Optional bottom empty space is acceptable. If top/bottom safe areas or larger text prevent fit, scroll naturally. Reserve at least nav height + protrusion + bottom offset + safe area + 16px (about 100px + safe inset) after final content. Do not duplicate OS status or home-indicator bars.

## 6. Component hierarchy and content ownership

- AppShell (authenticated patient; shared page layout)
  - HomeHeader: OfficialWordmark, NotificationButton (notification dot optional, separate from unread chat)
  - MainScrollRegion
    - Greeting
    - ConnectionStatus (conditional)
    - HomeStateContent (exactly one resolved business state, or technical fallback)
      - StatusHero (active: SubscriptionHero)
        - StatusLabel, PeriodMessage, RemainingDays, DurationProgress, DoctorSummary (noninteractive)
      - StateActionContent (active: NutritionPlanPreview with decorative photo, title, updated date, primary action)
      - CommunicationStrip (when authorized and relevant; read-only variant for history if appropriate)
      - Conditional ancillary content (only workbook-supported content, subordinate to single primary action; non-active states specified below)
    - TechnicalStateNotice / component placeholders (conditional, not business state)
  - SignatureBottomNavigation (five destinations; shared across pages)

Greeting can be in header or main region semantically, but visual order is logo/notification then greeting. Active hero, plan and messaging are distinct visual surfaces, not separate primary state cards. Only the plan button is high-emphasis primary in active state. Doctor text is not a clickable destination. Navigation tabs and notification access are global navigation, not competing state primary actions.

## 7. Exact active-state UI copy and data

| Element | Display text (fictional fixture) | Source |
|---|---|---|
| Wordmark | original Healfit logo including LIFE IN BALANCE | official asset |
| Greeting | سلام، سارا | owner-approved visual / proposed dynamic copy |
| Bell accessible label | اعلان‌ها | proposed label |
| Status | اشتراک فعال | workbook state |
| Main period | روز ۱۲ از ۳۰ — برنامه فعلی | sheet 12 B240 |
| Remaining | ۱۸ روز باقی‌مانده | proposed rendering of required summary |
| Progress | ۴۰٪ از مدت دوره سپری شده | proposed single explicit label |
| Doctor | دکتر نیلوفر احمدی | fixture; use server-provided display name |
| Specialty | متخصص تغذیه | fixture; no inferred credential |
| Plan heading | آخرین برنامه غذایی | approved visual |
| Date | آخرین به‌روزرسانی: ۱۸ آذر ۱۴۰۵ | approved visual / fixture |
| Primary | مشاهده رژیم | sheet 12 C240 |
| Unread count | ۲ پیام خوانده‌نشده | approved visual / fixture |
| Secondary | پیام به تیم | sheet 12 C240 |
| Zero unread | پیام خوانده‌نشده‌ای ندارید | proposed UI copy; only for known zero |
| Image | decorative, no visible food labels | approved direction |

The two original brand assets are used without recoloring, distortion or recreating the connected letterforms. The approved screenshot has redundant wording about duration, two messaging glyphs and both app mark and wordmark; implement the simplified specification above rather than reproducing those artifacts.

## 8. Graphic specifications and assets

| Asset / file | Role | Implementation |
|---|---|---|
| `../../03-assets/brand/healfit-logo.webp` | Official full wordmark, 1942 × 809 RGBA | image, contain, preserve ratio and transparent background; use on warm white for contrast |
| `../../03-assets/brand/apple-icon.webp` | Official icon, 180 × 180 RGBA | app identity/install icon; don't redraw; larger manifest sizes may require approved high-resolution master |
| `reference.png` | Final approved image, 941 × 1672 | reference only, not UI asset |
| `../../03-assets/nutrition/home-nutrition-photo-reference.jpg` | Cropped photographic region of selected raster, 258 × 260 | visual art direction / prototype placeholder only; not full-resolution production photo |
| `nutrition-editorial.webp` (not supplied) | Standalone decorative nutrition photograph, ideally ≥800 × 800 | acquire licensed or approved image; pomegranate, oats, neutral daylight, no text/people; optimize WebP, responsive sizes |
| Organic hero ribbon | brand-inspired decorative shape | SVG vector path or CSS pseudo-element; no bitmap necessary |
| Photo mask | organic sweep | SVG clip path or CSS mask; no screenshot-based UI |
| Navigation icons | Home, Heart/HeartPulse, MessageCircle, BookOpen, UserRound; Stethoscope for discovery if desired; Bell, Check, ChevronLeft | coherent outline icon family, e.g. Lucide; selected Home filled or solid; 22–24px nav, 20–24px bell, 16px status |

Hero ribbon: inside hero only, clipped to container radius. Shape sweeps from left mid-height upward to top center; use crimson and deep burgundy, broad ribbon ~20–36px at 390, low visual contrast/opacity ~0.55–0.75. Confine to leftmost ~42% where feasible; never occlude status or metric text; decorative, ignored by assistive technology. Do not imitate logo letterforms or place ribbon behind header. Plan photo: image on left, focus point around center-left pomegranate; object-fit cover; clipped by a smooth S-like boundary. At normalized component width, boundary roughly x=0.60 at top, x=0.43 mid-height, x=0.22 at bottom; tune to protect text/CTA; on smaller widths use simpler curve or stack. Photo must be visually decorative, not a food prescription or thumbnail of actual medical plan. Empty alt text; no click target. If image fails, replace with neutral matte blush surface and keep all actual content readable. No need for additional visual illustration.

Progress is independent of ribbon. Track is a real horizontal indicator, not decoration. Use server-authoritative elapsed and total duration values in the same units. For 12/30, fill exactly 40% of track width from logical RTL start (right); remaining 60% unfilled. Label once. No second explanation, treatment score, goal or health-success implication. Do not calculate duration from date of payment. If invalid/missing denominator or inconsistent day values, suppress misleading percentage and display a local fallback «اطلاعات مدت دوره در دسترس نیست» (proposed) until refreshed; no division by zero. Rounding of displayed percent may be to whole number; track uses underlying fraction. Day-number vs completed-days/inclusivity semantics must be confirmed in API contract; sample explicitly assumes elapsedDays=12, totalDays=30, remainingDays=18, currentDay=12. Do not silently reinterpret real calendar dates.

## 9. HOME-02 signature navigation

**Owner-approved explicit change from workbook's listed order:** right to left: «مراقبت من»، «پیام‌ها»، «خانه»، «آموزش»، «حساب من». Center home is permanently the third slot. For user without subscription, workbook replaces «مراقبت من» with «پزشکان و پکیج‌ها» in the same rightmost slot. Owner described without active subscription; exact distinction for pending/expired is unresolved (see §12/§17). Preserve access to historical records even when discovery label is shown. Never infer entitlements from visual state.

| Slot (RTL) | Label | Semantic destination, not fixed URL |
|---|---|---|
| 1 right | مراقبت من / پزشکان و پکیج‌ها | SUB-03 / DOC-01 + package discovery |
| 2 | پیام‌ها | conversation/support landing; MSG-01, MSG-05 |
| 3 center | خانه | HOME-01 dashboard |
| 4 | آموزش | authorized education content, EDU-02/03 |
| 5 left | حساب من | account/profile destination |

Use five equal logical slots; center icon and label, consistent 22px line icons, white labels/icons on dark. Home active: crimson 56px circle with white house and label; slightly raised 8px, silhouette gently integrated into nav. Home inactive: same center position and shape, charcoal raised surface, subtle crimson border/accent, white outline house, not selected. Non-home current slot gets selected label weight and pale crimson/white indicator; route state controls selection, not last clicked tab. No unread badge on nav in this approved Home (count exists once in communication strip). Notification dot means separate notification unread status, not a second chat counter. Five tabs use semantic navigation links/current-page indication, not arbitrary ARIA tabs unless actual tab panels. All slots ≥44px targets; navigation bar stays reachable and never overlays content. Reuse route names already defined by implementation; route URLs/stack behavior not supplied. Suggested behavior: pressing active Home returns to Home without duplicate history entry, scroll-to-top optional; use existing routing/back behavior. All non-Home destinations are interfaces to integrate, not permission to implement new pages in this task.

## 10. Responsive behavior and interaction

| Viewport | Behavior |
|---|---|
| 320–359 | outer padding 12; gaps 8–12; nav inset 4–6; equal five slots (~60px at 320); wrap «پزشکان و پکیج‌ها» to 2–3 lines, allow nav height 76–88; Home button 52px; doctor name and specialty wrap into two lines; reduce photo width or stack decorative image above content if CTA/text cannot fit; no horizontal overflow |
| 360–399 | reference behavior, pad16, 56px Home, 64–76px nav; title 22px; preserve full CTA and date; plan image left, content right |
| 400–430 | pad16–20; allow photo/content breathe, no proportional typography blow-up; central Home 56–60px; nav remains centered |
| Larger text / zoom | stack doctor and communication row if needed; plan image may shrink/stack; no fixed-height clipped text; nav labels wrap, bar grows and scroll padding updates |

Header bell opens notification list (NTF-01). Plan button opens authorized current plan viewer in My Care (NP-04), not a food tracker or photo link. Communication action opens the assigned subscription's conversation (MSG-01) if permitted; count is read-only text in same component, not another button. For users with unread=0 keep team access if authorized. On activation of plan/message action, navigate once; handle loading/route failures, allow retry; do not mark unread as read merely from dashboard render. Doctor information is static. Use server-provided name/specialty; long values wrap, no inferred clinical credentials.

Micro-interactions (proposal): press feedback 100–120ms with small color change; navigation indicator transition 160–200ms; progress update 200ms ease-out, only when fresh authoritative data changes, no looping animation or page-load count-up; skeleton matte and static or gentle pulse. Respect OS/browser reduced-motion: no translation/scaling, no animated progress or shimmer; update instantly. Focus remains visible. No parallax, confetti, bouncing curve or haptics required.

## 11. HOME-01 business-state architecture

**Workbook rule (01 row 107):** system determines state from order, subscription and record; exactly one primary action per state. Refresh shows changed state (e.g. payment approval). Do not invent client-side precedence. The following nine row labels are exact source labels. UI receives a resolved state from authoritative domain layer; fixtures can directly select state for development, never expose a demo role/state toggle in production. Distinguish valid business state from transport failure and incomplete data. Do not implement a tenth marketing/business state for exceptions. Technical and access fallbacks are separate (§13).

The main message and raw actions below are verbatim workbook sheet 12. Component visibility and any action hierarchy, labels beyond exact raw action, placement and destination mapping are **implementation recommendations** except active-state primary/secondary and overall visual direction approved by owner. Proposed hierarchies for other states still require product confirmation before production. Use same shell and shape language. Non-active state main action sits in status/action content; nutrition preview is not shown as an actionable current plan if no authorized plan. Don't manufacture doctor, countdown, plan or message data. Historical content may remain accessible through its documented destination independently of Home visibility.

### State matrix (source and proposed actions)

| Row / exact state | Exact main message (template) | Exact raw action | Proposed primary | Proposed secondary |
|---|---|---|---|---|
| 233 تازه‌وارد | به هیل‌فیت خوش آمدید | مشاهده پزشکان / کمک در انتخاب | مشاهده پزشکان | کمک در انتخاب |
| 234 رایگان بدون پزشک | پزشکان مناسب هدف شما | پزشکان پیشنهادی + محتوای رایگان | پزشکان پیشنهادی | محتوای رایگان |
| 235 منتظر معرفی پزشک | درخواست شما در حال بررسی است | مشاهده وضعیت | مشاهده وضعیت | — |
| 236 سفارش پرداخت‌نشده | سفارش HF-… منتظر پرداخت است | پرداخت / لغو | پرداخت | لغو |
| 237 منتظر تأیید پرداخت | پرداخت شما در حال بررسی است | مشاهده جزئیات | مشاهده جزئیات | — |
| 238 پرونده ناقص | برای شروع، پرونده را کامل کنید (x از y) | ادامه تکمیل پرونده | ادامه تکمیل پرونده | — |
| 239 منتظر رژیم | پزشک در حال آماده‌سازی برنامه شماست | شروع آموزش هفته اول | شروع آموزش هفته اول | — |
| 240 اشتراک فعال | روز x از y — برنامه فعلی | مشاهده رژیم / پیام به تیم | مشاهده رژیم | پیام به تیم |
| 241 رو به انقضا / منقضی | دوره شما … روز دیگر تمام می‌شود / تمام شد | تمدید / مشاهده سوابق | تمدید | مشاهده سوابق |

### Common shell for every business state

Greeting, official logo, notification access, and five-slot bottom navigation always present for authenticated and onboarded users. Header data can independently load/fail. No state-specific extra nav item. Use the discovery/care label according to authoritative subscription eligibility (not a hard-coded assumption based on state name). The 9 fixtures below specify provisional nav modes for isolated test scenarios; actual mode supplied by domain layer. Messages destination remains present; general support for all users (MSG-05) and therapeutic access restricted (MSG-01/SUB-05). No unread counter duplicate.

### 1 — تازه‌وارد (row 233)

- Visible: compact welcome/status hero, one primary «مشاهده پزشکان», low-emphasis «کمک در انتخاب». Preserve exact main «به هیل‌فیت خوش آمدید». Warm neutral surface/brand curve optional; no empty dark duration hero.
- Hidden: duration, assigned doctor, current plan and therapeutic communication strip (fixture has no subscription/conversation).
- Destinations: doctor listing DOC-01; referral request DOC-03. No extra onboarding tour (CV-018); AUTH-02 requires name and goal before Home, so this is after initial onboarding, not login screen.
- Nav: discovery label «پزشکان و پکیج‌ها»; Messages opens general support as permitted.
- Mock: name سارا; goal کاهش وزن; resolved state تازه‌وارد; no subscription/doctor/plan/order/referral; no care-send permission; discovery mode.

### 2 — رایگان بدون پزشک (row 234)

- Visible: goal-based discovery status, exact «پزشکان مناسب هدف شما», primary «پزشکان پیشنهادی», secondary «محتوای رایگان». Optionally compact published doctor/content teasers if authorized feed exists; no invented recommendation ranking.
- Hidden: duration, assigned doctor, current plan, therapy strip in fixture. Do not style suggested doctor as assigned.
- Destinations: doctor suggestions/discovery (DOC-01, AUTH-02 goal); free education (EDU-02). Only published verified doctors; full-capacity cannot be purchased (DOC-01). No new recommendation algorithm assumed.
- Nav: discovery; Messages general support.
- Mock: name سارا, goal تغذیه ورزشی, no doctor/subscription, eligible suggested content and published doctor IDs from mock feed, discovery mode; free education IDs.

### 3 — منتظر معرفی پزشک (row 235)

- Visible: status hero exact «درخواست شما در حال بررسی است»; optional verified referral request reference/status; primary «مشاهده وضعیت». No fake response timer or extra CTA. If an authoritative SLA exists, can display it; OD-06 remains pending.
- Hidden: active duration, assigned doctor unless separately confirmed, plan and therapy strip in fixture.
- Destination: DOC-03 referral detail/status. Do not simulate completion or automatically assign a doctor.
- Nav: discovery; Messages general support.
- Mock: referral ID ref-demo-01, status در بررسی, no suggestion yet, no subscription, optional expected reply null, discovery mode.

### 4 — سفارش پرداخت‌نشده (row 236)

- Visible: order status hero, «سفارش HF-140509-0231 منتظر پرداخت است», primary «پرداخت», low-emphasis «لغو» only if allowed. Optional order amount/deadline from order, not recalculated. Destructive cancellation uses explicit confirmation in existing PAY-06 flow.
- Hidden: current subscription duration, current plan, therapy strip in no-existing-subscription fixture. Do not present purchased doctor as active until authoritative assignment.
- Destination: PAY-02 payment details; PAY-06 cancel (only no registered payment; not a refund path). PAY-01 unique ID and locked amount; no new payment logic. Do not claim cancel success before server responds.
- Nav: discovery in fixture, independent if another valid subscription exists.
- Mock: order HF-140509-0231, unpaid, canCancel=true, amount display ۱٬۲۵۰٬۰۰۰ تومان, deadline supplied, no payment recorded, no subscription; discovery mode. Add negative fixture canCancel=false (do not offer cancel).

### 5 — منتظر تأیید پرداخت (row 237)

- Visible: «پرداخت شما در حال بررسی است» status hero, primary «مشاهده جزئیات», order reference and authoritative review estimate if provided. No second payment button; no optimistic activation.
- Hidden: active duration, current plan, care-send strip in isolated fixture; no cancel action once payment declared (PAY-06).
- Destination: existing order/payment detail (PAY-03/04). PAY-03-AC1 requires status and estimated review time after submission; actual value is configured, not guessed from OD-06.
- Nav: discovery in fixture; mode independent of this order if other subscription exists.
- Mock: same order ID, review status در انتظار تأیید, payment submission ID, review estimate supplied by domain mock or null, no activated subscription, canCancel=false, discovery mode. No real payment data.

### 6 — پرونده ناقص (row 238)

- Visible: «برای شروع، پرونده را کامل کنید (۲ از ۵)» (sample x/y); status hero with intake completion, primary «ادامه تکمیل پرونده». May show compact assigned doctor only if known. Intake count means completion, not clinical success or elapsed days. Use server-defined progress units; do not count unknown form fields.
- Hidden: active-duration visualization if period has not started; no current plan in fixture. Care messaging only if authoritative entitlement permits; not an extra state action.
- Destination: MR-02 / MR-04 assigned intake or requested missing items; AUTH-03 consent precondition. Resume saved step; don't generate clinical forms here.
- Nav: fixture has subscription created, waiting start. Proposed Care mode for this fixture so user can access purchased services; final entitlement decision open. Education remains accessible after payment confirmation (SUB-01/02).
- Mock: paid/confirmed, subscription pending-start, assigned doctor نیلوفر احمدی, intake completed 2 total 5, resume reference, consent flag, no current plan, care send denied in fixture, provisional Care mode.

### 7 — منتظر رژیم (row 239)

- Visible: «پزشک در حال آماده‌سازی برنامه شماست», compact doctor name/specialty, primary «شروع آموزش هفته اول». Optional authorized education preview, not a fabricated diet.
- Hidden: current plan CTA/photo as plan; no active-duration indicator before actual start; care-send only if entitled (fixture denied). No invented treatment ETA or guaranteed delivery.
- Destination: eligible first-week education EDU-02/03; content reference must be configured. If missing, retain primary intent with unavailable/error fallback; don't create a course.
- Nav: proposed Care mode for pending-start subscription; Messages support and authorized history as relevant.
- Mock: paid confirmed, pending-start, record submitted/accepted according to resolved backend state, assigned doctor, no published plan, authorized first-week content ID, no active care-send, provisional Care mode. Do not derive waiting state from a guessed clinical rule.

### 8 — اشتراک فعال (row 240) — approved visual

- Visible: exact «روز ۱۲ از ۳۰ — برنامه فعلی», active status, 18 remaining, 40% elapsed, assigned doctor row, editorial nutrition preview, current plan date, single «مشاهده رژیم» primary, consolidated «۲ پیام خوانده‌نشده» / «پیام به تیم» secondary. Full geometry and copy §§3–10.
- Hidden: purchase, renewal prompt, intake prompt, referral status in isolated fixture; no tracking, plan ingredients list, avatar, secondary chat icon.
- Destination: NP-04 current authorized plan; MSG-01 assigned conversation. No doctor chevron; navigation not a second primary CTA.
- Nav: Care. Mock: see §14 active fixture. Conditional missing/recall behavior §13. Do not assume active always has current plan: automatic start for incomplete record is documented; conflicting states unresolved.

### 9 — رو به انقضا / منقضی (row 241)

One workbook state with two documented message alternatives. Do not split into two new numbered business states.

- Near expiry variant: «دوره شما ۳ روز دیگر تمام می‌شود» (illustrative only; no threshold defined in HOME-01). Show compact duration/doctor if known, renewal primary «تمدید», secondary «مشاهده سوابق»; plan/history may remain low-emphasis and accessible, not another high-emphasis CTA. Communication access remains governed by active entitlement. No duplicate counter.
- Expired variant: «دوره شما تمام شد». Show ended status (no misleading remaining days), renewal primary, historical records secondary. Hide active label, current-plan primary action, new-message action; if showing unread old messages, use read-only history access, not «پیام به تیم» sending CTA. SUB-05 preserves diets, records, conversations and general support; team may answer previous messages for 72 hours. Education access follows package policy. Do not imply all service access is locked to force renewal.
- Destinations: SUB-04 renewal (order creation/confirmation is existing flow, no automatic payment/renewal), NP-04 history and other records per SUB-05; no overlap with active term. No new auto-renewal behavior.
- Nav: near-expiry Care while active; expired fixture uses discovery as provisional interpretation of owner's without-active instruction, but retain explicit history access. Product decision required for expired/pending/cancelled mode. 
- Mock near: resolved state row 241, variant near-expiry, totalDays 30, elapsedDays 27, remainingDays 3, active=true, plan/history references, care send allowed per mock, care mode. Mock expired: same resolved state variant expired, authoritative expiry, remainingDays 0, history available, canSendTherapeutic=false, discovery mode provisional; no hardcoded grace period on client.

## 12. Business invariants / decision boundary

- HOME-01's state resolver reads order, subscription and record. The workbook does not define an ordered precedence table. Never use the order of rows 233–241 as evaluation priority. Multiple domains can be active (SUB-01 one active per domain; EC-32 same-domain next period); active subscription plus new order, pending payment, incomplete file or expiry can coexist. Domain/API must resolve the single main state and context for display.
- SUB-01 creates waiting-start subscription after confirmed payment with snapshot entitlements. SUB-02 starts treatment period at first published plan or configured automatic start (default 14 days after payment confirmation if intake incomplete; notifications 3 and 1 days before). Do not treat purchase date as start. Education unlocks after payment confirmation; do not hide it solely because no diet exists.
- MR-04 request-for-completion pauses diet waiting count, not necessarily subscription clock. Don't conflate intake completion, treatment duration and clinical outcomes.
- SUB-05 history remains viewable after expiry; sending new care messages restricted. SUB-10 suspension is a distinct domain condition, not a new HOME-01 row: new therapy messages and new diets stop, history remains; authoritative access and state fallback required. No invented rules for cancelled/suspended status priority.
- NTF-02 expiry reminders are documented at 7 and 2 days, but these are notification timings, not proof of HOME-01 near-expiry threshold. Use backend-provided near-expiry variant only.
- PAY-06 cancel only unpaid/no recorded payment; payment approval only after financial verification (PAY-04); never equate receipt submission with success.
- Nav label is independent of primary state and must use an explicit domain-provided mode. Workbook says «بدون اشتراک»; owner says without active subscription. Cases waiting-start, suspended, expired, queued/future and multiple subscriptions need interpretation. For prototype fixtures only, use proposed modes above; production must agree contract. History always accessible independently.

## 13. Technical UI states (orthogonal to 9 business states)

These are rendering/access states, not additional business states. One full-page loading/error fallback may have retry as recovery control, not a second business primary. For isolated component failure, keep valid other sections and their existing primary action if permitted. All below copy is proposed except offline wording and activation exception explicitly documented.

| UI condition | Visible behavior / exact proposed copy | Action / data handling |
|---|---|---|
| Initial loading | header shell + neutral skeleton placeholders for status, action content, communication; accessible «در حال بارگذاری» | no fake state, percent, unread or CTA; if nav mode unknown don't guess label; wait or use verified same-account prior mode |
| Refresh | preserve last authorized content with local «در حال به‌روزرسانی» | replace atomically with authoritative resolved state, no transient wrong primary |
| Empty authorized data | «اطلاعاتی برای نمایش وجود ندارد» and context-specific hint | not equivalent to newly arrived; only render business state when explicitly resolved |
| Network error, no cache | «ارتباط برقرار نشد. دوباره تلاش کنید.» | «تلاش مجدد», keep stable shell; no simulated data |
| Partial error | «اطلاعات این بخش در دسترس نیست» | retry affected section; unknown unread not zero; do not disable unrelated actions |
| Offline with authorized cache | «آفلاین — آخرین به‌روزرسانی …» (PLT-02-AC2) | last plan, subscription summary, recent messages from permitted cache; mark stale, do not synthesize updated order/state; reconnection refresh |
| Offline no cache | «آفلاین هستید و اطلاعات ذخیره‌شده‌ای در دسترس نیست» | retry after connection; no blank screen or fake new state |
| No current plan / recalled | «برنامه غذایی در حال حاضر در دسترس نیست» | suppress unavailable viewer action or disabled state with explanation; no unauthorized old plan substitution; ask domain for correct state; EC-08 recalled version removed |
| Restricted / suspended / expired access | contextual «امکان ارسال پیام درمانی جدید وجود ندارد» / workbook SUB-05 «برای ادامه تمدید کنید» where expired | keep authorized history, general support; respect server permission; do not turn restriction into new state precedence |
| Auth expired / 401 | «برای ادامه دوباره وارد شوید» | existing sign-in; clear protected screen/cache as required; no data from prior account |
| Forbidden / 403 | «به این بخش دسترسی ندارید» | don't retry unauthorized access blindly; no protected content |
| Confirmed payment, activation pending (EC-03) | «در حال فعال‌سازی» | exception notice, no false active plan or subscription; backend retry/alert, don't define new HOME-01 precedence |
| Unread count unknown | «تعداد پیام‌ها در دسترس نیست» | team link only if permitted; not ۰ |
| Image unavailable | neutral blush mask fallback | same date, title, primary CTA; image not functional data |

PLT-02 requires last plan, summary, recent messages offline, 50 recent messages accessible; encrypted on-device data, cleared at sign-out. Do not implement insecure plain persistent storage as a shortcut; cache security is integration dependency. MSG-01 queued/retry sends without duplicates, server permissions; no new sending from Home. If offline authorization/revocation semantics uncertain, do not claim access to cached medical data until security contract is agreed. No medical details in lock-screen/SMS notifications (NTF-01).

## 14. Mock data contract (conceptual, not an API schema)

All fixtures must be synthetic and local to development/test. The engineering session may adapt field names to existing API/types; do not invent endpoint paths or backend schemas from this handoff. A state fixture must not mutate real subscriptions. No hardcoded patient-specific UI in production.

| Field / group | Active example | Contract requirement |
|---|---|---|
| user.id, displayName | demo-patient-01, سارا | authenticated user only |
| homeState | اشتراک فعال (row 240) | authoritative resolved state; enum names agreed by engineer |
| homeStateContext | subscription demo-sub-01 | explicit relevant order/subscription/record IDs |
| navMode | Care | independent authoritative mode, not inferred from primary state |
| subscription.status | active | authoritative |
| subscription.currentDay | 12 | semantics confirmed by API |
| subscription.elapsedDays / totalDays / remainingDays | 12 / 30 / 18 | same authoritative units; no hardcoded 30 |
| doctor.id / name / specialty | demo-doctor-01 / دکتر نیلوفر احمدی / متخصص تغذیه | no image; title from published verified profile |
| plan.id / visibility | demo-plan-01 / published and authorized | no draft/recalled version |
| plan.updatedAt | 2026-12-09T08:00:00Z (۱۸ آذر ۱۴۰۵) | approved date fixture; format local Jalali |
| conversation.id / canSend | demo-conv-01 / true | scoped to subscription and entitlement |
| unreadCareMessages | 2 | nonnegative integer or unknown; one visible count |
| hasUnreadNotifications | true | independent of message counter |
| permissions | canViewPlan=true; canViewHistory=true; canSendTherapeutic=true | domain/server flags; UI is not security boundary |
| transport | online, initial load complete | technical status separate |

Optional groups for other fixtures: referral id/status/authorized suggestions; order reference/status/amount/deadline/cancel permission/review estimate; intake completed/total/resume destination/consent; first-week education id/access; expiry variant/remainingDays/history entitlement. Use null/absent for missing fields (never imply zero). Exactly nine named business fixtures, with near-expiry/expired variants under fixture 9; exercise all technical cases independently. Add long names and specialties, no doctor, missing plan/update date, 0 and large unread counts, invalid duration, 1/7/365-day packages, 0/100% progress, multiple order/subscription contexts and access changes. For missing date display «تاریخ به‌روزرسانی در دسترس نیست» (proposed) rather than inventing date. Include account switch and logout tests, cached data not leaking. Use only fictional content, no real health information.

## 15. Accessibility and performance

Source: PLT-04 (01 row 153), NFR-09/10 (16 rows 12–13); WCAG 2.1 AA baseline and workbook 44px touch target. Implement and test, do not assert compliance from image. Normal text contrast at least 4.5:1, large text at least 3:1, meaningful non-text controls/focus indicators at least 3:1. Proposed action #BE1230 with white text, body #151515 on #FAF8F7, white on #202024/#19191C; verify actual rendered states. Use readable Persian labels not just icons; clear selected states beyond color; focus ring ≥2px with visible offset; keyboard-operable controls, logical RTL order, screen-reader landmarks and headings. Notification icon has label «اعلان‌ها» and optional accessible unread indication. Status icon/ribbon/photo decorative when redundant. Progress exposes elapsed value and max, plus accessible phrase «۴۰ درصد از مدت دوره اشتراک سپری شده است»; not a clinical score. No intrusive announcements on every repaint; state change and async failure can use polite live region. Screen reader reads one message count, one action, no duplicated decorative text.

Test text resizing to 200%, 320px reflow, touch targets, RTL reading order, 320/360/390/430 mobile widths, safe area insets, long labels and long physician names, keyboard focus and reduced motion. Keep text selectable and native; image sizes responsive, avoid layout shifts by reserving aspect ratio. Locally serve optimized font and images; don't block data on decorative photo loading. NFR-01 proposed PWA targets first load <4s on 3G, cached <2s, on low-end device; workbook says numerical targets require developer confirmation in phase 0. NFR-12 target Android 8+ and Safari iOS PWA. No reliance on heavy blur/filter or unsupported mask without fallback. Actual device testing needed; do not claim verified.

## 16. Traceability and engineering acceptance checklist

### Workbook acceptance criteria (not newly invented IDs)

| Source / ID | Required outcome for this scope |
|---|---|
| HOME-01-AC1 (09 row 93) | برای هر ۹ وضعیت ماتریس (شیت 12) کارت و دکمه اصلی درست نمایش داده می‌شود. |
| HOME-01 (01 K107) | برای هر ۹ وضعیت کارت و دکمه درست نمایش داده می‌شود. تغییر وضعیت (مثلاً تأیید پرداخت) با بازخوانی صفحه دیده می‌شود. |
| HOME-02 (01 K106) | هر تب صفحه درست را باز می‌کند. صفحات بدون داده پیام راهنما دارند. خطای شبکه پیام فارسی و تلاش مجدد دارد. |
| PLT-04 (01 K153) | همه تاریخ‌ها شمسی و همه مبالغ با جداکننده تومان نمایش داده می‌شوند. ورود اعداد فارسی و انگلیسی هر دو پذیرفته می‌شود. اهداف لمسی حداقل ۴۴px. |
| NFR-09 / NFR-10 | Localization and WCAG 2.1 AA baseline, release gates as documented. |
| SUB-01-AC1–3; SUB-02-AC1–4 (09 rows 50–56) | Authoritative creation, entitlement snapshot, idempotency, first plan/automatic start, education after approval, expiry. Dashboard consumes state; backend verification separate. |
| SUB-05-AC1–3 (09 rows 57–59) | History remains, no new therapeutic message after expiry (including API), 72h reply window for team to earlier messages. |
| MR-02-AC1–4 (09 rows 60–63); MR-04 (01 row 70) | Assigned forms, resume, errors, completion requests. Home links to correct intake state. |
| PAY-03-AC1 (09 row 37); PAY-06 (01 row 42) | Pending review/status estimate after submission, cancel only eligible unpaid order. |
| NP-04 (01 row 81) | Own plans only; current and previous view/download, latest offline. |
| MSG-01 (01 row 86); MSG-01-AC1–6 (09 rows 74–77, 131–132) | Read state/count, authorized conversation, retries without duplicates, emergency copy and after-hours response in destination. |
| NTF-01-AC1–4 (09 rows 83–85, 130) | In-app notifications, private lock-screen/SMS, fallback/dedup handled by service. |
| PLT-02-AC1–2 (09 rows 86–87) | Latest diet and 50 recent messages available offline; exact Persian offline banner. |
| EDU-02-AC1–3 (09 rows 80–82) | Authorized education/free content, secure access and post-expiry policy. |

HOME-02 and PLT-04 have acceptance text in Master Feature List but no dedicated rows with those IDs in sheet 09. Do not fabricate HOME-02-AC1 or PLT-04-AC1. Sheet 09 statuses are Not Tested; coverage matrix statuses Not Validated. Related features are integration constraints, not permission to expand Home scope. Relevant edge cases: EC-03 payment confirmed without subscription shows activation pending; EC-05 late plan, no fabricated ETA; EC-06 doctor departure, authoritative assignment; EC-08 recalled plan removed; EC-09 expiry in education player; EC-17 failed message retry; EC-32 next same-domain subscription; EC-39 underpayment not activated; EC-42 duplicate approval; EC-43 unpaid order expiration. Preserve applicable authoritative behavior.

### Proposed UI acceptance (handoff checks, not workbook IDs)

- [ ] At 390 × 844 the result visually matches approved composition while removing header wave and extra whitespace, extra progress explanation, extra messaging glyph, doctor chevron.
- [ ] Official files used unchanged; no generated screenshot is rendered as interface; real text and icons.
- [ ] Active fixture reads «روز ۱۲ از ۳۰ — برنامه فعلی», ۱۸ remaining, 40% track from right (measure actual fill width), one elapsed label; no clinical progress terminology.
- [ ] Plan CTA inside plan; secondary team interaction consolidated with count; no duplicated buttons/counters.
- [ ] All nine fixture states match exact documented messages and raw action intent; one primary emphasis each; pending action hierarchy sign-off noted.
- [ ] Refresh payment/plan/expiry state changes display correct card and correct CTA with no old state leakage.
- [ ] Both nav variants retain five destinations and center Home. Test all destinations, including selected Home only on Home; nav does not cover scrollable content, 44px touch targets at every width.
- [ ] Long conditional label fits by wrapping, no truncation; long name, text zoom, RTL, Persian digits and Jalali dates pass.
- [ ] Error, empty, loading, offline, restricted, auth, partial data and photo failure tested independently; no fabricated data or access.
- [ ] Expired and suspended access preserves authorized history and rejects new therapy messaging via server, not only hidden buttons.
- [ ] No external unapproved data/asset dependency; font and photo licensed; no real data in fixtures.
- [ ] Contrast, keyboard, screen reader, reduced-motion, low-end device, safe-area and browser tests documented; report any unmet criterion explicitly.

## 17. Outstanding decisions and assumptions (must be visible to engineering)

| Topic | Status / required owner or domain confirmation |
|---|---|
| State priority / multiple entities | Workbook does not define precedence, including fresh-vs-free boundary, pending order during active subscription, automatic period start with incomplete record/no plan, near-expiry vs active. Must agree authoritative resolved state and relevant context; no invented client fallback priority. |
| Near-expiry threshold | Not defined in HOME-01; NTF-02 reminders at 7 and 2 days are not threshold. Obtain resolved variant and actual day count. |
| Care/discovery tab | Workbook without subscription vs owner without active subscription; pending-start, queued, expired, suspended and cancelled cases unresolved. Provisional fixtures in §11, not production rules. Preserve historical access. |
| Non-active hierarchies | Proposed split of row 233,234,236,241 actions; owner approved visual active state, not all eight alternative visual/interaction designs. Confirm before shipping. |
| Duration semantics | Inclusive current day vs elapsed days, rounding, timezone and extension handling require API contract. Display server values; fixture deliberately assumes 12 elapsed. |
| First-week education / doctor suggestions | Exact target content, recommendation source, free content preview configuration not supplied. Existing DOC/EDU modules, no ranking or new course invented. |
| Payment/response estimates | OD-06 pending; use configured times only. Workbook DOC-03 and PAY-04 refer to OD-15 for SLA, but actual OD-15 in sheet 10 row 16 is Tracker calendar. Flag inconsistency, do not assume SLA approved. OD-02 refund and OD-23 reversal decisions pending; not Home implementation. |
| Route/API contract | No inspected patient-app route map or endpoints. Semantic destinations in §9/§11; integrate with existing routes or explicitly agreed mock adapter. No new pages in this handoff. |
| Access/cache exceptions | Confirm secure offline storage and revocation, behavior when no eligible plan/recalled/suspended/cancelled or state cannot be resolved. Technical fallback not a new business state. |
| Visual measurements / assets | Exact colors, spacing, dimensions and motions here are proposed engineering tokens; reference raster not exact 390×844. Standalone full-res food photo and licensed font not supplied; use photo-only reference crop for prototype, obtain approved production asset and licensed font. No font file distributed. High-res app icon if needed requires brand master. |

## 18. Transfer instructions

Send this Markdown and the whole `assets/` directory together to the independent coding session. Relative reference paths must be preserved. Workbook remains the primary product source; all Home-specific state rows and core acceptance text are reproduced here for self-contained design implementation. If backend rules or other features must be implemented, consult authoritative workbook/API and owner rather than guessing from the handoff. Implement real responsive UI components, not a screenshot, and limit current scope to Home and required shared navigation integration. Report tests, assumptions and any missing integration dependencies. Do not redesign the approved Home or implement unrelated screens. End of handoff.
