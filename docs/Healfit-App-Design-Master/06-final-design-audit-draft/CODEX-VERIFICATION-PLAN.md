# Phase 16 — Codex Verification Plan (provisional)

Read [audit](FINAL-DESIGN-AUDIT-DRAFT.md), [MVP source index](MVP-SOURCE-INDEX.md) and [existing start guide](../05-engineering-handoff/CODEX-START.md). These are proposed tests, not performed checks. Keep implementation in the same repository; first inspect AGENTS, current routes, dependencies and existing tests. No production API assumed. Do not initialize a new project.

| Scenario | Expected result |
|---|---|
| Guest catalog and deep link | Published verified doctors/free content available; guarded paid/clinical routes; no forced login just for browsing |
| OTP timer and rate limits | 120/60 synchronized, invalid/expired code, 5 failed attempts invalidates; 3/10 min and IP limits backend |
| Registration and profile | Independent mandatory terms, optional marketing; five basic fields; no medical consent until first form; resume partial profile |
| Consent versions and withdrawal | Actual accepted version records, reaccept when required, marketing withdrawal immediate without blocking essential notifications |
| Age/capacity/package eligibility | Server rejects ineligible purchase, full doctor profile still accessible, stopped package cannot purchase |
| Order/evidence/supplement | Exact amount, tracking OR receipt, duplicate replay safe, deadline source, same order, no premature approval |
| Payment reversal and refund | Order/payment/refund/subscription states independent; no support message treated as financial confirmation |
| Subscription lifecycle | Approval creates waiting state, first plan or configured auto-start, queue no overlap, expiry date boundary and preserved histories |
| Intake/review | Valid medical consent, assigned versioned form, autosave ACK, conditional completion, no confidential notes; operational wait pause not subscription pause |
| Medical files | JPG PNG PDF 10MB medical only; real type/malware check, compression, authorization and retry; no unsupported deletion or true resume |
| Plan view/revision | Original document, offline authorized cache, quota at publication, error correction exempt, recalled version blocked after reconnect |
| Care chat | One conversation per subscription, named responders, 115, real message status, authorized attachment; expired patient cannot send even queued |
| Support | All users, separate channel, complaint restricted, 7-day closure threshold, no automatic refund, no unsupported ticket uploads or offline queue |
| Notification center | Read status independent of business status and message counter, dedup, safe external copy, authorized target, no offline cache assumption |
| Account/logout/recovery | Read-only number, support-assisted unique new OTP, revoke sessions, no silent outbox loss, no cross-account cache, deletion manual |
| Responsive/navigation | Physical LTR bottom nav order, elevated center Home inactive off Home, 320–430, RTL back, safe area, keyboard, screen reader, reduced motion |
| PWA | Installed/browser, no Push permission required, offline allowlist and last-sync, session/account isolation, forced update/maintenance from server |
| Release | All applicable workbook AC, High EC, NFR and launch gates with actual recorded evidence; deferred education and missing Group15 explicitly tracked |

Group 15 visual comparison tests cannot be written against unverified images. Add exact approved reference checks only after recovery. No Group 12 visuals are created.
