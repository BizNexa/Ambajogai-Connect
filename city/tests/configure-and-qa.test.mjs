import test from 'node:test'
import { equal, ok, match, doesNotMatch, throws } from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, unlinkSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { setup } from './db.mjs'
import { handle } from '../src/worker.js'
import { submit } from '../src/domain.js'

const d1A = '11111111-1111-4111-8111-111111111111'
const d1B = '22222222-2222-4222-8222-222222222222'
const runConfigure = (mode, extraEnv = {}) => {
  const out = join(tmpdir(), `ag-runtime-${crypto.randomUUID()}.json`)
  try {
    execFileSync(process.execPath, ['configure.mjs', mode], {
      env: { ...process.env, D1_ID: d1A, OTHER_D1_ID: d1B, PUBLIC_CONTACT: 'contact@ambajogai.com', RUNTIME_OUT: out, ...extraEnv },
      stdio: 'pipe',
    })
    return JSON.parse(readFileSync(out, 'utf8'))
  } finally {
    if (existsSync(out)) unlinkSync(out)
  }
}

test('configure.mjs supports free-tier auth (Firebase Google, Brevo/Resend) and optional Queues', () => {
  // Development with Firebase Google only, zero MSG91, default no Queues (free plan)
  const devCfg = runConfigure('development', {
    FIREBASE_API_KEY: 'AIza-test-key',
    FIREBASE_AUTH_DOMAIN: 'test.firebaseapp.com',
    FIREBASE_PROJECT_ID: 'test-proj',
    EMAIL_PROVIDER: '',
    SMS_PROVIDER: '',
    TURNSTILE_SITE: '',
  })
  equal(devCfg.name, 'ambajogai-development')
  equal(devCfg.vars.MODE, 'development')
  equal(devCfg.vars.SMS_PROVIDER, '')
  equal(devCfg.vars.FIREBASE_PROJECT_ID, 'test-proj')
  equal(devCfg.queues, undefined)

  // Production with Google + Brevo + Turnstile + Queues opted in
  const prodCfg = runConfigure('production', {
    FIREBASE_API_KEY: 'AIza-test-key',
    FIREBASE_AUTH_DOMAIN: 'test.firebaseapp.com',
    FIREBASE_PROJECT_ID: 'test-proj',
    EMAIL_PROVIDER: 'brevo',
    EMAIL_FROM: 'Ambajogai.com <hello@ambajogai.com>',
    TURNSTILE_SITE: '0x4AAAAAA_test',
    ENABLE_QUEUES: 'true',
  })
  equal(prodCfg.name, 'ambajogai-production')
  equal(prodCfg.vars.EMAIL_PROVIDER, 'brevo')
  equal(prodCfg.vars.EMAIL_FROM, 'Ambajogai.com <hello@ambajogai.com>')
  ok(prodCfg.queues?.producers?.length === 1)
  equal(prodCfg.routes.length, 2)

  // Rejects partial Firebase config, missing provider, missing EMAIL_FROM, and prod without Turnstile
  throws(() => runConfigure('development', { FIREBASE_API_KEY: 'only-one' }))
  throws(() => runConfigure('development', { FIREBASE_API_KEY: '', EMAIL_PROVIDER: '', SMS_PROVIDER: '' }))
  throws(() => runConfigure('development', { EMAIL_PROVIDER: 'resend', EMAIL_FROM: '' }))
  throws(() => runConfigure('production', { EMAIL_PROVIDER: 'brevo', EMAIL_FROM: 'a@b.com', TURNSTILE_SITE: '' }))
})

