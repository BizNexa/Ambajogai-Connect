# Delivery plan
Keep the existing applications runnable. Build in city on a branch off the remote main. Gates are evidence, not estimates.
 
| Stage | Depends on | Deliverable and exit check |
|---|---|---|
| 1 | Inspection | Migrations, design tokens, local adapter, sessions, OTP. Verify FK, replay, retries, expiry and logout |
| 2 | 1 | SSR, navigation, universal search and details. Prove private records never resolve |
| 3 | 1–2 | Profile, drafts, posting, account, saved items. Test isolation across two owners |
| 4 | 3 | Directory, restaurant, marketplace, property, jobs, service, offers. Test field rules and parent eligibility |
| 5 | 3 | Editorial, events and community. Exercise corrections, dates and roles |
| 6 | 3–5 | Central queue, review, moderation, metrics and management. Verify revision history, denial and conflicts |
| 7 | 2–6 | Locales, locations, discovery metadata, media, notification and cleanup. Verify private assets, sitemap, schedule |
| 8 | 1–7 | Worker build, local HTTP and browser tests, stage deploy, smoke, restore exercise and controlled promotion |
 
Dependencies external to the checkout include DNS ownership, API tokens, an approved sender and template, staffed review accounts, public contact details and privacy review. Never enable real payments. Keep a list of unverified acceptance items in progress.md.
