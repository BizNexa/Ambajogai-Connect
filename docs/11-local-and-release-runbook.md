# Local development and controlled release

## First run (Windows)

Install Node.js 24 and use Windows PowerShell or Command Prompt. In the repository's `city` directory:

```powershell
npm.cmd ci
npm.cmd run migrate
npm.cmd run preview
```

Open `http://127.0.0.1:8787/en` (Marathi: `/mr`). Keep the terminal running. Use Ctrl+C to stop the preview. The local preview is not a public deployment. The server rebuilds on file changes; Wrangler's `--live-reload` is enabled. If a browser does not refresh automatically, refresh manually. For PowerShell script-policy errors use `npm.cmd` rather than altering Windows security policy.

Create a local-only `city/.dev.vars` if it does not exist, containing `OTP_KEY=` followed by a randomly generated 32-byte hex secret. Do not copy the production key. For example, from `city`:

```powershell
node -e "const fs=require('node:fs'); const {randomBytes}=require('node:crypto'); fs.writeFileSync('.dev.vars','OTP_KEY='+randomBytes(32).toString('hex')+'\n',{flag:'wx'})"
```

Do not run the example when the file already exists. Console OTP is permitted only when MODE is local and the request is from localhost; the development terminal is the only place a local code is shown. No real SMS is sent. After a new migration, stop the preview, apply `npm.cmd run migrate` (local only), then restart.

Posting supports up to six photos/videos per listing. Photos are compressed in the browser; videos must be MP4 or WebM, up to 12 MB each. Files remain private while a listing is awaiting review.

## Verification gate

```powershell
npm.cmd run verify
```

Unit / HTTP tests use isolated in-memory SQLite with all migrations. Real Wrangler D1/R2 tests use a fresh isolated local persistence directory, rehearse a stopped snapshot restore into another directory, verify public content, audit and media, and confirm the source is unaffected. This does not replace a remote staging backup drill. The browser suite uses Playwright and an ephemeral HTTP server; Windows uses installed Chrome, and Linux CI installs Chromium. None of these steps writes to production.

## Initial staff bootstrap (authorized operator only)

1. Verify your own phone through the configured login service. In the correct isolated environment, confirm exactly one active account matches this phone.
2. Back up the database first. In Cloudflare's authenticated D1 console for the selected environment (or local D1 for preview only), use an explicit parameter / reviewed exact user ID: `SELECT id,state FROM users WHERE phone='<verified phone>';`.
3. After independently confirming the identity, grant the initial role to that exact user: `INSERT INTO members(uid,role) SELECT id,'super' FROM users WHERE id='<confirmed id>' AND state='active';`. Do not use default accounts or hardcoded credentials. Record the bootstrap in the operator's access-change log. Never grant the role through an unauthenticated endpoint.
4. Sign out, sign in again, confirm the staff area works, and provision a separate reviewer. Never use a single account to approve its own submissions. Keep privileged roles restricted.

## Staging / production checklist (do not execute without owner approval)

- Create separate D1, R2, queue and dead-letter queue resources. Obtain distinct environment database IDs; make sure buckets remain private and Workers credentials have least privilege.
- Configure MSG91 approved Indian sender/template, provider credentials, allowed domain, Turnstile site/secret and public contact. Verify a real SMS using an operator-controlled test phone in staging. Confirm expiry, wrong code, retry ceiling and successful sign-in. Do not record codes or secrets in release logs.
- Configure the GitHub environment variables and secrets specified in `.github/workflows/city.yml`. Set `CITY_DEPLOY_ENABLED` only after explicit release approval. Use `development` for staging and protected `main` for production; `feature/**` is test-only.
- Run `node configure.mjs development` with the staging settings, inspect the generated ignored `runtime.json`, and dry-run the Worker build. `runtime.json` is environment-specific, not source of truth. Never run a remote migration from the preview configuration.
- Record an encrypted environment-specific D1 export and restore bookmark before applying remote migrations. Export R2 objects independently and verify counts and checksums. Restore the export and objects in a separate nonproduction environment, test authentication, counts, visibility and media. Do not restore over current production data without owner approval and reconciliation. See the [D1 backup documentation](https://developers.cloudflare.com/d1/reference/time-travel/) and [R2 documentation](https://developers.cloudflare.com/r2/).
- Run staging browser smoke tests on both locales, all categories, submission-review-publication, expiry, security boundaries, uploads and analytics. Rehearse rollback before release. Do not claim live OTP, backup restoration or staging success without evidence.
- Before domain cutover, review DNS and preserve mail / verification records. Configure both `ambajogai.com` and `www.ambajogai.com` as Worker custom domains, verify TLS and redirect, set Search Console verification and submit the public sitemap. Monitor response errors, delivery failures, approval queues, and abuse.

## Troubleshooting

- `ENOENT package.json`: run with `npm.cmd --prefix "C:\Users\N\Desktop\Digital Product\ambajogai.com\city" run preview`.
- `ERR_CONNECTION_TIMED_OUT`: check that the terminal says `Ready`, then open the URL in a browser on the same computer. An isolated agent execution environment may not expose its loopback port. Do not open firewall rules or public tunnels just to debug the preview.
- `503` on OTP: ensure the local-only key is present, or verify configured provider secrets and Turnstile credentials in the target environment. Never switch production to console OTP.
- `500` after migration changes: apply local migrations, inspect local Wrangler logs without exposing secrets, and restart.
- For dependency failures, use `npm.cmd ci` with the committed lockfile, not arbitrary dependency upgrades.
