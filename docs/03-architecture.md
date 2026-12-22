# System architecture
```mermaid
flowchart LR
  Phone --> DNS[Cloudflare DNS and TLS] --> Worker
  Worker --> Assets[Static assets]
  Worker --> Guard[Identity and role checks]
  Guard --> SQL[D1 repository]
  Guard --> Media[Private R2]
  Worker --> Turnstile
  Worker --> SMS[Indian SMS]
  Cron --> Worker
  Worker --> Queue[Maintenance queue] --> Consumer[Idempotent cleanup]
  Consumer --> SQL
  Consumer --> Media
  Worker --> Metrics[Workers Analytics and logs]
```
The URL selects locale, section and record. Server HTML and suggestion endpoints read the same public view. POST requests check origin, payload, session, ownership or scoped staff permission, then validate module fields. SQLite enforces relational constraints and audit consistency. No browser SQL, public bucket, third-party tracking pixel or payment fields. Use static asset caching. KV is optional for short-lived public taxonomy hints only, never OTP, sessions, moderation or availability. Use queue retries for maintenance, never delay eligibility checks until cron. User-submitted media remains private until publication. Documents stay private until an explicit file policy exists.
 
An unavailable SMS service fails the sign-in request. A failed write cannot yield a success page. Use a correlation ID and aggregate request errors without bodies. Keep separate zone permissions and resources per environment. Only production owns the custom domains.

MP4/WebM video reads support byte ranges; treat submitted file names and MIME types as untrusted.
