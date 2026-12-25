#!/usr/bin/env node
/**
 * Local-only [DEMO] sample seeder for testing all Ambajogai.com features:
 * - 8 active 24-hour Instagram Stories with varied countdown badges (2h–23h left)
 * - 7 older (>24h) live listings across remaining categories (verify auto-hide from 24h rail)
 * - 1 Directory-only Sponsored Ad (verifies it stays off Home & 24h stories)
 * - 2 Pending submissions in Admin Queue + 1 Staged Edit on a live Business (diff view!)
 * - 1 Open Report + 1 Google demo user + 1 Unverified live profile + demo metrics
 *
 * Strictly LOCAL only (`--local`). Never touches remote D1/R2.
 * All sample records are clearly labelled [DEMO].
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chdir } from 'node:process'
import { getPlatformProxy } from 'wrangler'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const cityDir = resolve(scriptDir, '..')
chdir(cityDir)

const proxy = await getPlatformProxy({ configPath: './wrangler.json', persist: { path: './.wrangler/state/v3' } })
const { DB, MEDIA } = proxy.env

// 1. Fixed deterministic UUIDs for idempotent re-runs & easy cleanup
const ids = {
  bizOwner: 'demo-user-biz-0001',
  citOwner: 'demo-user-cit-0002',
  edOwner: 'demo-user-ed-0003',
  revOwner: 'demo-user-rev-0004',
  googleOwner: 'demo-user-goo-0005',

  // Media UUIDs (stored in local R2 bucket city-local-media)
  mBiz: '11111111-1111-4111-8111-000000000001',
  mFood: '11111111-1111-4111-8111-000000000002',
  mDeal: '11111111-1111-4111-8111-000000000003',
  mProp: '11111111-1111-4111-8111-000000000004',
  mMarket: '11111111-1111-4111-8111-000000000005',
  mJobs: '11111111-1111-4111-8111-000000000006',
  mEvents: '11111111-1111-4111-8111-000000000007',
  mNews: '11111111-1111-4111-8111-000000000008',
  mCity: '11111111-1111-4111-8111-000000000009',

  // Posts (8 fresh <24h stories + 7 older >24h + 1 dir ad + 2 pending + 1 unverified cafe)
  pBiz: 'demo-post-biz-001',
  pFood: 'demo-post-food-002',
  pOffer: 'demo-post-offer-003',
  pAdHome: 'demo-post-adhome-004',
  pPropRent: 'demo-post-prop-005',
  pPropSale: 'demo-post-prop-006',
  pMarket: 'demo-post-mkt-007',
  pJobs: 'demo-post-job-008',
  pEvents: 'demo-post-evt-009',
  pServices: 'demo-post-svc-010',
  pEdu: 'demo-post-edu-011',
  pHealth: 'demo-post-hlt-012',
  pTravel: 'demo-post-trv-013',
  pNews: 'demo-post-news-014',
  pComm: 'demo-post-com-015',
  pAdDir: 'demo-post-addir-016',
  pCafeUnv: 'demo-post-cafe-017',
  pPendMkt: 'demo-post-pmkt-018',
  pPendProp: 'demo-post-pprop-019',
  eBizEdit: 'demo-edit-biz-001',
}

const mediaMap = [
  [ids.mBiz, 'public/assets/gold-business.jpg'],
  [ids.mFood, 'public/assets/gold-offers.jpg'],
  [ids.mDeal, 'public/assets/gold-deals.jpg'],
  [ids.mProp, 'public/assets/gold-properties.jpg'],
  [ids.mMarket, 'public/assets/gold-market.jpg'],
  [ids.mJobs, 'public/assets/gold-jobs.jpg'],
  [ids.mEvents, 'public/assets/gold-events.jpg'],
  [ids.mNews, 'public/assets/gold-news.jpg'],
  [ids.mCity, 'public/city.jpg'],
]

console.log('Uploading demo images to local R2 bucket (city-local-media)...')
for (const [key, rel] of mediaMap) {
  const full = resolve(cityDir, rel)
  if (!existsSync(full)) throw new Error('Missing asset: ' + full)
  const bytes = readFileSync(full)
  await MEDIA.put(key, bytes, { httpMetadata: { contentType: 'image/jpeg' } })
  await MEDIA.put(`${key}/small`, bytes, { httpMetadata: { contentType: 'image/jpeg' } })
}

const now = Math.floor(Date.now() / 1000)
const hAgo = hrs => now - Math.round(hrs * 3600)
const q = s => `'${String(s ?? '').replace(/'/g, "''")}'`
const j = o => q(JSON.stringify(o))
const catQ = (m, idx = 0) => `(SELECT id FROM categories WHERE module=${q(m)} ORDER BY id LIMIT 1 OFFSET ${idx})`
const locQ = en => `(SELECT id FROM locations WHERE en=${q(en)} LIMIT 1)`

const sql = []

// Temporarily drop immutable triggers so idempotent local seed can clean old demo-* rows & backdate history cleanly
sql.push(`
DROP TRIGGER IF EXISTS protect_history_UPDATE;
DROP TRIGGER IF EXISTS protect_history_DELETE;
DROP TRIGGER IF EXISTS protect_audit_UPDATE;
DROP TRIGGER IF EXISTS protect_audit_DELETE;
DROP TRIGGER IF EXISTS valid_version;
DROP TRIGGER IF EXISTS log_INSERT;
DROP TRIGGER IF EXISTS log_UPDATE;

DELETE FROM reports WHERE uid LIKE 'demo-user-%' OR post LIKE 'demo-post-%';
DELETE FROM post_edits WHERE id LIKE 'demo-edit-%' OR post LIKE 'demo-post-%';
DELETE FROM notices WHERE uid LIKE 'demo-user-%' OR post LIKE 'demo-post-%';
DELETE FROM saved WHERE uid LIKE 'demo-user-%' OR post LIKE 'demo-post-%';
DELETE FROM history WHERE post LIKE 'demo-post-%';
DELETE FROM audit WHERE actor LIKE 'demo-user-%' OR target LIKE 'demo-post-%' OR target LIKE 'demo-edit-%';
DELETE FROM posts WHERE id LIKE 'demo-post-%';
DELETE FROM media WHERE owner LIKE 'demo-user-%';
DELETE FROM members WHERE uid LIKE 'demo-user-%';
DELETE FROM sessions WHERE uid LIKE 'demo-user-%';
DELETE FROM users WHERE id LIKE 'demo-user-%';
DELETE FROM metrics WHERE item LIKE 'demo-post-%' OR item='home';
`)

// Re-create triggers first? No — insert baseline users, media, posts, history, audit cleanly, then restore ALL triggers!
sql.push(`
INSERT INTO users(id,phone,name,auth_method,state,created) VALUES
  (${q(ids.bizOwner)},'9999900001','[DEMO] Local Business','phone','active',${hAgo(240)}),
  (${q(ids.citOwner)},'9999900002','[DEMO] Resident Poster','phone','active',${hAgo(180)}),
  (${q(ids.edOwner)},'9999900003','[DEMO] City Editor','phone','active',${hAgo(300)}),
  (${q(ids.revOwner)},'9999900099','[DEMO] Second Reviewer','phone','active',${hAgo(320)}),
  (${q(ids.googleOwner)},'pending-google-demo-user-goo-0005','[DEMO] Google Resident','google','active',${hAgo(120)});
UPDATE users SET email='demo.resident@example.com', firebase_uid='demo-fb-uid-0005' WHERE id=${q(ids.googleOwner)};

INSERT OR IGNORE INTO members(uid,role) VALUES
  (${q(ids.bizOwner)},'citizen'),
  (${q(ids.bizOwner)},'business'),
  (${q(ids.citOwner)},'citizen'),
  (${q(ids.edOwner)},'citizen'),
  (${q(ids.edOwner)},'editor'),
  (${q(ids.revOwner)},'citizen'),
  (${q(ids.revOwner)},'moderator'),
  (${q(ids.googleOwner)},'citizen');

INSERT INTO media(id,owner,content_type) VALUES
  (${q(ids.mBiz)},${q(ids.bizOwner)},'image/jpeg'),
  (${q(ids.mFood)},${q(ids.bizOwner)},'image/jpeg'),
  (${q(ids.mDeal)},${q(ids.bizOwner)},'image/jpeg'),
  (${q(ids.mProp)},${q(ids.citOwner)},'image/jpeg'),
  (${q(ids.mMarket)},${q(ids.citOwner)},'image/jpeg'),
  (${q(ids.mJobs)},${q(ids.citOwner)},'image/jpeg'),
  (${q(ids.mEvents)},${q(ids.citOwner)},'image/jpeg'),
  (${q(ids.mNews)},${q(ids.edOwner)},'image/jpeg'),
  (${q(ids.mCity)},${q(ids.bizOwner)},'image/jpeg');
`)

const postDef = (opts) => {
  const {
    id, slug, owner, module, catIdx = 0, loc = 'Ambajogai',
    title, body, price = null, parent = null,
    starts = 0, ends = null, details,
    status = 'published', verified = 0, featured = 0,
    pubHoursAgo = 2, reason = '',
  } = opts
  const pubAt = hAgo(pubHoursAgo)
  const ver = status === 'pending' ? 1 : (verified ? 4 : 3)
  sql.push(`
INSERT INTO posts(id,slug,owner,module,category,location,title,body,price,parent,starts,ends,details,status,version,actor,reason,featured,verified,created,updated)
VALUES(${q(id)},${q(slug)},${q(owner)},${q(module)},${catQ(module, catIdx)},${locQ(loc)},${q(title)},${q(body)},${price === null ? 'NULL' : price},${parent ? q(parent) : 'NULL'},${starts},${ends === null ? 'NULL' : ends},${j(details)},${q(status)},${ver},${q(status === 'pending' ? owner : ids.revOwner)},${q(reason)},${featured},${verified},${pubAt - 600},${pubAt});
INSERT INTO history(post,version,actor,status,reason,snapshot,at)
VALUES(${q(id)},1,${q(owner)},'pending','',json_object('title',${q(title)},'module',${q(module)},'status','pending'),${pubAt - 600});
`)
  if (status === 'published') {
    sql.push(`
INSERT INTO history(post,version,actor,status,reason,snapshot,at)
VALUES(${q(id)},2,${q(ids.revOwner)},'approved','',json_object('title',${q(title)},'module',${q(module)},'status','approved'),${pubAt - 300});
INSERT INTO history(post,version,actor,status,reason,snapshot,at)
VALUES(${q(id)},3,${q(ids.revOwner)},'published','',json_object('title',${q(title)},'module',${q(module)},'status','published'),${pubAt});
`)
    if (verified) {
      sql.push(`
INSERT INTO history(post,version,actor,status,reason,snapshot,at)
VALUES(${q(id)},4,${q(ids.revOwner)},'published',${q(reason)},json_object('title',${q(title)},'module',${q(module)},'status','published','verified',1),${pubAt + 30});
`)
    }
    sql.push(`INSERT INTO audit(actor,action,target,before_value,after_value,at) VALUES(${q(ids.revOwner)},'post.published',${q(id)},'{}',json_object('title',${q(title)},'module',${q(module)}),${pubAt});`)
  } else {
    sql.push(`INSERT INTO audit(actor,action,target,before_value,after_value,at) VALUES(${q(owner)},'post.pending',${q(id)},'{}',json_object('title',${q(title)},'module',${q(module)}),${pubAt - 600});`)
  }
}

const farEnd = Math.floor(Date.parse('2028-12-31T23:00:00+05:30') / 1000)

// ── 8 FRESH (<24h) INSTAGRAM STORIES (staggered 1h–22h ago => 23h–2h left!) ──
postDef({
  id: ids.pBiz, slug: 'demo-heritage-silk-emporium', owner: ids.bizOwner, module: 'business', catIdx: 2, loc: 'Yogeshwari Road',
  title: '[DEMO] Heritage Silk & Craft Emporium',
  body: 'Verified local business profile demonstrating structured product & service catalogue, opening hours, address, and direct Call/WhatsApp actions. Demo sample for testing only.',
  verified: 1, featured: 1, pubHoursAgo: 10, reason: 'Address & contact confirmed [DEMO]',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543210', whatsapp: '9876543210',
    address: 'Yogeshwari Road, Ambajogai', hours: '10:00 AM – 8:30 PM',
    titleMr: '[डेमो] हेरिटेज सिल्क आणि हस्तकला',
    bodyMr: 'पडताळलेले व्यवसाय प्रोफाइल, उत्पादनांची यादी, वेळ आणि थेट संपर्क यांचा चाचणी नमुना.',
    images: [ids.mBiz], videos: [],
    catalog: [
      { name: 'Paithani Saree Collection', nameMr: 'पैठणी साडी संग्रह', kind: 'product', price: 4500, description: 'Handwoven festive sample item.', descriptionMr: 'सणासुदीची पैठणी साडी (नमुना).' },
      { name: 'Custom Tailoring', nameMr: 'शिलाई सेवा', kind: 'service', price: null, description: 'Call for enquiry.', descriptionMr: 'माहितीसाठी फोन करा.' },
    ],
  },
})

postDef({
  id: ids.pFood, slug: 'demo-marathwada-dining-hall', owner: ids.bizOwner, module: 'food', catIdx: 0, loc: 'Parli Road',
  title: '[DEMO] Marathwada Dining Hall',
  body: 'Sample restaurant profile demonstrating cuisine, opening timings and bilingual menu cards with prices. Demo content for testing.',
  verified: 1, featured: 1, pubHoursAgo: 14, reason: 'Menu & timings checked [DEMO]',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543211', whatsapp: '9876543211',
    address: 'Parli Road, Ambajogai', cuisine: 'Maharashtrian', hours: '11:30 AM – 10:30 PM',
    titleMr: '[डेमो] मराठवाडा भोजनालय',
    bodyMr: 'रेस्टॉरंट मेनू, खाद्यप्रकार आणि किमती कशा दिसतात याचा चाचणी नमुना.',
    images: [ids.mFood], videos: [],
    catalog: [
      { name: 'Special Jowar Bhakri Thali', nameMr: 'स्पेशल ज्वारी भाकरी थाळी', kind: 'menu', price: 180, description: 'Served with pitla, thecha and buttermilk.', descriptionMr: 'पिठलं, ठेचा आणि ताकासह.' },
      { name: 'Masala Taak', nameMr: 'मसाला ताक', kind: 'menu', price: 40, description: 'Chilled spiced buttermilk.', descriptionMr: 'थंड मसालेदार ताक.' },
      { name: 'Puran Poli Plate', nameMr: 'पुरण पोळी प्लेट', kind: 'menu', price: 120, description: 'Traditional festive dessert.', descriptionMr: 'पारंपारिक सणाचा गोड पदार्थ.' },
    ],
  },
})

postDef({
  id: ids.pOffer, slug: 'demo-weekend-thali-offer', owner: ids.bizOwner, module: 'offers', catIdx: 0, loc: 'Parli Road',
  parent: ids.pFood, price: 149, ends: farEnd, featured: 1, pubHoursAgo: 1,
  title: '[DEMO] Weekend Family Thali Offer',
  body: 'Dated restaurant offer linked to Marathwada Dining Hall. Appears in 24h stories with 23h left. Expired offers auto-hide.',
  details: {
    contact: '9876543211', whatsapp: '9876543211',
    titleMr: '[डेमो] वीकेंड फॅमिली थाळी ऑफर',
    bodyMr: 'मंजूर रेस्टॉरंटशी जोडलेली तारखेसह चाचणी ऑफर.',
    images: [ids.mDeal], videos: [],
  },
})

postDef({
  id: ids.pAdHome, slug: 'demo-festive-weaves-home-ad', owner: ids.bizOwner, module: 'ads', catIdx: 2, loc: 'Yogeshwari Road',
  parent: ids.pBiz, starts: now - 3600 * 3, ends: farEnd, featured: 1, pubHoursAgo: 3,
  title: '[DEMO] Festive Weaves Showcase (Ad)',
  body: 'Clearly labelled Sponsored Home advertisement appearing inside 24h stories (with Ad badge) and the separate Sponsored band below.',
  details: {
    placement: 'Home', contact: '9876543210', whatsapp: '9876543210',
    titleMr: '[डेमो] सणासुदीचे वस्त्र प्रदर्शन (जाहिरात)',
    bodyMr: 'मुख्यपृष्ठावरील स्पष्टपणे नमूद प्रायोजित जाहिरात (नमुना).',
    images: [ids.mDeal], videos: [],
  },
})

postDef({
  id: ids.pPropRent, slug: 'demo-2bhk-parli-road', owner: ids.citOwner, module: 'property', catIdx: 1, loc: 'Parli Road',
  price: 12500, ends: farEnd, featured: 1, pubHoursAgo: 5,
  title: '[DEMO] 2 BHK Sunlit Flat — Parli Road',
  body: 'Spacious semi-furnished 2 BHK rental flat near bus stand with balcony, parking and morning sunlight. Sample property listing.',
  details: {
    seller: 'Owner', contact: '9876543212', whatsapp: '9876543212',
    terms: 'Rent', size: '1050', unit: 'sq ft', beds: '2', baths: '2', furnishing: 'Semi-furnished',
    address: 'Near Bus Stand, Parli Road',
    titleMr: '[डेमो] २ बीएचके फ्लॅट — परळी रोड',
    bodyMr: 'मालमत्ता भाडे जाहिरातीचा नमुना — क्षेत्रफळ, खोल्या व अटींसह.',
    images: [ids.mProp], videos: [],
  },
})

postDef({
  id: ids.pMarket, slug: 'demo-classic-bicycle', owner: ids.googleOwner, module: 'market', catIdx: 3, loc: 'Mandi Bazar',
  price: 2800, ends: now + 90 * 86400, featured: 1, pubHoursAgo: 7,
  title: '[DEMO] Classic Commuter Bicycle',
  body: 'Well-maintained geared bicycle, recently serviced. Posted by a Google-verified demo account so you can inspect the honest trust profile badge.',
  details: {
    seller: 'Resident', contact: '9876543213', whatsapp: '9876543213',
    terms: 'Negotiable', condition: 'Used',
    titleMr: '[डेमो] क्लासिक सायकल',
    bodyMr: 'स्थानिक खरेदी-विक्री विभागातील चाचणी जाहिरात (Google खाते नमुना).',
    images: [ids.mMarket], videos: [],
  },
})

postDef({
  id: ids.pJobs, slug: 'demo-office-accountant-job', owner: ids.citOwner, module: 'jobs', catIdx: 3, loc: 'Ambajogai',
  price: 18000, ends: farEnd, pubHoursAgo: 18,
  title: '[DEMO] Office Accountant Opening',
  body: 'Full-time Tally & billing role in Ambajogai market area. Verify employer directly; genuine employers never charge registration fees.',
  details: {
    employer: 'Demo Traders', contact: '9876543214', salaryMax: '24000',
    qualification: 'B.Com / Tally', experience: '1–2 years', employment: 'Full time',
    titleMr: '[डेमो] ऑफिस अकाउंटंट जागा',
    bodyMr: 'स्थानिक नोकरी जाहिरातीचा चाचणी नमुना — पगार मर्यादेसह.',
    images: [ids.mJobs], videos: [],
  },
})

postDef({
  id: ids.pEvents, slug: 'demo-craft-pottery-bazaar', owner: ids.citOwner, module: 'events', catIdx: 1, loc: 'Ambajogai',
  starts: now - 3600 * 24,
  ends: Math.floor(Date.parse('2027-02-17T21:00:00+05:30') / 1000),
  featured: 1, pubHoursAgo: 22,
  title: '[DEMO] Local Craft & Pottery Bazaar',
  body: 'Weekend gathering of local artisans, clay pottery workshops and cultural stalls at Ambajogai Town Ground.',
  details: {
    organizer: 'Demo Cultural Circle', venue: 'Ambajogai Town Ground', contact: '9876543216',
    titleMr: '[डेमो] स्थानिक हस्तकला व कुंभारकाम जत्रा',
    bodyMr: 'स्थानिक सांस्कृतिक कार्यक्रमाचा चाचणी नमुना.',
    images: [ids.mEvents], videos: [],
  },
})

// ── OLDER (>24h) LIVE POSTS: hidden from 24h Instagram Stories, live everywhere else! ──
postDef({
  id: ids.pPropSale, slug: 'demo-corner-plot-yogeshwari', owner: ids.citOwner, module: 'property', catIdx: 2, loc: 'Bardapur',
  price: 1850000, ends: farEnd, pubHoursAgo: 36,
  title: '[DEMO] Corner Residential Plot — Bardapur',
  body: 'Sample plot-for-sale listing in Bardapur (one of the newly added census villages!). Published 36h ago so it does NOT show in 24h stories.',
  details: {
    seller: 'Owner', contact: '9876543212', terms: 'Sale', size: '1500', unit: 'sq ft',
    address: 'Near Chowk, Bardapur',
    titleMr: '[डेमो] निवासी भूखंड — बर्दापूर',
    bodyMr: 'बर्दापूर गावातील विक्री भूखंडाचा चाचणी नमुना (३६ तासांपूर्वी प्रसिद्ध).',
    images: [], videos: [],
  },
})

postDef({
  id: ids.pServices, slug: 'demo-home-electrical-help', owner: ids.bizOwner, module: 'services', catIdx: 0, loc: 'Mandi Bazar',
  pubHoursAgo: 30,
  title: '[DEMO] Home Electrical & Wiring Help',
  body: 'Sample local tradesperson profile published 30h ago (live in Services & Search, auto-hidden from 24h stories).',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543215', whatsapp: '9876543215',
    address: 'Mandi Bazar, Ambajogai', hours: '8:00 AM – 8:00 PM',
    products: 'Switchboard repair, inverter setup, fan & LED installation.',
    titleMr: '[डेमो] घरगुती इलेक्ट्रिकल सेवा',
    bodyMr: 'स्थानिक इलेक्ट्रिशियन सेवा प्रोफाइलचा चाचणी नमुना.',
    images: [ids.mBiz], videos: [],
  },
})

postDef({
  id: ids.pEdu, slug: 'demo-science-maths-academy', owner: ids.bizOwner, module: 'education', catIdx: 2, loc: 'Ghatnandur',
  pubHoursAgo: 48,
  title: '[DEMO] Foundation Science & Maths Academy',
  body: 'Sample coaching centre in Ghatnandur village (48h old — verify search & Marathi village filter).',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543217', address: 'Main Road, Ghatnandur', hours: '7:00 AM – 7:00 PM',
    titleMr: '[डेमो] विज्ञान व गणित अकॅडमी — घाटनांदूर',
    bodyMr: 'शिक्षण विभागातील चाचणी नमुना.',
    images: [ids.mJobs], videos: [],
  },
})

postDef({
  id: ids.pHealth, slug: 'demo-family-care-clinic', owner: ids.bizOwner, module: 'healthcare', catIdx: 1, loc: 'Yogeshwari Road',
  pubHoursAgo: 72,
  title: '[DEMO] Family Care Clinic & Pharmacy',
  body: 'Sample healthcare directory profile demonstrating clinic hours and public contact.',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543218', address: 'Yogeshwari Road, Ambajogai', hours: '9:00 AM – 9:00 PM',
    titleMr: '[डेमो] फॅमिली केअर क्लिनिक',
    bodyMr: 'आरोग्य सेवा निर्देशिकेचा चाचणी नमुना.',
    images: [ids.mBiz], videos: [],
  },
})

postDef({
  id: ids.pTravel, slug: 'demo-district-cab-tours', owner: ids.bizOwner, module: 'travel', catIdx: 1, loc: 'Ambajogai',
  pubHoursAgo: 72,
  title: '[DEMO] District Cab & Pilgrimage Tours',
  body: 'Sample local travel agency listing around Beed district.',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543219', address: 'Bus Stand Road, Ambajogai', hours: '6:00 AM – 10:00 PM',
    titleMr: '[डेमो] जिल्हा प्रवास व टूर सेवा',
    bodyMr: 'प्रवास व वाहतूक विभागातील चाचणी नमुना.',
    images: [ids.mCity], videos: [],
  },
})

postDef({
  id: ids.pNews, slug: 'demo-civic-drive-update', owner: ids.edOwner, module: 'news', catIdx: 0, loc: 'Ambajogai',
  pubHoursAgo: 50,
  title: '[DEMO] Morning Civic Drive Update',
  body: 'Sample local news article demonstrating transparent timestamped reporting and bilingual text.',
  details: {
    author: 'Demo Desk', summary: 'Example local news format for layout testing.', language: 'English',
    titleMr: '[डेमो] सकाळची स्वच्छता मोहीम अद्यतन',
    bodyMr: 'स्थानिक बातमी लेखाचा चाचणी नमुना.',
    images: [ids.mNews], videos: [],
  },
})

postDef({
  id: ids.pComm, slug: 'demo-tree-plantation-drive', owner: ids.citOwner, module: 'community', catIdx: 0, loc: 'Ambajogai',
  starts: now - 3600 * 48,
  ends: Math.floor(Date.parse('2027-01-24T11:00:00+05:30') / 1000),
  pubHoursAgo: 44,
  title: '[DEMO] Weekend Tree Plantation Drive',
  body: 'Sample volunteer community announcement.',
  details: {
    organizer: 'Demo Green Group', venue: 'Yogeshwari Road Park', contact: '9876543220',
    titleMr: '[डेमो] रविवार वृक्षारोपण उपक्रम',
    bodyMr: 'समुदाय स्वयंसेवा घोषणेचा चाचणी नमुना.',
    images: [ids.mNews], videos: [],
  },
})

postDef({
  id: ids.pAdDir, slug: 'demo-directory-only-ad', owner: ids.bizOwner, module: 'ads', catIdx: 2, loc: 'Yogeshwari Road',
  parent: ids.pBiz, starts: now - 3600 * 40, ends: farEnd, pubHoursAgo: 40,
  title: '[DEMO] Directory-Only Promo (Ad)',
  body: 'Directory-only Sponsored Ad: appears inside /en/business, NOT on Home or Home 24h stories.',
  details: {
    placement: 'Directory', contact: '9876543210',
    titleMr: '[डेमो] निर्देशिका प्रायोजित जाहिरात',
    bodyMr: 'फक्त व्यवसाय विभागात दिसणारी जाहिरात (मुख्यपृष्ठावर नाही).',
    images: [ids.mDeal], videos: [],
  },
})

// ── ADMIN TEST ITEMS (Unverified profile, 2 Pending Queue items, 1 Staged Edit Diff, 1 Open Report) ──
postDef({
  id: ids.pCafeUnv, slug: 'demo-yogeshwari-bakery-cafe', owner: ids.bizOwner, module: 'food', catIdx: 1, loc: 'Yogeshwari Road',
  pubHoursAgo: 42, verified: 0,
  title: '[DEMO] Yogeshwari Bakery & Cafe',
  body: 'Unverified live cafe profile so you can test the Verify Business flow in /en/admin?tab=verify.',
  details: {
    ownerName: 'Hidden Demo Owner', contact: '9876543221', address: 'Yogeshwari Road', cuisine: 'Bakery & Coffee', hours: '8:00 AM – 9:30 PM',
    titleMr: '[डेमो] योगेश्वरी बेकरी अँड कॅफे',
    bodyMr: 'पडताळणी चाचणीसाठी असलेले कॅफे प्रोफाइल.',
    images: [ids.mFood], videos: [],
  },
})

postDef({
  id: ids.pPendMkt, slug: 'demo-pending-study-desk', owner: ids.citOwner, module: 'market', catIdx: 2, loc: 'Parli Road',
  status: 'pending', price: 1900, pubHoursAgo: 0.5,
  title: '[DEMO] Wooden Study Desk (Pending Review)',
  body: 'Pending classified submission ready for you to Approve & Publish (or Request changes / Reject) inside /en/admin?tab=queue.',
  details: {
    seller: 'Resident', contact: '9876543222', terms: 'Fixed', condition: 'Used',
    titleMr: '[डेमो] लाकडी अभ्यास टेबल (प्रलंबित)',
    bodyMr: 'प्रशासकीय मंजुरी तपासण्यासाठी प्रलंबित जाहिरात.',
    images: [ids.mMarket], videos: [],
  },
})

postDef({
  id: ids.pPendProp, slug: 'demo-pending-1bhk-mandi', owner: ids.citOwner, module: 'property', catIdx: 1, loc: 'Mandi Bazar',
  status: 'pending', price: 7500, ends: farEnd, pubHoursAgo: 0.3,
  title: '[DEMO] 1 BHK Rental — Mandi Bazar (Pending)',
  body: 'Pending rental property waiting in Admin Queue for moderation review.',
  details: {
    seller: 'Owner', contact: '9876543223', terms: 'Rent', size: '560', unit: 'sq ft', beds: '1', baths: '1',
    address: 'Near Mandi Bazar',
    titleMr: '[डेमो] १ बीएचके भाड्याने — मंडी बाजार (प्रलंबित)',
    bodyMr: 'तपासणीसाठी प्रलंबित मालमत्ता जाहिरात.',
    images: [ids.mProp], videos: [],
  },
})

// Staged Pending Edit on live Heritage Silk & Craft Emporium (old version stays online until approved!)
sql.push(`
INSERT INTO post_edits(id,post,owner,actor,base_version,title,body,category,location,price,parent,starts,ends,details,status,reason,version,created,updated)
VALUES(
  ${q(ids.eBizEdit)}, ${q(ids.pBiz)}, ${q(ids.bizOwner)}, ${q(ids.bizOwner)}, 4,
  '[DEMO] Heritage Silk & Craft Studio',
  'Expanded store with bridal embroidery, custom blouse stitching and home delivery across Ambajogai taluka. Old live version stays online until approved!',
  ${catQ('business', 3)}, ${locQ('Bardapur')}, NULL, NULL, 0, NULL,
  ${j({
    ownerName: 'Hidden Demo Owner', contact: '9876543210', whatsapp: '9876543210',
    address: 'Near Main Chowk, Bardapur', hours: '9:30 AM – 9:00 PM',
    titleMr: '[डेमो] हेरिटेज सिल्क अँड क्राफ्ट स्टुडिओ',
    bodyMr: 'विस्तारित स्टोअर — मंजुरी मिळेपर्यंत जुनी आवृत्ती ऑनलाइन राहील!',
    images: [ids.mBiz], videos: [],
    catalog: [
      { name: 'Bridal Paithani Saree', nameMr: 'ब्रायडल पैठणी साडी', kind: 'product', price: 6200, description: 'Updated price sample.', descriptionMr: 'सुधारित किंमत नमुना.' },
      { name: 'Custom Blouse Stitching', nameMr: 'ब्लाउज शिलाई सेवा', kind: 'service', price: 650, description: 'New service added.', descriptionMr: 'नवीन सेवा जोडली.' },
    ],
  })},
  'pending', '', 1, ${hAgo(0.4)}, ${hAgo(0.4)}
);
INSERT INTO audit(actor,action,target,before_value,after_value,at) VALUES(${q(ids.bizOwner)},'edit.pending',${q(ids.eBizEdit)},'{"post":"demo-post-biz-001","base_version":4}','{"title":"[DEMO] Heritage Silk & Craft Studio"}',${hAgo(0.4)});
INSERT INTO reports(uid,post,message,closed,at) VALUES(${q(ids.citOwner)},${q(ids.pMarket)},'[DEMO] Sample report: Please confirm bicycle frame size and gear count.',0,${hAgo(0.8)});

INSERT OR REPLACE INTO metrics(day,kind,item,n) VALUES
  (date('now','+330 minutes'),'visit','home',58),
  (date('now','+330 minutes','-1 day'),'visit','home',44),
  (date('now','+330 minutes','-2 day'),'visit','home',31),
  (date('now','+330 minutes','-3 day'),'visit','home',26),
  (date('now','+330 minutes'),'search','offers',19),
  (date('now','+330 minutes'),'search','property',15),
  (date('now','+330 minutes'),'search','market',12),
  (date('now','+330 minutes'),'view',${q(ids.pOffer)},38),
  (date('now','+330 minutes'),'view',${q(ids.pPropRent)},29),
  (date('now','+330 minutes'),'view',${q(ids.pMarket)},24),
  (date('now','+330 minutes'),'impression',${q(ids.pAdHome)},142),
  (date('now','+330 minutes'),'click',${q(ids.pAdHome)},19),
  (date('now','+330 minutes'),'impression',${q(ids.pAdDir)},86),
  (date('now','+330 minutes'),'click',${q(ids.pAdDir)},9);
`)

// Restore ALL immutable integrity & audit triggers cleanly!
sql.push(`
CREATE TRIGGER protect_history_UPDATE BEFORE UPDATE ON history BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_history_DELETE BEFORE DELETE ON history BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_audit_UPDATE BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_audit_DELETE BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER valid_version BEFORE UPDATE ON posts WHEN new.version<>old.version+1 OR new.owner<>old.owner OR new.module<>old.module BEGIN SELECT RAISE(ABORT,'bad version'); END;
CREATE TRIGGER log_INSERT AFTER INSERT ON posts BEGIN
INSERT INTO history(post,version,actor,status,reason,snapshot) VALUES(new.id,new.version,new.actor,new.status,new.reason,json_object('title',new.title,'body',new.body,'price',new.price,'category',new.category,'location',new.location,'starts',new.starts,'ends',new.ends,'details',new.details,'parent',new.parent,'verified',new.verified,'featured',new.featured,'slug',new.slug,'module',new.module,'owner',new.owner,'status',new.status,'reason',new.reason));
INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(new.actor,'post.'||new.status,new.id,(SELECT snapshot FROM history WHERE post=new.id AND version=new.version-1),(SELECT snapshot FROM history WHERE post=new.id AND version=new.version));
INSERT INTO notices(uid,post,message) VALUES(new.owner,new.id,new.status||' #'||new.version||' '||new.reason);
INSERT OR IGNORE INTO members SELECT new.owner,'business' WHERE new.module IN ('business','food','education','healthcare','travel','services') AND new.status='published';
END;
CREATE TRIGGER log_UPDATE AFTER UPDATE ON posts BEGIN
INSERT INTO history(post,version,actor,status,reason,snapshot) VALUES(new.id,new.version,new.actor,new.status,new.reason,json_object('title',new.title,'body',new.body,'price',new.price,'category',new.category,'location',new.location,'starts',new.starts,'ends',new.ends,'details',new.details,'parent',new.parent,'verified',new.verified,'featured',new.featured,'slug',new.slug,'module',new.module,'owner',new.owner,'status',new.status,'reason',new.reason));
INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(new.actor,'post.'||new.status,new.id,(SELECT snapshot FROM history WHERE post=new.id AND version=new.version-1),(SELECT snapshot FROM history WHERE post=new.id AND version=new.version));
INSERT INTO notices(uid,post,message) VALUES(new.owner,new.id,new.status||' #'||new.version||' '||new.reason);
INSERT OR IGNORE INTO members SELECT new.owner,'business' WHERE new.module IN ('business','food','education','healthcare','travel','services') AND new.status='published';
END;
`)

const tmpSql = resolve(cityDir, '.wrangler/seed-local-demo.sql')
const fullSql = sql.join('\n')
writeFileSync(tmpSql, fullSql, 'utf8')
console.log('Executing demo seed SQL on local D1 (DB)...')
const { DatabaseSync } = await import('node:sqlite')
const { readdirSync } = await import('node:fs')
const d1Dir = resolve(cityDir, '.wrangler/state/v3/d1/miniflare-D1DatabaseObject')
const sqliteFile = readdirSync(d1Dir).find(f => f.endsWith('.sqlite'))
if (!sqliteFile) throw new Error('Local D1 SQLite file not found in ' + d1Dir)
const dbFile = new DatabaseSync(resolve(d1Dir, sqliteFile))
try {
  dbFile.exec(fullSql)
} finally {
  dbFile.close()
}
void DB
await proxy.dispose()
console.log('DEMO_SEED_OK=TRUE')
console.log('Seeded: 8 active 24h stories, 7 older (>24h) live posts, 1 directory-only ad, 1 unverified cafe, 2 pending queue items, 1 staged edit diff, 1 open report, 1 Google demo user, and sample metrics.')
