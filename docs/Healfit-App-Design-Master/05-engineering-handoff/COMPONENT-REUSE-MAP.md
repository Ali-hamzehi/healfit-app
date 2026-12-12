# Shared component reuse map

| Component | Use across screens | Implementation approach |
| --- | --- | --- |
| AppShell / AppHeader | All | One shared implementation; feature variants per All handoffs |
| SignatureBottomNavigation | HOME, DOC-01/02 | One shared implementation; feature variants per HOME, DOC-01/02 handoffs |
| PrimaryButton / SecondaryButton | All | One shared implementation; feature variants per All handoffs |
| StatusIndicator | All | One shared implementation; feature variants per All handoffs |
| DoctorCard / DoctorIdentity / DoctorPortrait | DOC-01, DOC-02, PKG-01 | One shared implementation; feature variants per DOC-01, DOC-02, PKG-01 handoffs |
| FilterChips / FilterSheet / SearchField | DOC-01 | One shared implementation; feature variants per DOC-01 handoffs |
| OrganicBrandCurve / Hero | HOME, DOC-01 referral, DOC-02, PKG-01 | One shared implementation; feature variants per HOME, DOC-01 referral, DOC-02, PKG-01 handoffs |
| ResponseAvailability / PolicySection | DOC-02, PKG-01 | One shared implementation; feature variants per DOC-02, PKG-01 handoffs |
| PackagePreviewCard | DOC-02 → PKG-01 | One shared implementation; feature variants per DOC-02 → PKG-01 handoffs |
| EntitlementCard | PKG-01 | One shared implementation; feature variants per PKG-01 handoffs |
| EducationalContentCard / ContentAccessIndicator | DOC-02 | One shared implementation; feature variants per DOC-02 handoffs |
| PaymentMethodSummary / TreatmentJourney / AutomaticStartNotice | PKG-01 | One shared implementation; feature variants per PKG-01 handoffs |
| FixedPurchaseBar | PKG-01 | One shared implementation; feature variants per PKG-01 handoffs |
| EmptyState / LoadingState / ErrorState / ConnectionStatus | All | One shared implementation; feature variants per All handoffs |

Refer to [component library](../01-design-system/COMPONENTS.md) for visual and interaction specs. No duplicate shell, records, formatters or token files. Existing codebase and AGENTS.md govern file layout and tooling.

DOC-03 reuses AppShell/AppHeader, shared buttons, StatusIndicator, DoctorIdentity/Portrait, PackagePreviewCard, OrganicBrandCurve, Empty/Loading/Error, SignatureBottomNavigation (05B/C). New feature composition: GoalSelectionGroup/Card, short form fields, ReferralStatusHero, ResponseTimeNotice, ReferralRecommendationCard. Central definitions in [components](../01-design-system/COMPONENTS.md); [DOC-03](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md).

## Group 06
Reuse AppShell focused variant, AppHeader/BackButton, PrimaryButton/SecondaryButton, shared input/error/loading and modal, DOC-03 GoalSelectionCard (visual only, separate business model), tokens and existing user state. New shared-capable AuthLayout/AuthBrandHeader, MobileNumberInput, single OTPInput with OTPValidityTimer/OTPResendControl, PersianNameInput/GenderSelector/JalaliDatePicker, ConsentDocumentLink/ConsentCheckbox, profile and registration composition. Do not fork component library. [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md).

## Payment delta
Shared AppShell, Header, SignatureBottomNavigation, buttons, input/date picker, status/error, SupportContact, doctor/package identity. New reusable finance components listed in [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md), implement once, no duplicate models. Separate order, evidence, verification, refund, subscription presentation and state. No new icon family.

## Group 08
Reuse AppShell, AppHeader, SignatureBottomNavigation, DoctorIdentity, Primary/SecondaryButton, status pill, date formatter and PKG entitlement components; add subscription overview, balance, lifecycle/queue timeline/history and archive entry variants. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
Reuse AppShell, AppHeader, SignatureBottomNavigation, Primary/SecondaryButton, status, consent links/checkbox from AUTH, JalaliDatePicker, DoctorIdentity, MedicalRecordStatus from SUB, uploader primitives from PAY with separate medical constraints. New medical overview, completion indicator, dynamic form/field/step, autosave, measurement, medical document card/filter/uploader/progress, review timeline, request card/checklist/supplementary form; details [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
NutritionPlanHero reuses charcoal hero/DoctorIdentity; HistoryCard compact surface; DocumentViewer uses secure file service from 09D; RevisionReasonCard uses selection style from goal cards (different data); RevisionEntitlementIndicator reuses read-only balance; shared AppHeader/Buttons/Status/Navigation and PWA. Full 17-component spec [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
Group 11 reuses header, nav, cards, buttons, input/textarea, status/error, offline indicator, file service patterns (not medical file limits). 25 feature component specs in [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md) §12; share message primitives not clinical authorization. No new palette.


## Group 13 — v0.12.0
Reuse 06C profile fields and goal/date selection; 06D and 09A consent flows; existing 07G/08E/09B/11D/E and app shell. Account-specific cards/rows/sheets use canonical tokens. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
Group14 uses existing AppHeader bell, UnreadCounter, EmptyState/ErrorState, existing navigation, date helper, identity, consent and route services; extend with the nine notification components in [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md).
