# Shared component library

Implement one component per reusable role. Historical handoff tables are retained in full, not independent code definitions. This index specifies common invariants; feature-specific copy, data and dimensions remain in each linked handoff.

| Component | Screens | Visual specification | Tokens | Variants | Interaction | Responsive/a11y | Assets |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AppShell / AppHeader | All | Shared scroll/safe-area shell; 44 row, original ~104×43 wordmark, bell20–24; detail back variant | Canvas; page padding16 | Main header / nested back / focused footer | Bell opens existing notifications; back parent; actual unread only | Wrap title, 44 hit, RTL, no duplicate branding | official wordmark |
| SignatureBottomNavigation | HOME, DOC-01/02 | Charcoal r26, 64 base, center56 raised8 | bg.nav/action/onDark | care/discovery; selected/inactive center | Route-driven selection; five links; see NAVIGATION | Grow for long labels; safe area; aria-current | shared icons |
| PrimaryButton / SecondaryButton | All | h48 target/min44, radius16/pill, 15/24 700 | action/onDark; softRed/burgundy | filled, soft/outline, busy, disabled | One primary per Home state; no fabricated success | Wrap, focus, busy label, disabled state | optional directional icon |
| StatusIndicator | All | pill h24–28, 12/20 600 | semantic pairs; softRed/burgundy | verified, accepting, full, active, warning, error | Static authoritative state; not color only | Wrap, label + optional decorative icon | check/dot |
| DoctorCard / DoctorIdentity / DoctorPortrait | DOC-01, DOC-02, PKG-01 | card r24, name15/24; 88×96 directory portrait, organic mask; hero variants | surface, border.light, softRed | list, profile hero, package compact; text-only Home doctor summary | Profile route by stable ID; no full capacity buy | photo68×76 narrow, long text wrap, alt if meaningful | fictional portraits |
| FilterChips / FilterSheet / SearchField | DOC-01 | h44–48, r16/pill; sheet r24 top max~85% viewport | action, softRed, surface | quick selected, draft modal, empty query | Filter per source; search/AND-OR/clear proposal; focus restore | RTL horizontal scroll, keyboard, modal semantics | Search, sliders, close |
| OrganicBrandCurve / Hero | HOME, DOC-01 referral, DOC-02, PKG-01 | Clipped crimson curve on matte charcoal, r20/24 | crimson, burgundy, charcoal | subscription, compact referral, physician, package | Decorative; never click or encode data unless defined progress | Solid text backing; SVG/CSS fallback | vector/CSS |
| ResponseAvailability / PolicySection | DOC-02, PKG-01 | r20, pad12–16, heading18/28, body14/22 | surface/softRed | days, hours, SLA, leave; policy text | Actual configured conditions; optional disclosure; no booking | Stack narrow, readable full terms | clock/calendar optional |
| PackagePreviewCard | DOC-02 → PKG-01 | r24, pad12, title15/24, price18/28, CTA44 | surface/action/burgundy | sellable, details-only proposed, none | Link by package ID, no order side-effect | wrap quantities/price; no image dependency | optional decorative food |
| EntitlementCard | PKG-01 | r20, pad12–16, quantity24/36, body14/22 | softRed/burgundy | count, boolean, optional configured service | Read-only exact version data | Grid wraps/stack; semantic list | clipboard, refresh, chat |
| EducationalContentCard / ContentAccessIndicator | DOC-02 | cover16:9 r16/20, title15/24, lock label12/20 | surface/neutral | free/authorized/locked | Actual access reason; no unauthorized media | Readable text backing, accessible label | thumbnail missing; lock |
| PaymentMethodSummary / TreatmentJourney / AutomaticStartNotice | PKG-01 | r20/24, vertical ordered steps, concise notice | surface, charcoal/softRed | configured start/terms | Informational only; no bank details pre-order, no completed ticks | Wrap steps, no motion required | card icon / CSS or SVG |
| FixedPurchaseBar | PKG-01 | r26 dark, price18/28, CTA≥44, same shell footer | charcoal/action/onDark | available, pending, hidden unavailable | Create order once per intent, result route only; no automatic payment | Grow if required, reserve height, busy/accessible | none |
| EmptyState / LoadingState / ErrorState / ConnectionStatus | All | Shared concise Persian copy, skeleton geometry, retry CTA44 | neutral/warning/error | empty, filtered-empty, offline, restricted, partial error | Retry same safe query, no duplicate orders; authorized cache only | polite live regions; preserve focus | optional icons |

