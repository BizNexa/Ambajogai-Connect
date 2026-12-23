import test from 'node:test'
import { equal, match, ok } from 'node:assert/strict'
import { setup } from './db.mjs'
import { handle } from '../src/worker.js'
import { sendEmailOtp, verifyEmailOtp, loginWithFirebaseGoogle } from '../src/auth.js'
import { maintenance } from '../src/media.js'

const b64u = bytes =>
  Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const jsonB64u = obj => b64u(new TextEncoder().encode(JSON.stringify(obj)))

async function makeSignedJwt(privKey, kid, payload) {
  const header = { alg: 'RS256', typ: 'JWT', kid }
  const data = `${jsonB64u(header)}.${jsonB64u(payload)}`
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privKey, new TextEncoder().encode(data))
  return `${data}.${b64u(new Uint8Array(sig))}`
}

test('Firebase Google Sign-In verifies RS256 signature, claims, expiry and hides placeholder phone', async () => {
  const e = setup()
  const projectId = 'ambajogai-test-proj'
  const kid = 'test-key-1'
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify']
  )
  const pubJwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
  e.FIREBASE_PROJECT_ID = projectId
  e.FIREBASE_API_KEY = 'public-web-key'
  e.FIREBASE_AUTH_DOMAIN = `${projectId}.firebaseapp.com`
  e.FIREBASE_JWKS = [{ ...pubJwk, kid, alg: 'RS256', use: 'sig' }]

  const now = Math.floor(Date.now() / 1000)
  const goodClaims = {
    iss: `https://securetoken.google.com/${projectId}`,
    aud: projectId,
    sub: 'fb-uid-12345',
    iat: now - 10,
    exp: now + 3600,
    email: 'Resident@Example.com',
    email_verified: true,
    name: 'Aarav Kulkarni',
  }
  const req = new Request('http://127.0.0.1/en/auth/google', { method: 'POST', headers: { origin: 'http://127.0.0.1' } })

  // Valid token creates account and returns session cookie
  const goodToken = await makeSignedJwt(pair.privateKey, kid, goodClaims)
  const secret = await loginWithFirebaseGoogle(e, { idToken: goodToken }, req)
  ok(secret.length === 72)

  // Account page shows real email & hides internal placeholder phone
  const accountRes = await handle(new Request('http://127.0.0.1/en/account', { headers: { cookie: `city=${secret}` } }), e)
  equal(accountRes.status, 200)
  const accountHtml = await accountRes.text()
  match(accountHtml, /Email confirmed/)
  match(accountHtml, /resident@example\.com/)
  equal(accountHtml.includes('pending-google-'), false)

  // Re-login reuses the same user row
  await loginWithFirebaseGoogle(e, { idToken: goodToken }, req)
  equal(e.sqlite.prepare("SELECT count(*) n FROM users WHERE firebase_uid='fb-uid-12345'").get().n, 1)

  // Reject wrong audience, wrong issuer, expired token, unverified email, tampered token
  const cases = [
    { ...goodClaims, aud: 'other-project' },
    { ...goodClaims, iss: 'https://evil.example.com/' + projectId },
    { ...goodClaims, exp: now - 5 },
    { ...goodClaims, email_verified: false },
  ]
  for (const bad of cases) {
    const t = await makeSignedJwt(pair.privateKey, kid, bad)
    let status = 200
    try { await loginWithFirebaseGoogle(e, { idToken: t }, req) } catch (err) { status = err.status }
    equal(status, 401)
  }
  let tamperedStatus = 200
  const tampered = goodToken.slice(0, -4) + 'AAAA'
  try { await loginWithFirebaseGoogle(e, { idToken: tampered }, req) } catch (err) { tamperedStatus = err.status }
  equal(tamperedStatus, 401)

  // Blocked account cannot sign in via Google
  e.sqlite.prepare("UPDATE users SET state='blocked' WHERE firebase_uid='fb-uid-12345'").run()
  let blockedStatus = 200
  try { await loginWithFirebaseGoogle(e, { idToken: goodToken }, req) } catch (err) { blockedStatus = err.status }
  equal(blockedStatus, 403)

  // CSP includes Firebase origins when configured, still zero unsafe-inline in production
  const prodRes = await handle(new Request('https://ambajogai.com/en/login'), { ...e, MODE: 'production' })
  const csp = prodRes.headers.get('content-security-policy') || ''
  match(csp, /https:\/\/www\.gstatic\.com/)
  match(csp, /https:\/\/identitytoolkit\.googleapis\.com/)
  equal(csp.includes("'unsafe-inline'"), false)
})

test('Email OTP supports local console, single consumption, replay block, prod guard and cleanup', async () => {
  const e = setup()
  let code
  const orig = console.log
  console.log = (k, v) => { if (k === 'Local Email OTP') code = v }
  try {
    await sendEmailOtp(e, new Request('http://127.0.0.1/en/send-email'), { email: 'TestUser@Example.com' })
  } finally { console.log = orig }
  match(code, /^\d{6}$/)

  const verifyReq = new Request('http://127.0.0.1/en/verify-email')
  // Wrong code rejected
  let badStatus = 200
  try { await verifyEmailOtp(e, { email: 'testuser@example.com', code: code === '000000' ? '111111' : '000000' }, verifyReq) } catch (err) { badStatus = err.status }
  equal(badStatus, 401)

  // Correct code works once and creates account with email
  const secret = await verifyEmailOtp(e, { email: 'testuser@example.com', code }, verifyReq)
  ok(secret.length === 72)

  // Replay rejected
  let replayStatus = 200
  try { await verifyEmailOtp(e, { email: 'testuser@example.com', code }, verifyReq) } catch (err) { replayStatus = err.status }
  equal(replayStatus, 401)

  // Production never falls back to console OTP
  let prodStatus = 200
  try {
    await sendEmailOtp({ ...e, MODE: 'production' }, new Request('https://ambajogai.com/en/send-email'), { email: 'other@example.com' })
  } catch (err) { prodStatus = err.status }
  equal(prodStatus, 503)

  // HTTP POST /en/send-email renders local dev test code only in local mode; GET redirects cleanly to /en/login
  const httpRes = await handle(new Request('http://127.0.0.1/en/send-email', {
    method: 'POST',
    headers: { origin: 'http://127.0.0.1', 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ email: 'browser-dev@example.com' }),
  }), e)
  equal(httpRes.status, 200)
  match(await httpRes.text(), /Local test code:.*<strong>\d{6}<\/strong>/)
  const getRefresh = await handle(new Request('http://127.0.0.1/en/send-email'), e)
  equal(getRefresh.status, 303)
  equal(getRefresh.headers.get('location'), '/en/login')

  // Maintenance deletes expired email_otp rows
  e.sqlite.prepare("INSERT OR REPLACE INTO email_otp VALUES('old@example.com','abc',unixepoch()-10,0)").run()
  await maintenance(e)
  equal(e.sqlite.prepare("SELECT * FROM email_otp WHERE email='old@example.com'").get(), undefined)
})
