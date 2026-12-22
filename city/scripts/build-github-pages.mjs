#!/usr/bin/env node
/**
 * Exports a self-contained static testing preview of Ambajogai.com (city/ Worker SSR)
 * for GitHub Pages. Uses an isolated in-memory SQLite DB with clearly labelled DEMO
 * listings — never touches real D1/R2 data or production migrations.
 *
 * Usage:
 *   node city/scripts/build-github-pages.mjs [--base /repo-name] [--out ../_site]
 */
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chdir } from 'node:process'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const cityDir = resolve(scriptDir, '..')
const repoDir = resolve(cityDir, '..')

const args = process.argv.slice(2)
const argVal = (flag, fallback) => {
  const i = args.indexOf(flag)
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback
}
const rawBase = argVal('--base', process.env.PAGES_BASE_PATH || '')
const base = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '')
const outDir = resolve(repoDir, argVal('--out', '_site'))

// setup() reads ./migrations relative to cwd
chdir(cityDir)

const { handle } = await import('../src/worker.js')
const { setup } = await import('../tests/db.mjs')
const { submit, change, modules } = await import('../src/domain.js')

const env = setup()
const bucket = new Map()
env.MEDIA = {
  put: (k, v) => bucket.set(k, v),
  get: (k) => (bucket.has(k) ? { body: bucket.get(k) } : null),
  head: (k) => (bucket.has(k) ? { size: bucket.get(k).length } : null),
  delete: (keys) => keys.forEach((k) => bucket.delete(k)),
}

const seedImage = (owner, relPath) => {
  const id = crypto.randomUUID()
  const bytes = readFileSync(resolve(cityDir, 'public', relPath))
  env.sqlite.prepare("INSERT INTO media(id,owner,content_type) VALUES(?,?,'image/jpeg')").run(id, owner)
  bucket.set(id, bytes)
  bucket.set(id + '/small', bytes)
  return id
}

// Isolated in-memory demo users & staff reviewer (strictly for static testing preview)
env.sqlite.prepare(
  "INSERT INTO users(id,phone,name) VALUES ('demo-biz','9999900001','Demo Business'),('demo-cit','9999900002','Demo Resident'),('demo-ed','9999900003','Demo Editor'),('demo-adm','9999900099','Demo Reviewer')"
).run()
env.sqlite.prepare("INSERT INTO members VALUES ('demo-ed','editor'),('demo-adm','super')").run()

const bizUser = { id: 'demo-biz', has: (r) => r === 'business', can: () => false }
const citUser = { id: 'demo-cit', has: () => false, can: () => false }
const edUser = { id: 'demo-ed', has: () => false, can: (k) => k === 'news' }
const admUser = { id: 'demo-adm', has: () => false, can: () => true }
const catId = (m, idx = 0) =>
  String(env.sqlite.prepare('SELECT id FROM categories WHERE module=? ORDER BY id LIMIT 1 OFFSET ?').get(m, idx).id)

async function publish(user, data, mediaRel, verified = false, featured = false) {
  const media = mediaRel ? { images: [seedImage(user.id, mediaRel)], videos: [] } : { images: [], videos: [] }
  let id
  try {
    id = await submit(env, user, data, media)
    await change(env, admUser, { id, version: 1, status: 'approved' })
    await change(env, admUser, { id, version: 2, status: 'published' })
    let v = 3
    if (verified) await change(env, admUser, { id, version: v++, status: 'verified', reason: 'Demo preview verification' })
    if (featured) await change(env, admUser, { id, version: v++, status: 'featured' })
  } catch (err) {
    throw new Error(`Failed publishing ${data.module} "${data.title}": ${err instanceof Response ? 'HTTP ' + err.status : err}`)
  }
  return id
}

const bizId = await publish(bizUser, {
  module: 'business', category: catId('business', 2), location: '6',
  title: '[DEMO] Heritage Silk & Craft Emporium', titleMr: '[डेमो] हेरिटेज सिल्क आणि हस्तकला',
  body: 'Sample verified business profile demonstrating product catalogue, opening hours, address and direct Call/WhatsApp contact actions. This is demo data for testing only.',
  bodyMr: 'पडताळलेले व्यवसाय प्रोफाइल, उत्पादनांची यादी, वेळ आणि संपर्क कसे दिसतात याचा चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543210', whatsapp: '9876543210',
  address: 'Yogeshwari Road, Ambajogai', hours: '10:00 AM – 8:30 PM',
  catalogMode: '1',
  catalogName0: 'Paithani Saree Collection', catalogNameMr0: 'पैठणी साडी संग्रह', catalogKind0: 'product', catalogPrice0: '4500', catalogDescription0: 'Sample catalogue item.',
  catalogName1: 'Custom Tailoring', catalogNameMr1: 'शिलाई सेवा', catalogKind1: 'service', catalogPrice1: '', catalogDescription1: 'Call for enquiry.',
}, 'assets/gold-business.jpg', true, true)

