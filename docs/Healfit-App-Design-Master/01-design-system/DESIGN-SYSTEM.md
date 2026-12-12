# Healfit — Expressive Balance | v0.8.0

**Authority:** approved visual identity and owner changes [O]; workbook [W]; exact CSS-pixel measurements and tokens [P] from handoffs, subject to existing codebase and verification. Fictional data [F]; unresolved [U]. No new palette or redesign. Use [tokens](DESIGN-TOKENS.json), [typography](TYPOGRAPHY.md), [components](COMPONENTS.md), [navigation](NAVIGATION.md), [responsive rules](RESPONSIVE-RULES.md) and [accessibility](ACCESSIBILITY.md).

Official original artwork: [wordmark](../03-assets/brand/healfit-logo.webp), [app icon](../03-assets/brand/apple-icon.webp). One compact wordmark, no duplicated tagline or icon. Matte charcoal heroes, subtle crimson organic curve clipped within surface, warm white content, red primary CTA, green only for semantic acceptance. Food photo decorative, not a prescribed meal. No poster-like promotion, large unneeded imagery, glossy gradients, heavy blur or arbitrary ranking. Brand curve is vector/CSS, not logo reconstruction.

## Shared colors (proposed exact values)
| Token | HEX |
| --- | --- |
| brand.crimson | #D71935 |
| brand.action | #BE1230 |
| brand.actionPressed | #A60F29 |
| brand.burgundy | #680B23 |
| brand.darkRed | #8C122C |
| bg.canvas | #FAF8F7 |
| bg.surface | #FFFFFF |
| bg.softRed | #FCE8EB |
| bg.softRedPressed | #F6D5DC |
| bg.charcoal | #202024 |
| bg.nav | #19191C |
| text.primary | #151515 |
| text.secondary | #59555A |
| text.onDark | #FFFFFF |
| text.onDarkMuted | #D1CDD0 |
| border.light | #E6E0E0 |
| border.dark | #57545B |
| progress.track | #79757D |
| progress.elapsed | #F04A63 |
| focus.light | #8C122C |
| focus.dark | #FFD4DC |
| state.warningText | #754600 |
| state.warningSurface | #FFF2DB |
| state.errorText | #9E1730 |
| state.errorSurface | #FCE8EB |
| state.disabledText | #666268 |
| state.acceptingText | #185B32 |
| state.acceptingSurface | #E4F0E4 |
| state.fullText | #4C474C |
| state.fullSurface | #EEE9E6 |

Use actual composited contrast; color alone never signals state. Use darkRed/focus on light and light pink focus on dark. Control border #93858A is optional proposal, unlike low-emphasis #E6E0E0 separators. Do not apply a red primary style to every interaction. Profile CTA lighter/outline proposal remains open.

## Geometry and surfaces
Spacing 4/8/12/16/20/24/32/40/48. Default 16 outer pad, 12 section gap, 12–16 card pad, 8 inline, 4 compact. Radius hero/card 24, compact 20, button16 or pill, pill999, badge8, navigation26. Shadows optional: surface 0 2px 10px rgba(21,21,21,.04); floating nav 0 4px 16px rgba(21,21,21,.12). Use actual content growth, not fixed raster-derived heights. Icons consistent existing outline family, 20–24, semantic status 14–16, no second icon library. Masks normalized organic SVG or CSS with simple-radius fallback. Static decoration aria-hidden and noninteractive.

## Consolidation decisions
Four existing color tables agree on inherited palette. HOME introduces progress colors, DOC-01 adds green/full semantic pairs; later handoffs inherit them. Numeric role variations are not contradictions: Home remaining-day metric 28/42, title24/36; package hero price22/32, fixed-bar price18/28. Screen-specific sizes remain variants. No token is promoted from proposal to approved brand standard. Existing codebase not inspected; compare actual aliases before changing anything. Historical handoff definitions remain intact for traceability; implement each shared component once. See [conflicts](../00-project/OPEN-DECISIONS.md).

