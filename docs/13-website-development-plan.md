# Ambajogai.com website — development plan

Prepared: 22 December 2026
Target: the static public website in `website/` (English + Marathi), brand black `#111211` / gold `#e4ba73`.

This plan is the working checklist. We build **one phase at a time**; a phase is closed only when its acceptance checks pass.

---

## 1. Current state (verified 22 December 2026)

### What exists

| Path | What it is | State |
| --- | --- | --- |
| `website/index.html` | Hand-written home page | Complete markup, but ~20 of its links point to pages that do not exist |
| `website/mr/index.html` | Marathi home | Placeholder only — `[TO BE PROVIDED]` for title, description, hero, footer |
| `website/styles.css` | Design system (tokens + primitives) | Good foundation: brand tokens, focus rings, reduced-motion, mobile breakpoint |
| `website/app.js` | 15-line progressive enhancement | Only validates that the search box is not empty |
| `website/build-pages.mjs` | Generates ~26 pages | **Crashes on run** (see below) and has never produced output in this snapshot |
| `website/assets/` | 8 JPEGs + 2 SVGs | `gold-hero.jpg` 210 KB, tiles ~65–100 KB, 506×506 |
| `.github/workflows/website-pages.yml` | Deploys `website/**` to GitHub Pages | Copies raw folder; never runs the generator; trigger path typo |
| `city/` | Cloudflare Worker SSR app (D1 + R2, 14 modules, OTP login, staff moderation) | Working locally per `docs/progress.md`; configured to serve `ambajogai.com` / `www.ambajogai.com` |
| `website-preview/` | Older standalone design preview (12 sample listings, drafts, saved) | Working prototype, not linked to anything |

### Verified problems

1. **Broken generator.** `node build-pages.mjs` fails immediately: `TypeError: page.links is not a function` at line 419. In `allPages()` each entry sets `links:` to a *string* (the result of `NAV_FOOTER_LINKS([...])(current => current)`), but the loop calls `page.links(page.current)` as a function.
2. **Broken links on the live home page.** `index.html` links to `business.html`, `offers.html`, `jobs.html`, `property.html`, `news.html`, `food.html`, `events.html`, `market.html`, `categories.html`, `post.html`, `search.html`, `services.html`, `community.html`, `about.html`, `contact.html`, `advertise.html`, `privacy.html`, `terms.html` — none of these exist in `website/`. The folder contains only `index.html` and `mr/index.html`.
3. **Double-escaping bug in the generator.** `h1` values such as `'Food &amp; drink'` are passed through `escapeHtml()`, which would render literally as `Food &amp; drink`. Same for `travel.html` (`&rsquo;`) and `community.html` (`&rsquo;`).
4. **`categories.html` is linked from the home page but is not generated** by either the `allPages()` list or `infoPages`.
5. **No shared shell.** `index.html` is hand-maintained separately from the `HEADER`/`FOOTER` in `build-pages.mjs`; they already differ (the generated header wraps the language switch in `.header-actions`, `index.html` does not).
6. **Invalid list markup.** `categoryBody()` writes `<ul class="tiles">` containing raw `<a>` elements with no `<li>`.
7. **Search does nothing.** `search.html` is a static empty-state card; query parameters are never read; there is no index or data.
8. **Posting does nothing.** `post.html` is a skeleton whose submit handler shows `alert('[TO BE PROVIDED] …')`.
9. **No real content.** Home "Featured" cards and every category page show `[TO BE PROVIDED]`.
10. **Marathi is not implemented** beyond one placeholder page, and there is no language-switch logic that preserves the current path or query (required by `docs/04-sitemap.md`).
11. **Fonts do not cover Marathi.** DM Sans and Playfair Display have no Devanagari glyphs; `mr/index.html` would fall back to the system font and lose the brand look.
12. **Missing SEO essentials:** no `<link rel="canonical">`, no `hreflang` alternates, no Open Graph/Twitter tags, no `sitemap.xml`, no `robots.txt`, no `404.html`, no JSON-LD.
13. **Deployment workflow issues:** trigger path lists `.github/workflows/pages.yml` but the file is `website-pages.yml`; it copies the whole `website/` folder (including `build-pages.mjs`) to `_site` without running the generator or any checks; there is no custom-domain/CNAME setup.
14. **Two competing origins.** `city/` is configured (via `city/runtime.json`) to own `ambajogai.com` and `www.ambajogai.com`, while the GitHub Pages workflow also tries to publish the static site. Both cannot serve the same domain. This must be decided before any public launch.
15. **No automated checks** for links, HTML validity, accessibility, Lighthouse budgets, or bilingual parity.
16. **External font dependency.** Google Fonts adds a third-party request on every page load (privacy + performance cost).

