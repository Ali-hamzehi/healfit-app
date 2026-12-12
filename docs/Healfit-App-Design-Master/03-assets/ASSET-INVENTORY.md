# Asset inventory

Paths are relative to master root. Original reference PNGs preserved byte-for-byte; never render as actual UI.

| Path | Source file | Used screens | Approval | Type / availability | License status |
| --- | --- | --- | --- | --- | --- |
| 02-screens/01-home/reference.png | polished_healfit_persian_dashboard.png | HOME-01 | Owner-selected visual | Original high-fidelity reference; never runtime UI | Generated reference; production licensing not asserted |
| 02-screens/02-doctors-directory/reference.png | a_vertical_mobile_app_ui_screenshot_in_persian_rt.png | DOC-01 | Owner-selected visual | Original high-fidelity reference; never runtime UI | Generated reference; production licensing not asserted |
| 02-screens/03-doctor-profile/reference.png | healfit_doctor_profile_in_persian.png | DOC-02 | Owner-selected visual | Original high-fidelity reference; never runtime UI | Generated reference; production licensing not asserted |
| 02-screens/04-package-details/reference.png | healfit_30_day_nutrition_journey.png | PKG-01 | Owner-selected visual | Original high-fidelity reference; never runtime UI | Generated reference; production licensing not asserted |
| 03-assets/brand/healfit-logo.webp | healfit-logo(1).webp | All / app identity | Owner-provided official | Original brand asset; use unchanged | Owner-provided; external licensing not assessed |
| 03-assets/brand/apple-icon.webp | apple-icon(1).webp | All / app identity | Owner-provided official | Original brand asset; use unchanged | Owner-provided; external licensing not assessed |
| 03-assets/doctors/portrait-mahsa-reference.jpg | portrait-mahsa-reference.jpg | DOC-01 / DOC-02 / PKG-01 / DOC-03 | Mock reference only | Fictional portrait crop; not independent master | Not established; production authorization required |
| 03-assets/doctors/portrait-arman-reference.jpg | portrait-arman-reference.jpg | DOC-01 | Mock reference only | Fictional portrait crop; not independent master | Not established; production authorization required |
| 03-assets/doctors/portrait-nazanin-reference.jpg | portrait-nazanin-reference.jpg | DOC-01 | Mock reference only | Fictional portrait crop; not independent master | Not established; production authorization required |
| 03-assets/nutrition/home-nutrition-photo-reference.jpg | home-nutrition-photo-reference.jpg | HOME-01 | Mock reference only | Cropped decorative food image from approved Home; not prescribed meals | Not established; production authorization required |
| 03-assets/nutrition/package-nutrition-photo-reference.jpg | nutrition-photo-reference.jpg | PKG-01 / DOC-03 | Mock reference only | Cropped decorative food image from approved package; not entitlement | Not established; production authorization required |
| 02-screens/05-doctor-referral/05A-referral-form.png | Healfit_DOC03_05A_Referral_Form.png | DOC-03 Referral form | Owner-selected visual | Original delivered PNG, reference only | Generated reference; production licensing not asserted |
| 02-screens/05-doctor-referral/05B-under-review.png | Healfit_DOC03_05B_Under_Review.png | DOC-03 Under review | Owner-selected visual | Original delivered PNG, reference only | Generated reference; production licensing not asserted |
| 02-screens/05-doctor-referral/05C-recommendations.png | Healfit_DOC03_05C_Recommendations.png | DOC-03 Two recommendations | Owner-selected visual | Original delivered PNG, reference only | Generated reference; production licensing not asserted |

## Missing or not independently supplied

| Asset | Screens | Action |
| --- | --- | --- |
| Vazirmatn font files | All | Obtain licensed distribution or reuse repo; no font binary included |
| Clean independent portraits (Mahsa/Arman/Nazanin) | DOC-01/02/03, PKG-01 | Crops are fictional references only; independent high-resolution authorized masters needed |
| Independent nutrition photography | HOME, DOC-02/03, PKG-01 | Home and package crops available, not clean full-res production assets; decorative |
| Package preview photos / education thumbnails | DOC-02 | No independent image files; acquire appropriate authorized assets; no paid media URL |
| Standalone icon artwork / organic vector | All | Use existing icon family and CSS/SVG; no binary files required; verify library/license in repo |
| Additional approved business/technical state images | All | None separately approved; descriptions preserved, not missing approved originals |

Brand curve/masks and timeline graphics use CSS/SVG; shared icon list in components. No need to invent logo or copy bitmap text. Education/icons directories have guidance below; no empty fake assets.

## AUTH v0.6.0 references and implementation asset delta
| Asset | Path | Source / status | Usage / rights |
| --- | --- | --- | --- |
| Mobile Login | [06A-mobile-login.png](../02-screens/06-authentication-onboarding/06A-mobile-login.png) | Original selected standalone PNG, unchanged, visual approved | Design reference only, never runtime background |
| OTP Verification — latest corrected | [06B-otp-verification.png](../02-screens/06-authentication-onboarding/06B-otp-verification.png) | Original selected standalone PNG, unchanged, visual approved | Design reference only, never runtime background |
| Initial Profile Completion | [06C-profile-completion.png](../02-screens/06-authentication-onboarding/06C-profile-completion.png) | Original selected standalone PNG, unchanged, visual approved | Design reference only, never runtime background |
| Registration Consent | [06D-registration-consent.png](../02-screens/06-authentication-onboarding/06D-registration-consent.png) | Original selected standalone PNG, unchanged, visual approved | Design reference only, never runtime background |
| Official logo/icon | [wordmark](brand/healfit-logo.webp) / [icon](brand/apple-icon.webp) | original owner-provided unchanged | use existing assets, no recreation; production rights not independently verified |
| White wordmark | not present as official independent asset | proposed appearance only in 06A | obtain owner-approved variant; proposed fallback original on contrasting inset |
| Welcome nutrition photo | independent matching original not present | decorative raster in selected 06A only | use authorized separate asset/crop mock if appropriate; no licensing claim |
| Curves, OTP/phone/timer/consent icons | CSS/SVG and existing icon family | implementation specification | not binary requirements; verify existing library/license |
| Vazirmatn | font binary not included | shared font requirement | use licensed repository distribution or fallback |
No missing approved onboarding reference. No new independent photo claimed.

