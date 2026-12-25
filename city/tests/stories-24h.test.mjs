import test from 'node:test'
import { equal, ok, match, doesNotMatch } from 'node:assert/strict'
import { setup } from './db.mjs'
import { handle } from '../src/worker.js'
import { submit, change } from '../src/domain.js'

const mkActor = (id, superAdmin = false) => ({ id, has: () => false, can: () => superAdmin })
const sampleMarket = (e, title, titleMr) => ({
  module: 'market',
  category: String(e.sqlite.prepare("SELECT id FROM categories WHERE module='market' ORDER BY id LIMIT 1").get().id),
  location: '5',
  title,
  titleMr,
  body: 'Story test description',
  bodyMr: 'स्टोरी चाचणी माहिती',
  seller: 'Resident',
  contact: '9876543210',
  price: '2500',
  terms: 'Negotiable',
  condition: 'Used',
})

test('24-hour Instagram stories show only newly published live posts, auto-hide after 24h, and stay XSS-safe', async () => {
  const e = setup()
  e.sqlite.prepare("INSERT INTO users(id,phone,name) VALUES ('u-owner','9876000001','Owner'),('u-admin','9876000002','Admin')").run()
  e.sqlite.prepare("INSERT INTO members VALUES ('u-admin','super')").run()
  const owner = mkActor('u-owner')
  const admin = mkActor('u-admin', true)

  // Day-1 empty state: no fake posts; shows + Add post ring and honest 24h empty message
  const emptyHtml = await (await handle(new Request('http://localhost/en'), e)).text()
  match(emptyHtml, /Live Stories · 24h/)
  match(emptyHtml, /No new posts in the last 24h/)
  match(emptyHtml, /ig-story-add/)
  doesNotMatch(emptyHtml, /id="ig-story-viewer"/)

  // Pending & approved (unpublished) post must NOT appear in 24h stories
  const pendingId = await submit(e, owner, sampleMarket(e, 'Hidden Pending Item', 'लपलेली वस्तू'))
  const afterPending = await (await handle(new Request('http://localhost/en'), e)).text()
  doesNotMatch(afterPending, /Hidden Pending Item/)

  await change(e, admin, { id: pendingId, version: 1, status: 'approved' })
  doesNotMatch(await (await handle(new Request('http://localhost/en'), e)).text(), /Hidden Pending Item/)

  // Once published, post IMMEDIATELY appears as a live 24h circular story in EN & MR (and escapes XSS)
  const freshId = await submit(e, owner, sampleMarket(e, 'Fresh Cycle <script>alert(1)</script>', 'नवीन सायकल'))
  await change(e, admin, { id: freshId, version: 1, status: 'approved' })
  await change(e, admin, { id: freshId, version: 2, status: 'published' })

  const enHtml = await (await handle(new Request('http://localhost/en'), e)).text()
  match(enHtml, /data-ig-story="0"/)
  match(enHtml, /Fresh Cycle &lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  doesNotMatch(enHtml, /<script>alert\(1\)<\/script>/)
  match(enHtml, /id="ig-story-viewer"/)
  match(enHtml, /\\u003cscript>alert\(1\)\\u003c\/script>/)
  match(enHtml, /1 new post active/)

  const mrHtml = await (await handle(new Request('http://localhost/mr'), e)).text()
  match(mrHtml, /थेट स्टोरी · २४ तास/)
  match(mrHtml, /नवीन सायकल/)
  match(mrHtml, /तास/)

  // Post marked sold immediately disappears from 24h stories
  await change(e, owner, { id: freshId, version: 3, status: 'sold' })
  doesNotMatch(await (await handle(new Request('http://localhost/en'), e)).text(), /Fresh Cycle/)

  // Post older than 24h (published 25h ago) MUST be hidden from stories — even if featured is toggled!
  const oldId = await submit(e, owner, sampleMarket(e, 'Old 25h Listing', 'जुनी जाहिरात'))
  await change(e, admin, { id: oldId, version: 1, status: 'approved' })
  await change(e, admin, { id: oldId, version: 2, status: 'published' })
  // Replace history.at via temporary trigger bypass (isolated in-memory test DB only)
  e.sqlite.exec('DROP TRIGGER protect_history_UPDATE')
  e.sqlite.prepare("UPDATE history SET at = unixepoch() - 90000 WHERE post=? AND status='published'").run(oldId)
  // Toggle featured right now — updates posts.updated and inserts a newer history row, MIN(at) stays 25h ago!
  await change(e, admin, { id: oldId, version: 3, status: 'featured' })

  const afterOldHtml = await (await handle(new Request('http://localhost/en'), e)).text()
  doesNotMatch(afterOldHtml, /data-ig-story="/)
  match(afterOldHtml, /No new posts in the last 24h/)
  // Confirm the listing itself is still live in the Fresh feed / category (only hidden from 24h stories!)
  match(afterOldHtml, /Old 25h Listing/)
})