[Screen inventory](../00-project/DESIGN-INVENTORY.md). No frontend code included.

## Referral variants and reusable controls (v0.5.0)
| Component | Screens | Visual specification / tokens | Variants / interaction | Responsive / accessibility / assets |
| --- | --- | --- | --- | --- |
| GoalSelectionGroup / GoalSelectionCard | DOC-03 05A | 2-column gap8, 56–64 content-height, r16, selected softRed/action border/check, icon20–24, text14/22/600 | Proposed single-select; multi only if configured; no assumed prefill | Stack at narrow widths; native radio/check, 44 target; shared outline icons |
| ShortFormField / BudgetSelector / DoctorGenderSelector | DOC-03 05A | label15/24, min48 input, r16, pad12; textarea64+; gender chips min48 | Configured rules/options, no fixed production taxonomy; selected text+check; validation errors | Native labels/legend, focus, errors, 44 targets, wrap, keyboard; no new assets |
| ReferralStatusHero / ResponseTimeNotice | DOC-03 05B | shared charcoal OrganicBrandCurve r24 pad20; compact 220–280 auto height; label12/20, message20/30, body14/22; notice r20 pad12 | four server states; optional actual configured timing; no queue/progress | Grow for text, semantic status, contrast, shared headset/clock/calendar |
| ReferralRecommendationCard | DOC-03 05C | composition r24 pad12 using DoctorIdentity/Portrait, StatusIndicator, PackagePreviewCard and existing primary/secondary buttons | 1–2 human suggestions, same or different doctors; availability guard; profile/details links | Stack actions at320, preserve exact price, wrap name/title; reuse portrait asset, optional decorative food |
Reuse AppShell, AppHeader, Primary/SecondaryButton, SignatureBottomNavigation and Empty/Loading/Error components (no duplicated definitions). Form footer is inline CTA, status/recommendations use tabs. See [complete DOC-03 specifications](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md).

## AUTH onboarding variants — v0.6.0
| Component | Screens | Visual specification / tokens | Variants / interaction | Responsive / accessibility / assets |
| --- | --- | --- | --- | --- |
| AuthLayout / AuthBrandHeader | 06A–D | Shared canvas, welcome charcoal curve r24, compact detail header 44–56, logo original, 16 padding | Focused no tabs; welcome variant, RTL right back | Scroll/keyboard/safe areas; shrink decorative area first; brand artwork only |
| MobileNumberInput / PersianNameInput | 06A/C | min48–52 r16 pad12, label15/24, body14/22, focus/action, shared input/error | Full phone editable LTR, names separate RTL, normalized numeric inputs; actual validation | Native labels/keyboard/leading zero; wrap at320; icons decorative |
| OTPInput / OTPValidityTimer / OTPResendControl | 06B | one segmented logical input min56 r16, digits24/36; neutral timer card r20, timer18/28 | six digits, paste/autofill, authoritative 120/60 deadlines from same issue; disabled action until six and eligible | LTR isolation, one tab stop, no each-tick announcements; shared clock/phone icons |
| AuthenticationErrorNotice / SupportContact | 06A–D | shared error pair, body14/22, support burgundy link min44 | exact SMS/wrong/expiry/restricted messages; configured support | inline linked errors, live state changes, no fake contact |
| GenderSelector / JalaliDatePicker | 06C | shared min48 r16, date control/sheet, label15/24 | user gender from configured options, full Jalali date, empty default; validation per service | grouped controls, day/month/year labels, modal focus, no age substitute |
| GoalSelectionCard / Group | 05A and 06C | reuse existing selection card; 2–3 columns based on fit, min64 content, r16 | AUTH-02 exact six categories, no default; DOC-03 taxonomy separately configured | keyboard/radio and check, wrap, 44 target; no clinical inference |
| ConsentDocumentLink / ConsentCheckbox / RegistrationSubmitButton | 06D | links min56 r20, checkbox24 with whole row ≥44, softRed mandatory/neutral optional, shared disabled button | open full current documents; independent unchecked controls; mandatory gate, optional not blocking | semantic checkbox and doc modal focus, readable wrapping; file/shield icons |
See [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md) for exact copy, data and state-specific behavior. No duplicated primary buttons or separate app shell.

