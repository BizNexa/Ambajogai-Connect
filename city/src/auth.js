const now = () => Math.floor(Date.now() / 1000)
const uid = () => crypto.randomUUID()
const statement = (e, q, ...args) => e.DB.prepare(q).bind(...args)
const one = (e, q, ...args) => statement(e, q, ...args).first()
const rows = async (e, q, ...args) => (await statement(e, q, ...args).all()).results
const run = (e, q, ...args) => statement(e, q, ...args).run()
class AppError extends Error {
  constructor(status, en, mr) {
    super(en)
    this.status = status
    this.en = en
    this.mr = mr || en
  }
}
const assert = (v, status = 400) => { if (!v) throw new Response(null, { status }) }
const assertMsg = (v, status, en, mr) => { if (!v) throw new AppError(status, en, mr) }
const token = () => uid() + uid()
const digest = async v => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))), n => n.toString(16).padStart(2, '0')).join('')
const local = (e, url) => e.MODE === 'local' && ['localhost', '127.0.0.1'].includes(url.hostname)
const isRealPhone = p => /^[6-9]\d{9}$/.test(String(p || ''))
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '')) && String(v).length <= 120
const log = (e, actor, action, target = '', a = null, b = null) =>
  statement(e, `INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(?,?,?,?,?)`, actor, action, target, JSON.stringify(a), JSON.stringify(b))

async function limit(e, key, n, ttl) {
  const row = await one(e, `INSERT INTO budget VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN expires<=unixepoch() THEN 1 ELSE n+1 END,expires=CASE WHEN expires<=unixepoch() THEN excluded.expires ELSE expires END RETURNING n`, key, now() + ttl)
  assert(row.n <= n, 429)
}

async function identity(e, req) {
  const session = await digest(req.headers.get('cookie')?.match(/(?:^|;\s*)city=([a-f0-9-]{72})(?:;|$)/)?.[1] || '')
  const user = await one(e, `SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND expires>unixepoch() AND u.state='active'`, session)
  if (!user) return null
  const grants = await rows(e, 'SELECT role,permission FROM members LEFT JOIN grants USING(role) WHERE uid=?', user.id)
  return { ...user, session, has: k => grants.some(g => g.role === k), can: k => grants.some(g => g.permission === '*' || g.permission === k), staff: grants.some(g => g.permission) }
}

function randomSixDigit() {
  let num
  do { num = crypto.getRandomValues(new Uint32Array(1))[0] } while (num >= 4294000000)
  return String(num % 1000000).padStart(6, '0')
}

async function createSessionForUser(e, userId, action) {
  const user = await one(e, "SELECT id FROM users WHERE id=? AND state='active'", userId)
  assert(user, 403)
  const secret = token()
  const session = await digest(secret)
  await e.DB.batch([statement(e, 'INSERT INTO sessions VALUES(?,?,?)', session, user.id, now() + 86400), log(e, user.id, action)])
  return secret
}

// ─── Phone SMS OTP (MSG91 production / console in local dev) ───
async function send(e, req, f) {
  const url = new URL(req.url), phone = f.phone, dev = local(e, url)
  assert(isRealPhone(phone))
  assert(e.OTP_KEY?.length >= 32, 503)
  await limit(e, 'ip' + await digest(req.headers.get('CF-Connecting-IP') || 'local'), 20, 3600)
  if (!dev) {
    assert(e.TURNSTILE_SECRET && e.SMS_PROVIDER === 'msg91' && e.MSG91_KEY && e.MSG91_TEMPLATE, 503)
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: f['cf-turnstile-response'] || '' }), signal: AbortSignal.timeout(7000) })
    const result = await response.json()
    assert(result.success && result.hostname === url.hostname && result.action === 'login', 403)
  }
  await limit(e, 'wait' + await digest(phone), 1, 60)
  await limit(e, 'phone' + await digest(phone), 5, 3600)
  await limit(e, 'total', Number(e.SMS_DAILY_LIMIT || 500), 86400)
  const code = randomSixDigit()
  const hash = await digest(`${e.OTP_KEY}:${phone}:${code}`)
  await run(e, 'INSERT OR REPLACE INTO otp VALUES(?,?,?,0)', phone, hash, now() + 300)
  if (dev && e.SMS_PROVIDER === 'console') { console.log('Local OTP', code); return }
  try {
    assert(e.SMS_PROVIDER === 'msg91' && e.MSG91_KEY && e.MSG91_TEMPLATE, 503)
    const params = new URLSearchParams({ template_id: e.MSG91_TEMPLATE, mobile: '91' + phone, otp: code, otp_length: '6', otp_expiry: '5' })
    const response = await fetch('https://control.msg91.com/api/v5/otp?' + params, { method: 'POST', headers: { authkey: e.MSG91_KEY, 'content-type': 'application/json' }, body: '{}', redirect: 'error', signal: AbortSignal.timeout(8000) })
    if (!response.ok || (await response.json()).type !== 'success') throw Error()
  } catch { await run(e, 'DELETE FROM otp WHERE phone=? AND digest=?', phone, hash); assert(false, 503) }
}