const foodId = await publish(bizUser, {
  module: 'food', category: catId('food', 0), location: '5',
  title: '[DEMO] Marathwada Dining Hall', titleMr: '[डेमो] मराठवाडा भोजनालय',
  body: 'Sample restaurant profile demonstrating cuisines, timings and structured bilingual menu cards with prices. Demo content for testing.',
  bodyMr: 'रेस्टॉरंट मेनू, खाद्यप्रकार आणि किमती कशा दिसतात याचा चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543211', whatsapp: '9876543211',
  address: 'Parli Road, Ambajogai', cuisine: 'Maharashtrian', hours: '11:30 AM – 10:30 PM',
  catalogMode: '1',
  catalogName0: 'Special Jowar Bhakri Thali', catalogNameMr0: 'स्पेशल ज्वारी भाकरी थाळी', catalogKind0: 'menu', catalogPrice0: '180', catalogDescription0: 'Served with pitla, thecha and buttermilk.',
  catalogName1: 'Masala Taak', catalogNameMr1: 'मसाला ताक', catalogKind1: 'menu', catalogPrice1: '40', catalogDescription1: 'Chilled spiced buttermilk.',
  catalogName2: 'Puran Poli Plate', catalogNameMr2: 'पुरण पोळी प्लेट', catalogKind2: 'menu', catalogPrice2: '120', catalogDescription2: 'Traditional festive dessert.',
}, 'assets/gold-offers.jpg', true, true)

await publish(bizUser, {
  module: 'offers', category: catId('offers', 0), location: '5', parent: foodId,
  title: '[DEMO] Weekend Family Thali Offer', titleMr: '[डेमो] वीकेंड फॅमिली थाळी ऑफर',
  body: 'Sample dated restaurant offer linked to an approved profile. Expired offers are hidden automatically.',
  bodyMr: 'मंजूर रेस्टॉरंटशी जोडलेली तारखेसह चाचणी ऑफर.',
  contact: '9876543211', whatsapp: '9876543211', price: '149', ends: '2028-12-31T23:00',
}, 'assets/gold-deals.jpg', false, true)

await publish(bizUser, {
  module: 'ads', category: catId('ads', 2), location: '6', parent: bizId, placement: 'Directory',
  title: '[DEMO] Festive Weaves Showcase (Ad)', titleMr: '[डेमो] सणासुदीचे वस्त्र प्रदर्शन (जाहिरात)',
  body: 'Sample clearly labelled Sponsored advertisement displayed separately from organic directory listings.',
  bodyMr: 'स्पष्टपणे नमूद प्रायोजित जाहिरातीचा चाचणी नमुना.',
  contact: '9876543210', whatsapp: '9876543210', starts: '2026-01-01T09:00', ends: '2028-12-31T23:00',
}, 'assets/gold-deals.jpg', false, true)

await publish(citUser, {
  module: 'property', category: catId('property', 1), location: '5',
  title: '[DEMO] 2 BHK Sunlit Flat — Parli Road', titleMr: '[डेमो] २ बीएचके फ्लॅट — परळी रोड',
  body: 'Sample rental listing showing area, bedrooms, bathrooms, furnishing, terms and document verification reminder.',
  bodyMr: 'मालमत्ता भाडे जाहिरातीचा नमुना — क्षेत्रफळ, खोल्या व अटींसह.',
  seller: 'Owner', contact: '9876543212', whatsapp: '9876543212',
  price: '12500', terms: 'Rent', size: '1050', unit: 'sq ft', beds: '2', baths: '2', furnishing: 'Semi-furnished',
  address: 'Near Bus Stand, Parli Road', ends: '2028-12-31T23:00',
}, 'assets/gold-properties.jpg', false, true)

