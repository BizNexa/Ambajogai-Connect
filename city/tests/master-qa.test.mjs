import test from 'node:test'
import { equal, ok, match, doesNotMatch } from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setup } from './db.mjs'
import { handle } from '../src/worker.js'
import { submit, reviewEdit } from '../src/domain.js'

const base = 'http://localhost'
async function visit(e, path, cookie = '', data, extraHeaders = {}) {
  const body = data === undefined ? undefined : data instanceof FormData ? data : new URLSearchParams(data)
  return handle(new Request(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { cookie, origin: base, ...extraHeaders },
    body,
  }), e)
}
async function login(e, phone) {
  let code
  const out = console.log
  console.log = (k, v) => { if (k === 'Local OTP') code = v }
  try { equal((await visit(e, '/en/send', '', { phone })).status, 200) } finally { console.log = out }
  const r = await visit(e, '/en/verify', '', { phone, code })
  equal(r.status, 303)
  return r.headers.get('set-cookie').split(';')[0]
}
const uid = (e, phone) => e.sqlite.prepare('SELECT id FROM users WHERE phone=?').get(phone).id
const role = (e, phone, r) => e.sqlite.prepare('INSERT INTO members VALUES(?,?)').run(uid(e, phone), r)
const samplePost = (e, m, over = {}) => ({
  module: m,
  title: `QA ${m} item`,
  body: 'Trusted description',
  titleMr: `मराठी ${m} नोंद`,
  bodyMr: 'मराठी वर्णन',
  location: '5',
  category: String(e.sqlite.prepare('SELECT id FROM categories WHERE module=? ORDER BY id').get(m).id),
  contact: '9876543210',
  ownerName: 'Hidden Owner Name',
  address: 'Yogeshwari Road',
  cuisine: 'Maharashtrian',
  seller: 'Local resident',
  price: '1000',
  terms: m === 'market' ? 'Fixed' : 'Rent',
  condition: 'Used',
  size: '800',
  unit: 'sq ft',
  beds: '2',
  employer: 'Ambajogai Co',
  qualification: 'Graduate',
  employment: 'Full time',
  salaryMax: '1500',
  organizer: 'Ambajogai Club',
  venue: 'Town Hall',
  ends: '2099-01-01T12:00',
  ...over,
})

test('filter price range validation, Marathi active pills, empty-filter recovery and SSR theme cookie', async () => {
  const e = setup()
  // Inverted price range returns HTTP 400 with localized inline banner (no generic crash)
  const invEn = await visit(e, '/en/market?min=5000&max=1000')
  equal(invEn.status, 400)
  const invEnHtml = await invEn.text()
  match(invEnHtml, /Minimum price cannot exceed maximum price/)
  match(invEnHtml, /role="alert"/)
  match(invEnHtml, /aria-invalid="true"/)

  const invMr = await visit(e, '/mr/market?min=5000&max=1000')
  equal(invMr.status, 400)
  match(await invMr.text(), /किमान किंमत कमाल किमतीपेक्षा जास्त असू शकत नाही/)

  // Negative / non-numeric filter returns HTTP 400 cleanly
  equal((await visit(e, '/en/property?min=-10')).status, 400)
  equal((await visit(e, '/en/property?max=abc')).status, 400)
  equal((await visit(e, '/en/suggest?min=500&max=100')).status, 400)

  // Marathi chips & active pills are fully localized + empty state offers Clear all filters
  const mrBrowse = await visit(e, '/mr/property?min=5000&max=12000&beds=2&size=600&terms=Rent&sort=latest')
  equal(mrBrowse.status, 200)
  const mrHtml = await mrBrowse.text()
  match(mrHtml, /किमान ₹5000/)
  match(mrHtml, /कमाल ₹12000/)
  match(mrHtml, /2\+ खोल्या/)
  match(mrHtml, /600\+ चौ\. फूट/)
  match(mrHtml, /भाडे/)
  match(mrHtml, /नवीन/)
  match(mrHtml, /सर्व गाळणी काढा/)
  doesNotMatch(mrHtml, /Min ₹5000/)
  doesNotMatch(mrHtml, /2\+ BHK/)

  // SSR theme cookie prevents Dark->Light flash and rejects XSS payloads
  const lightRes = await visit(e, '/en', 'ag_theme=light')
  const lightHtml = await lightRes.text()
  match(lightHtml, /<html lang="en" data-theme="light">/)
  match(lightHtml, /<meta name="theme-color" content="#faf6ee">/)
  const xssTheme = await visit(e, '/en', 'ag_theme=" onclick=alert(1)')
  const xssHtml = await xssTheme.text()
  doesNotMatch(xssHtml, /onclick=alert/)
  match(xssHtml, /<html lang="en">/)
})

