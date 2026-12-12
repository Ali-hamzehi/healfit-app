# Codex start prompt — design package v0.13.0

You are implementing Healfit inside the existing patient-app frontend repository. Read AGENTS.md and inspect the existing app, routes, tokens, entities, mock services, tests and build scripts before editing. Read [implementation guide](IMPLEMENTATION-GUIDE.md), [inventory](../00-project/DESIGN-INVENTORY.md), the original workbook and all thirteen completed screen-group handoffs. Treat shared design system as proposed implementation tokens, explicit owner decisions as approved; preserve prior approved visuals and corrections. Do not initialize a new app, overwrite AGENTS.md, invent backend contracts, use screenshots as UI, expose sensitive data, or implement beyond approved scope. Use one shared doctor/package registry; resolve mock ID collision as documented, not production change. Preserve manual card-to-card workflow and no subscription activation before valid approval. Implement incrementally per guide; if downstream route/service not ready, record boundary and keep mock isolated. Run existing checks and report exact results, unresolved decisions and files changed. No acceptance criterion is already passed. Do not generalize focused purchase or referral form navigation exceptions. Implement DOC-03 form/status/recommendations with shared IDs and authorized human recommendations; never auto-assign, create order, or invent SLA/validation. Ask owner for unresolved production policy rather than making it up.

Implement Group 06 from [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md) before protected flows. Use actual selected references unchanged as visual guidance, apply documented corrections (11-digit synthetic phone, disabled six-digit gate, synchronized deadlines, RTL back, no arbitrary date/goal default, independent unchecked consents). No bottom tabs while authenticating. Profile/terms precedence unresolved; gate all mandatory requirements. No real SMS or invented production APIs, no legal text fabrication, no medical consent during signup. Do not assume NTF-03 is Phase1; AUTH-03.1 marketing withdrawal is. Preserve all prior approved screens and repository instructions.

Group 07: read [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md) and [PWA requirements](PWA-REQUIREMENTS.md). User-facing manual payment only; no new repo/real bank integration/CRM. Use seven selected immutable references and corrections, exact canonical amounts, inert bank placeholders, state separation, evidence OR, same order supplementary, valid approval before subscription, health consent before intake. Owner requires installable PWA across all screens. Verify no private-cache/offline mutation, safe-area/browser/standalone and unknown result recovery. Do not claim tests passed without evidence.

## v0.8.0 additional scope
Group 08 approved references and self-contained [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md). Use existing repo and shared design system; implement all five views and textual states only within approved boundaries. Date/queue/nav/clinical access contracts open; no production assumptions or backend claims. Previous seven handoffs retained. PWA permanent.


## Group 09 — v0.9.0
Read [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md) and use actual six selected references. Preserve existing screens; extend dynamic consent/forms/documents/review/request with authorized mock services, use canonical shared components, correct visual discrepancies per handoff, no internal notes/flags, no general sensitive cache, no invented API or clinical protocol. Legal/medical/security gates open. 29 approved images / 9 handoffs, no software verification.


## Group 10 — v0.10.0
Read [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md) and four approved references; correct image-specific mismatch, use one request entity; no prescribed content fabrication, original PDF/image unchanged, secure authorization and offline plan requirements, no offline revision queue assumed. 10 groups, 33 refs, 10 handoffs. Preserve earlier files and no software verification implied.


## Group 11 — v0.11.0
Read [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md) and six references. Correct selected screenshot discrepancies, reuse shared mock IDs and components, separate clinical/support authorization; no offline support queue, no fake delivery, no unsupported attachments/receipts. 11 groups, 39 approved refs, 11 handoffs; no functional verification.


## Group 13 — v0.12.0
Read [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md). Implement approved 13A/B/C within same patient application and existing services; preserve five editable fields and read-only mobile, separate consent types, manual support deletion and recovery, no silent logout data loss, no unapproved legal policy or endpoints. Group12 Education & Content is Deferred — Visual Design Only; retain tab/requirements and numbering. 12 complete groups, 42 references; no tests passed by visual approval.

## Group 14 — v0.13.0
Read [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md) and exact approved 14A. Reuse shared notification counter and route, keep delivery/read/domain state separate, generic external content, server-authorized deep links, no unsupported offline list/queue or provider selection. Correct chronology from mock addendum. 13 complete groups, 43 references, 13 handoffs. Group12 Deferred — Visual Design Only; retain tab and scope. No functional tests passed by visual approval.


## Audit draft warning
Read [provisional Phase16 audit](../06-final-design-audit-draft/FINAL-DESIGN-AUDIT-DRAFT.md) and [verification plan](../06-final-design-audit-draft/CODEX-VERIFICATION-PLAN.md). Do not represent Group15 as packaged or complete, and do not claim final design sign-off. Existing 13 handoffs/43 references intact. Group12 deferred visual only.
