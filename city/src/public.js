import { one, rows, run, assert } from './auth.js'
import { modules, profiles, labels, choices, links, dateValue } from './domain.js'
import { h, input, hidden, list, btn, field, form, link, catalogView, svgIcon, MODULE_IMAGES, relTime, endsIn, cleanParams, TERM_LABELS } from './view.js'

const metric = (e, kind, item) =>
  run(e, `INSERT INTO metrics VALUES(date('now','+330 minutes'),?,?,1) ON CONFLICT(day,kind,item) DO UPDATE SET n=n+1`, kind, item)

const MODULE_TAGLINES = {
  business: 'Local directory profiles, hours, products and public contact details — verified separately by staff.|स्थानिक व्यवसाय प्रोफाइल, वेळ, उत्पादने आणि सार्वजनिक संपर्क — कर्मचाऱ्यांकडून स्वतंत्र पडताळणी.',
  food: 'Restaurants, cafes, bakeries and dining halls — menus, cuisines and current timings.|रेस्टॉरंट, कॅफे, बेकरी व भोजनालये — मेनू, खाद्यप्रकार आणि वेळा.',
  market: 'Buy and sell second-hand goods, electronics, furniture and vehicles directly with local residents.|वापरलेल्या वस्तू, इलेक्ट्रॉनिक्स, फर्निचर व वाहने थेट स्थानिक रहिवाशांकडून खरेदी-विक्री.',
  property: 'Homes, flats, plots, shops and agricultural land for sale, rent or lease in Ambajogai.|अंबाजोगाईतील घरे, फ्लॅट, भूखंड, दुकाने व शेतजमीन विक्री, भाडे किंवा करारासाठी.',
  jobs: 'Local job openings from employers. Informational listings — confirm directly with the employer.|नियोक्त्यांच्या स्थानिक नोकऱ्यांच्या संधी. थेट नियोक्त्याशी खात्री करा.',
  services: 'Electricians, plumbers, carpenters, tutors, mechanics, photographers and everyday help.|इलेक्ट्रिशियन, प्लंबर, सुतार, शिक्षक, मेकॅनिक आणि दैनंदिन सेवा.',
  news: 'Original local articles, civic updates and public notices with transparent timestamps.|मूळ स्थानिक लेख, शहरातील घडामोडी आणि जाहीर सूचना.',
  events: 'Festivals, cultural gatherings, educational programmes and community events around the city.|सण, सांस्कृतिक कार्यक्रम, शैक्षणिक उपक्रम व समुदाय मेळावे.',
  education: 'Schools, colleges and coaching centres in Ambajogai and nearby villages.|अंबाजोगाई आणि आसपासच्या गावांतील शाळा, महाविद्यालये व शिकवणी वर्ग.',
  healthcare: 'Hospitals, clinics, doctors and pharmacies with published contact details and timings.|रुग्णालये, दवाखाने, डॉक्टर आणि औषधालयांची माहिती व वेळा.',
  travel: 'Local transport, travel agencies and helpful routes around Beed district.|स्थानिक वाहतूक, प्रवास संस्था आणि बीड जिल्ह्यातील मार्ग.',
  community: 'Volunteer drives, local programmes and neighbourhood community announcements.|स्वयंसेवा, स्थानिक उपक्रम आणि परिसरातील समुदाय घोषणा.',
  offers: 'Dated deals and festival promotions from approved local businesses — expired offers hide automatically.|मंजूर व्यवसायांच्या तारखेसह ऑफर — मुदत संपताच आपोआप लपतात.',
  ads: 'Clearly labelled sponsored announcements and business promotions, dated and kept separate from organic results.|स्पष्टपणे नमूद प्रायोजित जाहिराती आणि व्यवसाय प्रमोशन.',
}

const STORY_SUBTITLES = {
  offers: 'Dated deals|चालू सवलती',
  property: 'Buy, rent & plots|घरे व भूखंड',
  market: 'Local classifieds|खरेदी-विक्री',
  events: 'Around town|शहरातील कार्यक्रम',
  jobs: 'Local openings|स्थानिक संधी',
  food: 'Menus & dining|खाद्य व मेनू',
  business: 'Shops & trades|दुकाने व सेवा',
}

const SAFETY_TIPS = {
  market: 'Never scan a QR code or enter your UPI PIN to receive money. Meet in a public place and inspect the item before paying.|पैसे मिळवण्यासाठी कधीही QR कोड स्कॅन करू नका किंवा UPI PIN टाकू नका. सार्वजनिक ठिकाणी भेटा व वस्तू तपासूनच व्यवहार करा.',
  property: 'Verify 7/12 extract, title deed and owner ID independently before paying any token or deposit.|टोकन किंवा ठेव देण्यापूर्वी ७/१२ उतारा, मालकी हक्क कागदपत्रे आणि मालकाची ओळख स्वतः तपासा.',
  jobs: 'Genuine employers never ask for registration, interview or security fees. Government job updates are unofficial.|खरे नियोक्ते कधीही नोंदणी, मुलाखत किंवा सुरक्षा शुल्क मागत नाहीत. शासकीय अपडेट अनधिकृत असू शकतात.',
  offers: 'Confirm offer validity, minimum bill and terms directly with the business before visiting.|भेट देण्यापूर्वी ऑफरची वैधता, किमान बिल व अटी थेट व्यवसायाशी खात्री करा.',
}