await publish(citUser, {
  module: 'property', category: catId('property', 2), location: '6',
  title: '[DEMO] Corner Residential Plot — Yogeshwari Road', titleMr: '[डेमो] निवासी भूखंड — योगेश्वरी रोड',
  body: 'Sample plot-for-sale listing demonstrating price filtering and title-verification guidance.',
  bodyMr: 'विक्रीसाठी भूखंड जाहिरातीचा चाचणी नमुना.',
  seller: 'Owner', contact: '9876543212', price: '1850000', terms: 'Sale', size: '1500', unit: 'sq ft',
  address: 'Yogeshwari Road, Ambajogai', ends: '2028-12-31T23:00',
}, null, false, false)

await publish(citUser, {
  module: 'market', category: catId('market', 3), location: '7',
  title: '[DEMO] Classic Commuter Bicycle', titleMr: '[डेमो] क्लासिक सायकल',
  body: 'Sample buy-and-sell listing demonstrating condition, negotiable pricing and seller contact.',
  bodyMr: 'स्थानिक खरेदी-विक्री विभागातील चाचणी जाहिरात.',
  seller: 'Resident', contact: '9876543213', whatsapp: '9876543213',
  price: '2800', terms: 'Negotiable', condition: 'Used',
}, 'assets/gold-market.jpg', false, true)

await publish(citUser, {
  module: 'jobs', category: catId('jobs', 3), location: '4',
  title: '[DEMO] Office Accountant Opening', titleMr: '[डेमो] ऑफिस अकाउंटंट जागा',
  body: 'Sample employer job posting demonstrating salary range, qualification and unofficial-government disclaimer.',
  bodyMr: 'स्थानिक नोकरी जाहिरातीचा चाचणी नमुना.',
  employer: 'Demo Traders', contact: '9876543214', price: '18000', salaryMax: '24000',
  qualification: 'B.Com / Tally', experience: '1–2 years', employment: 'Full time', ends: '2028-12-31T23:00',
}, 'assets/gold-jobs.jpg', false, false)

await publish(bizUser, {
  module: 'services', category: catId('services', 0), location: '4',
  title: '[DEMO] Home Electrical & Wiring Help', titleMr: '[डेमो] घरगुती इलेक्ट्रिकल सेवा',
  body: 'Sample local tradesperson profile demonstrating direct phone/WhatsApp service contact.',
  bodyMr: 'स्थानिक इलेक्ट्रिशियन सेवा प्रोफाइलचा चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543215', whatsapp: '9876543215',
  address: 'Mandi Bazar, Ambajogai', hours: '8:00 AM – 8:00 PM',
  products: 'Switchboard repair, inverter setup, fan & LED installation.',
}, 'assets/gold-business.jpg', false, false)

await publish(edUser, {
  module: 'news', category: catId('news', 0), location: '4',
  title: '[DEMO] Morning Civic Drive Update', titleMr: '[डेमो] सकाळची स्वच्छता मोहीम अद्यतन',
  body: 'Sample editorial update showing timestamped local journalism format and Marathi parity.',
  bodyMr: 'स्थानिक बातमी लेखाचा चाचणी नमुना.',
  author: 'Demo Desk', summary: 'Example local news format for layout testing.', language: 'English',
}, 'assets/gold-news.jpg', false, true)

await publish(citUser, {
  module: 'events', category: catId('events', 1), location: '4',
  title: '[DEMO] Local Craft & Pottery Bazaar', titleMr: '[डेमो] स्थानिक हस्तकला व कुंभारकाम जत्रा',
  body: 'Sample community event listing demonstrating venue, dates, organizer and registration details.',
  bodyMr: 'स्थानिक सांस्कृतिक कार्यक्रमाचा चाचणी नमुना.',
  organizer: 'Demo Cultural Circle', venue: 'Ambajogai Town Ground', contact: '9876543216',
  starts: '2027-02-15T10:00', ends: '2027-02-17T21:00',
}, 'assets/gold-events.jpg', false, true)

await publish(bizUser, {
  module: 'education', category: catId('education', 2), location: '5',
  title: '[DEMO] Foundation Science & Maths Academy', titleMr: '[डेमो] विज्ञान व गणित अकॅडमी',
  body: 'Sample education directory listing for layout testing.',
  bodyMr: 'शिक्षण विभागातील चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543217', address: 'Parli Road, Ambajogai', hours: '7:00 AM – 7:00 PM',
}, 'assets/gold-jobs.jpg', false, false)