### What is good and should be kept

- The visual direction is strong and specific: black/gold, Playfair Display headings + DM Sans body, photographic category tiles, calm copy.
- `styles.css` is already tokenised (`--bg`, `--surface`, `--gold`, `--ink`, `--muted`, `--dim`, `--radius`), has `:focus-visible`, `prefers-reduced-motion`, a `.skip-link`, and sensible form/empty/detail primitives.
- Copy avoids inventing businesses or claims, and the docs (`docs/01-product.md`, `docs/04-sitemap.md`) already define the product rules, the 14 destinations, and the `/en` `/mr` URL scheme.

---

## 2. Architecture decision (must be made first)

There are two code bases that could serve "the website":

- **`city/`** — server-rendered Cloudflare Worker with real data in D1, media in R2, search, OTP accounts, moderation, sitemap, bilingual routing (`/en/...`, `/mr/...`).
- **`website/`** — static HTML site in the black-and-gold design, GitHub Pages workflow, no data layer yet.

**Recommendation: one public origin, static front end + JSON from the Worker.**

1. The static site in `website/` is the public face (fast, cacheable, easy to make beautiful and SEO-perfect).
2. The `city/` Worker becomes the data + account service. Add a small **read-only public JSON API** (e.g. `GET /api/public/home`, `/api/public/{module}`, `/api/public/{module}/{slug}`, `/api/public/search?q=`) that returns only published, unexpired content, with `Cache-Control` and CORS restricted to the website origin. Account/posting/login pages stay on the Worker and the website links to them.
3. Hosting: static site on its own origin or path (GitHub Pages / Cloudflare Pages), Worker on a subdomain (e.g. `api.ambajogai.com` + `app.ambajogai.com`), **or** put Cloudflare Pages in front and keep `ambajogai.com` as the single origin. The exact hostname split is a decision for the owner.

Alternative if a single deployable is preferred: move the black-and-gold design into `city/`'s SSR views and drop the static site. That gives full bilingual parity and data for free, at the cost of rebuilding the design inside the Worker templates.

**Decision needed from the owner:** Option A (static site + Worker JSON API), Option B (static site as marketing pages only, linking into the Worker app), or Option C (fold the design into the Worker).

---

## 3. Aspect-by-aspect recommendations

### A. Build system and code structure
- Replace the single 454-line `build-pages.mjs` script with a small, structured generator (plain Node, no heavy dependencies):
  - `website/src/layout.mjs` — `<head>`, header, footer, breadcrumbs, skip link, JSON-LD helper.
  - `website/src/components.mjs` — tile, listing card, empty state, pager, section head, breadcrumb, search form.
  - `website/src/pages/*.mjs` — one module per page type (home, category, search, detail, post, info, 404, mr mirrors).
  - `website/src/content.mjs` — page metadata (titles, descriptions, eyebrows, hero images) in **both languages**.
  - `website/build.mjs` — writes everything to `website/dist/` (never in place), copies assets, hashes/gzips optional.
- `index.html` must be generated by the same layout as every other page (kill the hand-maintained duplicate).
- Add `website/package.json` with `"build"`, `"check:links"`, `"check:html"`, `"check:a11y"`, `"check:lighthouse"`, `"dev"` scripts.
- Output directory `website/dist/` is what the workflow uploads; source files (`build-pages.mjs`, `src/`, `package.json`) never ship.
- Deletes/replaces the crashing `build-pages.mjs`; it is not worth patching line by line.

### B. Information architecture and navigation
- Follow `docs/04-sitemap.md` — 14 destinations: `business, food, services, market, property, jobs, news, events, offers, ads, education, healthcare, travel, community`.
- Header: logo, 7 primary links on desktop (Explore, Business, Offers, Jobs, Property, News, plus a "More" or directory link), language switch, primary CTA "Post a listing".
- Add a proper mobile menu (slide-out or `<details>`/button-driven nav) instead of relying on horizontal scrolling.
- Footer: organised columns (Discover / City / About), language switch, social/contact only when real details exist.
- Every page has breadcrumbs, a working page title, and at least one way back to discovery.
- Add `categories.html` (all 14 destinations) or remove its link; add a real `404.html`.
- Search: one search form component used everywhere; `/search.html?q=...` reads the query and filters across modules.

