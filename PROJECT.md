# Ambajogai Connect — Project Documentation

Reviewed: 14 December 2026.

This document describes the source code supplied in the `ambajogai.com` workspace. Features and routes below are based on static inspection; they have not been verified against a running app or deployed server.

## Project overview

Ambajogai Connect is a community application for browsing and publishing local news, offers, events, jobs, properties, and buy/sell listings. The workspace contains a React Native/Expo frontend and a Laravel backend that serves JSON APIs and a browser-based administration panel.

The mobile app includes account screens, category feeds, listing details, submission screens, and pages for managing a user's own posts. The administration panel includes a dashboard and management routes for the six main content modules.

## Workspace structure

The folder names reflect the supplied source snapshots; they do not establish the current Git branch or deployment state.

| Folder | Purpose |
| --- | --- |
| `Ambajogai_Connect_Backend-create-edit-page/` | Laravel application, API, admin views, database migrations, and backend tests |
| `Ambajogai_Connect_Frontend-ambajogai-project-change-password-screen/` | Expo application, Android/iOS projects, navigation, screens, and API clients |
| `PROJECT.md` | Combined project overview and development guide |

### Backend directories

| Path within backend | Contents |
| --- | --- |
| `app/Http/Controllers/Api/` | Authentication and content API controllers |
| `app/Http/Controllers/Admin/` | Admin dashboard and content management controllers |
| `app/Http/Controllers/Auth/` | Browser login controller |
| `app/Http/Requests/Api/` | Content request validation |
| `app/Http/Resources/` | API response resource classes |
| `app/Models/` | Users, content, categories, tags, and image models |
| `database/migrations/` | Schema creation and alterations |
| `database/seeders/` | Permission and initial user/role seeders |
| `resources/` | Laravel views and frontend assets |
| `routes/api.php` | Mobile API routes, normally prefixed with `/api` |
| `routes/web.php` | Browser login, dashboard, and admin routes |
| `bootstrap/app.php` | Route registration, middleware, and health endpoint |
| `tests/` | Pest configuration and example tests |

### Frontend directories

| Path within frontend | Contents |
| --- | --- |
| `app/` | Expo Router screens and root layout |
| `app/(drawer)/` | Drawer layout, posting entry point, and policy pages |
| `app/(drawer)/(tabs)/` | Home, news, offers, events, jobs, properties, buy/sell, profile, and settings screens |
| `components/` | Shared components and Gluestack UI components |
| `services/` | Fetch/Axios clients for authentication and content |
| `constants/api.ts` | Shared backend base URL |
| `context/` | React user context and provider |
| `hooks/`, `types/` | Theme hooks and TypeScript types |
| `assets/` | Images, icons, and other bundled assets |
| `android/`, `ios/` | Native platform projects |
| `app.json`, `eas.json` | Expo application and EAS build configuration |

## Technology stack

Versions are declarations from the manifests, not verified installed versions.

| Area | Technology |
| --- | --- |
| Mobile and web UI | Expo `^53.0.23`, React Native `0.79.6`, React `19.0.0` |
| Routing | Expo Router `~5.1.7`, React Navigation |
| Language | TypeScript `~5.8.3`, JavaScript, PHP `^8.2` |
| Styling | NativeWind `^4.1.23`, Tailwind CSS `^3.4.17`, Gluestack UI |
| Client requests | Axios and Fetch |
| Client user state | React context and AsyncStorage; Redux packages are also declared |
| Backend | Laravel `^12.0` |
| API authentication | `tymon/jwt-auth` `^2.2`, JWT API guard |
| Browser authentication | Laravel session-based `web` guard |
| Roles and permissions | Spatie Laravel Permission `^6.21` |
| Database example configuration | MySQL |
| Admin asset tooling | Vite `^7.0.4`, Tailwind CSS `^4.0.0` |
| Backend test tooling | Pest `^3.8`, Laravel test runner |