async function verify(e, f, req) {
  assert(isRealPhone(f.phone) && /^\d{6}$/.test(f.code))
  assert(e.OTP_KEY?.length >= 32, 503)
  await limit(e, 'verify' + await digest(req.headers.get('CF-Connecting-IP') || 'local'), 50, 600)
  const hash = await digest(`${e.OTP_KEY}:${f.phone}:${f.code}`)
  const found = await one(e, `UPDATE otp SET tries=tries+1,expires=CASE WHEN digest=? THEN 0 ELSE expires END WHERE phone=? AND expires>unixepoch() AND tries<5 RETURNING digest`, hash, f.phone)
  assert(found?.digest === hash, 401)
  await run(e, `INSERT INTO users(id,phone,auth_method) VALUES(?,?,'phone') ON CONFLICT(phone) DO NOTHING`, uid(), f.phone)
  const user = await one(e, "SELECT id FROM users WHERE phone=? AND state='active'", f.phone)
  assert(user, 403)
  return createSessionForUser(e, user.id, 'login')
}

// ─── Email OTP (Free tier: Resend 3,000/mo or Brevo 300/day; console in local dev) ───
async function sendEmailOtp(e, req, f) {
  const url = new URL(req.url)
  const email = String(f.email || '').trim().toLowerCase()
  const dev = local(e, url)
  assert(isEmail(email))
  assert(e.OTP_KEY?.length >= 32, 503)
  await limit(e, 'eip' + await digest(req.headers.get('CF-Connecting-IP') || 'local'), 20, 3600)
  if (!dev && e.TURNSTILE_SECRET) {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: f['cf-turnstile-response'] || '' }), signal: AbortSignal.timeout(7000) })
    const result = await response.json()
    assert(result.success && result.hostname === url.hostname && result.action === 'login', 403)
  }
  await limit(e, 'ewait' + await digest(email), 1, 60)
  await limit(e, 'email' + await digest(email), 5, 3600)
  await limit(e, 'etotal', Number(e.EMAIL_DAILY_LIMIT || 250), 86400)
  const code = randomSixDigit()
  const hash = await digest(`${e.OTP_KEY}:email:${email}:${code}`)
  await run(e, 'INSERT OR REPLACE INTO email_otp VALUES(?,?,?,0)', email, hash, now() + 300)
  const provider = String(e.EMAIL_PROVIDER || (dev ? 'console' : '')).toLowerCase()
  if (dev && provider === 'console') { console.log('Local Email OTP', code); return { devCode: code } }
  const subject = 'Your Ambajogai.com login code'
  const text = `Your 6-digit Ambajogai.com verification code is ${code}. It expires in 5 minutes. If you did not request this, you can safely ignore this email.`
  const html = `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:460px;margin:auto;padding:24px;background:#151513;color:#f7f2e8;border-radius:12px;border:1px solid #655438"><h2 style="margin:0 0 12px;color:#e4ba73">Ambajogai.com</h2><p style="margin:0 0 16px;color:#e4ddd0">Your 6-digit verification code:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#e4ba73;background:#0c0c0b;padding:14px 18px;border-radius:8px;text-align:center">${code}</div><p style="margin:16px 0 0;font-size:13px;color:#a39b8d">Valid for 5 minutes. Never share this code with anyone.</p></div>`
  try {
    if (provider === 'resend') {
      assert(e.RESEND_KEY && e.EMAIL_FROM, 503)
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${e.RESEND_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: e.EMAIL_FROM, to: [email], subject, text, html }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw Error('resend')
    } else if (provider === 'brevo') {
      assert(e.BREVO_KEY && e.EMAIL_FROM, 503)
      const fromEmail = e.EMAIL_FROM.match(/<([^>]+)>/)?.[1] || e.EMAIL_FROM
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': e.BREVO_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ sender: { name: 'Ambajogai.com', email: fromEmail }, to: [{ email }], subject, textContent: text, htmlContent: html }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw Error('brevo')
    } else {
      assert(false, 503)
    }
  } catch {
    await run(e, 'DELETE FROM email_otp WHERE email=? AND digest=?', email, hash)
    assert(false, 503)
  }
}