test('submit localized validation errors for salaryMax < price and inverted dates', async () => {
  const e = setup()
  const owner = await login(e, '9888000001')
  const badJob = await visit(e, '/en/submit', owner, samplePost(e, 'jobs', { price: '20000', salaryMax: '10000' }))
  equal(badJob.status, 400)
  match(await badJob.text(), /Maximum monthly salary cannot be less than minimum salary/)

  const badJobMr = await visit(e, '/mr/submit', owner, samplePost(e, 'jobs', { price: '20000', salaryMax: '10000' }))
  equal(badJobMr.status, 400)
  match(await badJobMr.text(), /कमाल मासिक पगार किमान पगारापेक्षा कमी असू शकत नाही/)

  const badDate = await visit(e, '/en/submit', owner, samplePost(e, 'events', { starts: '2099-05-05T12:00', ends: '2099-05-01T12:00' }))
  equal(badDate.status, 400)
  match(await badDate.text(), /End date must be in the future and after the start date/)
})

test('pending edits keep old live version online, protect private media, enforce RBAC, stale 409, and audit', async () => {
  const e = setup()
  const bucket = new Map()
  e.MEDIA = {
    put: (k, v) => bucket.set(k, v),
    get: k => bucket.has(k) ? { body: bucket.get(k) } : null,
    head: k => bucket.has(k) ? { size: bucket.get(k).length } : null,
    delete: keys => keys.forEach(k => bucket.delete(k)),
  }
  const owner = await login(e, '9888000101')
  const admin = await login(e, '9888000102')
  const editor = await login(e, '9888000103')
  const other = await login(e, '9888000104')
  role(e, '9888000102', 'super')
  role(e, '9888000103', 'editor')

  // Create & publish a business profile
  equal((await visit(e, '/en/submit', owner, samplePost(e, 'business', { title: 'Live Bakery', address: 'Old Road' }))).status, 303)
  const post = e.sqlite.prepare("SELECT * FROM posts WHERE module='business'").get()
  equal((await visit(e, '/en/change', admin, { id: post.id, version: '1', status: 'approved' })).status, 303)
  equal((await visit(e, '/en/change', admin, { id: post.id, version: '2', status: 'published' })).status, 303)
  equal((await visit(e, '/en/change', admin, { id: post.id, version: '3', status: 'verified', reason: 'Phone checked' })).status, 303)
  const path = '/en/business/' + post.slug
  equal((await visit(e, path)).status, 200)

  // Owner submits an edit with a brand-new photo — live version stays unchanged & new photo stays PRIVATE!
  const editForm = new FormData()
  for (const [k, v] of Object.entries(samplePost(e, 'business', { id: post.id, version: '4', title: 'Updated Bakery', address: 'New Road' }))) editForm.set(k, v)
  editForm.set('images', new Blob([readFileSync('public/city.jpg')], { type: 'image/jpeg' }), 'new.jpg')
  equal((await visit(e, '/en/submit', owner, editForm)).status, 303)

  const edit1 = e.sqlite.prepare("SELECT * FROM post_edits WHERE post=? AND status='pending'").get(post.id)
  ok(edit1)
  const newImg = JSON.parse(edit1.details).images[0]
  ok(newImg)

  // Live page still shows Old version ("Live Bakery"), NOT "Updated Bakery"
  const liveHtml = await (await visit(e, path)).text()
  match(liveHtml, /Live Bakery/)
  doesNotMatch(liveHtml, /Updated Bakery/)
  doesNotMatch(liveHtml, /Hidden Owner Name/)

  // Private media access rules for unapproved edit image
  equal((await visit(e, '/media/' + newImg)).status, 404)
  equal((await visit(e, '/media/' + newImg, other)).status, 404)
  equal((await visit(e, '/media/' + newImg, editor)).status, 404) // editor cannot review business
  equal((await visit(e, '/media/' + newImg, owner)).status, 200)
  equal((await visit(e, '/media/' + newImg, admin)).status, 200)

  // RBAC: owner and unauthorized editor cannot approve or review the edit
  equal((await visit(e, '/en/admin/edit/' + edit1.id, editor)).status, 403)
  equal((await visit(e, '/en/review-edit', owner, { editId: edit1.id, editVersion: '1', status: 'approved' })).status, 403)
  equal((await visit(e, '/en/review-edit', editor, { editId: edit1.id, editVersion: '1', status: 'approved' })).status, 403)

  // Reject / request changes require a reason
  equal((await visit(e, '/en/review-edit', admin, { editId: edit1.id, editVersion: '1', status: 'changes', reason: '' })).status, 400)
  equal((await visit(e, '/en/review-edit', admin, { editId: edit1.id, editVersion: '1', status: 'changes', reason: 'Add hours' })).status, 303)
  // Live listing STILL online after changes requested
  match(await (await visit(e, path)).text(), /Live Bakery/)

  // Owner revises & resubmits; old open edit gets superseded cleanly
  equal((await visit(e, '/en/submit', owner, samplePost(e, 'business', { id: post.id, version: '4', title: 'Final Bakery', address: 'New Road', hours: '9am-9pm' }))).status, 303)
  equal(e.sqlite.prepare('SELECT status FROM post_edits WHERE id=?').get(edit1.id).status, 'withdrawn')
  const edit2 = e.sqlite.prepare("SELECT * FROM post_edits WHERE post=? AND status='pending'").get(post.id)
  ok(edit2)

  // Admin diff screen works in both EN & MR
  match(await (await visit(e, '/en/admin/edit/' + edit2.id, admin)).text(), /Final Bakery/)
  equal((await visit(e, '/en/review-edit', admin, { editId: edit2.id, editVersion: '1', status: 'review' })).status, 303)
  equal((await visit(e, '/en/review-edit', admin, { editId: edit2.id, editVersion: '2', status: 'approved', reason: 'Checked' })).status, 303)

  // Live listing now shows updated title and reset verification because identity/address changed!
  const afterHtml = await (await visit(e, path)).text()
  match(afterHtml, /Final Bakery/)
  const afterPost = e.sqlite.prepare('SELECT * FROM posts WHERE id=?').get(post.id)
  equal(afterPost.verified, 0)
  equal(afterPost.version, 5)
  ok(e.sqlite.prepare("SELECT count(*) n FROM audit WHERE action LIKE 'edit.%'").get().n >= 4)

  // Stale edit approval returns 409 if base_version shifted
  equal((await visit(e, '/en/submit', owner, samplePost(e, 'business', { id: post.id, version: '5', title: 'Stale Bakery' }))).status, 303)
  const stale = e.sqlite.prepare("SELECT * FROM post_edits WHERE post=? AND status='pending'").get(post.id)
  await visit(e, '/en/change', admin, { id: post.id, version: '5', status: 'suspended', reason: 'Hold' })
  equal((await visit(e, '/en/review-edit', admin, { editId: stale.id, editVersion: '1', status: 'approved' })).status, 409)
  // Owner can withdraw own open edit
  equal((await visit(e, '/en/withdraw-edit', other, { editId: stale.id })).status, 403)
  equal((await visit(e, '/en/withdraw-edit', owner, { editId: stale.id })).status, 303)
  equal(e.sqlite.prepare('SELECT status FROM post_edits WHERE id=?').get(stale.id).status, 'withdrawn')
})