Sanctum and Socialite are dependencies, but their presence alone does not establish a working token or social login flow.

## Main features and screens

| Module | Source present |
| --- | --- |
| Accounts | Login, signup, profile/about-you, and settings screens; JWT login/register API methods |
| Password management | Forgot-password, OTP, reset-password, and change-password screens; matching backend endpoints are now implemented |
| News | Feed, details, creation/editing screens, user submissions, API and admin controllers |
| Offers | Feed, details, creation, user submissions, API and admin controllers |
| Events | Feed, details, creation, user submissions, API and admin controllers |
| Jobs | Feed, details, creation, user submissions, API and admin controllers |
| Properties | Feed, details, creation, user submissions, image models, API and admin controllers |
| Buy/sell | Feed, details, creation, user submissions, image models, API and admin controllers |
| Advertisements | `createAds.tsx` and `addedAds.tsx` screens; no dedicated ads API resource is registered |
| Policies | Privacy policy and terms screens |
| Administration | Browser login, dashboard, and resource routes for the six main modules |

## Application flow

1. The root Expo layout loads fonts and reads `userToken` from AsyncStorage.
2. Token presence selects the initial login or drawer route; this check does not itself validate the token with the backend.
3. Screens use service modules or inline HTTP requests against `API_BASE`.
4. Laravel routes dispatch requests to API controllers, request validators, models, and response resources.
5. The backend uses MySQL as configured in `.env.example`; browser administration uses Laravel views and the `web` guard.

The API guard defaults to JWT in `config/auth.php`. `AuthController::login()` returns a user, bearer token, and expiry duration. Registration creates a user and assigns the `User` role.

## API route reference

All paths in this section include Laravel's `/api` prefix. This is a route inventory, not a guarantee that every controller action is complete.

### Account and discovery routes

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/login` | Authenticate and obtain a JWT; rate limited |
| POST | `/api/register` | Create an account and assign the `User` role; rate limited |
| POST | `/api/google-post` | Verify a Google ID token and return a JWT; requires `GOOGLE_CLIENT_ID` |
| POST | `/api/password/forgot` | Send a short-lived reset OTP by configured email |
| POST | `/api/password/verify` | Verify an OTP |
| POST | `/api/password/reset` | Set a password with a valid OTP |
| GET | `/api/home` | Return featured and latest approved content by module |
| GET | `/api/search?q=...` | Search across approved modules with pagination and filters |
| GET | `/api/tags` | Return tags |
| GET | `/api/user`, `/api/profile` | Return the authenticated account |
| PATCH | `/api/profile`, `/api/user/profile` | Update profile name, email, or image |
| POST | `/api/change-password` | Change password using the current password |
| POST | `/api/logout` | Invalidate the current API JWT |

Login, registration, Google sign-in, and OTP endpoints are rate limited. The account routes and all content writes require `auth:api`.

### Public listing routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/all-news/{tag?}` | Paginated approved/unexpired news, optionally filtered by tag |
| GET | `/api/all-offers` | Paginated approved/unexpired offers |
| GET | `/api/all-events` | Paginated approved/unexpired events |
| GET | `/api/all-jobs` | Paginated approved/unexpired jobs |
| GET | `/api/all-properties/{location?}/{type?}` | Paginated approved/unexpired properties with optional filters |
| GET | `/api/all-buy-sell` | Paginated approved/unexpired buy/sell listings |

Public `GET /api/{module}` and `GET /api/{module}/{id}` routes are also registered for all six modules. Anonymous reads return approved, unexpired content only; owners and admins can read their private listings by ID. Store/update/delete routes for `news`, `offers`, `events`, `jobs`, `properties`, and `buy-sell` require `auth:api`; update/delete additionally enforce owner-or-admin authorization. Every new or edited user listing is pending review.

`PATCH /api/admin/moderation/{type}/{id}` is an authenticated admin endpoint to approve or reject a listing and optionally feature it on home.