await publish(bizUser, {
  module: 'healthcare', category: catId('healthcare', 1), location: '6',
  title: '[DEMO] Family Care Clinic & Pharmacy', titleMr: '[डेमो] फॅमिली केअर क्लिनिक',
  body: 'Sample healthcare directory profile showing clinic hours and public contact.',
  bodyMr: 'आरोग्य सेवा निर्देशिकेचा चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543218', address: 'Yogeshwari Road, Ambajogai', hours: '9:00 AM – 9:00 PM',
}, 'assets/gold-business.jpg', false, false)

await publish(bizUser, {
  module: 'travel', category: catId('travel', 1), location: '4',
  title: '[DEMO] District Cab & Pilgrimage Tours', titleMr: '[डेमो] जिल्हा प्रवास व टूर सेवा',
  body: 'Sample travel listing demonstrating local transport directory layout.',
  bodyMr: 'प्रवास व वाहतूक विभागातील चाचणी नमुना.',
  ownerName: 'Hidden Demo Owner', contact: '9876543219', address: 'Bus Stand Road, Ambajogai', hours: '6:00 AM – 10:00 PM',
}, 'city.jpg', false, false)

await publish(citUser, {
  module: 'community', category: catId('community', 0), location: '4',
  title: '[DEMO] Weekend Tree Plantation Drive', titleMr: '[डेमो] रविवार वृक्षारोपण उपक्रम',
  body: 'Sample community announcement showing volunteer gathering format.',
  bodyMr: 'समुदाय स्वयंसेवा घोषणेचा चाचणी नमुना.',
  organizer: 'Demo Green Group', venue: 'Yogeshwari Road Park', contact: '9876543220',
  starts: '2027-01-24T07:30', ends: '2027-01-24T11:00',
}, 'assets/gold-news.jpg', false, false)

// Prepare clean output directory
rmSync(outDir, { recursive: true, force: true })
mkdirSync(join(outDir, 'media'), { recursive: true })

// Copy static public assets
cpSync(join(cityDir, 'public'), outDir, { recursive: true })

// Write demo media images with .jpg extensions so GitHub Pages serves image/jpeg
for (const [key, bytes] of bucket.entries()) {
  const filename = key.endsWith('/small') ? key.slice(0, -6) + '-small.jpg' : key + '.jpg'
  writeFileSync(join(outDir, 'media', filename), bytes)
}

// Build client-side search index JSON for static GitHub Pages search
const liveRows = env.sqlite.prepare('SELECT id,module,slug,title,body,price,area,areamr,cat,catmr,verified,location,ends,details FROM live ORDER BY featured DESC, updated DESC').all()
const searchIndex = liveRows.map((p) => {
  const d = JSON.parse(p.details)
  return {
    module: p.module,
    slug: p.slug,
    title: p.title,
    titleMr: d.titleMr || p.title,
    body: p.body.slice(0, 140),
    bodyMr: (d.bodyMr || p.body).slice(0, 140),
    price: p.price,
    area: p.area,
    areaMr: p.areamr,
    cat: p.cat,
    catMr: p.catmr,
    verified: !!p.verified,
    location: p.location,
    contact: d.contact || '',
    whatsapp: d.whatsapp || '',
    image: d.images?.[0] ? `${base}/media/${d.images[0]}-small.jpg` : '',
    ends: p.ends || null,
  }
})
writeFileSync(join(outDir, 'search-index.json'), JSON.stringify(searchIndex))

// Write small preview CSS & static search/form helper (strictly for GitHub Pages export)
writeFileSync(join(outDir, 'preview.css'), `.gh-preview-bar{background:#1b170e;border-bottom:1px solid rgba(228,186,115,0.45);color:#f0dfbd;font-size:12.5px;padding:7px 14px;text-align:center;line-height:1.45}.gh-preview-bar strong{color:#f3d295}.gh-preview-bar a{color:#e4ba73;text-decoration:underline;text-underline-offset:3px}\n`)

