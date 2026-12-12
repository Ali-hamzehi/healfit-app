# Healfit App — Engineering Instructions

## Mission and scope
Build one evolving, interactive Persian RTL frontend prototype for Healfit, a digital nutrition and healthcare platform. This is greenfield development: do not import the old Healfit application, CRM, or AI Studio prototype. The new code created in this workspace is the foundation for subsequent iterations and a future engineering audit/backend integration. Prototype quality is not production readiness.

## Sources of truth
- Product: `docs/requirements/healfit Development Feature List & Roadmap.xlsx` (inspect the actual workbook and relevant rows; preserve IDs and version). Use sheets 01, 02, 06, 07, 09, 10, 12, 13, 15, 16, 17 and 18 as relevant.
- Visual: owner-selected images and accompanying handoff documents under `docs/design/`; the latest approved revision for each screen wins. Never assume a newly supplied exploration is approved unless the task identifies it as such.
- Read the extracted audit draft under `docs/Healfit-App-Design-Master/` alongside owner-selected updates. Apply documented corrections to visual-reference inconsistencies in code while preserving the original references and workbook.
- Implementation: actual current working tree and Git history, not conversational recollection.
- Explicit owner decisions override earlier conflicting design proposals: red/black brand, original assets, no physician portrait on Home, Home physically centered in navigation. Record differences from the workbook; do not silently edit the workbook.
- If requirements conflict or are unknown, record a provisional assumption or defer the affected real behavior; do not invent a policy. Continue with independent work. A mock is not approval of a business rule.

## Continuity — mandatory on every task
1. Inspect current directory, existing files, nested AGENTS instructions, package configuration and Git status before editing. Identify latest implementation and relevant documentation.
2. Initialize the frontend once only, if there is no application in this designated new workspace. Preserve supplied docs/assets. Never scaffold over an existing app.
3. Extend existing routes, shell, components, types, services, fixtures, tokens and tests. Do not create isolated screen projects, duplicate entry points or competing state stores.
4. Change only relevant files; preserve unrelated user changes and prior approved functionality. Do not discard uncommitted work, reset history, force-push or overwrite existing repositories.
5. Use targeted refactoring where justified; verify all affected screens. Do not perform unrelated upgrades or blanket rewrites.
6. If prior source is not accessible, report the limitation; do not reconstruct it from screenshots or memory.
7. Keep code, assets, docs and tests in the same workspace. If Git is available, show status/diff and propose a checkpoint; commit or push only when authorized. Never commit secrets, node_modules, generated builds or patient data.

## Provisional frontend stack
React, TypeScript (strict), Vite, Tailwind CSS, Lucide icons, npm and a suitable router. Respect existing choices in the new workspace. Use compatible supported versions and record runtime prerequisites; do not upgrade Node or install global tools without authorization. Keep package-lock.json; use npm ci on subsequent clean installs. Avoid unnecessary dependencies, backend frameworks, Gemini/API keys and external AI runtime calls. Use Windows-compatible scripts.

Use a pragmatic feature-oriented layout: src/app (routes, shell, providers), src/components (shared UI), src/features (implemented domains), src/services (contracts/adapters), src/mocks (fixtures and mock state), src/utils, src/styles, public/assets, docs and tests as appropriate. Do not generate empty modules for all future features. Avoid monolithic components and premature abstractions. Shared components and tokens have one canonical implementation.

## Design and interaction
- Build real semantic React UI; never display the full reference screenshot as the interface. Preserve visual hierarchy, proportions, approved layout and brand. Use CSS/SVG for organic geometry and individual image assets for photos; no invented logos, stretched images or external image hotlinks required at runtime.
- Original logo assets: `public/assets/brand/apple-icon.webp` and `public/assets/brand/healfit-logo.webp`. Preserve their proportions. Brand: crimson, burgundy, charcoal, warm white. Exact tokens are provisional until accepted; centralize them. Use actual asset files, not generated imitations.
- Persian copy, dir=rtl, readable Persian type (Vazirmatn preferred if an appropriately licensed local asset is available; document fallback), Persian displayed numerals, Jalali dates, Toman integer formatting, normalize Persian/Arabic/Latin digits in inputs. Preserve canonical date/time and amount representations per workbook. Avoid external font runtime dependence where practical.
- Mobile-first; reference 390×844 CSS pixels, verify 320/360/390/430 widths, scrolling, safe areas and reasonable larger-screen behavior. No horizontal clipping. 44px minimum touch targets, keyboard and focus behavior, semantic labels, accessible contrast, reduced motion. Do not claim WCAG certification from a screenshot.
- Maintain one reusable bottom nav: physical right-to-left order مراقبت من | پیام‌ها | خانه | آموزش | حساب من. Home is always centered, with a distinctive crimson raised treatment and charcoal nav; selected styling/aria-current only when selected. Replace Care with پزشکان و پکیج‌ها for users without a subscription as documented. Use readable wrapping at small widths, stable routing, back/forward behavior and bottom content clearance. Owner-requested order is a design override to HOME-02; preserve all destinations.
- Real interactions within scope, route placeholders for future screens, not inert buttons or invented flows. Preserve loading/empty/error/retry/restricted/offline UI states separately from business states. Do not show development fixture switches in ordinary UI.

## Domain, mocks and safety
All identities and medical examples must be fictional. Keep shared domain state consistent across features, and typed mock service adapters separate from presentation. Design replaceable service interfaces, not speculative production API contracts. Prevent stale async responses from overwriting current state. Use explicit mock fixtures for undefined state precedence. Refresh/reload behavior should be testable; persistence, if needed, is fictional and scoped to prototype mode. No sensitive data in logs, storage or analytics. No real authentication, payment, medical decisions, production services, secret collection or real patient data. Frontend role checks are not authorization. Never interpret decorative food imagery as prescribed content. No future-phase features without owner approval.

## Quality and delivery
For each iteration, run available install/build/typecheck/lint/test commands and meaningful regression checks. Prefer existing tests; add tests for business states, interactions and edge cases. Verify visually in a browser at relevant widths when available; compare against the supplied image. Report actual command output/results and any blocked verification honestly. Never disable tests or weaken types just to pass. Do not declare acceptance criteria verified purely from visual similarity.

Maintain compact living records (create as needed): `README.md` (run/build/test and Windows instructions), `docs/DESIGN-SYSTEM.md` (tokens and shared components), `docs/IMPLEMENTATION-PROGRESS.md` (version, routes, feature progress, actual test evidence and current assumptions), `docs/PRODUCT-ASSUMPTIONS.md` (open decisions if they need a separate record), `CHANGELOG.md` (meaningful revisions). Track workbook feature IDs and criteria; distinguish prototype-covered, tested, deferred and not implemented. Do not mark Trello or workbook production features Done based on mocks. If authorized and connected, record work on the existing task rather than duplicating cards; otherwise report what should be updated.

End each task with a concise Persian summary: implemented behavior, changed files, feature IDs, tests actually executed and results, visual deviations, remaining issues/assumptions, and current version. Update the same files in place. Do not proceed to another screen until asked.