async function verifyEmailOtp(e, f, req) {
  const email = String(f.email || '').trim().toLowerCase()
  assert(isEmail(email) && /^\d{6}$/.test(f.code))
  assert(e.OTP_KEY?.length >= 32, 503)
  await limit(e, 'everify' + await digest(req.headers.get('CF-Connecting-IP') || 'local'), 50, 600)
  const hash = await digest(`${e.OTP_KEY}:email:${email}:${f.code}`)
  const found = await one(e, `UPDATE email_otp SET tries=tries+1,expires=CASE WHEN digest=? THEN 0 ELSE expires END WHERE email=? AND expires>unixepoch() AND tries<5 RETURNING digest`, hash, email)
  assert(found?.digest === hash, 401)
  let user = await one(e, 'SELECT id,state FROM users WHERE email=?', email)
  if (!user) {
    const newId = uid()
    await run(e, `INSERT OR IGNORE INTO users(id,phone,email,auth_method) VALUES(?,?,?,'email')`, newId, `pending-email-${newId}`, email)
    user = await one(e, 'SELECT id,state FROM users WHERE email=?', email)
  }
  assert(user && user.state === 'active', 403)
  return createSessionForUser(e, user.id, 'login.email')
}

// ─── Firebase Google Sign-In ID Token Verification (Web Crypto RS256, zero Admin SDK) ───
let jwksCache = { keys: null, exp: 0 }
const b64uToBytes = s => {
  const pad = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')
  const bin = atob(pad)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}
const b64uJson = s => JSON.parse(new TextDecoder().decode(b64uToBytes(s)))

async function getGoogleJwks(e) {
  if (e.FIREBASE_JWKS) return e.FIREBASE_JWKS // Injectable in unit tests
  if (jwksCache.keys && jwksCache.exp > now()) return jwksCache.keys
  const res = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com', { signal: AbortSignal.timeout(7000) })
  assert(res.ok, 503)
  const data = await res.json()
  assert(Array.isArray(data?.keys) && data.keys.length, 503)
  const maxAge = Number(res.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 3600)
  jwksCache = { keys: data.keys, exp: now() + Math.min(3600, Math.max(300, maxAge)) }
  return data.keys
}

async function verifyFirebaseIdToken(e, idToken) {
  const projectId = String(e.FIREBASE_PROJECT_ID || '').trim()
  assert(projectId, 503)
  assert(typeof idToken === 'string' && idToken.length > 50 && idToken.length < 6000, 401)
  const parts = idToken.split('.')
  assert(parts.length === 3, 401)
  let header, payload
  try { header = b64uJson(parts[0]); payload = b64uJson(parts[1]) } catch { assert(false, 401) }
  assert(header?.alg === 'RS256' && typeof header.kid === 'string', 401)
  const keys = await getGoogleJwks(e)
  const jwk = keys.find(k => k.kid === header.kid)
  assert(jwk, 401)
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const signedData = new TextEncoder().encode(parts[0] + '.' + parts[1])
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uToBytes(parts[2]), signedData)
  assert(valid, 401)
  const ts = now()
  assert(payload.iss === `https://securetoken.google.com/${projectId}`, 401)
  assert(payload.aud === projectId, 401)
  assert(typeof payload.sub === 'string' && payload.sub.length > 0 && payload.sub.length <= 128, 401)
  assert(Number(payload.exp) > ts, 401)
  assert(Number(payload.iat) <= ts + 60, 401)
  assert(payload.email_verified === true && isEmail(payload.email), 401)
  return {
    firebaseUid: payload.sub,
    email: String(payload.email).trim().toLowerCase(),
    name: typeof payload.name === 'string' ? payload.name.trim().slice(0, 70) : '',
  }
}

async function loginWithFirebaseGoogle(e, f, req) {
  await limit(e, 'glogin' + await digest(req.headers.get('CF-Connecting-IP') || 'local'), 30, 600)
  const claims = await verifyFirebaseIdToken(e, f.idToken)
  let user = await one(e, 'SELECT id,state,name FROM users WHERE firebase_uid=?', claims.firebaseUid)
  if (!user) {
    user = await one(e, 'SELECT id,state,name FROM users WHERE email=?', claims.email)
    if (user) {
      await run(e, 'UPDATE users SET firebase_uid=? WHERE id=?', claims.firebaseUid, user.id)
    } else {
      const newId = uid()
      await run(e, `INSERT OR IGNORE INTO users(id,phone,email,firebase_uid,name,auth_method) VALUES(?,?,?,?,?,'google')`, newId, `pending-google-${newId}`, claims.email, claims.firebaseUid, claims.name)
      user = await one(e, 'SELECT id,state,name FROM users WHERE firebase_uid=?', claims.firebaseUid)
    }
  }
  assert(user && user.state === 'active', 403)
  if (!user.name && claims.name) await run(e, 'UPDATE users SET name=? WHERE id=?', claims.name, user.id)
  return createSessionForUser(e, user.id, 'login.google')
}

export {
  now, uid, one, rows, run, statement, assert, assertMsg, AppError, local, log, limit, identity,
  send, verify, sendEmailOtp, verifyEmailOtp, verifyFirebaseIdToken, loginWithFirebaseGoogle,
  digest, isRealPhone, isEmail,
}