async function browse(c, m, suggest = false) {
  const { q, e, page, t, L, nav, mod, cards, pager, places, cats, layout, name, href } = c
  const where = ['1'], args = [], add = (cond, arg) => { where.push(cond); args.push(arg) }
  const filterErrors = [], invalidFields = new Set()
  if (m) add('module=?', m)
  if (q.location && /^\d{1,11}$/.test(q.location)) { where.push('(location=? OR location IN (SELECT id FROM locations WHERE parent=?))'); args.push(q.location, q.location) }
  if (q.category && /^\d{1,11}$/.test(q.category)) { where.push('(category=? OR category IN (SELECT id FROM categories WHERE parent=? AND active=1))'); args.push(q.category, q.category) }
  const numLabels = {
    min: ['Minimum price', 'किमान किंमत'],
    max: ['Maximum price', 'कमाल किंमत'],
    beds: ['Minimum bedrooms', 'किमान शयनकक्ष'],
    size: ['Minimum size', 'किमान क्षेत्रफळ'],
  }
  for (const k of ['min', 'max', 'beds', 'size']) {
    if (q[k] !== undefined && String(q[k]).trim() !== '') {
      if (!/^\d{1,11}$/.test(String(q[k]).trim())) {
        invalidFields.add(k)
        filterErrors.push(t(`${numLabels[k][0]} must be a whole number (0 or more).|${numLabels[k][1]} शून्य किंवा त्यापेक्षा जास्त पूर्ण संख्या असावी.`))
      } else {
        add(({ min: 'price>=?', max: 'price<=?', beds: "CAST(json_extract(details,'$.beds') AS INTEGER)>=?", size: "CAST(json_extract(details,'$.size') AS INTEGER)>=?" })[k], +q[k])
      }
    }
  }
  if (!invalidFields.has('min') && !invalidFields.has('max') && q.min && q.max && Number(q.min) > Number(q.max)) {
    invalidFields.add('min'); invalidFields.add('max')
    filterErrors.push(t('Minimum price cannot exceed maximum price.|किमान किंमत कमाल किमतीपेक्षा जास्त असू शकत नाही.'))
  }
  for (const k of ['cuisine', 'qualification', 'terms', 'employment', 'condition', 'furnishing']) {
    if (q[k]) add(`instr(lower(json_extract(details,'$.${k}')),lower(?))`, q[k].slice(0, 75))
  }
  const search = (q.q || '').trim().slice(0, 75)
  for (const term of search.split(/\s+/).filter(Boolean).slice(0, 6)) {
    const hits = Object.keys(modules).filter(k => modules[k].toLowerCase().includes(term.toLowerCase()))
    const expr = ['title', 'body', 'cat', 'catmr', 'area', 'areamr', 'module', ...['titleMr', 'bodyMr', 'products', 'menu', 'catalog', 'cuisine', 'address', 'qualification', 'employer', 'venue'].map(k => `coalesce(json_extract(details,'$.${k}'),'')`)].join("||' '||")
    add(`(instr(lower(${expr}),lower(?)) ${hits.length ? 'OR module IN (' + hits.map(k => `'${k}'`).join(',') + ')' : ''})`, term)
  }
  const sort = q.sort === 'latest' ? 'updated DESC' : { low: 'price IS NULL,price', high: 'price DESC', soon: 'starts' }[q.sort]
  const queryInvalid = filterErrors.length > 0
  if (suggest && queryInvalid) return Response.json([], { status: 400 })
  const [posts, locList, catList, promos, iconCats] = await Promise.all([
    queryInvalid ? Promise.resolve([]) : rows(e, `SELECT * FROM live WHERE ${where.join(' AND ')} ORDER BY ${typeof sort === 'string' ? sort : 'featured DESC,updated DESC'},id LIMIT ? OFFSET ?`, ...args, suggest ? 6 : 13, (page - 1) * 12),
    suggest ? Promise.resolve([]) : places(),
    !suggest && m ? cats(m) : Promise.resolve([]),
    !suggest && ['business', 'food', 'services'].includes(m) && page === 1 && !queryInvalid
      ? rows(e, `SELECT p.* FROM live p JOIN live b ON b.id=p.parent WHERE p.module='ads' AND json_extract(p.details,'$.placement')='Directory' AND b.module=? ORDER BY p.featured DESC,p.updated DESC LIMIT 3`, m)
      : Promise.resolve([]),
    !suggest && m && !q.category && page === 1
      ? rows(e, `SELECT c.id,c.en,c.mr,c.icon FROM categories c LEFT JOIN categories p ON p.id=c.parent WHERE c.module=? AND c.active=1 AND c.icon<>'' AND (c.parent IS NULL OR p.active=1) ORDER BY c.rank,c.id LIMIT 18`, m)
      : Promise.resolve([]),
  ])
  if (suggest) return Response.json(posts.map(p => ({ title: name(p), url: href(p), category: mod(p.module) })))
  if (search && posts.length) await metric(e, 'search', posts[0].module)

  const title = m ? mod(m) : t('Search results|शोधाचे निकाल')
  const tagline = m ? t(MODULE_TAGLINES[m]) : t('Search across every reviewed listing, offer, business, property, job and update in Ambajogai.|अंबाजोगाईतील सर्व मंजूर जाहिराती, ऑफर, व्यवसाय, मालमत्ता, नोकऱ्या आणि बातम्यांमध्ये शोधा.')
  const bannerImg = m ? MODULE_IMAGES[m] : '/city.jpg'

  // Quick 1-tap filter chips tailored per module (OLX / 99acres / Apna style)
  const chipUrl = patch => {
    const qs = cleanParams({ ...q, page: '1', ...patch }).toString()
    return L + '/' + (m || 'search') + (qs ? '?' + qs : '')
  }
  const quickFilterDefs = m === 'property'
    ? [['All|सर्व', { terms: '', beds: '' }], ['Rent|भाडे', { terms: 'Rent' }], ['Sale|विक्री', { terms: 'Sale' }], ['Lease|करार', { terms: 'Lease' }], ['2+ BHK|२+ खोल्या', { beds: '2' }], ['Newest|नवीन', { sort: 'latest' }]]
    : m === 'market'
      ? [['All|सर्व', { condition: '', sort: '' }], ['Used|वापरलेले', { condition: 'Used' }], ['New|नवीन', { condition: 'New' }], ['Price ↑|किंमत ↑', { sort: 'low' }], ['Newest|नवीन', { sort: 'latest' }]]
      : m === 'jobs'
        ? [['All|सर्व', { employment: '', sort: '' }], ['Full time|पूर्णवेळ', { employment: 'Full' }], ['Part time|अर्धवेळ', { employment: 'Part' }], ['Highest pay|जास्त पगार', { sort: 'high' }], ['Newest|नवीन', { sort: 'latest' }]]
        : [['All|सर्व', { sort: '', module: m || '' }], ['Newest|नवीन', { sort: 'latest' }], ['Price ↑|किंमत ↑', { sort: 'low' }], ['Price ↓|किंमत ↓', { sort: 'high' }]]

  const sheetFilterKeys = ['category', 'module', 'location', 'min', 'max', 'beds', 'size', 'terms', 'condition', 'cuisine', 'qualification', 'employment', 'sort'].filter(k => q[k])
  const activeFilterKeys = ['q', ...sheetFilterKeys].filter(k => q[k])
  const quickChipRow = `<div class="chip-rail" role="region" aria-label="${t('Quick filters|जलद गाळणी')}">
    <button class="filter-chip filter-toggle-btn" type="button" data-filter-toggle aria-expanded="false" aria-controls="filter-sheet">
      ${svgIcon('sliders', 14)} ${t('Filters|गाळणी')}${sheetFilterKeys.length ? ` <b class="filter-count">${sheetFilterKeys.length}</b>` : ''}
    </button>
    ${quickFilterDefs.map(([lbl, patch]) => {
      const isActive = Object.entries(patch).every(([k, v]) => (q[k] || '') === v)
      return `<a class="filter-chip${isActive ? ' active' : ''}"${isActive ? ' aria-current="true"' : ''} href="${h(chipUrl(patch))}">${t(lbl)}</a>`
    }).join('')}
  </div>`

  // Localized active filter removable pills
  const sortLabels = { low: 'Price ↑|किंमत ↑', high: 'Price ↓|किंमत ↓', soon: 'By date|तारखेनुसार', latest: 'Newest|नवीन' }
  const labelFor = (k, v) => {
    if (k === 'location') return locList.find(([id]) => String(id) === String(v))?.[1] || v
    if (k === 'category') return catList.find(([id]) => String(id) === String(v))?.[1] || v
    if (k === 'module') return mod(v) || v
    if (k === 'min') return t(`Min ₹${v}|किमान ₹${v}`)
    if (k === 'max') return t(`Max ₹${v}|कमाल ₹${v}`)
    if (k === 'beds') return t(`${v}+ BHK|${v}+ खोल्या`)
    if (k === 'size') return t(`${v}+ sq ft|${v}+ चौ. फूट`)
    if (k === 'sort') return t(sortLabels[v] || v)
    if (['terms', 'condition', 'employment'].includes(k) && TERM_LABELS[v]) return t(TERM_LABELS[v])
    if (k === 'q') return `"${v}"`
    return v
  }
  const activePills = activeFilterKeys.length
    ? `<div class="active-pills">${activeFilterKeys.map(k => {
        const next = { ...q }; delete next[k]; delete next.page
        const qs = cleanParams(next).toString()
        return `<a class="active-pill" href="${h(L + '/' + (m || 'search') + (qs ? '?' + qs : ''))}" aria-label="${h(t('Remove filter|गाळणी काढा') + ': ' + labelFor(k, q[k]))}">${h(labelFor(k, q[k]))} ${svgIcon('close', 12)}</a>`
      }).join('')}${link(L + '/' + (m || 'search'), t('Clear all|सर्व काढा'), 'section-link')}</div>`
    : ''

  const errorBanner = queryInvalid
    ? `<div class="review-notice auth-error" role="alert"><strong>${t('Check your filters:|गाळणी तपासा:')}</strong> ${filterErrors.map(h).join(' ')} ${link(L + '/' + (m || 'search'), t('Reset filters|गाळणी पूर्ववत करा'), 'section-link')}</div>`
    : ''

  // Single canonical `q` preserved as hidden input inside filter sheet (no duplicate search box!)
  const numAttr = k => `min="0" step="1" inputmode="numeric"${invalidFields.has(k) ? ' aria-invalid="true"' : ''}`
  const filters = `<div class="filter-sheet-layer" id="filter-sheet" hidden>
    <button class="drawer-scrim" type="button" data-filter-close aria-label="${t('Close filters|गाळणी बंद करा')}"></button>
    <div class="filter-sheet-panel" role="dialog" aria-modal="true" aria-label="${t('Filter listings|जाहिराती गाळा')}">
      <div class="drawer-heading">
        <strong>${t('Filter & sort listings|गाळणी व क्रमवारी')}</strong>
        <button class="drawer-close" type="button" data-filter-close aria-label="${t('Close filters|गाळणी बंद करा')}">×</button>
      </div>
      <form class="filters" data-filter-form>
        ${search ? hidden('q', search) : ''}
        ${m ? field(t('Category|प्रकार'), list('category', catList, q.category, t('All categories|सर्व प्रकार'))) : field(t('Section|विभाग'), list('module', nav.map(k => [k, mod(k)]), q.module, t('All sections|सर्व विभाग')))}
        ${field(t('Area|परिसर'), list('location', locList, q.location, t('All areas|सर्व परिसर')))}
        ${['market', 'property', 'jobs', 'offers', ''].includes(m) ? ['min', 'max'].map((k, i) => field(t(i ? 'Max ₹|कमाल ₹' : 'Min ₹|किमान ₹'), input(k, q[k], 'number', numAttr(k)))).join('') : ''}
        ${m === 'property' ? field(t('Terms|अट'), list('terms', choices(m, 'terms').map(x => [x.split('|')[0], t(x)]), q.terms, t('All terms|सर्व व्यवहार'))) + field(t('Min bedrooms|किमान शयनकक्ष'), input('beds', q.beds, 'number', numAttr('beds'))) + field(t('Min size (sq ft)|किमान क्षेत्रफळ (चौ. फूट)'), input('size', q.size, 'number', numAttr('size'))) : ''}
        ${m === 'jobs' ? field(t(labels.qualification), input('qualification', q.qualification, 'text', `placeholder="${t('e.g. Graduate, ITI|उदा. पदवीधर, ITI')}"`)) + field(t(labels.employment), input('employment', q.employment, 'text', `placeholder="${t('Full time / Part time|पूर्णवेळ / अर्धवेळ')}"`)) : m === 'food' ? field(t(labels.cuisine), input('cuisine', q.cuisine, 'text', `placeholder="${t('e.g. Maharashtrian, South Indian|उदा. महाराष्ट्रीयन')}"`)) : m === 'market' ? field(t('Condition|स्थिती'), list('condition', choices(m, 'condition').map(x => [x.split('|')[0], t(x)]), q.condition, t('Any condition|सर्व स्थिती'))) : ''}
        ${field(t('Sort|क्रम'), list('sort', [['low', t('Price ↑|किंमत ↑')], ['high', t('Price ↓|किंमत ↓')], ['soon', t('By date|तारखेनुसार')], ['latest', t('Newest|नवीन')]], q.sort, t('Featured|निवडक')))}
        <p class="auth-error filter-inline-err" data-filter-error hidden role="alert"></p>
        <div class="filters-actions">
          ${link(L + '/' + (m || 'search'), t('Clear|काढा'), 'btn btn-ghost btn-sm')}
          ${btn(t('Apply|शोधा'))}
        </div>
      </form>
    </div>
  </div>`

  for (const p of promos) await metric(e, 'impression', p.id)

  const iconNav = iconCats.length
    ? `<div class="category-links">${iconCats.map(x => `<a href="?${h(cleanParams({ ...q, category: x.id, page: 1 }))}"><img loading="lazy" src="/media/${h(x.icon)}/small" alt="">${h(x[c.lang])}</a>`).join('')}</div>`
    : ''

  const banner = `<section class="page-banner compact-banner">
    <img class="page-banner-bg" src="${bannerImg}" alt="" decoding="async">
    <span class="eyebrow">${h(m ? t('Ambajogai Directory|अंबाजोगाई निर्देशिका') : t('Universal Search|सर्वसमावेशक शोध'))}</span>
    <h1>${h(title)}</h1>
    <p>${h(tagline)}</p>
    <div class="page-banner-meta">
      <span class="badge badge-gold">${svgIcon('shield', 12)} ${t('Reviewed before publishing|प्रसिद्धीपूर्वी तपासणी')}</span>
      ${m === 'jobs' ? `<span class="badge badge-warn">${t('No fees · Verify employer|शुल्क नाही · खात्री करा')}</span>` : ''}
      ${m === 'property' ? `<span class="badge badge-warn">${t('Verify title & 7/12|७/१२ व कागदपत्रे तपासा')}</span>` : ''}
      ${m ? link(L + '/post?module=' + m, '＋ ' + t('List here free|येथे मोफत नोंद करा'), 'badge badge-gold') : ''}
    </div>
  </section>`

  const promoBand = promos.length
    ? `<section class="sponsored-band"><div class="sponsored-head"><h2><span class="badge badge-sponsored">${t('Sponsored|प्रायोजित')}</span> ${t('Advertisements|जाहिराती')}</h2></div>${cards(promos)}</section>`
    : ''

  const shownCount = posts.slice(0, 12).length
  const resultsHeader = queryInvalid ? '' : `<div class="results-meta"><span>${shownCount}${posts.length > 12 ? '+' : ''} ${shownCount === 1 && posts.length <= 12 ? t('listing found|जाहिरात आढळली') : t('listings found|जाहिराती आढळल्या')}</span></div>`
  const useCompact = ['market', 'offers'].includes(m)
  const cardOpts = {
    compact: useCompact,
    ...(activeFilterKeys.length ? {
      clearUrl: L + '/' + (m || 'search'),
      emptyTitle: t('No results match your current filters|सध्याच्या गाळणीशी जुळणाऱ्या जाहिराती नाहीत'),
      emptyText: t('Try widening your price range, clearing a filter, or searching another area.|किंमत मर्यादा वाढवा, एखादी गाळणी काढा किंवा दुसरा परिसर तपासा.'),
    } : {}),
  }

  return layout(title, banner + iconNav + quickChipRow + activePills + errorBanner + filters + promoBand + resultsHeader + (queryInvalid ? '' : cards(posts.slice(0, 12), cardOpts) + pager(posts.length > 12)), {
    public: !queryInvalid && !!m && !Object.keys(q).some(k => k !== 'page'),
    image: bannerImg,
    status: queryInvalid ? 400 : 200,
  })
}