writeFileSync(join(outDir, 'static-preview.js'), `// Static GitHub Pages preview helper: client-side search + honest form notice
(() => {
  const lang = document.documentElement.lang === 'mr' ? 'mr' : 'en'
  const base = document.documentElement.dataset.base || ''
  const notice = lang === 'mr'
    ? 'हे GitHub Pages चाचणी प्रिव्ह्यू आहे. OTP लॉग इन आणि नवीन जाहिरात नोंदणी Cloudflare Worker बॅकएंडवर चालते.'
    : 'This is a static GitHub Pages testing preview. Live OTP sign-in and submissions run on the Cloudflare Worker backend.'

  // Friendly inline notice for POST forms in static preview
  document.addEventListener('submit', (e) => {
    const f = e.target
    if (f.method && f.method.toLowerCase() === 'post') {
      e.preventDefault()
      let toast = document.querySelector('#toast')
      if (!toast) {
        toast = document.createElement('div')
        toast.id = 'toast'
        toast.setAttribute('role', 'status')
        toast.setAttribute('aria-live', 'polite')
        document.body.append(toast)
      }
      toast.textContent = notice
      toast.classList.add('show')
      clearTimeout(toast._t)
      toast._t = setTimeout(() => toast.classList.remove('show'), 4200)
    }
  })

  // Live client-side search & filter on /search/ page
  if (!/\\/search\\/?(index\\.html)?$/.test(location.pathname)) return
  const params = new URLSearchParams(location.search)
  const q = (params.get('q') || '').trim().toLowerCase()
  const mod = params.get('module') || ''
  const loc = params.get('location') || ''
  const min = params.get('min') ? Number(params.get('min')) : null
  const max = params.get('max') ? Number(params.get('max')) : null
  const sort = params.get('sort') || ''
  const esc = (s) => String(s ?? '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]))

  // Hydrate filter inputs
  for (const [k, v] of params.entries()) {
    const el = document.querySelector(\`.filters [name="\${k}"]\`)
    if (el) el.value = v
  }
  const topQ = document.querySelector('.trail input[name="q"]')
  if (topQ && params.get('q')) topQ.value = params.get('q')

  if (!q && !mod && !loc && min === null && max === null && !sort) return
  fetch(base + '/search-index.json').then((r) => r.json()).then((items) => {
    let out = items.filter((p) => {
      if (mod && p.module !== mod) return false
      if (loc && String(p.location) !== loc && !(loc === '4')) return false
      if (min !== null && (p.price === null || p.price < min)) return false
      if (max !== null && (p.price === null || p.price > max)) return false
      if (q) {
        const hay = [p.title, p.titleMr, p.body, p.bodyMr, p.area, p.areaMr, p.cat, p.catMr, p.module].join(' ').toLowerCase()
        return q.split(/\\s+/).every((t) => hay.includes(t))
      }
      return true
    })
    if (sort === 'low') out.sort((a, b) => (a.price ?? 1e15) - (b.price ?? 1e15))
    if (sort === 'high') out.sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
    const grid = document.querySelector('.grid') || document.querySelector('.empty')?.parentElement
    const counter = document.querySelector('.filters-wrap > summary span')
    if (counter) counter.textContent = out.length + (lang === 'mr' ? ' दाखवले' : ' shown')
    if (!grid) return
    if (!out.length) {
      grid.outerHTML = \`<div class="empty"><h3>\${lang === 'mr' ? 'कोणतीही जाहिरात सापडली नाही' : 'No matching demo listings'}</h3><p>\${lang === 'mr' ? 'वेगळा शब्द किंवा विभाग वापरून पहा.' : 'Try another keyword or clear filters.'}</p></div>\`
      return
    }
    const html = \`<div class="grid">\` + out.map((p) => {
      const title = lang === 'mr' ? p.titleMr : p.title
      const body = lang === 'mr' ? p.bodyMr : p.body
      const area = lang === 'mr' ? p.areaMr : p.area
      const cat = lang === 'mr' ? p.catMr : p.cat
      const url = \`\${base}/\${lang}/\${p.module}/\${encodeURIComponent(p.slug)}/\`
      const price = p.price == null ? '' : '₹' + Number(p.price).toLocaleString('en-IN')
      return \`<article class="card"><a class="card-main" href="\${esc(url)}"><div class="card-media">\${p.image ? \`<img src="\${esc(p.image)}" alt="" loading="lazy">\` : ''}<div class="card-overlay-badges"><span class="badge \${p.module === 'ads' ? 'badge-sponsored' : 'badge-module'}">\${esc(p.module === 'ads' ? (lang === 'mr' ? 'प्रायोजित · जाहिरात' : 'Sponsored · Ad') : p.module)}</span>\${p.verified ? \`<span class="badge badge-verified">✓ \${lang === 'mr' ? 'पडताळणी' : 'Verified'}</span>\` : ''}</div></div><div class="card-body"><div class="card-meta">\${esc(area)} · \${esc(cat)}</div><h3>\${esc(title)}</h3><p class="card-excerpt">\${esc(body)}</p>\${price ? \`<div class="card-foot"><span class="card-price">\${esc(price)}</span></div>\` : ''}</div></a>\${p.contact ? \`<div class="card-actions"><a href="tel:+91\${esc(p.contact)}">\${lang === 'mr' ? 'फोन करा' : 'Call'}</a>\${p.whatsapp ? \`<a class="card-wa" href="https://wa.me/91\${esc(p.whatsapp)}" rel="noopener noreferrer">WhatsApp</a>\` : ''}</div>\` : ''}</article>\`
    }).join('') + \`</div>\`
    const existing = document.querySelector('.grid')
    if (existing) existing.outerHTML = html
  }).catch(() => {})
})()
`)