### Browser administration routes

`GET/POST /login` handle browser authentication; `POST /login` is rate limited. `GET /logout` requires `auth:web`. Dashboard, content CRUD, and moderation routes require both `auth:web` and the `admin` role middleware. `GET /moderation` shows pending listings; `PATCH /moderation/{type}/{id}` approves or rejects them. Laravel registers a health endpoint at `/up`. The root `/` redirect in `routes/web.php` remains commented out.

This is the corrected route inventory inferred from route declarations. `php artisan route:list` was not executable in the current environment and remains required to verify the generated route table and middleware.

## Database overview

| Area | Tables represented by migrations |
| --- | --- |
| Accounts | `users`, `password_reset_tokens`, `sessions` |
| Content | `news`, `offers`, `events`, `abjobs`, `properties`, `buy_sells` |
| Classification | `categories`, `tags`, `news_tag` |
| Listing images | `property_images`, `buy_sells_images` |
| Authorization | Roles, permissions, and Spatie relationship tables |
| Infrastructure | `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens` |

The `Job` model uses `abjobs` for community job listings. The separate `jobs` table is Laravel's queue table.

`DatabaseSeeder` calls idempotent permission and role seeders. The `Super Admin`, `Admin`, and `User` roles are initialized without fixed demo accounts. To create the initial Super Admin, set `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` of at least 12 characters in the backend `.env` before running `php artisan db:seed`.

## Local development setup

These commands are a starting procedure inferred from the supplied configuration. Dependency installation, migrations, builds, and application startup were not executed while preparing this document. Use a new local database.

### Requirements

- PHP 8.2 or newer, compatible PHP extensions, and Composer.
- MySQL and a dedicated development database.
- Node.js/npm compatible with the checked-in Expo and Vite dependency versions. No project-wide Node version pin was found.
- An Android emulator or physical device for Android testing; macOS/Xcode for local iOS builds.

### Backend

Run in PowerShell from the project root:

```powershell
Set-Location .\Ambajogai_Connect_Backend-create-edit-page
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
npm ci
```

Copy `.env.example` only when creating a new `.env`. Configure `APP_URL` and the `DB_*` values for your local database; the example database name is `ambhajogai`. The JWT secret command supplies the secret absent from the example environment file.

Then initialize and start the development services:

```powershell
php artisan migrate
php artisan storage:link
composer run dev
```

`composer run dev` starts the Laravel server, queue listener, and Vite together. Alternatively, run `php artisan serve --host=0.0.0.0 --port=8000` and `npm run dev` in separate terminals when testing from another device.

Configure `MAIL_*` for password-reset delivery. Set `GOOGLE_CLIENT_ID` to the same web OAuth client ID used by the mobile app before enabling Google sign-in. The API deliberately does not return OTP values in responses. `php artisan storage:link` exposes validated profile images stored on Laravel's public disk.

The supplied backend has no `composer.lock`, so the first Composer install resolves dependencies from the version constraints.

### Frontend

Open another terminal from the project root:

```powershell
Set-Location .\Ambajogai_Connect_Frontend-ambajogai-project-change-password-screen
npm ci
npm run start
```

Configure `API_BASE` in `constants/api.ts` before connecting to a local backend. Its checked-in value is `https://ambhajogai.cubemoons.com`; availability of that server was not checked. The value is the server origin, without `/api`, because callers append their own paths.

For a physical device, use the development machine's reachable LAN address rather than `localhost`. The backend port must match the URL. Use a development build for features requiring native modules, including Google Sign-In; Expo Go may not support the complete app.

| Command | Purpose |
| --- | --- |
| `npm run start` | Start Expo development server |
| `npm run android` | Start Expo with Android target |
| `npm run ios` | Start Expo with iOS target |
| `npm run web` | Start Expo with web target |

## Build and verification commands

