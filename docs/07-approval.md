# Approval and publication

Create a draft or submit for review. New submissions start as `pending` and record an immutable revision with author, timestamp and snapshot. Staff may start review (`review`), request changes (`changes`) with a mandatory reason, or reject (`rejected`) with a mandatory reason. Owners can revise and resubmit. Approval (`approved`) and publication (`published`) are distinct decisions. Active publication also requires an enabled category (and enabled parent category), an active account, an eligible live parent business (for offers and ads), and a valid schedule.

## Staged edits to live listings (zero downtime)

Editing an already `published` listing stages the proposed changes in `post_edits` instead of taking the listing offline. **The previously approved live version and its approved media remain visible** to visitors until an authorized reviewer approves the edit.

- Unapproved media attached to a staged edit stays strictly private (`404` for guests and unauthorized staff); only the owner and authorized reviewers can preview it.
- Reviewers compare the live version and proposed edit side by side (`/admin/edit/:editId`), including human-readable category/area names and structured catalogue/menu changes.
- Staged edit states: `pending`, `review`, `changes` (reason required), `rejected` (reason required), `approved` (atomically applied to `posts`), and `withdrawn` (by owner or superseded by a newer edit).
- Separation of duties: an editor/reviewer cannot approve their own edit (`u.id !== edit.actor`).
- Concurrency protection: approving a stale edit whose `base_version` no longer matches the live post returns `409 Conflict`.
- Identity-change safeguard: approving an edit that changes a business listing's title, address, owner name, public contact or category resets `verified = 0` so staff re-verify explicitly.

## Lifecycle, expiry & audit

Corrections never mutate historical rows in `history` or `audit`. Staff can suspend; owners can withdraw or mark `market` goods sold. Expiry removes visibility immediately even between scheduled maintenance runs. Every surface (cards, search, suggestions, featured rows, detail pages, media and XML sitemap) applies the same `live` eligibility rule. Each transition records before/after audit snapshots and notifies the owner inside their account.

## Attachments

Submissions accept up to six photos or videos. Photos are decoded and re-encoded to JPEG (`1200px` full, `420px` small); videos must be MP4 or WebM (at most 12 MB each) and are served privately with byte-range (`206`) support. Media uses `Cache-Control: private, no-store` so suspended or removed attachments stop serving immediately.
