# Suggested implementation order (not workbook development roadmap replacement)

1. Inspect existing Healfit repo, AGENTS.md, scripts, existing routes, design tokens and mock services; verify no current user-app assumptions imported from clinic CRM. Do not initialize a new project.
2. Reuse/extend shell, local Persian typography, tokens, navigation, shared status/controls and mock registry. Preserve existing behavior and tests.
3. AUTH-01/02/03: implement focused four views and prerequisite routing with isolated mock services, before protected Home; preserve exact validation, timing, draft and consent boundaries. No production SMS/auth backend.
4. HOME-01: render selected active visual; implement exact nine state mappings with domain state injection, not invented priority. Use technical states independently.
5. DOC-01: shared public doctor entity, filters, directory and referral link; guard publication/credentials, full still opens profile.
6. DOC-02: same doctor ID/portrait, professional fields, schedule, packages/content previews; correct parent selection.
7. PKG-01: same package ID/current version, exact entitlements, payment summary and conditions; scoped purchase bar; validated order-service boundary only. Do not build PAY-02/03/04 or other destination UIs until separate approved handoffs.
8. DOC-03: implement 05A/B/C with shared forms, actual request states, same doctor/package entities, notification and Home waiting route; preserve human staff and purchase boundaries; no admin UI.
9. Verify visual at 390 and responsive 320/360/430, keyboard/screen reader/reduced motion, mock scenarios, regressions, API authorization and business constraints where implemented. Record actual evidence separately; pending policies and missing runtime assets block production. Workbook roadmap/build order remains source for engineering release priorities.

## Group 07 delta
After auth and catalog/PKG-01 boundaries, integrate mock PAY-01 order service then A/B/C, D/E/F outcomes and G history using one shared order. Cover exceptions and security tests; medical intake/education/support remain future boundaries. PWA shell and browser/standalone responsive rules apply from foundation, before protected screens. No production financial release until OD gates and actual backend/finance tests pass. [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md).

## Group 08 delta
After existing auth/catalog/payment integration, implement service-owned lifecycle and read-only My Care/history projections, then 08A/B/C/D/E and textual variants, renew through PKG/PAY only, connect future clinical destinations without pretending implemented. Verify snapshot, consumption, access, date and PWA regressions before production. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
After existing auth/catalog/payment/subscription and infrastructure authorization, integrate versioned consent and assigned form read/save/submit; 09B/C, secure document service and 09D, review states and 09E/F, notification, historical access and lifecycle integration. Workbook roadmap S1/S2/S3/S4 prerequisites and S5 care stage govern real order; do not implement CRM. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
After subscription and medical-record integration, authorized plan list/history/current and viewer, then revision form/status, notification and secure offline/reconnect tests. No production without recall and NFR-30 architecture/review. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
After Group 10, implement communication service/mock boundaries; hub, active/history care, support list/create/detail, then offline queue/reconnect and notifications integration with separate security gates. Notification center remains outstanding. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
Group13 after identity/consent and existing history/support modules; reuse, then account hub → edit/privacy → support recovery/deletion and logout/restriction integration. Group12 visual design deferred, not MVP de-scoped. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
Group14: after existing target routes and identity/consent, bind shared bell/count, list/filter/date groups, read actions and safe route resolver, then failure/reconnect and PWA testing. Backend jobs/channel tests independent. Notification center no longer outstanding; Group12 deferred visual only. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