// Rewrite absolute URLs from Worker root to static GitHub Pages folder paths
function rewriteHtml(rawHtml, routePath) {
  let html = rawHtml
  // 1. Add data-base + noindex + preview stylesheet & script
  html = html.replace(
    /<html lang="(en|mr)">/,
    `<html lang="$1" data-base="${base}">`
  )
  html = html.replace(
    '</head>',
    `  <meta name="robots" content="noindex, nofollow">\n  <link href="${base}/preview.css" rel="stylesheet">\n  <script src="${base}/static-preview.js" defer></script>\n</head>`
  )
  // 2. Rewrite media paths (/media/{id}/small -> {base}/media/{id}-small.jpg, single pass)
  html = html.replace(/\/media\/([a-f0-9-]{36})(\/small)?/g, (_, id, sm) => `${base}/media/${id}${sm ? '-small' : ''}.jpg`)
  // 3. Rewrite static asset paths
  html = html.replace(/(href|src)="\/(city\.css|city\.jpg|client\.js|assets\/[^"]+)"/g, `$1="${base}/$2"`)
  // 4. Rewrite internal /en and /mr routes to trailing-slash folder paths (preserving ?query and #hash)
  html = html.replace(
    /(href|action)="\/(en|mr)(\/[^"?#]*)?(\?[^"#]*)?(#[^"]*)?"/g,
    (_, attr, lang, rest = '', query = '', hash = '') => {
      const clean = rest.replace(/\/+$/, '')
      return `${attr}="${base}/${lang}${clean}/${query}${hash}"`
    }
  )
  // 5. Rewrite Open Graph / canonical absolute origin URLs cleanly? Keep origin neutral for testing preview
  // 6. Add honest static testing preview ribbon at the top of <body>
  const isMr = routePath.startsWith('/mr')
  const ribbon = isMr
    ? `<div class="gh-preview-bar" role="note"><strong>GitHub Pages चाचणी प्रिव्ह्यू</strong> · या पानावर नमुना [डेमो] जाहिराती आहेत. प्रत्यक्ष OTP लॉग इन आणि जाहिरात नोंदणी Cloudflare Worker बॅकएंडवर चालते.</div>`
    : `<div class="gh-preview-bar" role="note"><strong>GitHub Pages Testing Preview</strong> · Sample [DEMO] listings shown for layout &amp; flow testing. Live OTP login and submissions run on the Cloudflare Worker backend.</div>`
  html = html.replace('<body>', `<body>\n${ribbon}`)
  return html
}

async function exportRoute(routePath, fileRel) {
  const res = await handle(new Request('http://preview.local' + routePath), env)
  if (res.status !== 200) throw new Error(`Expected 200 for ${routePath}, got ${res.status}`)
  const html = rewriteHtml(await res.text(), routePath)
  const target = join(outDir, fileRel)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, html)
}

const infoRoutes = ['about', 'contact', 'advertise', 'privacy', 'terms', 'guidelines', 'disclaimer', 'report']
const langs = ['en', 'mr']
let pageCount = 0

for (const lang of langs) {
  await exportRoute(`/${lang}`, `${lang}/index.html`); pageCount++
  await exportRoute(`/${lang}/search`, `${lang}/search/index.html`); pageCount++
  await exportRoute(`/${lang}/login`, `${lang}/login/index.html`); pageCount++
  for (const m of Object.keys(modules)) {
    await exportRoute(`/${lang}/${m}`, `${lang}/${m}/index.html`); pageCount++
  }
  for (const info of infoRoutes) {
    await exportRoute(`/${lang}/${info}`, `${lang}/${info}/index.html`); pageCount++
  }
  for (const p of liveRows) {
    await exportRoute(`/${lang}/${p.module}/${encodeURIComponent(p.slug)}`, `${lang}/${p.module}/${p.slug}/index.html`); pageCount++
  }
}