test('admin settings XSS safety, email user search, honest Google verification badge and HSTS', async () => {
  const e = setup()
  const admin = await login(e, '9888000201')
  role(e, '9888000201', 'super')
  // Create a Google-authenticated account and verify honest trust profile & searchable email
  e.sqlite.prepare("INSERT INTO users(id,phone,email,firebase_uid,name,auth_method) VALUES('g-user-1','pending-google-g-user-1','priya@example.com','fb-1','Priya','google')").run()
  const usersRes = await visit(e, '/en/admin?tab=users&term=PRIYA@example.com', admin)
  const usersHtml = await usersRes.text()
  match(usersHtml, /priya@example\.com/)
  doesNotMatch(usersHtml, /pending-google-/)

  const gPostId = await submit(e, { id: 'g-user-1', has: () => false, can: () => false }, samplePost(e, 'market', { title: 'Google seller bike' }))
  equal((await visit(e, '/en/change', admin, { id: gPostId, version: '1', status: 'approved' })).status, 303)
  equal((await visit(e, '/en/change', admin, { id: gPostId, version: '2', status: 'published' })).status, 303)
  const gSlug = e.sqlite.prepare('SELECT slug FROM posts WHERE id=?').get(gPostId).slug
  const gDetailHtml = await (await visit(e, '/en/market/' + gSlug)).text()
  match(gDetailHtml, /Google verified account/)
  doesNotMatch(gDetailHtml, /Mobile OTP verified account/)

  // Admin homepage announcement escapes HTML safely & enforces 240-char cap
  equal((await visit(e, '/en/manage', admin, { op: 'settings', key: 'home_announcement_en', value: 'x'.repeat(241) })).status, 400)
  equal((await visit(e, '/en/manage', admin, { op: 'settings', key: 'home_announcement_en', value: 'Notice <script>alert(1)</script>' })).status, 303)
  const homeHtml = await (await visit(e, '/en')).text()
  match(homeHtml, /Notice &lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  doesNotMatch(homeHtml, /<script>alert\(1\)<\/script>/)

  // Production security headers include HSTS & no unsafe-inline
  const prodRes = await handle(new Request('https://ambajogai.com/en'), { ...e, MODE: 'production' })
  match(prodRes.headers.get('strict-transport-security') || '', /max-age=31536000/)
  equal(prodRes.headers.get('x-frame-options'), 'DENY')
  equal((prodRes.headers.get('content-security-policy') || '').includes("'unsafe-inline'"), false)
})