| Component | Command | Notes |
| --- | --- | --- |
| Backend | `php artisan route:list` | Inspect registered routes and middleware after installing dependencies |
| Backend | `composer run test` | Clear configuration and run Laravel tests |
| Backend assets | `npm run build` | Build Vite assets |
| Frontend | `npx tsc --noEmit` | Type-check with installed TypeScript |
| Frontend | `npx eslint .` | Run ESLint; two ESLint configuration files exist and should be reconciled if needed |
| Frontend | `npx expo export --platform web` | Attempt configured static web export |

EAS profiles are defined for `development`, `preview`, and `production`. Development enables a development client with internal distribution; preview and production configure Android APK output. EAS commands require the appropriate account access and signing setup. Builds were not submitted as part of this documentation task.

The backend now includes focused Phase 0 feature tests; no frontend test script is declared.

## Known integration gaps in this snapshot

Phase 0 implementation addresses the following source-level gaps; runtime confirmation is still pending.

| Finding | Source and implication |
| --- | --- |
| Password, Google, profile, and tags endpoints | Implemented in Laravel; Google requires `GOOGLE_CLIENT_ID` and OTP delivery requires valid mail configuration |
| API auth and ownership | Write/account routes now declare `auth:api`; content update/delete policies check owner or admin |
| Moderation and visibility | Six content tables have moderation/status fields; public feeds only show approved, unexpired listings |
| Search and home APIs | Unified `/api/search` and `/api/home` handlers are present |
| Admin panel authorization | Admin browser routes now require an admin role and include a pending-review queue |
| Runtime verification | PHP and Composer are not available in the current environment, and backend `vendor/` dependencies are absent; Pest, migrations, and `route:list` have not run |
| Signup helper reads the body twice | `services/signup.ts` calls `response.json()` twice on a successful response |
| Existing READMEs are framework templates | The frontend README mentions `reset-project`, but that script is absent from `package.json` |

The folders represent different named source snapshots. Missing endpoints may exist elsewhere or in a deployed version; this document makes no claim about those versions.

## Phase 0 implementation status

Implemented: API route separation and auth/rate limits; owner/admin content authorization; approval-gated public reads and pending-on-create/edit behavior; additive content/profile/OTP migration; OTP email reset, password change, Google token verification, profile, tags, unified search and home endpoints; admin-only moderation queue/API; idempotent seeders without hard-coded demo credentials; and the Expo profile service URL correction.

Tests added in `tests/Feature/ApiPhaseZeroTest.php` cover unauthenticated writes, ownership, pending submissions, approved-only feeds, admin moderation, search/home, OTP delivery, and login throttling. They were not executed because this machine has neither PHP nor Composer available and the backend has no installed `vendor/` directory. Consequently, the migration, Pest tests, and exact `php artisan route:list` output are unverified.

Assumptions: old news explicitly marked approved/published is retained as approved during migration; other pre-existing listings default to pending until reviewed. Email OTP delivery depends on local mail configuration. Google sign-in remains disabled until `GOOGLE_CLIENT_ID` is configured. No frontend redesign or later delivery phase was started.

Next step: install PHP 8.2+ and Composer, install backend dependencies, then run `php artisan migrate`, `php artisan route:list`, and `composer run test`; address any runtime/test failures before moving to Phase 1.

## Suggested manual validation after setup

1. Confirm `/up`, `/login`, and the actual route inventory.
2. Initialize roles, register a local user, and verify login and bearer-token behavior.
3. Browse each of the six content feeds.
4. Create, view, edit, and delete a listing for each module, including image handling where supported.
5. Confirm user-specific listing visibility and ownership checks with two separate test accounts.
6. Validate admin login and content management independently from API login.
7. Configure Google and mail credentials before testing those provider-backed account flows end to end.

## Documentation scope

This overview and the Phase 0 source changes were prepared from manifests, routes, authentication code, frontend services and screens, models, migrations, seeders, and configuration files. No database or deployed service was modified. Installation and runtime behavior remain unverified.