## Payment group 07 (v0.7.0)
Reuse AppShell, AppHeader/BackButton, Primary/SecondaryButton, Input, JalaliDatePicker, ErrorNotice, SupportContact, semantic indicators, organic vector curve, SignatureBottomNavigation. New shared commerce variants: OrderSummary, OrderIdentifier, FinancialAmountCard, PaymentDeadline, PaymentStatusIndicator, DestinationAccountCard, CopyControl, PaymentInstructions, PaymentSubmissionForm, ReceiptUploader, PaymentReviewNotice, PaymentResultCard, RejectionReason, FinancialBreakdown, SupplementaryPaymentSummary, OrderHistoryCard, OrderCancellationDialog. Use content-driven sizes and 44px touch targets; actual amounts/units/deadlines and finance decisions from service. Full per-component specifications: [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md). No duplicated catalog records or new palette.

## Group 08 additions (shared tokens, not separate system)
| Component | Reuse / variant |
| --- | --- |
| SubscriptionOverviewCard | Home subscription overview; light/dark, waiting/expired variants |
| SubscriptionStatusIndicator | Shared semantic status pill |
| PeriodProgressRing | Home duration visualization variant; text equivalent |
| TreatmentDateRange | Shared date display, actual vs expected |
| DoctorIdentity | Reuse DOC-01/02 without portrait |
| EntitlementBalanceCard | PKG entitlement variant; remaining counts / boolean |
| CareFeatureCard | Shared action card |
| MedicalRecordStatus | Status and consent-gated intake link |
| AutomaticStartNotice | Reuse PKG notice, configured dates |
| RenewalAction | Shared primary/secondary action, current eligibility |
| SubscriptionQueueTimeline | Connected current/next cards |
| QueuedSubscriptionCard | Snapshot, expected date, no currently usable queue services |
| ExpiredSubscriptionNotice | Read-only history and actual restrictions |
| HistoricalAccessCard | Authorized read-only entry row |
| SubscriptionHistoryCard | Period card, not payment record |
| SubscriptionHistoryTimeline | Current/next/past grouping |

