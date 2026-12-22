# Roadmap
- [x] Fix confirmed SEO-checker link, usability and performance problems; verify preview without publishing
- [x] Require OAuth for MCP; manifest verified, anonymous calls denied, consent/login return checked
- [x] Material-only indicative pricing (sheet metal) with admin calculator
- [x] Quotation-files feature removed (UI, code, data); empty table/bucket drop waits for publish
- [x] Two-template PDF editor (Offer + Order Form) with draft/approve/send at /admin/documents
- [x] Email info@toreo.gr → Notion: connect Notion + Papaki password
- [x] Email → Notion: read Notion schema, field mapping built in (user to confirm)
- [x] Email → Notion: read-only mailbox probe on hosted build
- [x] Email → Notion: dry-run sync (inbox + sent), admin page, tests
- [x] Email → Notion: always-on — 5-minute schedule, website form hook and live writes on (owner-approved); outbound email never sent by the sync
- [x] Email → Notion: scoped lint fix, redact Notion logs, verify mail_sync grants
- [x] Historical import (preview/approve/pilot/batches) built; actual import waits on owner approval
- [x] Notion Business OS: links, views, dashboard page; historical backfill done (23 requests, 92 log entries, 17 customers, 5 tasks); switches off
- [x] Canonical requests: one record per real request (site + notification + customer email + replies), atomic TR-YYYY-NNNN Order IDs, reply-state recompute from INBOX+Sent, duplicate review queue, calm Notion dashboard, tests + backfill
- [x] Customer classification (confirmed / prospect / supplier / automated / spam / uncertain) with review queue; never delete or silently relabel
- [x] Order authenticity + order↔customer name/email check (genuine / inquiry / not an order / review) with reasons; strong mislinks only, logged
- [x] Dashboard: separate customers vs prospects/suppliers/automated; queues for suspected non-order, wrong association, duplicates, uncertain customers
- [x] Partners: add THE CUTMAN (logo from shop sign, card with three-shelves description), verify strip + card
- [x] Whole-site performance/responsiveness baseline: 27 routes × 6 widths, authenticated routes, screenshots and mobile Lighthouse
- [x] Layout/media/animation/accessibility pass preserving content, routes, SEO and business rules; responsive WebP photos, mobile poster, split 3D and homepage sections, accessible controls and bounded dialogs
- [x] Final verification: 405 route-width checks (zero overflow/runtime errors; expected 404 responses only), 48 short-height checks, 36 authenticated checks, partner/3D/cookie/menu/language interactions, typecheck, build and 18 consent/pricing tests; not published
- [x] Report limitations: dev Lighthouse performance 80 (target 90 unmet), LCP 3.5s (target 2.5s unmet), third-party 3D warnings; physical-device/cross-browser/4K verification not available

- [x] Portfolio: shared partner details/fullscreen gallery, catalog-derived work grid/filters/SEO, scroll-loaded eight-project CAD deck; 375/1440 interactions and 320/768/2560/3840 bounds verified, 22 tests and production build passed; not published
- [x] Remove all public 3D design showcases and showcase-only code/data; retain visitor upload previews
- [x] Use TOREO project photos or official contain-fit logos for every partner banner; verify cards/dialogs and tests

## Back-office upgrade (not published)
- [x] Shared server admin guard, personal TOTP sign-in and temporary fallback controls
- [x] Public request limits, honeypot, file limits and least-privilege repair
- [x] Site-first mailbox intake, optional Notion mirror, catch-up and run retention
- [x] Greek Today/navigation, notifications and system health
- [x] Idempotent workflow, approval-only offers, reminders, acceptance and reviews
- [x] Focused tests, typecheck/build, browser checks and security review

- [x] Catch-up: 98 messages stored, 16 canonical requests created; repeat runs created none; no customer mail
- [x] Retention: 7,563 permitted old run records pruned; no business data deleted
- [x] Verification: 185 tests pass; production build and typecheck pass; 375/1440 admin checks and personal-account aal1 denial pass; security review: no high/critical findings
- [ ] Owner action: enrol TOTP on personal account; reconnect Notion; publish reviewed code (existing scheduler then uses the upgraded runner)
- [ ] Live delivery verification waits on owner approval: customer sends/reminders/review requests were tested with mocks only; actual 2FA enrolment left to owner
