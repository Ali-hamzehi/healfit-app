# Screen flows — approved scope

Home (HOME-01) → Doctors Directory (DOC-01) → Doctor Profile (DOC-02, doctor ID) → Package Details (PKG-01, package ID/current version) → PAY-01 order service → PAY-02 by confirmed order ID (future) → PAY-03 (future) → PAY-04 (manual, future) → SUB-01 / SUB-02 (future). Profile back → same directory query/scroll when supported; package back → same doctor profile; internal fallback if no history. Directory → DOC-03 05A form → confirmed request ID → 05B status → 05C human recommendations when sent → DOC-02 profile or PKG-01 details (same entity IDs). HOME-01 waiting state «مشاهده وضعیت» → same authorized request; notification → relevant recommendation view. No automatic assignment/order/subscription. Form uses focused shell, status/recs retain shared tabs; back preserves request and origin. Admin queue is future integration boundary, not a designed screen. Profile → EDU-03 educational content only if authorized (future); locked content reason visible, no unauthorized playback. Home → care plan / communication / notifications / other resolved state destinations per exact matrix; do not invent pages.

[Navigation specification](../01-design-system/NAVIGATION.md). Use one app shell. Active tab based on route, no Home selected on nested discovery screens. Focused package bar proposed, hide shared nav only for focused purchase detail; safe area and scroll. Do not directly create order from profile, no purchase on unavailable or full. Order creation does not equal payment. Preserve filters and return paths; no auto-submit on direct link/back/reload. Actual URLs and API contracts need repo inspection; names are semantic, not endpoint inventions.

[DOC-03 full handoff](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md). Registered, review, sent, closed are authoritative business states, not timer-driven sequence. Do not invent edit/cancel/reopen or retry creating a duplicate. Missing/stale/unavailable recommendation no purchase. Actual route/API contract unresolved.

## 06 Authentication and onboarding [W/O/P]
06A mobile → confirmed challenge → 06B OTP → verified account/prerequisite resolver → 06C initial profile (if needed) → 06D registration consent (if needed) → existing HOME-01 appropriate state. Sequence profile then consent proposed; gates authoritative. Existing complete user skips both; incomplete resumes draft; updated terms uses 06D variant; expired session reauth; restricted account support only as applicable. 06B edit/back returns mobile entry, not AUTH-09 change account. 06D documents open full applicable texts, back preserves selection only for same version. Remote healthcare consent separate before future MR-02; marketing withdrawal future Account. Focused 06 routes no bottom tabs; no protected route bypass. After success centered Home and actual conditional discovery/care. No new Home, recovery, medical or payment screens. [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md).

## Group 07
PKG-01 → PAY-01 create once → 07A → 07B → 07C → actual D approved / E rejected or correction / F partial. E permitted correction and F supplementary reuse B same order. G Account history → authoritative current detail; Home unpaid/pending opens same order, no duplicate; D → actual medical consent gate/intake or authorized education or Home. A–F no bottom nav; G only Account selected, centered Home inactive. Expired/late/wrong/reversal/refund support-only boundaries as documented. Reopen after bank app/reload re-fetch, no cancellation on back. [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md).

## Group 08
HOME → My Care (08A or authoritative state) → plans / records / care messaging / education; payment approved → activation pending or actual 08B, consent before first required intake. 08A/D → renewal → existing PKG-01 → PAY → actual queued 08C. My Care → 08E → actual period details 08A/C/D or documented state variant. Expired-only historical access via account/HOME proposed; no locked clinical history. No new checkout or admin tools. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
07D (actual created sub) → 09A if consent missing/outdated → 09C assigned intake. HOME-01 incomplete → resume; My Care 08A/B → 09B overview → 09C forms / 09D documents / 09E review. Submitted → under review → approved OR request → 09F targeted valid resubmission → queue review. Notifications deep link with auth; no internal data payload. Approved record → existing waiting-plan or active state, not immediate treatment. Expired → authorized previous record, no renewal gate. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
HOME current plan → 10B; My Care → 10A → 10B current/previous → return; 10A → 10C → server-confirmed 10D (same request ID); 10D → current authorized 10B / My Care; notification → authorized published version; expired → historical plans. No clinical authoring, no duplicate submission. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
Home/My Care → authorized conversation; 11A → 11B or 11C by subscription; 11A → 11D → 11E → server returned 11F; 11D → 11F existing. Closed eligible reply reopens same ID, outside window 11E with prior reference; 11C renewal via SUB-04 or support via 11D. Notification deep links authorized. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
13A→13B→save/cancel→13A; 13A→13C→authorized document / 06D or 09A if applicable; 13A→07G/08E/09B/11D; 13A/B→change number sheet→11E→actual ticket; 13C→manual deletion ticket; 13A→logout confirmation→revoke/purge→06A; restricted→support. Preserve notification and Education routes; install guide/About outstanding, no extra screens. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
Any existing bell → shared 14A → all/unread → authorized current existing destination (07/08/09/10/11/05) → back origin. Read one/all independent of business status and message counts; no sixth tab, no duplicate destinations. Unavailable/unauthorized fallback, expired session goes existing AUTH. See event matrix and states in [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md).
