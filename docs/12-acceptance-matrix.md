# Acceptance review — original master prompt, Part 22

Evidence applies only to the local/test environment and the feature branch. A pass below means the stated core behavior has been exercised, not that every supporting subfeature or production configuration is certified. The release remains on hold until all partial and externally blocked items are closed.

| # | Original criterion | Result | Evidence / remaining work |
|---:|---|---|---|
| 1 | Functional homepage | Core pass | SSR, live feeds, section visibility/order, featured controls, search, directory/home advertisement placements; real content must be onboarded. |
| 2 | Major category pages | Pass | All 14 modules, both languages, browser viewport coverage. |
| 3 | Platform search | Pass | Cross-module and Marathi search, category and locality hierarchy, price and field filters, pagination and suggestions. Typo tolerance and exact popular query history are not implemented. |
| 4 | Citizen registration | Local pass | OTP creates one citizen account; invalid/replay/expiry and logout tests. |
| 5 | Configured mobile OTP provider | Blocked | Local console OTP tested; MSG91/Turnstile production credentials and live delivery not verified. |
| 6 | Business registration | Pass | Published profile grants business capability while retaining citizen capability. |
| 7 | Citizen submissions | Pass | All allowed module flows through HTTP and central moderation; photo/video attachments are private pending publication. |
| 8 | Business submissions | Core pass | Profile, offers, ads and linked business requirement tested. Structured products, services and menu items with bilingual names, descriptions and optional prices; moderation, revision privacy and search tested. |
| 9 | Central approval | Pass | All 14 modules; pending and approved records remain private until published. |
| 10 | Admin edit, approve, reject, changes | Pass | Revision, rejection, edit and approval tests. |
| 11 | Complete audit history | Pass | Revision snapshots, actor and reason, immutable triggers, rollback on audit failure. |
| 12 | Approved/public content | Pass | Published phase appears in listing, search, details and sitemap. |
| 13 | Private unapproved records | Pass | Pending, rejected, expired, blocked owner, inactive parent/category, and media access tests. |
| 14 | Owners manage submissions | Pass | Own edit, withdrawal, sold, save, notification/status and logout; cross-owner edit denied. |
| 15 | Business profiles | Core pass | Profile details, public contact, offers, verification controls; structured catalogue approved with its profile; opening-hour schedule remains textual. |
| 16 | Marketplace | Pass | Submission, sale condition, price filter, owner marking sold and immediate visibility removal. |
| 17 | Property | Core pass | Type, sale/rent/lease, size, price, rooms, location, photo and detail. |
| 18 | Jobs | Core pass | Employer, qualification, experience, salary, expiry and unofficial-government disclaimer. |
| 19 | Services | Pass | Category, profile, contact, location and shared moderation. |
| 20 | News/events | Core pass | Editorial authorization, article data, event date handling, expiry, searchable detail and SEO metadata. Past events represented as expired, not a separately named completed state. |
| 21 | Admin manages major modules | Core pass | Queue, filtering, category editing and icons, homepage order, verification flags, role controls, reports, metrics and audit. Structured catalogue is reviewable; localized analytics tables and meter bars available. Advanced charts remain a possible enhancement. |
| 22 | Role permissions | Pass | Citizen/business denial, editor/moderator scope, super grants and account blocking. |
| 23 | English + Marathi | Partial | Public discovery, listing forms, localized status and Marathi content search tested. Main staff controls, review tabs and analytics localized; independent complete translation review still required. |
| 24 | SEO | Core pass | SSR, canonical/alternate metadata, sitemap, robots, real content structured data, public-only visibility; actual Search Console indexing not verified. |
| 25 | Responsive | Pass | Browser checks at 320, 390, 768 and 1440 px across category routes and login. Full accessibility audit with assistive technology still pending. |
| 26 | Migrations and backup instructions | Pass (documentation/local) | All migrations in isolated real D1; persistent state after runtime restart, R2 smoke check, and isolated local backup/restore of published posts, audit history and media. Actual staging backup/restore not rehearsed. |
| 27 | Security and authorization tests | Local pass | Input limits, same-origin checks, cookie auth, scope, immutable history, private images, expiry and account block. Independent security assessment and rate-limit edge configuration pending. |
| 28 | Deployment documentation | Pass | Architecture docs and `11-local-and-release-runbook.md`; no deployment performed. |
| 29 | No critical placeholders | Partial | Core posting, approval, discovery, media and accounts are wired; structured business catalogue and main staff localization implemented; independent localization/accessibility review and real provider validation remain. |
| 30 | Persistent data | Local pass | All module workflows use relational tables; D1 restart persisted posts and audit; R2 isolated smoke check. Live staging/production resources not verified. |

## Release gates

The `npm run verify` command runs Node tests, dry-run Worker build, isolated D1/R2 integration and browser tests. Actual production approval requires configured MSG91 and Turnstile, distinct staging resources, a reviewed staff bootstrap, backup/restore drill, security/accessibility checks, and production-domain consent. No fabricated businesses or paid workflows are activated.