### C. Design system and visual quality
- Keep the black/gold identity. Codify it in `styles.css`:
  - Type scale tokens (display/heading/body/caption), spacing scale (`--space-1..8`), radii, shadows, motion durations.
  - Component states for every interactive element: default, hover, focus-visible, active, disabled, loading.
  - Button variants: `gold` (primary), `ghost`, `link`; sizes `sm`/`md`.
  - Card system: category tile, listing card (with price/date/area/badge), info card, empty state, error state, skeleton/loading state.
  - Forms: field, hint, error, success, character counter; mobile-friendly inputs (16px font to avoid iOS zoom, `inputmode`, `autocomplete`).
  - Mobile: test at 320, 375, 390, 768, 1024, 1440 px. Touch targets ≥ 44 px.
  - Micro-interactions with `prefers-reduced-motion` respected (already started).
  - Print stylesheet for listing details (useful for property listings).
- Remove all inline `style="..."` from generated HTML (currently used in `categoryBody`, `search`, `post`, `detail`).
- Images: consistent aspect ratios, meaningful alt text on the hero, decorative alt="" only where truly decorative; add `width`/`height` to every `<img>` to avoid layout shift.
- Devanagari typography: load a Devanagari-capable font (e.g. Noto Sans Devanagari or Mukta) only for `:lang(mr)` pages, with correct line-height (Devanagari needs ~1.6+ and no negative letter-spacing). Self-host all fonts as WOFF2.

### D. Content and data
- No `[TO BE PROVIDED]` in shipped pages. Either show a real empty state ("No listings yet — be the first to post") or real data.
- Connect listing pages to the public JSON API (Phase 5) with:
  - loading skeleton, empty state, error state with retry, and "back to explore".
  - pagination or "Show more".
  - listing detail page `/detail.html?module=…&id=…` or `/{module}/{slug}.html` generated at build time from the API for SEO.