async function home(c) {
  const { e, url, L, t, nav, search, mod, layout, cards, mr, name, href, money } = c
  const nowSec = Math.floor(Date.now() / 1000)
  const [sections, latest, freshFeed, popular, trends, siteRows, recentStories] = await Promise.all([
    rows(e, 'SELECT * FROM sections WHERE active=1 ORDER BY rank'),
    rows(e, `SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY module ORDER BY featured DESC,updated DESC) pos FROM live) WHERE pos<=4`),
    rows(e, `SELECT * FROM live WHERE module<>'ads' ORDER BY featured DESC, updated DESC LIMIT 12`),
    rows(e, "SELECT item,sum(n) total FROM metrics WHERE kind='search' AND day>=date('now','-30 days') GROUP BY item ORDER BY total DESC LIMIT 5"),
    rows(e, `SELECT p.*,sum(m.n) hits FROM live p JOIN metrics m ON m.item=p.id AND m.kind='view' WHERE m.day>=date('now','-7 days') GROUP BY p.id ORDER BY hits DESC LIMIT 4`),
    rows(e, "SELECT key,value FROM settings WHERE key IN ('home_announcement_en','home_announcement_mr')"),
    // Use MIN(at) of status='published' in immutable history so toggling featured/verified/edits
    // never falsely revives a post older than 24 hours.
    rows(e, `SELECT p.*, (SELECT min(at) FROM history h WHERE h.post=p.id AND h.status='published') AS publishedAt
      FROM live p
      WHERE (p.module<>'ads' OR json_extract(p.details,'$.placement')='Home')
        AND coalesce((SELECT min(at) FROM history h WHERE h.post=p.id AND h.status='published'), p.updated) >= ?
      ORDER BY publishedAt DESC, p.id DESC
      LIMIT 24`, nowSec - 86400),
  ])
  const siteMap = Object.fromEntries(siteRows.map(x => [x.key, x.value]))
  const announceText = (mr ? siteMap.home_announcement_mr : siteMap.home_announcement_en) || ''
  const announcement = announceText.trim()
    ? `<div class="wrap"><div class="site-announcement" role="status">${svgIcon('spark', 15)}<span>${h(announceText.trim())}</span></div></div>`
    : ''
  const storyModules = ['offers', 'property', 'market', 'events', 'jobs', 'food', 'business']

  const storyLeftLabel = pubAt => {
    const leftSec = Math.max(60, (Number(pubAt) || nowSec) + 86400 - nowSec)
    const hrs = Math.floor(leftSec / 3600)
    if (hrs >= 1) return { short: mr ? `${hrs} तास` : `${hrs}h`, full: mr ? `${hrs} तास बाकी` : `${hrs}h left` }
    const mins = Math.max(1, Math.floor(leftSec / 60))
    return { short: mr ? `${mins} मि` : `${mins}m`, full: mr ? `${mins} मिनिटे बाकी` : `${mins}m left` }
  }
  const storyPayload = recentStories.map(p => {
    const d = JSON.parse(p.details)
    const img = d.images?.[0]
    const vid = d.videos?.[0]
    const pubAt = Number(p.publishedAt || p.updated)
    const left = storyLeftLabel(pubAt)
    return {
      id: p.id,
      title: name(p),
      module: mod(p.module),
      moduleKey: p.module,
      area: mr ? p.areamr : p.area,
      excerpt: ((mr && d.bodyMr) || p.body || '').slice(0, 140),
      price: p.price == null ? '' : money(p.price),
      image: img ? `/media/${img}` : '',
      thumb: img ? `/media/${img}/small` : MODULE_IMAGES[p.module],
      video: vid ? `/media/${vid}` : '',
      contact: d.contact || '',
      whatsapp: d.whatsapp || '',
      href: href(p),
      verified: Boolean(p.verified),
      leftShort: left.short,
      leftFull: left.full,
      postedAgo: relTime(pubAt, mr),
    }
  })

  const intro = t('Everything Local.|आपलं शहर.')
  const city = t('Everything Ambajogai.|आपलं अंबाजोगाई.')
  const origin = e.MODE === 'production' ? 'https://ambajogai.com' : url.origin

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Ambajogai.com',
        url: origin + L,
        potentialAction: {
          '@type': 'SearchAction',
          target: origin + L + '/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        name: 'Ambajogai Connect',
        url: origin,
        logo: origin + '/assets/mark.svg',
      },
    ],
  }

  const quickChips = ['offers', 'food', 'property', 'market', 'jobs', 'services']
  const addStoryBubble = `<a class="ig-story ig-story-add" href="${L}/post" aria-label="${t('Post a new listing story|नवीन स्टोरी / जाहिरात द्या')}">
    <span class="ig-ring ig-ring-add">
      <span class="ig-avatar ig-avatar-add">
        <span class="ig-add-icon" aria-hidden="true">＋</span>
      </span>
      <span class="ig-time-badge ig-badge-add">${t('24h|२४ तास')}</span>
    </span>
    <span class="ig-label">${t('Add post|पोस्ट द्या')}</span>
    <span class="ig-sub">${t('Free · live 24h|मोफत · २४ तास')}</span>
  </a>`

  const liveStoryBubbles = storyPayload.map((st, idx) => `<a class="ig-story" href="${h(st.href)}" data-ig-story="${idx}" data-story-id="${h(st.id)}" aria-label="${h(st.title)} — ${h(st.module)} (${h(st.leftFull)})">
    <span class="ig-ring${st.moduleKey === 'ads' ? ' ig-ring-ad' : ''}">
      <span class="ig-avatar">
        <img src="${h(st.thumb)}" alt="" loading="${idx < 6 ? 'eager' : 'lazy'}" decoding="async" width="72" height="72">
        ${st.video ? '<span class="ig-video-dot" aria-hidden="true">▶</span>' : ''}
      </span>
      <span class="ig-time-badge">${h(st.leftShort)}</span>
    </span>
    <span class="ig-label">${h(st.title)}</span>
    <span class="ig-sub">${h(st.moduleKey === 'ads' ? t('Ad|जाहिरात') : st.module)}</span>
  </a>`).join('')

  const fallbackCategoryBubbles = storyPayload.length ? '' : quickChips.map(k => `<a class="ig-story ig-story-cat" href="${L}/${k}" aria-label="${h(mod(k))}">
    <span class="ig-ring ig-ring-cat">
      <span class="ig-avatar">
        <img src="${MODULE_IMAGES[k]}" alt="" loading="eager" decoding="async" width="72" height="72">
      </span>
    </span>
    <span class="ig-label">${h(mod(k))}</span>
    <span class="ig-sub">${t('Browse|पहा')}</span>
  </a>`).join('')

  const igStoriesSection = `<div class="ig-stories" aria-label="${t('24-hour live stories|२४ तासांच्या थेट स्टोरी')}">
    <div class="ig-stories-head">
      <span class="ig-live-title"><span class="ig-pulse" aria-hidden="true"></span>${t('Live Stories · 24h|थेट स्टोरी · २४ तास')}</span>
      <span class="ig-live-meta">${storyPayload.length
        ? `${storyPayload.length} ${storyPayload.length === 1 ? t('new post active|नवीन पोस्ट सक्रिय') : t('new posts active|नवीन पोस्ट सक्रिय')}`
        : t('No new posts in the last 24h · auto-hides after 24h|गेल्या २४ तासांत नवीन पोस्ट नाही · २४ तासांनी आपोआप लपते')}</span>
    </div>
    <div class="ig-story-rail">
      ${addStoryBubble}
      ${liveStoryBubbles}
      ${fallbackCategoryBubbles}
    </div>
  </div>`

  const igStoryViewer = storyPayload.length
    ? `<div class="ig-viewer" id="ig-story-viewer" hidden role="dialog" aria-modal="true" aria-label="${t('Story viewer|स्टोरी दर्शक')}">
      <button class="ig-nav prev" type="button" data-ig-prev aria-label="${t('Previous story|मागील स्टोरी')}">${svgIcon('chevronL', 26)}</button>
      <div class="ig-frame">
        <div class="ig-progress-row" data-ig-progress></div>
        <div class="ig-frame-head">
          <img class="ig-head-avatar" data-ig-avatar alt="">
          <div class="ig-head-meta">
            <strong data-ig-title></strong>
            <small data-ig-meta></small>
          </div>
          <button class="ig-icon-btn" type="button" data-ig-pause aria-label="${t('Pause or play story|स्टोरी थांबवा किंवा सुरू करा')}" aria-pressed="false">❚❚</button>
          <button class="ig-icon-btn" type="button" data-ig-close aria-label="${t('Close story viewer|स्टोरी दर्शक बंद करा')}">${svgIcon('close', 20)}</button>
        </div>
        <div class="ig-stage" data-ig-stage>
          <img class="ig-stage-img" data-ig-img alt="" hidden>
          <video class="ig-stage-video" data-ig-video playsinline muted controls hidden></video>
          <div class="ig-stage-card" data-ig-fallback hidden></div>
          <button class="ig-tap ig-tap-left" type="button" data-ig-prev aria-label="${t('Previous story|मागील स्टोरी')}"></button>
          <button class="ig-tap ig-tap-right" type="button" data-ig-next aria-label="${t('Next story|पुढील स्टोरी')}"></button>
        </div>
        <div class="ig-frame-foot">
          <div class="ig-caption">
            <span class="badge badge-deal" data-ig-price hidden></span>
            <p data-ig-excerpt></p>
          </div>
          <div class="ig-actions">
            <a class="btn btn-sm" data-ig-link href="#">${t('View listing →|संपूर्ण पहा →')}</a>
            <a class="btn btn-ghost btn-sm" data-ig-call href="#" hidden>${svgIcon('phone', 14)} ${t('Call|फोन')}</a>
            <a class="btn btn-whatsapp btn-sm" data-ig-wa href="#" rel="noopener noreferrer" hidden>WhatsApp</a>
          </div>
        </div>
      </div>
      <button class="ig-nav next" type="button" data-ig-next aria-label="${t('Next story|पुढील स्टोरी')}">${svgIcon('chevronR', 26)}</button>
    </div>
    <script type="application/json" id="ig-story-data">${JSON.stringify(storyPayload).replaceAll('<', '\\u003c')}</script>`
    : ''

  const hero = `<section class="hero" aria-labelledby="hero-title">
    <img class="hero-bg" src="/city.jpg" alt="${t('Ambajogai heritage street at golden hour|सोनेरी प्रकाशातील अंबाजोगाईचा रस्ता')}" fetchpriority="high" decoding="async" width="1600" height="667">
    <div class="wrap">
      <div class="hero-inner">
        <p class="eyebrow">${t('Maharashtra · Beed district|महाराष्ट्र · बीड जिल्हा')}</p>
        <h1 id="hero-title">${intro}<em>${city}</em></h1>
        <p class="hero-lead">${t('Restaurant offers, homes for rent or sale, buy-and-sell deals, local jobs, trusted businesses and civic updates — completely free to browse.|रेस्टॉरंट ऑफर, विक्री व भाड्याची घरे, खरेदी-विक्री, स्थानिक नोकऱ्या, विश्वासार्ह व्यवसाय आणि शहरातील ताज्या घडामोडी — लॉग इन न करता शोधा.')}</p>
      </div>
      ${igStoriesSection}
      <div class="trust-bar hero-trust-bar">
        <span class="trust-item">${svgIcon('eye', 16)} ${t('Browse without sign-in|लॉग इनशिवाय पहा')}</span>
        <span class="trust-item">${svgIcon('shield', 16)} ${t('Reviewed before publishing|प्रसिद्धीपूर्वी तपासणी')}</span>
        <span class="trust-item">${svgIcon('globe', 16)} ${t('English & मराठी|इंग्रजी व मराठी')}</span>
      </div>
    </div>
  </section>`

  const stories = `<section class="section-block compact" aria-label="${t('Popular sections|लोकप्रिय विभाग')}">
    <div class="wrap">
      <div class="section-head">
        <div>
          <h2>${t('Browse Ambajogai|अंबाजोगाई फिरून पहा')}</h2>
          <p>${t('Seven essential gateways into daily offers, homes, classifieds, jobs and local businesses.|ऑफर, घरे, खरेदी-विक्री, नोकऱ्या आणि व्यवसायांसाठी सात प्रमुख मार्ग.')}</p>
        </div>
        ${link(L + '/search', t('Explore all →|सर्व पहा →'), 'section-link')}
      </div>
      <div class="story-rail">${storyModules.map(k => {
        const post = latest.find(p => p.module === k)
        const details = post ? JSON.parse(post.details) : {}
        const image = details.images?.[0]
        const target = post ? `${L}/${k}/${encodeURIComponent(post.slug)}` : `${L}/${k}`
        const photo = image ? `/media/${image}/small` : MODULE_IMAGES[k]
        return `<a class="story" href="${target}" aria-label="${h(mod(k))}${post ? ': ' + h(c.name(post)) : ''}">
          <span class="story-ring">
            <span class="story-circle">
              <img src="${photo}" alt="" loading="lazy" decoding="async" width="560" height="560">
              <span class="story-scrim" aria-hidden="true"></span>
              ${post ? `<span class="story-live">${t('Live|सक्रिय')}</span>` : ''}
              ${details.videos?.length ? '<span class="story-video" aria-hidden="true">▶</span>' : ''}
            </span>
          </span>
          <span class="story-label">${h(mod(k))}<span class="story-sub">${h(post ? c.name(post) : t(STORY_SUBTITLES[k]))}</span></span>
        </a>`
      }).join('')}</div>
    </div>
  </section>`

  // Unified tabbed "Fresh in Ambajogai" feed (OLX / magicpin density — eliminates long sparse 1-card rows!)
  const feedTabs = ['all', 'offers', 'property', 'market', 'jobs', 'food', 'business']
  const freshBlock = freshFeed.length
    ? `<section class="section-block compact" aria-labelledby="fresh-title">
      <div class="wrap">
        <div class="section-head">
          <div>
            <h2 id="fresh-title">${t('Fresh in Ambajogai|अंबाजोगाईतील नवीन नोंदी')}</h2>
            <p>${t('Latest reviewed listings across offers, property, buy & sell, jobs and dining.|ऑफर, मालमत्ता, खरेदी-विक्री, नोकऱ्या आणि खाद्यपदार्थांतील नवीन मंजूर जाहिराती.')}</p>
          </div>
          ${link(L + '/search?sort=latest', t('View all →|सर्व पहा →'), 'section-link')}
        </div>
        <div class="chip-rail feed-tabs" role="tablist" aria-label="${t('Filter latest listings|नवीन जाहिराती गाळा')}">
          ${feedTabs.map((k, i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="filter-chip${i === 0 ? ' active' : ''}" data-feed-tab="${k}">${k === 'all' ? t('All|सर्व') : h(mod(k))}</button>`).join('')}
        </div>
        <div data-fresh-grid>${cards(freshFeed)}</div>
      </div>
    </section>`
    : ''

  // Clearly separated Home Sponsored Ads & Trending row (preserves acceptance test invariant!)
  const homeAds = sections.some(x => x.module === 'ads')
    ? latest.filter(p => p.module === 'ads' && JSON.parse(p.details).placement === 'Home')
    : []
  for (const p of homeAds) await metric(e, 'impression', p.id)

  const adsBlock = homeAds.length
    ? `<section class="section-block compact"><div class="wrap"><div class="sponsored-band"><div class="sponsored-head"><h2><span class="badge badge-sponsored">${t('Sponsored|प्रायोजित')}</span> ${mod('ads')}</h2>${link(L + '/ads', t('View all →|सर्व पहा →'), 'section-link')}</div>${cards(homeAds)}</div></div></section>`
    : ''

  const trendBlock = trends.length || popular.length
    ? `<section class="section-block compact"><div class="wrap">${trends.length ? `<div class="section-head"><h2>${t('Trending this week|या आठवड्यात लोकप्रिय')}</h2></div>${cards(trends)}` : ''}${popular.length ? `<p class="row"><small>${t('Popular searches|लोकप्रिय शोध')}:</small> ${popular.map(x => link(L + '/' + x.item, mod(x.item), 'chip')).join(' ')}</p>` : ''}</div></section>`
    : ''

  const secondary = nav.filter(k => !storyModules.includes(k))
  const moreCats = `<section class="section-block section-tinted compact">
    <div class="wrap">
      <div class="section-head">
        <div>
          <h2>${t('More to explore|आणखी शोधा')}</h2>
          <p>${t('Services, city news, education, healthcare, travel, community and labelled advertisements.|सेवा, बातम्या, शिक्षण, आरोग्य, प्रवास, समुदाय आणि नमूद जाहिराती.')}</p>
        </div>
      </div>
      <div class="tiles">${secondary.map(k => `<a href="${L}/${k}"><b>${svgIcon(k, 21)}</b><span class="tile-meta"><strong>${h(mod(k))}</strong><small>${t('Browse section →|विभाग पहा →')}</small></span></a>`).join('')}</div>
    </div>
  </section>`

  const pillars = `<section class="section-block">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">${t('City ecosystem|शहराचे डिजिटल व्यासपीठ')}</span>
          <h2>${t('Built for real local transactions|खऱ्या स्थानिक व्यवहारांसाठी तयार')}</h2>
          <p>${t('Whether you are discovering a dining deal, searching for a home, buying locally, or growing your business — every flow is structured for clarity and direct trust.|रेस्टॉरंट ऑफर, घराचा शोध, खरेदी-विक्री किंवा व्यवसाय वाढ — प्रत्येक व्यवहार पारदर्शक आणि थेट संपर्कासाठी रचलेला.')}</p>
        </div>
      </div>
      <div class="pillars">
        <article class="pillar">
          <div class="pillar-top"><span class="pillar-icon">${svgIcon('food', 22)}</span><span class="pillar-tag">${t('Menus & Deals|मेनू व ऑफर')}</span></div>
          <h3>${t('Food & Restaurant Offers|खाद्य व रेस्टॉरंट ऑफर')}</h3>
          <p>${t('Explore local menus with prices, opening hours and dated offers that expire automatically when finished.|किमतींसह मेनू, उघडण्याच्या वेळा आणि मुदत संपल्यावर आपोआप बंद होणाऱ्या ऑफर पहा.')}</p>
          ${link(L + '/offers', t('Browse offers →|ऑफर पहा →'), 'section-link')}
        </article>
        <article class="pillar">
          <div class="pillar-top"><span class="pillar-icon">${svgIcon('property', 22)}</span><span class="pillar-tag">${t('Sale · Rent · Lease|विक्री · भाडे')}</span></div>
          <h3>${t('Real Estate & Property|मालमत्ता व घरे')}</h3>
          <p>${t('Filter homes, flats, shops and plots by locality, size, bedrooms and budget — with clear verification reminders.|परिसर, क्षेत्रफळ, खोल्या आणि बजेटनुसार घरे, दुकाने व भूखंड शोधा.')}</p>
          ${link(L + '/property', t('Explore property →|मालमत्ता पहा →'), 'section-link')}
        </article>
        <article class="pillar">
          <div class="pillar-top"><span class="pillar-icon">${svgIcon('market', 22)}</span><span class="pillar-tag">${t('Buy & Sell|खरेदी-विक्री')}</span></div>
          <h3>${t('Local Marketplace|स्थानिक बाजार')}</h3>
          <p>${t('List electronics, vehicles, furniture and everyday goods directly with Ambajogai residents. Mark sold in one tap.|इलेक्ट्रॉनिक्स, वाहने, फर्निचर आणि इतर वस्तू थेट स्थानिक रहिवाशांशी व्यवहार करा.')}</p>
          ${link(L + '/market', t('Visit market →|बाजार पहा →'), 'section-link')}
        </article>
        <article class="pillar">
          <div class="pillar-top"><span class="pillar-icon">${svgIcon('business', 22)}</span><span class="pillar-tag">${t('Directory & Jobs|निर्देशिका व नोकऱ्या')}</span></div>
          <h3>${t('Businesses, Services & Jobs|व्यवसाय, सेवा व नोकऱ्या')}</h3>
          <p>${t('Discover verified local business profiles, products, home services and employer job postings in one place.|पडताळलेले व्यवसाय, उत्पादने, घरगुती सेवा आणि स्थानिक नोकऱ्या एकाच ठिकाणी.')}</p>
          ${link(L + '/business', t('View directory →|निर्देशिका पहा →'), 'section-link')}
        </article>
      </div>
    </div>
  </section>`

  const howItWorks = `<section class="section-block section-tinted">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">${t('Simple user flow|सोपी प्रक्रिया')}</span>
          <h2>${t('How Ambajogai.com works|अंबाजोगाई डॉट कॉम कसे चालते')}</h2>
        </div>
      </div>
      <div class="steps">
        <div class="step-card">
          <span class="step-num">1</span>
          <h3>${t('Discover freely without sign-in|लॉग इन न करता शोधा')}</h3>
          <p>${t('Search across all 14 city categories in English or Marathi. Filter by area, price, type and date — zero account required to browse.|इंग्रजी किंवा मराठीत १४ विभागांत परिसर, किंमत, प्रकार आणि तारखेनुसार शोधा.')}</p>
        </div>
        <div class="step-card">
          <span class="step-num">2</span>
          <h3>${t('Verify directly & deal safely|थेट खात्री करा व सुरक्षित व्यवहार करा')}</h3>
          <p>${t('Call or WhatsApp using public contact details deliberately shared for the listing. Every offer expires automatically and deals happen directly.|जाहिरातीतील सार्वजनिक क्रमांकावर थेट संपर्क साधा. व्यवहार तुमच्यात थेट व पारदर्शक राहतो.')}</p>
        </div>
        <div class="step-card">
          <span class="step-num">3</span>
          <h3>${t('Post free with staff review|मोफत नोंद करा व तपासणी मिळवा')}</h3>
          <p>${t('Sign in with your mobile OTP to post goods, property, jobs, events or a business profile. Every edit stays private until reviewed.|मोबाइल ओटीपीने लॉग इन करून मोफत जाहिरात द्या. प्रत्येक बदल मंजुरीनंतरच सार्वजनिक होतो.')}</p>
        </div>
      </div>
    </div>
  </section>`

  const trustCharter = `<section class="section-block">
    <div class="wrap">
      <div class="charter">
        <div>
          <span class="eyebrow">${t('Why residents trust us|विश्वासार्हतेची हमी')}</span>
          <h2>${t('Built for trust, not clutter.|गोंधळाऐवजी विश्वासासाठी बांधले.')}</h2>
          <p>${t('Ambajogai.com never invents reviews, hides sponsorships or takes a cut from your deals. Your sign-in number stays private, and moderation keeps public listings clean and accountable.|आम्ही बनावट रिव्ह्यू तयार करत नाही, जाहिराती लपवत नाही किंवा व्यवहारावर कमिशन घेत नाही. तुमचा लॉग इन क्रमांक नेहमी खाजगी राहतो.')}</p>
          <div class="row">
            ${link(L + '/guidelines', t('Read guidelines|मार्गदर्शक तत्त्वे वाचा'), 'btn btn-gold-outline btn-sm')}
            ${link(L + '/disclaimer', t('Safety disclaimer|सुरक्षा सूचना'), 'btn btn-ghost btn-sm')}
          </div>
        </div>
        <ul class="charter-list">
          <li>${svgIcon('shield', 18)}<span>${t('Every listing and photo is reviewed before going public — edits return to review.|प्रत्येक जाहिरात आणि फोटो प्रसिद्धीपूर्वी तपासला जातो.')}</span></li>
          <li>${svgIcon('lock', 18)}<span>${t('Private mobile numbers used for OTP sign-in are never published or sold.|ओटीपीसाठी वापरलेला मोबाइल क्रमांक कधीही सार्वजनिक केला जात नाही.')}</span></li>
          <li>${svgIcon('check', 18)}<span>${t('Verified badges appear only after an independent staff verification decision.|पडताळणी चिन्ह केवळ स्वतंत्र तपासणीनंतरच दाखवले जाते.')}</span></li>
          <li>${svgIcon('flag', 18)}<span>${t('Clear Sponsored labels on ads, automatic offer expiry and one-click reporting.|जाहिरातींवर स्पष्ट प्रायोजित लेबल, ऑफरची आपोआप मुदत आणि त्वरित तक्रार.')}</span></li>
        </ul>
      </div>
    </div>
  </section>`

  const ctaBand = `<section class="section-block compact">
    <div class="wrap">
      <div class="cta-band">
        <div>
          <h2>${t('Have something to share with Ambajogai?|अंबाजोगाईसोबत काही शेअर करायचे आहे का?')}</h2>
          <p>${t('Free initial release for residents and local businesses. List a home, item, job opening, event, restaurant menu or current offer.|रहिवासी आणि स्थानिक व्यवसायांसाठी मोफत नोंदणी — घर, वस्तू, नोकरी, कार्यक्रम, मेनू किंवा ऑफर पोस्ट करा.')}</p>
        </div>
        <div class="cta-band-actions">
          ${link(L + '/post?module=business', t('List a business|व्यवसाय नोंदवा'), 'btn btn-gold-outline')}
          ${link(L + '/post', '＋ ' + t('Post a listing|जाहिरात द्या'), 'btn')}
        </div>
      </div>
    </div>
  </section>`

  return layout(intro + ' ' + city, announcement + hero + stories + freshBlock + adsBlock + trendBlock + moreCats + pillars + howItWorks + trustCharter + ctaBand + igStoryViewer, {
    public: true,
    home: true,
    image: '/city.jpg',
    json: homeJsonLd,
  })
}

async function detail(c, m, slug, recordView = true) {
  const { e, u, t, L, mr, url, mod, cards, layout, name, href, money } = c
  const p = await one(e, 'SELECT * FROM live WHERE module=? AND slug=?', m, slug)
  assert(p, 404)
  if (recordView) { await metric(e, 'view', p.id); if (m === 'ads') await metric(e, 'click', p.id) }
  const d = JSON.parse(p.details)
  const title = name(p)
  const body = (mr && d.bodyMr) || p.body
  const [related, parent, saved, ownerRow, ownerCountRow] = await Promise.all([
    rows(e, 'SELECT * FROM live WHERE id<>? AND (parent=? OR module=?) ORDER BY (parent=?) DESC,updated DESC LIMIT 4', p.id, p.id, m, p.id),
    p.parent ? one(e, 'SELECT * FROM live WHERE id=?', p.parent) : Promise.resolve(null),
    u ? one(e, 'SELECT 1 FROM saved WHERE uid=? AND post=?', u.id, p.id) : Promise.resolve(null),
    one(e, 'SELECT created,auth_method FROM users WHERE id=?', p.owner),
    one(e, 'SELECT count(*) n FROM live WHERE owner=?', p.owner),
  ])
  const memberSince = ownerRow?.created ? new Date(ownerRow.created * 1000).toLocaleDateString(mr ? 'mr-IN' : 'en-IN', { month: 'short', year: 'numeric' }) : ''
  const liveCount = ownerCountRow?.n || 1
  const verifiedAccountLabel = ownerRow?.auth_method === 'google'
    ? t('Google verified account|Google तपासलेले खाते')
    : ownerRow?.auth_method === 'email'
      ? t('Email verified account|ईमेल तपासलेले खाते')
      : t('Mobile OTP verified account|मोबाइल OTP तपासलेले खाते')

  const imgList = d.images || []
  const videoList = d.videos || []
  const galleryItems = [
    ...imgList.map((id, i) => `<button type="button" class="gallery-thumb-btn" data-lightbox-src="/media/${id}" data-lightbox-index="${i}" aria-label="${t('Open photo|फोटो मोठा करा')} ${i + 1} / ${imgList.length}"><img loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" src="/media/${id}" srcset="/media/${id}/small 420w, /media/${id} 1200w" alt="${h(title)}"></button>`),
    ...videoList.map(id => `<video controls playsinline preload="metadata" src="/media/${id}" aria-label="${h(title)}"></video>`),
  ]
  const gallery = galleryItems.length
    ? `<div class="gallery-wrap"><div class="gallery" data-gallery>${galleryItems.join('')}</div>${imgList.length > 0 ? `<div class="gallery-meta"><span class="badge badge-module">${svgIcon('expand', 12)} <span data-gallery-count>1 / ${imgList.length}</span> · ${t('Tap to zoom|झूम करण्यासाठी क्लिक करा')}</span></div>` : ''}</div>`
    : ''

  const values = {
    ...d,
    starts: p.starts ? dateValue(p.starts).replace('T', ' ') + ' IST' : '',
    ends: p.ends ? dateValue(p.ends).replace('T', ' ') + ' IST' : '',
  }
  const factRows = Object.entries(values)
    .filter(([k, v]) => v && labels[k] && !['ownerName', 'contact', 'whatsapp', 'titleMr', 'bodyMr', 'seo', 'description'].includes(k))
    .map(([k, v]) => `<div class="fact-item"><dt>${t(labels[k])}</dt><dd>${links.includes(k) ? link(v, t(labels[k])) : h(t(choices(m, k)?.find(x => x.split('|')[0] === v)) || v)}</dd></div>`)
    .join('')

  const path = url.origin + href(p)
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [mod(m), title].map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: n,
      item: i ? path : url.origin + L + '/' + m,
    })),
  }
  const type = ({ business: 'LocalBusiness', food: 'Restaurant', services: 'LocalBusiness', news: 'Article', events: 'Event' })[m]
  const entity = type ? {
    '@type': type,
    name: title,
    description: body,
    url: path,
    ...(imgList.length ? { image: imgList.map(id => url.origin + '/media/' + id) } : {}),
    ...(profiles.includes(m) ? { address: { '@type': 'PostalAddress', streetAddress: d.address, addressLocality: mr ? p.areamr : p.area, addressCountry: 'IN' }, telephone: '+91' + d.contact } : {}),
    ...(m === 'food' ? { servesCuisine: d.cuisine } : {}),
    ...(m === 'news' ? { headline: title, author: { '@type': 'Person', name: d.author }, dateModified: new Date(p.updated * 1000).toISOString(), inLanguage: mr ? 'mr' : 'en' } : {}),
    ...(m === 'events' ? { startDate: new Date(p.starts * 1000).toISOString(), endDate: new Date(p.ends * 1000).toISOString(), location: { '@type': 'Place', name: d.venue, address: mr ? p.areamr : p.area }, organizer: { '@type': 'Organization', name: d.organizer } } : {}),
  } : null
  const json = { '@context': 'https://schema.org', '@graph': entity ? [breadcrumbs, entity] : [breadcrumbs] }

  const safetyNote = SAFETY_TIPS[m] || 'Deal directly and verify details independently before paying. Ambajogai.com does not process payments.|पैसे देण्यापूर्वी तपशिलाची स्वतः खात्री करा. अंबाजोगाई डॉट कॉम पेमेंट हाताळत नाही.'
  const isAd = m === 'ads'
  const postedLabel = relTime(p.updated, mr)

  const mainContent = `<article class="detail-main">
    <div class="detail-kicker">
      ${link(L + '/' + m, mod(m))}
      <span aria-hidden="true">·</span>
      <span>${h(mr ? p.areamr : p.area)}</span>
      <span aria-hidden="true">·</span>
      <span>${h(mr ? p.catmr : p.cat)}</span>
      ${postedLabel ? `<span aria-hidden="true">·</span><span>${h(postedLabel)}</span>` : ''}
    </div>
    <h1>${h(title)}</h1>
    <div class="detail-badges">
      <span class="badge ${isAd ? 'badge-sponsored' : m === 'offers' ? 'badge-deal' : 'badge-gold'}">${isAd ? t('Sponsored · Advertisement|प्रायोजित · जाहिरात') : h(mod(m))}</span>
      ${p.verified ? `<span class="badge badge-verified">${svgIcon('check', 13)} ${t('Business checked by staff|व्यवसायाची स्वतंत्र पडताळणी झाली')}</span>` : ''}
      ${d.seller && m === 'property' ? `<span class="badge">${h(d.seller)}</span>` : ''}
      ${m === 'jobs' ? `<span class="badge badge-warn">${t('No advance fees|आगाऊ शुल्क नाही')}</span>` : ''}
      ${m === 'news' ? `<span class="badge">${svgIcon('clock', 12)} ${t('Published|प्रकाशित')} · ${dateValue(p.updated).replace('T', ' ')} IST</span>` : ''}
      ${p.ends ? `<span class="badge badge-warn">${svgIcon('clock', 12)} ${h((p.ends - Math.floor(Date.now() / 1000)) <= 14 * 86400 ? `${endsIn(p.ends, mr)} · ${dateValue(p.ends).replace('T', ' ')} IST` : `${t('Valid until|मुदत')} ${dateValue(p.ends).replace('T', ' ')} IST`)}</span>` : ''}
    </div>
    ${parent ? `<a class="detail-parent-link" href="${href(parent)}">${svgIcon('business', 16)} ${t('Listed by|व्यवसाय')}: ${h(name(parent))} →</a>` : ''}
    ${gallery}
    ${p.price == null ? '' : `<div class="price-banner"><strong>${m === 'jobs' && d.salaryMax ? money(p.price) + ' – ' + money(d.salaryMax) : money(p.price)}</strong>${m === 'jobs' ? `<span class="badge">${t('per month|प्रति महिना')}</span>` : d.terms ? `<span class="badge badge-gold">${h(t(choices(m, 'terms')?.find(x => x.split('|')[0] === d.terms)) || d.terms)}</span>` : ''}</div>`}
    <p class="copy">${h(body)}</p>
    ${factRows ? `<dl class="facts">${factRows}</dl>` : ''}
    ${catalogView(c, d.catalog)}
    <div class="safety-box">
      <h4>${svgIcon('alert', 17)} ${t('Before you transact · Safety tip|व्यवहार करण्यापूर्वी · सुरक्षा सूचना')}</h4>
      <p>${t(safetyNote)}</p>
    </div>
  </article>`

  const rail = `<aside class="detail-rail" aria-label="${t('Actions and contact|संपर्क आणि पर्याय')}">
    <div class="rail-card featured-rail">
      <h2>${t('Contact & respond|संपर्क साधा')}</h2>
      <p>${d.contact ? t('Public contact deliberately shared for this listing.|या जाहिरातीसाठी दिलेली सार्वजनिक संपर्क माहिती.') : t('Use the links below to share, save or report this listing.|ही जाहिरात शेअर, जतन किंवा तक्रार करण्यासाठी खालील पर्याय वापरा.')}</p>
      <div class="rail-actions">
        ${d.contact ? `<a class="btn btn-block" href="${h('tel:+91' + d.contact)}">${svgIcon('phone', 17)} +91 ${h(d.contact)}</a>` : ''}
        ${d.whatsapp ? `<a class="btn btn-whatsapp btn-block" href="${h('https://wa.me/91' + d.whatsapp)}" rel="noopener noreferrer">WhatsApp</a>` : ''}
        ${d.maps ? `<a class="btn btn-ghost btn-block btn-sm" href="${h(d.maps)}" rel="noopener noreferrer" target="_blank">${svgIcon('map', 15)} ${t('Directions on Map|नकाशावर दिशा')}</a>` : ''}
        <a class="btn btn-gold-outline btn-block" href="${h('https://wa.me/?text=' + encodeURIComponent(title + ' ' + path))}" rel="noopener noreferrer">${t('Share|शेअर करा')} (WhatsApp)</a>
        <button class="btn btn-ghost btn-block btn-sm" type="button" data-share-url="${h(path)}" data-share-title="${h(title)}">${svgIcon('share', 15)} ${t('Copy link|लिंक कॉपी करा')}</button>
      </div>
      <div class="rail-secondary">
        ${u ? form(L + '/save', hidden('id', p.id) + btn(t(saved ? 'Unsave|काढा' : 'Save|जतन करा'), '', '', 'btn btn-ghost btn-sm btn-block')) : `<button class="btn btn-ghost btn-sm" type="button" data-save-card="${h(p.id)}" data-save-title="${h(title)}">${svgIcon('heart', 14)} ${t('Save|जतन करा')}</button>`}
        ${link(L + '/report?id=' + p.id, t('Report|तक्रार'), 'btn btn-ghost btn-sm')}
      </div>
    </div>
    <div class="rail-card credibility-card">
      <h3>${t('Listing trust profile|विश्वासार्हता माहिती')}</h3>
      <ul class="cred-list">
        <li>${svgIcon('check', 15)}<span>${verifiedAccountLabel}</span></li>
        ${memberSince ? `<li>${svgIcon('user', 15)}<span>${t('Member since|सदस्यत्वाची सुरुवात')} <strong>${h(memberSince)}</strong></span></li>` : ''}
        <li>${svgIcon('shield', 15)}<span>${liveCount} ${t('live reviewed listings|सक्रिय तपासलेल्या जाहिराती')}</span></li>
        ${p.verified ? `<li class="cred-verified">${svgIcon('check', 15)}<span>${t('Staff-verified business profile|कर्मचाऱ्यांनी पडताळलेला व्यवसाय')}</span></li>` : ''}
      </ul>
      <p class="cred-note">${t('Reviewed by moderation staff prior to publication. Private sign-in numbers are never displayed.|प्रसिद्धीपूर्वी नियंत्रक तपासतात. खाजगी लॉग इन क्रमांक कधीही दाखवले जात नाहीत.')}</p>
    </div>
  </aside>`

  // Lightbox overlay markup (enhanced cleanly by client.js — zero inline JS!)
  const lightbox = imgList.length
    ? `<div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="${t('Photo viewer|फोटो दर्शक')}">
      <button class="lightbox-close" type="button" data-lb-close aria-label="${t('Close|बंद करा')}">${svgIcon('close', 22)}</button>
      <button class="lightbox-nav prev" type="button" data-lb-prev aria-label="${t('Previous photo|मागील फोटो')}">${svgIcon('chevronL', 26)}</button>
      <figure class="lightbox-stage"><img id="lightbox-img" alt="${h(title)}"><figcaption id="lightbox-caption"></figcaption></figure>
      <button class="lightbox-nav next" type="button" data-lb-next aria-label="${t('Next photo|पुढील फोटो')}">${svgIcon('chevronR', 26)}</button>
    </div>`
    : ''

  // Sticky mobile thumb-zone Call / WhatsApp / Save action bar (OLX / Justdial / Apna conversion UX!)
  const stickyBar = `<div class="mobile-detail-bar" role="region" aria-label="${t('Quick contact|झटपट संपर्क')}">
    ${d.contact ? `<a class="btn btn-sm" href="${h('tel:+91' + d.contact)}">${svgIcon('phone', 16)} ${t('Call|फोन')}</a>` : ''}
    ${d.whatsapp ? `<a class="btn btn-whatsapp btn-sm" href="${h('https://wa.me/91' + d.whatsapp)}" rel="noopener noreferrer">WhatsApp</a>` : `<button class="btn btn-gold-outline btn-sm" type="button" data-share-url="${h(path)}" data-share-title="${h(title)}">${svgIcon('share', 16)} ${t('Share|शेअर')}</button>`}
    <button class="detail-bar-save" type="button" data-save-card="${h(p.id)}" data-save-title="${h(title)}" aria-label="${t('Save listing|जतन करा')}">${svgIcon('heart', 19)}</button>
  </div>`

  const relatedSection = related.length
    ? `<section class="section-block compact"><div class="section-head"><h2>${t('Related listings|संबंधित जाहिराती')}</h2>${link(L + '/' + m, t('View all →|सर्व पहा →'), 'section-link')}</div>${cards(related)}</section>`
    : ''

  return layout(!mr && d.seo || title, `<div class="detail-layout">${mainContent}${rail}</div>${relatedSection}${lightbox}`, {
    public: true,
    detail: true,
    stickyBar,
    ogType: m === 'news' ? 'article' : 'website',
    json,
    desc: (!mr && d.description) || body.slice(0, 155),
    image: imgList.length ? '/media/' + imgList[0] : MODULE_IMAGES[m],
  })
}

export { home, browse, detail, metric }