test('Privacy policy covers Google Sign-In and Email OTP (no SMS OTP UI); 0006 villages searchable in EN & MR', async () => {
  const e = setup()
  const privEn = await (await handle(new Request('http://localhost/en/privacy'), e)).text()
  match(privEn, /Google account email/)
  match(privEn, /Email OTP/)
  doesNotMatch(privEn, /Indian mobile number/)
  match(privEn, /pending edits/)
  const loginEn = await (await handle(new Request('http://localhost/en/login'), e)).text()
  doesNotMatch(loginEn, /Indian mobile \(\+91 SMS OTP\)/)
  doesNotMatch(loginEn, /name="phone"/)
  const homeEn = await (await handle(new Request('http://localhost/en'), e)).text()
  doesNotMatch(homeEn, /data-loc-picker/)
  doesNotMatch(homeEn, /class="search"/)
  const privMr = await (await handle(new Request('http://localhost/mr/privacy'), e)).text()
  match(privMr, /Google ईमेल/)
  match(privMr, /ईमेल OTP/)

  // Verify 0006 verified Ambajogai taluka villages seeded idempotently
  const ghat = e.sqlite.prepare("SELECT id,en,mr FROM locations WHERE en='Ghatnandur'").get()
  ok(ghat && ghat.mr === 'घाटनांदूर')
  const count = e.sqlite.prepare("SELECT count(*) n FROM locations WHERE kind IN ('city','locality','village')").get().n
  ok(count >= 30, `expected >=30 areas, got ${count}`)

  const browseEn = await (await handle(new Request(`http://localhost/en/market?location=${ghat.id}`), e)).text()
  match(browseEn, /Ghatnandur/)
  const browseMr = await (await handle(new Request(`http://localhost/mr/market?location=${ghat.id}`), e)).text()
  match(browseMr, /घाटनांदूर/)
})

test('Admin edit diff displays human-readable category/location names and catalogue changes', async () => {
  const e = setup()
  let code
  const out = console.log
  console.log = (k, v) => { if (k === 'Local OTP') code = v }
  const login = async phone => {
    await handle(new Request('http://localhost/en/send', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ phone }) }), e)
    const r = await handle(new Request('http://localhost/en/verify', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ phone, code }) }), e)
    return r.headers.get('set-cookie').split(';')[0]
  }
  let owner, admin
  try { owner = await login('9888000301'); admin = await login('9888000302') } finally { console.log = out }
  const ownerId = e.sqlite.prepare("SELECT id FROM users WHERE phone='9888000301'").get().id
  const adminId = e.sqlite.prepare("SELECT id FROM users WHERE phone='9888000302'").get().id
  e.sqlite.prepare("INSERT INTO members VALUES (?,'super')").run(adminId)

  const catA = e.sqlite.prepare("SELECT id,en FROM categories WHERE module='business' ORDER BY id LIMIT 1").get()
  const catB = e.sqlite.prepare("SELECT id,en FROM categories WHERE module='business' ORDER BY id LIMIT 1 OFFSET 1").get()
  const locB = e.sqlite.prepare("SELECT id,en FROM locations WHERE en='Bardapur'").get()

  const postId = await submit(e, { id: ownerId, has: () => false, can: () => false }, {
    module: 'business', category: String(catA.id), location: '5', title: 'Old Shop', body: 'Desc',
    ownerName: 'Owner', contact: '9876543210', address: 'Parli Road',
    catalogMode: '1', catalogName0: 'Old Item', catalogKind0: 'product', catalogPrice0: '100',
  })
  await handle(new Request('http://localhost/en/change', { method: 'POST', headers: { cookie: admin, origin: 'http://localhost', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ id: postId, version: '1', status: 'approved' }) }), e)
  await handle(new Request('http://localhost/en/change', { method: 'POST', headers: { cookie: admin, origin: 'http://localhost', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ id: postId, version: '2', status: 'published' }) }), e)

  await submit(e, { id: ownerId, has: () => false, can: () => false }, {
    module: 'business', id: postId, version: '3', category: String(catB.id), location: String(locB.id), title: 'Old Shop', body: 'Desc',
    ownerName: 'Owner', contact: '9876543210', address: 'Bardapur Chowk',
    catalogMode: '1', catalogName0: 'New Item', catalogKind0: 'product', catalogPrice0: '250',
  })
  const ed = e.sqlite.prepare("SELECT id FROM post_edits WHERE post=? AND status='pending'").get(postId)
  const diffHtml = await (await handle(new Request(`http://localhost/en/admin/edit/${ed.id}`, { headers: { cookie: admin } }), e)).text()
  match(diffHtml, new RegExp(catA.en))
  match(diffHtml, new RegExp(catB.en))
  match(diffHtml, /Parli Road/)
  match(diffHtml, /Bardapur/)
  match(diffHtml, /Old Item/)
  match(diffHtml, /New Item/)
  doesNotMatch(diffHtml, /Category ID/)
  doesNotMatch(diffHtml, /Location ID/)
})