// Export Post chooser preview using a temporary cookie-free mock bypass? No — render cleanly via a temporary signed session in memory
const { verify, send } = await import('../src/auth.js')
let otpCode
const origLog = console.log
console.log = (k, v) => { if (k === 'Local OTP') otpCode = v }
try {
  await send(env, new Request('http://127.0.0.1/en/send', { method: 'POST' }), { phone: '9999900002' })
} finally { console.log = origLog }
const secret = await verify(env, { phone: '9999900002', code: otpCode }, new Request('http://127.0.0.1/en/verify'))
const demoCookie = `city=${secret}`
for (const lang of langs) {
  const res = await handle(new Request(`http://preview.local/${lang}/post`, { headers: { cookie: demoCookie } }), env)
  if (res.status !== 200) throw new Error(`Expected 200 for /${lang}/post`)
  const html = rewriteHtml(await res.text(), `/${lang}/post`)
  const target = join(outDir, `${lang}/post/index.html`)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, html); pageCount++

  const formRes = await handle(new Request(`http://preview.local/${lang}/post?module=market`, { headers: { cookie: demoCookie } }), env)
  if (formRes.status === 200) {
    const fHtml = rewriteHtml(await formRes.text(), `/${lang}/post`)
    // Also rewrite post module link targets in preview? Keep /post/ as chooser
    void fHtml
  }
}

// Also export 404.html using real error layout
const errRes = await handle(new Request('http://preview.local/en/nonexistent-route'), env)
const errHtml = rewriteHtml(await errRes.text(), '/en/404')
writeFileSync(join(outDir, '404.html'), errHtml)

// Root redirect index.html -> ./en/
writeFileSync(join(outDir, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta http-equiv="refresh" content="0; url=./en/">
  <title>Ambajogai.com — Testing Preview</title>
  <link rel="icon" href="./assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./city.css">
</head>
<body>
  <main class="wrap"><div class="error-card"><h1>Ambajogai</h1><p>Opening the English testing preview…</p><div class="empty-actions"><a class="btn btn-sm" href="./en/">English Preview</a><a class="btn btn-ghost btn-sm" href="./mr/">मराठी प्रिव्ह्यू</a></div></div></main>
</body>
</html>
`)

// GitHub Pages config & search-bot block for demo preview
writeFileSync(join(outDir, '.nojekyll'), '')
writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

// Basic internal link & asset integrity verification across generated _site/
function walkHtml(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkHtml(p))
    else if (entry.name.endsWith('.html')) out.push(p)
  }
  return out
}

const broken = []
const htmlFiles = walkHtml(outDir)
for (const file of htmlFiles) {
  const txt = readFileSync(file, 'utf8')
  const matches = [...txt.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1])
  for (const raw of matches) {
    if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(raw)) continue
    if (raw.startsWith('./')) continue
    if (base && !raw.startsWith(base + '/')) continue
    const rel = raw.slice(base.length).split('?')[0].split('#')[0]
    if (!rel || rel === '/') continue
    // Ignore dynamic-only endpoints rewritten inside preview forms (account/edit/post?module=...)
    if (/^\/(?:en|mr)\/(?:account|edit|save|change|logout|manage|profile|send|verify|submit)\//.test(rel)) continue
    const candidate = join(outDir, decodeURIComponent(rel).replace(/^\//, ''))
    const ok = existsSync(candidate) && (!candidate.endsWith('\\') && !rel.endsWith('/') || existsSync(join(candidate, 'index.html')))
    const okDir = rel.endsWith('/') ? existsSync(join(candidate, 'index.html')) : existsSync(candidate)
    if (!(ok && okDir)) broken.push([file.slice(outDir.length), raw])
  }
}

if (broken.length) {
  console.error(`BROKEN INTERNAL LINKS (${broken.length}):`)
  for (const [f, u] of broken.slice(0, 30)) console.error(' ', f, '->', u)
  process.exit(1)
}

console.log(`Exported ${pageCount} static pages (+ 404.html & root redirect) to ${outDir} (base="${base || '/'}") with 0 broken links.`)