Full dimensions, copy, variants, accessibility: [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
Component additions and reuse (detailed specification in [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md)).


Dimensions/typography/color tokens refer to §3. Every target ≥44, use semantic heading/button/label, natural RTL focus order, announce status changes politely (errors assertive when actionable), visible focus and wrap. Component names proposed, map to existing repo names. Data described as view-model needs, not API fields. Each row specifies purpose/layout, copy, variants, data and interaction/validation/accessibility. Shared components must be reused not cloned.

| Component | Purpose, geometry, tokens, icons | Data / variants / exact Persian copy | Interaction, validation, responsive and accessibility |
|---|---|---|---|
| MedicalConsentCard | Intro charcoal hero r24 pad16 gap12; clipboard/shield40; title18 body14 onDark | Applicable consent type/version, intro only; «رضایت‌نامه خدمات پزشکی» | Decorative icon hidden; no clinical/legal guarantees, height wraps |
| ConsentDocumentLink (reuse AUTH) | Full row min56 r20 pad12, file/shield22, chevron-left destination, name15 | Document title/version/authorized full text; «مشاهده متن کامل»، «نسخه نمونه — نیازمند تأیید» | Link/button with descriptive name, return focus, loading/failed unavailable; don't mark accepted |
| ConsentAcceptanceControl (reuse) | Soft red panel r20 pad12, checkbox24 with full 44+ row, body14/hint13 | Checked state/current versions, «الزامی برای ورود به فرم پزشکی» | Initially false, keyboard/label, reset on version change, server ack gate; wrap |
| MedicalRecordOverview | Charcoal overview r24 pad16 with progress+status; column at narrow | Record ID, authoritative status, actual counts, permissions; «وضعیت پرونده پزشکی» | No clinical progress or guessed next action; accessible section title |
| RecordCompletionIndicator | Ring 96–104 or shared bar h8; crimson track dark; 24/36 number | Valid saved required count/total and optional count separately; «تکمیل اطلاعات ضروری» | Text alternative; 0/0 undefined show count/empty; no fake percent; reduced motion |
| MedicalRecordSectionCard | Neutral/light rows min60 r20 pad12, icon22, name15/meta12 | Assigned section ID, title, completion, permissions; «تکمیل‌شده» / «در حال تکمیل» / «تکمیل‌نشده» | Open authorized section; status not MR enum; dynamic list, wrap long titles |
| DynamicFormRenderer | Stack full-width section r24 padding16 gap12; no extra taxonomy | Published version, section/field defs, answers, allowed edits, saved step | Render configured field types in order; no MR-06; validate before advance/final, stable keys; field focus |
| FormStepIndicator | Horizontal compact current n/total, optional scrollable step labels; h44+ | Current/total from config, actual completion separately; «مرحله ۱ از ۴» example | aria current step; no clickable future bypass; collapse labels to current/total at 320 |
| DynamicField | Label 15, input min48 r16, helper/error13, visible unit/options | Type, label, required, constraints, options, value, permission, provenance; «الزامی» / «اختیاری» | Text/number/date/single/multi/file; normalize digits, keyboard, native accessible roles; disabled/read-only only authorized |
| FieldValidationMessage | Inline beneath field, error text#9E1730 icon16, no color-only | Field id, actual error code mapped to safe Persian; «این فیلد الزامی است.» | Associate with field (described-by), focus first invalid; no raw server response |
| AutosaveIndicator | Inline cloud/check/alert 16, meta12/hint13; status near actions | Dirty/pending/ack/failure/revision/last time; «در حال ذخیره…»، «ذخیره شد»، «تلاش مجدد» | Live polite, retry min44 on failure; no ack for pending/offline; no sensitive timestamp logs |
| MeasurementInput | Numeric field min48, unit fixed adjacent, label15 | Number with configured unit/limits, e.g. «قد شما»، «سانتی‌متر» | Numeric keyboard, Persian/Latin normalize, blank distinct zero, validate service; unit announced |
| MedicalDocumentCard | Row min76–96 r20 pad12, file icon32–40, title15/meta12, button outline | ID/name/category/date/type/size/authorized action; «مشاهده» | Fresh temporary link, no public URL; long filename wrap, stack button at narrow; named action |
| DocumentCategoryFilter | Scroll chips min44 each, selected action/white, others neutral border | Category IDs and labels; «همه مدارک»، exact 5 categories | Actually filters list/count, aria-pressed, scroll and keyboard; reset to all for empty filter |
| MedicalDocumentUploader | Full-width CTA h48, accessible sheet r24 pad16, file/camera controls min44 | Selected file/category/date, allowed types/10MB, upload id, permission; «افزودن مدرک پزشکی» | Web picker, image compression/location removal, actual MIME/size/server validation, no OCR or deletion |
| UploadProgressIndicator | Per-file row min56, bar h8, icon/label, error action | Actual progress/stage/ack/error, «در حال بارگذاری…»، «تلاش مجدد» | Progressbar only numeric when actual, announce milestones not every byte; retry failed only |
| MedicalRecordStatus (reuse 08B) | Status chip r8/pill, text12 + icon16; warning/neutral/green semantic | Exact 5 MR-04 states, no fake completion enum | Server authoritative, green only approved/completed items, not incomplete; text alternative |
| MedicalReviewTimeline | Vertical or responsive row, nodes 24–32, connector matte, text14 | Actual event history/status; «ارسال‌شده»، «در بررسی»، «نتیجه بررسی» | Needs-completion conditional branch only; no percent or fake queue; ordered semantic list |
| CompletionRequestCard | Dark metadata r24 pad16, message on light r20; doctor identity | Request ID/date/assigned doctor/patient-visible message/status; «نیازمند تکمیل» | Auth current request; no confidential notes; wrap long message, no photo |
| RequestedItemChecklist | Dynamic rows r20 min80 pad12–16, icon24, status, action | Requested field/document ids and actual validated completion; «موارد درخواستی»، «تکمیل اطلاعات»، «افزودن مدرک» | Only requested items; shared dynamic renderer/uploader; no arbitrary requiredness; stack actions at 320 |
| SupplementarySubmissionForm | CTA h48–52 + secondary + compact notice; r16 action | Current request/versions/validity/ack, «ارسال اطلاعات تکمیلی» | Disabled until required items valid/confirmed; no repeated submission, refetch unknown outcome; next route actual review status |

Other reuse: AppHeader/back, PrimaryButton/SecondaryButton, AuthLayout/focused shell, JalaliDatePicker, StatusIndicator, ErrorNotice, DoctorIdentity from Group 08, ReceiptUploader file selection shell from Group 07 but medical constraints and service separate, skeleton/empty, notifications. GoalSelectionCard style can be reused for configured selections, not DOC-03 taxonomy. No independent new icon files required; shared Lucide or repository equivalent, use CSS/SVG for progress/timeline/organic curves with semantic equivalent. Need original brand assets; no source medical photos, illustrative file icons vector; if preview fixture use inert blank synthetic file (not included, no real PHI). Full legal docs not supplied.


## Group 10 — v0.10.0
New/reused nutrition variants, no independent system. Full component spec in [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


All components inherit section 3 tokens, type, RTL, focus, wrapping, 44px touch, screen reader semantics, and dynamic widths. Sizes below min/approx CSS px, grow with content. Icons listed are shared suggestions; accessible labels override decorative icons. For noninteractive display, validation = authoritative data/permission and no fake placeholders. Common error/loading variants inherit section 11.

| Component | Purpose/layout/dimensions & tokens | Copy & data | Interaction/variants/validation/accessibility |
|---|---|---|---|
| NutritionPlanHero | 100% charcoal radius24, padding16, gap12, photo left max35%; planTitle22/32, meta12/20, CTA48+ | «برنامه فعلی»، «برنامه غذایی»، doctor, version, issue/validity, type, instructions, current authorization | primary view, secondary download, wrap/stack below 360; only authorized published; decorative image alt empty; H2 |
| NutritionPlanVersionIndicator | inline compact pill radius8, padding4/8, status12/20/600, layers icon | «نسخه ۲»، «نسخه قبلی» from actual version/current | read-only text, never click or infer current by version; wraps |
| NutritionPlanHistoryCard | surface border radius24 padding12/16; meta rows, two CTA min44; name15/24 | «برنامه اولیه»، «مشاهده»، «دانلود»، version, issue, validity, doctor | authorize both actions; hide draft/recall; wrap at 320; separate accessible action labels include version |
| PlanValidityDateRange | flex wrap, gap8, calendar icon, meta12/20 | «تاریخ صدور: …»، «اعتبار: …» real dates | separate from subscription; absent end omit or «تاریخ اعتبار ثبت نشده است» [P]; no phase2 expiry badge; readable date order |
| DoctorInstructionsCard | surface or softRed padding12–16 radius20; body14/22 | «توضیحات پزشک»، actual doctor text, optional identity | omit if absent; optional expand/collapse, aria-expanded, preserve line breaks, no rewriting advice |
| DocumentViewer | charcoal frame radius20 padding8; actual PDF/image responsive surface fit | «مشاهده برنامه غذایی»، authorized document/version/type | scroll/pan zoomed document, PDF/image/load/error/offline/recall, no file mutation, no overlay; accessible region and focus |
| PDFPageNavigation | compact toolbar 44px min controls, gap8, onDark text12/20, chevrons | «صفحه … از …»، «صفحه قبل»، «صفحه بعد» actual count/index | PDF only; disable ends, keyboard, announce page change politely; image hidden; separate row narrow |
| DocumentZoomControls | toolbar44 min, plus/minus/fit, percent label; charcoal/neutral | «بزرگ‌نمایی»، «کوچک‌نمایی»، «تناسب با عرض»، actual zoom | explicit buttons and gestures; disabled bounds, actual percent; no browser zoom lock; expanded optional accessible |
| DocumentDownloadAction | shared secondary/primary depending context, 44–52, download icon, CTA15 | «دانلود رژیم»/«دانلود»، exact version/file access | request authorization, temporary link, error/retry, no fake completion or consumption; accessible label version |
| OfflineAvailabilityIndicator | compact neutral or confirmed stored success surface radius20 padding12, cloud icon | «آخرین نسخه برای مشاهده آفلاین ذخیره شده است.» only usable copy | read-only, variant no copy/pending/stale; don't conflate connection with cache status; text+icon |
| SynchronizationStatus | warning/neutral banner padding12 radius20, body14/meta12 | «آفلاین — آخرین به‌روزرسانی …»، version/time, reconnect status | authoritative timestamp, polite state announcements, no constant ticking; no sensitive text in logs; revalidate |
| RevisionEntitlementIndicator | compact softRed row radius20 padding12, count24/36 and optional bar | «اصلاح رژیم: ۱ از ۲ باقی‌مانده»، main ۰ از ۱; actual balance | noninteractive, accessible count and bar label; zero/unknown/loading; no radio visual; no decrement on view/submit |
| RevisionReasonCard | 2-column 8–12 gap, min88 height, radius20, selected action/white check, unselected outline | four exact reason labels and recognized value | radio-group proposed pending cardinality; no default, keyboard arrows/Space and labels, selection text/check; long labels wrap |
| RevisionRequestForm | form stack gap16, field min96 textarea grow, CTA52, softRed notice | labels/placeholder and exact CTA §6; selected reason, description, plan/version, eligibility | input validation as confirmed, disabled during invalid/submitting/zero, inline errors with describedby, retry and dirty exit; no offline success |
| RevisionRequestSummary | surface radius24 padding16, label/value rows gap8, full-width description | «جزئیات درخواست»، «پزشک مسئول»، «نسخه مرتبط با درخواست»، «تاریخ ثبت درخواست»، «دلیل درخواست اصلاح»، «توضیحات شما» | same request ID, read-only, no arbitrary reason/description; long text wraps; missing authorized data explicit; no edit |
| RevisionStatusCard | charcoal radius24 padding16, request/check icon 32–48, title22/32 | «درخواست اصلاح رژیم شما ثبت شد.» and confirmed message §7 | only server-confirmed result; icon means received not approved; loading/error separate; no percentages or SLA |
| RecalledPlanNotice | warning/neutral surface radius20 padding12–16, info icon, body14/22 | «این برنامه در حال حاضر در دسترس نیست.» and team guidance | no access to recalled file, no other patient info, no recall button; authorized support route if available; announce status, focus notice after revocation |

Shared components reused: AppShell, AppHeader, SignatureBottomNavigation, DoctorIdentity, PrimaryButton/SecondaryButton, status indicators, EntitlementBalanceCard pattern, GoalSelectionCard style (not goal data), form label/error/textarea, empty/loading/error, notification, document file auth service from 09D, PWA layout. No new global tokens or independent icon set. Micro-interactions [P]: pressed/selected/focus state 100–180ms, modest opacity; no confetti or attention-grabbing animation; reduced motion removes nonessential transition; screen reader live region polite for network/save state, assertive only blocking errors when needed; avoid announcing every zoom/progress tick. Use logical tab order RTL, visible focus, aria-current only actual selected nav; explicit accessible names for icons; text 200% zoom no clipping; PDF content not guaranteed accessible if original untagged (record limitation).


## Group 11 — v0.11.0

All rows inherit §3 typography/tokens/spacing, icon family, RTL, focus/44px controls, reflow at320–430 and authorization constraints; dimensions are proposed CSS-pixel targets not measured screenshot pixels. Body labels are real text, no decorative-only indicators; list item semantic links, no nested interactive controls. Variant and required data/behavior/test below are specific to each component. Reuse AppShell, AppHeader, BackButton, SignatureBottomNavigation, Primary/SecondaryButton, StatusIndicator, ErrorNotice, SupportContact, shared input/textarea, attachment and retry primitives (do not reuse clinical limits for ticket). 

| Component / features | Layout, token, typography, icons | Exact copy / data, variants | Interaction, validation, responsive and accessibility |
|---|---|---|---|
| MessagesHub — MSG-01/05 HOME-02 | 16 pad, gap16, H1 22/32, 3 independent sections | «پیام‌ها»، «گفتگوهای قبلی»; current/history arrays, support counts, nav mode | separate query states; no global chat; accessible sections, no count if unknown |
| CareConversationCard — MSG-01 | charcoal r24 pad16, title18/28, body14, message icon22, photo ≤35% optional | «گفتگوی درمانی»، «ادامه گفتگو»، doctor/team/package/status/preview/time/count/id | opens exact thread; auto-height, at320 remove photo; unread not color-only |
| HistoricalConversationCard — SUB-05 MSG-01 | white r20 pad12, text16/24, history icon20 | «پایان‌یافته»، «مشاهده گفتگو»; prior subscription and end, physician, permission | read-only authorized history, long name wrap, no send |
| SupportEntryCard — MSG-05 | softRed/white r24 pad16, headset24, title18 | «پشتیبانی هیل‌فیت»، «مشاهده تیکت‌ها»، active count | eligible free users, count real, CTA min44 |
| ConversationHeader — MSG-01 DOCM-03 SUB-05 | charcoal r20 pad12–16, auto120–150, white/meta muted, calendar/doctor icons20 | doctor/name/title, package/status, dates, schedule | compact stack, no photo/presence; fixed above scroll where practical, no extra action |
| ResponseHoursIndicator — MSG-01.3/.7 DOCM-03 PKG-02 | muted text12/20 on dark, clock20, row/stack | «ساعات پاسخگویی»، «زمان پاسخ وعده‌داده‌شده»; actual config/leave/next period | no universal SLA, hide unavailable fields or safe unavailable label, readable wrap |
| EmergencyDisclaimer — MSG-01.4 | error/warning surface r16 pad12, icon20, min44 auto, body14/22 strong | «این گفتگو جایگزین اورژانس نیست — ۱۱۵» | always visible above therapy, no hidden menu, screen reader note; no automated emergency detection |
| MessageList — MSG-01/05 | flexible vertical scroll, gap8–12, list semantics | authorized chronological messages, date, pagination/loading/empty | preserve anchor, fetch only authorized, no fake message; announce new messages politely |
| MessageBubble — MSG-01/05 | max82% (88% narrow), r16 pad12, patient softRed right, incoming white left, system neutral | actual text/file, sender/time/delivery for care; support separate | no clipping, preserve newlines, isolate filename and URLs, accessible reading order; no edit/delete/reactions |
| MessageSenderIdentity — MSG-01/04 | 13/20 600, role text optional icon16 | «مریم احمدی — تیم درمان»، «دکتر مهسا رضایی — پزشک»، «پیام خودکار» from actual sender | no arbitrary role, no photo/presence, names wrap |
| DateSeparator — MSG-01 PLT-04 | centered neutral pill r999 pad4/12, 12/20 | «۳ دی ۱۴۰۵» computed date group | actual timezone, chronological DOM, avoid stale “امروز” |
| MessageDeliveryIndicator — MSG-01.1/.5/.6 | 12/18, clock/check/double-check/alert icons16; warning/error states | «در صف ارسال»، «در حال ارسال»، «ارسال‌شده»، «خوانده‌شده»، «ارسال نشد» | server ACK/read, accessible text, retry min44; no support read receipts absent contract |
| MessageComposer — MSG-01 | bottom white, input48–120, send48, clip44, gap8, safe inset | «پیام خود را بنویسید…»، «ارسال پیام»; text/validated attachment, eligibility | explicit multiline, disabled invalid, stable ID, upload+send only allowed, above IME, no microphone |
| MessageAttachment — MSG-01.2 PLT-05 | r16 file tile pad8–12, icon24, optional thumb, name14/meta12 | file display name/type/size, «مشاهده فایل»، «دانلود»، progress/fail | authorized access, temporary link, actual config; retry and remove pending only, not sent; accessible filename |
| OfflineMessageIndicator — PLT-02 | warning/neutral r16 pad8–12, wifi-off20, body13/20 | «آفلاین — آخرین به‌روزرسانی …»، queued/pending actual state | don't hide fixed emergency note; reconnect revalidate, no false delivery; status polite |
| ExpiredConversationNotice — SUB-05/10 | light warning r20 pad12–16, action h52 and secondary min44, stack narrow | exact §5 notice + «تمدید اشتراک»، «ارتباط با پشتیبانی هیل‌فیت» | read-only, no send/attachment/queue retry; actions authorized, no guaranteed response |
| SupportTicketCard — MSG-05 | white r20 pad12, title16/24, meta12/20, ticket icon20 | ID, subject, category/status/update/preview/unread, «مشاهده جزئیات درخواست» | whole card link or separate CTA not nested; closed ≠ refund, wrap ID and subject |
| TicketCategorySelector — MSG-05/.1 | 2 col gap8–12, tile min76–100 r16, icon24, check/outline | six labels per §7, selected category, conditional complaint | radio semantics [P], no preset on fresh, selected check/text, one col if scaling |
| TicketStatusIndicator — MSG-05 | badge r8, padding4/8, 12/20; warning/neutral | «باز»، «در حال رسیدگی»، «منتظر کاربر»، «بسته» | actual status only, unknown fallback, no color-only, no SLA timer |
| SupportTicketForm — MSG-05 | 16 pad, gap12, input48 textarea112+, button52 | «عنوان درخواست (اختیاری)»، «توضیحات درخواست»، «ثبت درخواست» | category/message required, no length invented, conditional notice, no attachment, ack ID route, preserve draft safe |
| ComplaintHandlingNotice — MSG-05.1 | softRed r16 pad12, alert20, body14/22 | «درخواست شکایت شما از طریق مسیر مدیریتی محدود بررسی می‌شود.» | only selected complaint, no unapproved SLA/manager details, screen reader note |
| TicketDetailsHeader — MSG-05 | charcoal r24 pad16, ID LTR 14/22, title18, meta12 | ID, subject, category/status, «تاریخ ثبت»، «آخرین به‌روزرسانی» | compact auto-height; wrap metadata, no clinical data or financial confirmation |
| TicketReplyComposer — MSG-05/.2 | same input/send shell, no clip by default, safe inset | «پاسخ خود را بنویسید…»، «ارسال پاسخ» | nonblank text and server canReply, no offline queue, no read tick, no submit before ACK |
| TicketReopeningNotice — MSG-05.2 | neutral/warning r16 pad12, info20, optional CTA52 | exact §8 reopening/expired-window copy, closure eligibility/prior ref | server rechecks deadline, same ID reply or new referenced ID; no last-message calculation |
| UnreadCounter — MSG-01/05 NTF-01 | compact pill min24, numeric12/20, action white contrast | «۲ پیام خوانده‌نشده» / «۱ پاسخ خوانده‌نشده» actual count/context | not global count, no repeated badges, no interactive hit unless actual destination, aria-label count |


Full screen variants and states: [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
Reuse AppShell, AppHeader, SignatureBottomNavigation, Primary/SecondaryButton, PersianNameInput, GenderSelector, JalaliDatePicker, GoalSelectionGroup/Card, ConsentDocumentLink and shared modal/error/status primitives. Group-specific: AccountProfileCard, AccountQuickAccessGrid, AccountSettingsItem, ProfileForm (reuse 06C controls), ReadOnlyMobileField, ConsentDocumentCard, ConsentStatusIndicator, MarketingConsentCard/Withdrawal, ChangeMobileRequestSheet, LogoutConfirmationSheet, AccountDeletionRequest, RestrictedAccountNotice. Specs, Persian copy and state behavior in [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md).

## Group 14 — v0.13.0
Reuse AppHeader, UnreadCounter, SignatureBottomNavigation, EmptyState/ErrorState. New/extended NotificationBell, NotificationUnreadBadge, NotificationSummaryCard, NotificationFilter, NotificationDateGroup, NotificationList, NotificationItem, NotificationEmptyState, NotificationErrorState; single authoritative account-wide counter, distinct from message counts. Detailed dimensions, state, copy and a11y in [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md).
