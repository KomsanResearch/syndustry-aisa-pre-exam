# V3.1 Integration Verification — 29 December 2026

Status: implemented, source checks passed, Node VM mock tested; browser visual and live Supabase acceptance testing pending. Not deployed.

## Passed
- JavaScript syntax: app.js and membership.js (Node --check).
- V3.0 membership.js and style.css are byte-identical; index.html retains the original CSP, login/logout markup and original script order. Cache suffix updated to 3.1, and the scoped stylesheet linked.
- app.js differs from V3.0 in only three HTML template lines (welcome hero, banner, chapter header). Server RPCs, mode and selection logic, exam timer, submission, scoring, retry, and history remain unchanged.
- New stylesheet references the three supplied image assets. CSS braces balanced. Theme is scoped to the presence of the exam-selection, exam, or result DOM roots; membership screens do not match those roots.
- Node VM test using synthetic questions and fabricated Supabase responses: login/signup template, active/inactive member portal rendering, six chapter counts, no-selection disabled state, start RPC with authorization, learning feedback with practice RPC, server-returned score, retry RPC, exam mode, logout clearing credentials, changed live question count 453. No real accounts or database modified.
- No questions.json, private backend, SQL or real question bank in website archive.
 
## Pending
- A Playwright browser launch was attempted but the chromium executable is unavailable in this environment. No actual screenshots, pixel-level comparison, responsive rendering, accessibility audit, or browser click-through were verified. Node mock checks are not equivalent to those tests.
- Browser must support CSS :has(), CSS masks and container query units (modern Chrome/Edge/Firefox/Safari). The poster has the original static 452 artwork; the live count is layered if it changes. Visually verify that overlay at desktop and mobile sizes.
- Validate actual Supabase login, authorization/RLS, email signup, password reset, membership expiry and payment flows using staging/test accounts; verify exam start, answer, submit, retry, history, logout and navigation. No real Supabase request executed here.
- Historical V3.0 risks and hosting limitations in README still apply. This graphic-only update does not address them.
 
## Suggested acceptance sequence
1. Back up current deployment and keep V3.0 intact.
2. Serve extracted V3.1 files from local HTTP or authorized staging hosting. Use a test account and verify login, registration and member portal are unchanged.
3. Enter the exam area; verify new graphics, all six chapter numbers, count settings, Learning and Exam Modes on desktop and phone.
4. Complete a mock or test-member exam; check scoring and redo wrong answers. Return to portal and log out: old member theme should return.
5. Only after accepting the above, deploy these files as a set. Never upload questions.json or any private backend. Preserve the current Supabase project/settings.
