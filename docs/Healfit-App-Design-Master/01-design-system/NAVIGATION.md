# Shared navigation — HOME-02

[W] Five destinations and without-subscription replacement in Master row106. [O] physical RTL order: 1 مراقبت من / پزشکان و پکیج‌ها; 2 پیام‌ها; 3 خانه (CENTER); 4 آموزش; 5 حساب من. Owner explicitly changed order, not business eligibility. Only current route selected. HOME active uses crimson filled center; other screens center stays raised, matte charcoal with subtle border/accent, white outline house; not an add FAB. Directory/Profile discovery selected, no second selected Home, no duplicated unread counter. Existing icon set from Home: heart-pulse (care/discovery variant), message-circle, house, book-open, user-round. Keep icon mapping consistent, not screenshot approximations.

[P] shared reference dimensions x8/w374 at390, base64 (grow to 76 when long label wraps), central56×56 raised8, r26, bottom12+safe inset. At wider 400–430 central 56–60 optional shared responsive variant; avoid independent sizes. Icon22 label11/16, active weight700; long label 2–3 lines, no truncation. Five equal logical slots, ≥44 hit targets, native nav links/aria-current. Preserve last content clearance (base + protrusion + bottom offset + safe inset +16).

Nested DOC-02 bottom nav retained in chosen visual as proposed UX, not general business rule. PKG-01 selected image temporarily replaces tabs with fixed price/ثبت سفارش bar; route-scoped proposed UX exception, explicitly confirm before generalizing. No competing fixed bars. Back RTL right arrow, internal parent fallback; preserve filters/scroll when supported. Do not create real route names from mock. Guest browse and pending/queued/expired/suspended nav eligibility unresolved; domain-supplied mode, not locally derived. [Flows](../05-engineering-handoff/SCREEN-FLOWS.md).

## Referral route-specific treatment — v0.5.0 [O UX]
05A focused form hides standard bottom navigation, back RTL right arrow, clear return to actual internal origin or DOC-01. 05B/C retain exact shared tabs, Home physically centered/inactive and discovery parent selected in approved non-subscriber example; actual route-selected semantics govern. Form submit routes by confirmed request ID, Home waiting «مشاهده وضعیت» and notification link to authorized request; profile/details retain referral origin. No new global HOME-02 rule; guest/queued/expired mode and route ownership unresolved. No automatic order or assignment. [Referral handoff](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md).

## Authentication/onboarding route treatment — v0.6.0 [O UX]
06A–D use focused AuthLayout without the main tab bar. Correct RTL back arrow points right; OTP back/edit returns to mobile entry, not AUTH-09 account change. Profile/consent back preserves applicable draft and cannot bypass prerequisites. Proposed sequence mobile → OTP → profile → mandatory registration consent → Home; simultaneous incomplete profile/current terms routing precedence unresolved. Existing complete user goes to Home, incomplete or updated terms goes to required gate, expired/restricted shows applicable auth/support. Reuse centered Home after prerequisites, conditional care/discovery and actual selected route. This is not a general change to HOME-02. [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md).

## Owner-approved Group 07 focused navigation
07A–F temporarily hide bottom nav; clear RTL back (right arrow), browser back and in-app route never cancel order. 07G uses shared charcoal elevated center Home **inactive**, only «حساب من» selected; rightmost conditional care/discovery based on actual subscription. Routes use existing order ID, not new order on reload or supplementary payment. See [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md). Permanent PWA: browser + standalone, safe-area/keyboard and resume after external banking app; re-fetch authoritative status, no stale actionable instructions. This does not change HOME-02 elsewhere.

## Group 08 v0.8.0
Use original raised circular center, inactive for 08A–E; main 08A selects My Care. 08B/C/E parent selection per actual route; retain shared shell. 08D expired-only mode unresolved: workbook without subscription vs owner without active subscription. Proposed discovery tab for expired-only, historical access via account/history and HOME «مشاهده سوابق»; select actual parent, never unrelated tab. No duplicate Home, no new bottom tabs, no self-managed date or pause route. Nested back right arrow and safe internal parent fallback. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
Focused consent/intake 09A/C hide tabs; 09B/D/E/F use existing SignatureBottomNavigation, centered inactive circular Home, only actual My Care parent selected. Gate deep links by identity, consent (for forms) and assignment. 07D→09A if needed→09C; 09B→09C/D/E/F; notification→09F; successful supplementary→actual review 09E. Historical-only access via existing authorized expiry/account route (proposal; parent mapping unresolved); no forced renewal. Back RTL/right, preserve saved progress. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
10A/C/D use canonical My Care parent tabs with centered inactive Home; 10B focused viewer hides tabs (owner-approved correction). Back restores origin, no submission replay; expired-only parent unresolved, historical access preserved. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
11A/D main shared Messages selected; Home physically centered inactive; dynamic care/discovery from service. 11B/C/F focused hide bottom nav; 11E focused form no nav proposed. Back → Messages or ticket list; notification deep link auth checked. No duplicate nav. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
13A shared tabs physical LTR: حساب من | آموزش | خانه | پیام‌ها | مراقبت من / پزشکان و پکیج‌ها. Only Account selected, raised center Home inactive. 13B/C focused no tabs [P]. Reuse 07G/08E/09B/11D; authorized deep links and existing gates, no duplicate histories. Education tab unchanged; Group12 Deferred — Visual Design Only. Installation help/Notification Center/About/restricted view outstanding. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
Shared 14A route from bell; not a sixth primary tab. Keep canonical physical LTR order Account | Education | Home | Messages | Care/Discovery, inactive raised circular Home, no selected primary tab on shared route [P]. Return origin via RTL back/browser history, Home fallback if none; validate authorized deep links and session gates. Group12 visual deferred, tab retained. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