## v0.5.0 — referral additions
No HEX/geometry baseline changed. Add proposed selection-card variant (softRed + action outline/check, r16, min44 target), single-page labeled form fields and compact charcoal status hero (content height, 20/30/700 message as screen variant), neutral/softRed response-time notice, recommendation composition using existing identity/preview. Preserve original brand and status pairs; no universal new status colors. See [DOC-03 handoff](../02-screens/05-doctor-referral/DOC-03-DOCTOR-REFERRAL-HANDOFF.md).

## v0.6.0 — authentication additions
No new colors or geometry baseline; existing token file v0.5.0 remains the unchanged token revision. Focused AuthLayout without bottom tabs, warm canvas/charcoal welcome brand composition and compact header variant. Reuse shared form/button/error/goal controls; add single logical segmented OTP field, two deadline-derived timer displays, Jalali date picker and semantic consent controls. Empty/incomplete OTP and unchecked mandatory consent use disabled action styling; normal contrast for readable text, no fabricated success. Official artwork only; white welcome mark variant unverified. Curves decorative SVG/CSS. See [AUTH onboarding handoff](../02-screens/06-authentication-onboarding/AUTH-01-02-03-ONBOARDING-HANDOFF.md).

## v0.7.0 — payments and permanent PWA
Reuse existing tokens; green semantic success reuses accepting pair, amber warning/error/neutral reuse existing pairs. New financial amount hero, order summary, countdown, destination/copy, receipt upload, review/result, breakdown/history/cancel dialog patterns; no independent financial palette. A–F focused no nav; G account tab only selected. Installable PWA in browser/standalone is permanent [O], all layouts use safe areas, dynamic viewport, scroll, keyboard, reduced motion and network/offline/update recovery. No sensitive general-purpose caches, no offline payment success. [PAY group 07 handoff](../02-screens/07-orders-payments/PAY-01-02-03-04-05-06-11-PAYMENT-HANDOFF.md). See [PWA requirements](../05-engineering-handoff/PWA-REQUIREMENTS.md).

## Group 08 v0.8.0 — subscription variants
Reuse tokens/typography/navigation unchanged. Selected 08A light overview with crimson elapsed ring; charcoal overview in 08B/C/D/E. Date range, remaining-entitlement cards, status and timeline use shared spacing, semantic active/waiting/neutral colors. Label time elapsed (not clinical progress); queue expected dates and purchased services only, not active rights. No new palette. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
Reuse all canonical tokens; no new palette. Charcoal record/consent/review hero r24, warning/neutral incomplete (not green), semantic completion only saved required count; soft red next action; neutral document rows, dynamic step forms and conditional timeline; file-specific status. Clinical focused 09A/C no bottom nav; 09B/D/E/F shared nav. See [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md) for dimensions/copy/accessibility. Existing colors/typography unchanged.


## Group 10 — v0.10.0
No global token changes. Reuse shared type, palette, 24/20 radii, 44px targets, canonical navigation. Nutrition hero editorial decorative food crop separate from clinical document, neutral/warning offline indicator, noninteractive entitlement counts, focused original PDF/image viewer; four reason cards reuse selection styling only. See [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md) §§3–7,13.


## Group 11 — v0.11.0
Reuse Expressive Balance canonical tokens unchanged. Add care/support message bubble variants, visible fixed 115 notice, compact status headers, accessible send/composer controls, queue/delivery indicators and ticket category selector; support never inherits care permissions or read/file capabilities by visual reuse. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md) §3/12.


## Group 13 — v0.12.0
No palette/token change. Reuse shared account header, matte charcoal profile card, warm-white Bento grid, 06C inputs/goals/date picker, consent rows and modal sheet. Profile, legal consent and marketing status remain separate; no profile photo. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
Notification Center: shared matte charcoal summary r24, softRed unread and neutral read rows r20, readable text status + dot, shared filters and existing icon family. Existing token file unchanged. Normalize header/logo/back/nav/time from selected PNG; no new palette or photographs. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
