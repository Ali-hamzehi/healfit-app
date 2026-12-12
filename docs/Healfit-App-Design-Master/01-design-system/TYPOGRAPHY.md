# Typography and localization

Vazirmatn locally served (licensed variable if available), fallback Tahoma then system sans. Font binary missing. Root fa-IR RTL; Persian shaping, ZWNJ, no artificial tracking or manual string reversal. Dates Jalali, storage UTC; Persian digits in display; Toman grouping; accept Persian/English numeric input. Mixed opaque IDs/medical license strings isolate direction, keep leading zeros; no assumed rial conversion.

| Role | px | line height px | weight |
| --- | --- | --- | --- |
| pageTitle | 24 | 36 | 700 |
| remainingDays | 28 | 42 | 800 |
| planTitle | 22 | 32 | 700 |
| section | 18 | 28 | 700 |
| name | 15 | 24 | 600 |
| body | 14 | 22 | 400 |
| cta | 15 | 24 | 700 |
| meta | 12 | 20 | 400 |
| status | 12 | 20 | 600 |
| hint | 13 | 22 | 400 |
| nav | 11 | 16 | 500 |
| navSelected | 11 | 16 | 700 |
| price | 18 | 28 | 700 |
| heroPrice | 22 | 32 | 700 |
| entitlementQuantity | 24 | 36 | 700 |

Use 400–500 body, 600–700 doctor/title where specified, 500–600 metadata/status. Screen role variants in complete handoffs. Wrap at 320px and 200% zoom, do not shrink type or clip required copy.

## Authentication v0.6.0
Screen-specific variants (not new global tokens): welcome title28/42/800, OTP digits24/36/700, timer18/28/700. Tabular numerals where available; phone and timer strings preserve LTR order, no leading-zero loss; Persian date/text and numeric input normalization.
