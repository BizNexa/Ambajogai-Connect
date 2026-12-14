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
| Password management | Forgot-password, OTP, reset-password, and change-password screens; corresponding backend routes are missing from this snapshot |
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

### Account routes

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/login` | Authenticate and obtain a JWT |
| POST | `/api/register` | Create an account and assign the `User` role |
| GET | `/api/user` | Return the current API user |
| POST | `/api/logout` | Log out the current API user |

### Public listing routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/all-news/{tag?}` | News listing with optional tag argument |
| GET | `/api/all-offers` | Offers listing |
| GET | `/api/all-events` | Events listing |
| GET | `/api/all-jobs` | Jobs listing |
| GET | `/api/all-properties/{location?}/{type?}` | Properties listing with optional arguments |
| GET | `/api/all-buy-sell` | Buy/sell listing |

### Content resource routes

`Route::resource(...)` is registered for `news`, `offers`, `events`, `jobs`, `properties`, and `buy-sell`. These registrations generate index, create, store, show, edit, update, and destroy routes. A separate `GET /api/news/{filter?}` registration overlaps the news resource routes and should be checked when validating route resolution.

The account-user/logout and content resource routes are grouped under `middleware('api')`. This group does **not** explicitly declare `auth:api`. Several controllers directly access the API user's ID, so authentication enforcement needs review before relying on these as protected endpoints.

### Browser routes

`GET/POST /login` handle browser authentication. `/dashboard`, `/logout`, and admin content resources use `auth:web`. Laravel registers a health endpoint at `/up`. The root `/` redirect in `routes/web.php` is commented out.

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

`DatabaseSeeder::run()` is empty. Permission and admin-user seeders exist separately; the admin seeder creates the `Super Admin`, `Admin`, and `User` roles. Registration assumes the `User` role has already been created. Review the seeders before running them: they contain fixed initial account values and are not written as repeatable upserts.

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
composer run dev
```

`composer run dev` starts the Laravel server, queue listener, and Vite together. Alternatively, run `php artisan serve --host=0.0.0.0 --port=8000` and `npm run dev` in separate terminals when testing from another device.

Before testing signup, initialize the required roles. Review and adapt `PermissionTableSeeder.php` and `CreateAdminUserSeeder.php` for your local environment, then invoke them explicitly if appropriate; `php artisan db:seed` alone will not call them through the current empty `DatabaseSeeder`.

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

The existing backend tests are examples rather than coverage of the community features. The example feature test expects `/` to return HTTP 200, while the web routes do not currently define that root route. No frontend test script is declared.

## Known integration gaps in this snapshot

These findings come from source inspection and need runtime confirmation where applicable.

| Finding | Source and implication |
| --- | --- |
| Password endpoints are absent | Frontend calls `/api/password/forgot`, `/api/password/verify`, `/api/password/reset`, and `/api/change-password`; none is registered in the supplied API routes |
| Google Sign-In endpoint is absent | Login/signup screens call `/api/google-post`, but the backend snapshot does not register it |
| Profile URL differs | `services/login.ts` calls `/profile`, while the account API exposes `/api/user` |
| Tags API is absent | `services/createNews.ts` requests `/api/tags`, which is not registered |
| Signup helper reads the body twice | `services/signup.ts` calls `response.json()` twice on a successful response |
| A news update helper uses an unmatched URL | `services/news.ts` includes `PUT /api/news/{id}/edit`; the resource update path is `/api/news/{id}` |
| API authentication is not explicit in route group | The content routes declare `api` middleware rather than `auth:api`, despite controllers expecting an authenticated user |
| Initial role setup is manual | Registration assigns `User`, but the default database seeder does not initialize roles |
| Existing READMEs are framework templates | The frontend README mentions `reset-project`, but that script is absent from `package.json` |

The folders represent different named source snapshots. Missing endpoints may exist elsewhere or in a deployed version; this document makes no claim about those versions.

## Suggested manual validation after setup

1. Confirm `/up`, `/login`, and the actual route inventory.
2. Initialize roles, register a local user, and verify login and bearer-token behavior.
3. Browse each of the six content feeds.
4. Create, view, edit, and delete a listing for each module, including image handling where supported.
5. Confirm user-specific listing visibility and ownership checks with two separate test accounts.
6. Validate admin login and content management independently from API login.
7. Resolve the missing account endpoints before testing password and Google Sign-In flows end to end.

## Documentation scope

This overview was prepared from manifests, routes, authentication code, frontend services and screens, models, migrations, seeders, and configuration files. No application code was changed, and no database or deployed service was modified. Installation and runtime behavior remain unverified.