- Home page: featured content blocks filled from `/api/public/home`; remove placeholder dashed cards.
- Keep the "no invented supply, reviews, or endorsements" rule from `docs/01-product.md`.
- Add a small set of real content from the owner (or the city Worker's seeded D1) before launch.

### E. Bilingual (English + Marathi)
- Real `/en/` and `/mr/` trees (or `index.html` + `mr/index.html` per page) generated from one content source; no English left inside Marathi pages.
- Language switch preserves the current page and query string, with `hreflang`/`lang` attributes.
- `<link rel="alternate" hreflang="en">` and `hreflang="mr"` on every page, plus `x-default`.
- All UI strings in a shared dictionary: nav, buttons, form labels, empty states, errors, footer, meta titles/descriptions.
- Marathi copy must be reviewed by a native speaker before launch; the plan marks it as an external gate.
- Devanagari font loaded per-language; numeral/date formats consistent in each language.

### F. SEO and discovery
- Per-page `<title>` (unique, ≤ 60 chars), `<meta name="description">` (unique, 140–160 chars), canonical URL, `og:title/description/image/url/type`, `twitter:card`.
- JSON-LD: `WebSite` + `Organization` on home, `BreadcrumbList` on inner pages, `LocalBusiness`/`Restaurant`/`Article`/`Event`/`JobPosting` on detail pages when real data exists.
- `robots.txt` and `sitemap.xml` generated at build time (only public pages; `/mr` alternates included).
- Clean, human-readable URLs where the host allows (GitHub Pages serves `.html`; Cloudflare Pages/Worker can strip extensions).
- `404.html` with links back to Explore.
- Noindex on private/account/search-results pages.

### G. Performance and Core Web Vitals
- Self-host fonts (WOFF2, only the weights actually used), `preload` the two used above-the-fold fonts, `font-display: swap`. Remove Google Fonts links.
- Hero image: keep LCP under ~1.5 s; provide responsive `srcset`/`sizes`, convert JPEGs to WebP/AVIF with JPEG fallback, target hero ≤ 120 KB.
- Tile images: ≤ 45 KB each at displayed size; `loading="lazy"` + `decoding="async"`.
- CSS: keep the single `styles.css`, minify in build; JS stays tiny and deferred.
- Budgets (enforced in CI): LCP < 2.5 s (mobile), CLS < 0.1, INP < 200 ms, total transfer of home < 450 KB excluding hero, Lighthouse Performance ≥ 90 mobile.
- Caching: static hashed assets `Cache-Control: public, max-age=31536000, immutable` where host allows; HTML short cache.

### H. Accessibility (WCAG 2.2 AA)
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, logical heading order.
- Keyboard: skip link, visible focus, mobile menu operable by keyboard, no focus traps.
- Forms: labels, `aria-describedby` hints/errors, inline validation messages, `role="alert"` for errors.
- Contrast: check gold text on dark and muted text on surfaces (measured ~10:1 and ~6.4:1 respectively — keep it that way after redesign).
- `prefers-reduced-motion`; no autoplay video/sound.
- Test with axe + a manual keyboard pass + screen-reader spot check (NVDA on Windows).
- Fix the `<ul class="tiles">` invalid structure; correct `aria-current="page"` (currently on the Explore link even on other pages).

### I. Forms and interaction
- Search: client-side filters across loaded listings (Phase 5) + server search when API exists; empty query prevented; results count announced in a live region.
- Post a listing: real form with validation (title 5–120, description 15–2000, category, area, price optional), draft autosave in `localStorage` (optional), submit to Worker endpoint with Turnstile, clear success/error states in both languages. If the backend is not ready, the form must say so honestly and offer an email/contact route — no `alert()` placeholders.
- Report a listing: simple form to the Worker `/en/report` or a `mailto:` until the endpoint is ready.
- Contact: real email/phone once provided by the owner.

### J. Security and privacy
- Self-hosted fonts, no third-party trackers or pixels; if analytics is added use a privacy-friendly, cookie-free tool (e.g. Cloudflare Web Analytics) or the Worker's own aggregate metrics.
- Content-Security-Policy meta or host-level headers: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'`.
- `rel="noopener"` on all external links; `referrerpolicy` meta if desired.
- Never expose D1/R2 keys or Worker secrets in static files.
- Privacy/Terms pages must contain real content before collecting any data.

### K. Testing and QA automation
- `check:links` — crawls `dist/`, fails on any internal `href`/`src` that does not resolve, reports orphans.
- `check:html` — validate generated HTML (e.g. `html-validate`), fails on duplicate IDs, missing alt, invalid nesting.
- `check:a11y` — `@axe-core/playwright` on every page type in both languages.
- `check:lighthouse` — Lighthouse CI with the budgets above.
- Playwright smoke tests: header nav, language switch, search, form validation, mobile menu at 390 px, 404 page.
- `check:i18n` — ensures every generated English page has a Marathi twin and no `[TO BE PROVIDED]` markers remain.

### L. Deployment and operations
- Fix `.github/workflows/website-pages.yml`:
  - trigger path `.github/workflows/website-pages.yml` (not `pages.yml`);
  - run `npm ci && npm run build` then upload `website/dist`;
  - run checks before deploy;
  - add `404.html`, `robots.txt`, `sitemap.xml` to the artifact;
  - exclude source files and `node_modules`.
- Add a `README` section describing local preview (`npx serve website/dist` or `npm run dev`).
- Configure the custom domain (`CNAME`) or decide the hostname split with the Worker (see section 2).
- Keep `city/` deploy gated (`CITY_DEPLOY_ENABLED`) as it is today; do not touch production without owner approval.

### M. Documentation
- Update `PROJECT.md` and `README.md` to describe the website build (the current README says "No production deployment workflow is configured", which is now out of date).
- Keep this file as the live checklist: tick phases as they complete.

---

## 4. Phased build plan (one by one)

| Phase | Name | Deliverables | Acceptance checks |
| --- | --- | --- | --- |
| **0** | Decide architecture | Owner picks A/B/C from section 2; hostnames documented | Decision recorded in this doc |
| **1** | Build pipeline | `website/src/` + `website/build.mjs`, `package.json`, generated `dist/`, crashing `build-pages.mjs` removed | `npm run build` exits 0; every page in `allPages` + `infoPages` + `index.html` + `categories.html` + `404.html` generated; no `[TO BE PROVIDED]` in output |
| **2** | Shell and design system | Header (desktop + mobile menu), footer, buttons, cards, forms, states, breadcrumbs; index.html generated from the same shell | Visual review on desktop + 390 px; zero inline styles; focus-visible and reduced-motion preserved |
| **3** | Page templates | Home, 14 category pages, search, post, 6 info pages, detail, 404 | `check:links` passes (0 broken links); all pages share one shell; HTML validates |
| **4** | Bilingual parity | Marathi versions of every page from one dictionary; language switch; hreflang alternates; Devanagari font | `check:i18n` passes — every EN page has MR twin, no English UI strings in MR pages; native-speaker review queued |
| **5** | Live data | Public JSON API in `city/` (read-only, CORS, cache) + website fetches listings for home, categories, search, detail | Real approved listings render; empty/error/loading states verified; private/pending records never returned |
| **6** | Interactions | Search working; post-listing and report forms wired with validation and bilingual messages | Manual test: submit → success/error; invalid input shows inline message; no `alert()` placeholders |
| **7** | SEO + performance | Meta/OG/JSON-LD, sitemap, robots, 404, self-hosted fonts, optimized images, budgets | Lighthouse mobile ≥ 90 performance / ≥ 95 accessibility / 100 SEO; all budgets pass |
| **8** | Accessibility pass | axe clean on all page types; keyboard and screen-reader check | axe 0 violations; keyboard-only walkthrough of home → category → detail → search → post |
| **9** | CI and QA | GitHub workflow builds + runs all checks + deploys `dist/`; Playwright smoke | Workflow green on push; broken-link regression fails the build; site deploys |
| **10** | Launch and docs | Custom domain, headers, monitoring, updated README/PROJECT.md, content sign-off | Domain resolves, HTTPS, sitemap submitted, docs updated; owner sign-off |

### Recommended starting point

Start with **Phase 1 (Build pipeline)** immediately, because the current generator cannot run at all and every later phase depends on it. Phase 0's architecture choice can be made in parallel but is not needed to fix the build.

---

## 5. Implementation update (22 December 2026 — Option C delivered locally)

**Decision applied:** **Option C** — the Black & Gold editorial design system and user flows were built directly into the single Cloudflare Worker SSR application (`city/`) so `ambajogai.com` runs on **one origin** with real D1/R2 data, OTP login, moderation for all 14 modules, English/Marathi routing, SEO canonical/`hreflang`/JSON-LD, and zero duplicate templates. The earlier `website/` snapshot was preserved untouched on disk for reference.

### Completed in `city/`
- **Bespoke Black & Gold visual system** ([city/public/city.css](../city/public/city.css)): obsidian & gold elevation tokens, editorial serif display + clean sans + Devanagari typography rules (`:lang(mr)`), seamless pill search bar, responsive breakpoints (`320`–`1440px`), print stylesheet, and `prefers-reduced-motion`.
- **Brand mark & unique category photography** (`city/public/assets/`): custom gold heritage-arch `mark.svg` plus unique golden-hour editorial photos for every primary home destination (`gold-business.jpg`, `gold-deals.jpg`, `gold-offers.jpg`, `gold-properties.jpg`, `gold-market.jpg`, `gold-jobs.jpg`, `gold-news.jpg`, `gold-events.jpg`), optimized to ~65–100 KB each.
- **Structured user-flow SSR views** (`city/src/view.js`, `city/src/public.js`, `city/src/personal.js`, `city/src/worker.js`):
  - Full-bleed golden-hour hero with universal search, popular quick-search chips, and 3 trust pillars.
  - 7 photographic story cards + 7 secondary ecosystem icon tiles + dynamic live sections + 4 transaction-ecosystem pillars + 3-step *How it works* flow + *Trust & Safety Charter* + two-path posting CTA + 4-column footer.
  - Inner category banners, collapsible structured filters (fixed duplicate "Area" label on property filters), clearly separated *Sponsored* ad bands, scannable listing cards with price/expiry/verification/Call/WhatsApp actions, and zero-dead-end empty states.
  - Two-column detail pages with gallery, price pill, structured facts, bilingual restaurant menu/product catalogue, contextual *Before you transact* safety box, sticky Contact/WhatsApp/Share/Copy-link/Save/Report rail, and related listings.
  - Guided 2-step OTP login, grouped post chooser (Resident Classifieds / Business Profiles / Promotions), color-coded account status badges, styled error/404 recovery page, and `WebSite` + `Organization` JSON-LD + `hreflang="x-default"` + Twitter/OG tags.
- **Progressive JS enhancements** (`city/public/client.js`): CSP-safe live search suggestions, focus-trapped mobile drawer, Web Share API with clipboard toast fallback, upload resizing & validation.
- **Bug fix:** Fixed typo in [city/src/staff.js](../city/src/staff.js) analytics label (`פעव जाहिराती` → `सक्रिय जाहिराती`).
- **Security headers:** Added `X-Frame-Options: DENY` and `Permissions-Policy` alongside existing strict CSP (no `'unsafe-inline'` in production).

### Still pending before public launch (external/owner gates)
1. **Git index cleanup:** `git status` currently has 751 staged deletions alongside files still present on disk — repair the index before committing.
2. **Real launch content & details:** Onboard genuine Ambajogai listings/businesses, public contact email/phone, and legal review of policy pages.
3. **Production provider setup:** MSG91 SMS OTP credentials, Turnstile keys, distinct staging resources, remote backup/restore rehearsal, and explicit owner approval before production deployment (`CITY_DEPLOY_ENABLED` stays off).
4. **Independent reviews:** Native Marathi translation review and assistive-technology accessibility pass.
5. **Retire or archive duplicate snapshots:** Decide whether to archive `website/`, `website-preview/`, and fix or remove `.github/workflows/website-pages.yml` so only one origin serves `ambajogai.com`.
