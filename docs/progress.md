# Release readiness — 19 December 2026

## Verified

- GitHub feature branch `feature/city-workers`: [workflow run 50450122043](https://github.com/BizNexa/Ambajogai-Connect/actions/runs/50450122043) succeeded after fixing leading-zero OTP generation and adding deterministic regression coverage. No deployment was requested.
- Local Node tests: 23 passing, covering OTP, database rollback, moderation of all 14 content types, and HTTP publication, uploads, and expiry.
- Local Worker dry-run build and isolated Wrangler D1/R2 integration passed; durable state and object put/read/delete verified. Isolated local D1/R2 snapshot restore verified publication, audit, media, and source isolation.
- Browser test passed for login, submission, staff review, publication, search, details, and responsive layout.
- Local D1 reports no pending migrations. The local-only OTP signing key is generated in ignored configuration, not committed.

- Structured business products/services and restaurant menus now support bilingual entries, optional prices, approval, private edits and public search; main staff controls localized and analytics presented as labelled tables.

## Unverified / pending release gates

- Latest implementation audit: `12-acceptance-matrix.md` maps all 30 criteria with explicit partial and external gates. `11-local-and-release-runbook.md` documents local setup, staff bootstrap, staging and recovery.
- Added hierarchy-aware category/location filters, category icon uploads, secure request body limits, pre-upload role checks, directory ad placements, card contacts, structured data and a one-command QA suite. Expanded real request tests across 14 modules and real D1/R2 persistence checks.

- Complete a requirement-by-requirement acceptance audit of the original brief; passing tests are not proof of every module or interface requirement.
- Confirm the local preview is reachable from the user's browser and verify automatic refresh on source edits. Use `npm.cmd --prefix "C:\Users\N\Desktop\Digital Product\ambajogai.com\city" run preview` from Windows PowerShell.
- Validate complete English/Marathi parity, accessibility, all module-specific fields, business features, staff permissions, and content management workflows.
- Verify production provider configuration with a sandbox OTP, Turnstile, separate cloud resources, appropriate secrets, and contact details.
- Perform remote staging backup/restore rehearsal and staging smoke tests; production deployment remains disabled until authorized.