## Group 07
Seven original PNG references in [screen inventory](../00-project/DESIGN-INVENTORY.md), byte-for-byte, reference only. Existing official brand artwork unchanged; no new doctor/food photos needed. 07A/07F portrait may be omitted; if used, only existing Mahsa reference. No valid bank data from screenshot. Receipt preview mock must be inert synthetic asset (not supplied), no real account/receipt. Brand curves CSS/SVG and shared icon set. PWA icon variants (maskable/sizes) need implementation/verification from original brand, do not claim new official assets. Existing missing photos/font/legal assets remain.

## Group 08 selected references
Five PNGs preserved, no regeneration; 08A fourth independent, 08B isolated first right crop (419×1846, no resize; original crop pixels verified), 08C/D two independent, 08E latest. Full raster references not runtime assets. No new photo required. Reuse official original brand, shared icons and font; vector/CSS curve, ring and timeline. Missing shared assets remain unchanged. [Group 08 handoff](../02-screens/08-subscriptions-my-care/SUB-01-02-03-04-05-SUBSCRIPTIONS-HANDOFF.md)


## Group 09 — v0.9.0
Six selected references (not runtime assets): [09A](../02-screens/09-medical-records/09A-medical-consent.png) · [09B](../02-screens/09-medical-records/09B-medical-record-overview.webp) · [09C](../02-screens/09-medical-records/09C-dynamic-medical-intake.webp) · [09D](../02-screens/09-medical-records/09D-medical-documents.png) · [09E](../02-screens/09-medical-records/09E-medical-record-review.png) · [09F](../02-screens/09-medical-records/09F-additional-information-request.png). 09B/09C owner-attached isolated WebP at 505×1536 and 474×1024; 4 standalone PNGs. Preserve originals; no collage, no resize. Official brand unchanged. Organic curves, file icons, progress/timeline CSS/SVG from shared components, no new photo asset. Legal/clinical consent documents, approved templates and optional synthetic blank file preview fixture not supplied; no real patient document. [Group 09 handoff](../02-screens/09-medical-records/MR-01-02-03-04-SAF-01-MEDICAL-RECORDS-HANDOFF.md).


## Group 10 — v0.10.0
Four original PNG refs preserved (not runtime assets): [10A](../02-screens/10-nutrition-plans/10A-my-nutrition-plans.png) · [10B](../02-screens/10-nutrition-plans/10B-nutrition-plan-viewer.png) · [10C](../02-screens/10-nutrition-plans/10C-revision-request.png) · [10D](../02-screens/10-nutrition-plans/10D-revision-request-status.png). Original logo and icon unchanged. Need separate licensed decorative pomegranate/food photo (optional), safe fictional abstract multipage PDF and single-image fixture; no real prescriptions, no extraction of screenshot text as clinical content. Organic masks/curves via CSS/SVG and shared icons; no new logo. [Group 10 handoff](../02-screens/10-nutrition-plans/NP-03-04-05-NUTRITION-PLANS-HANDOFF.md).


## Group 11 — v0.11.0
Six PNGs (three lossless pixel crops and three exact standalone originals), approved visual references only, see manifest. Original logo/icon reuse; no doctor photos. Independent authorized decorative nutrition photo and harmless fictional attachment PDF/image not supplied; no new native icon set, use existing icons and SVG/CSS organic curves. [Group 11 handoff](../02-screens/11-messages-support/MSG-01-05-MESSAGES-SUPPORT-HANDOFF.md)


## Group 13 — v0.12.0
Three PNG references, exact pixel crops from original compositions; no resizing. [13A](../02-screens/13-my-account/13A-my-account.png) · [13B](../02-screens/13-my-account/13B-edit-profile.png) · [13C](../02-screens/13-my-account/13C-privacy-consents.png). 13C ordinal mismatch disclosed in manifest/handoff. Reuse actual logo/app icon and existing outline icons; brand curve CSS/SVG. No new photos required. Approved legal texts and valid font dependency remain prerequisites, not generated assets. [Group 13 handoff](../02-screens/13-my-account/AUTH-04-MY-ACCOUNT-PROFILE-PRIVACY-HANDOFF.md)

## Group 14 — v0.13.0
[14A approved PNG](../02-screens/14-notification-center/14A-notification-center.png) preserved byte-for-byte; no new runtime photographs. Reuse original logo/app icon, existing icon library, CSS/SVG restrained curve. No extra asset missing for approved 14A. Existing missing production assets remain; 13C ordinal still unresolved. [Group 14 handoff](../02-screens/14-notification-center/NTF-01-NOTIFICATION-CENTER-HANDOFF.md)
