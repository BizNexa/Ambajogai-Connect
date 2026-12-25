import { rows } from './auth.js'
import { modules, dateValue, catalogKinds } from './domain.js'

const h = v => String(v ?? '').replace(/[<>&"']/g, x => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[x]))
const input = (key, value = '', type = 'text', extra = '') => `<input name="${key}" type="${type}" value="${h(value)}" ${extra}>`
const hidden = (k, v) => input(k, v, 'hidden')
const opt = (k, v, cur) => `<option value="${h(k)}" ${String(cur) === String(k) ? 'selected' : ''}>${h(v)}</option>`
const list = (k, items, current, empty = '', required = false) => `<select name="${k}" ${required ? 'required' : ''}>${opt('', empty, current)}${items.map(([value, label]) => opt(value, label, current)).join('')}</select>`
const btn = (caption, k = '', v = '', cls = '') => `<button ${cls ? `class="${cls}" ` : ''}${k ? `name="${k}" value="${h(v)}"` : ''}>${h(caption)}</button>`
const field = (label, control) => `<label>${h(label)}${control}</label>`
const form = (action, body, extra = '') => `<form method="post" action="${action}" ${extra}>${body}</form>`
const link = (url, caption, cl = '') => `<a href="${h(url)}"${cl ? ` class="${cl}"` : ''}>${h(caption)}</a>`
const optionPairs = arr => arr.map(x => [x, x])

const ICON_PATHS = {
  business: 'M3 10l2-7h14l2 7M4 12v9h16v-9M2 10q2 5 5 0 3 5 5 0 3 5 5 0 3 5 5 0M9 21v-5h6v5',
  food: 'M3 3v6q0 3 4 3t4-3V3M7 3v18M20 3q-5 3-5 11h5M20 3v18',
  market: 'M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3',
  property: 'M2 11l10-8 10 8M5 9v12h5v-7h4v7h5V9',
  jobs: 'M3 7h18v14H3zM8 7V3h8v4M3 12q9 5 18 0M12 13v4',
  services: 'M14 3a6 6 0 0 0-6 8L2 17l5 5 6-6a6 6 0 0 0 8-7l-4 4-5-5 4-4z',
  news: 'M7 3h14v15q0 3-3 3H5q-3 0-3-3V8h5M7 3v15q0 3-2 3M11 7h6v4h-6zM11 15h6',
  events: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1',
  education: 'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v8',
  healthcare: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  travel: 'M5 4q7-3 14 0l2 12v3H3v-3zM5 6h14M4 13h16M6 16h1m10 0h1M6 19v2m12-2v2',
  community: 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2q0-5 7-5t7 5v2M17 4q6 4 0 8M19 15q3 1 3 6',
  offers: 'M2 12L12 2h9v9L11 22zM15 7h1',
  ads: 'M3 9v6h5l12 5V4L8 9zM8 9v6M6 15l2 6h3l-2-6',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zm5-1.5L21 21',
  shield: 'M12 2l8 4v6c0 5-3.4 9.5-8 10-4.6-.5-8-5-8-10V6l8-4zm-3 10l2 2 4-4',
  check: 'M5 12l5 5L20 7',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  flag: 'M5 21V4h11l-2 4 2 4H5',
  share: 'M4 12v8h16v-8M12 3v12M8 7l4-4 4 4',
  phone: 'M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1l-2.22 2.2z',
  alert: 'M12 3L2 20h20L12 3zm0 6v5m0 3h.01',
  spark: 'M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5v5l3 3',
  pin: 'M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  heart: 'M12 20.5s-7.5-4.7-9.2-9A5.2 5.2 0 0 1 12 6.8a5.2 5.2 0 0 1 9.2 4.7c-1.7 4.3-9.2 9-9.2 9z',
  sliders: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  sun: 'M12 4V2m0 20v-2M4.9 4.9L3.5 3.5m17 17l-1.4-1.4M4 12H2m20 0h-2M4.9 19.1l-1.4 1.4M20.5 3.5l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  moon: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a7 7 0 1 0 11 11z',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6zm6-2v14m6-12v14',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9v-1a6 6 0 0 1 12 0v1',
  close: 'M6 6l12 12M18 6L6 18',
  chevronL: 'M15 6l-6 6 6 6',
  chevronR: 'M9 6l6 6-6 6',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
}

const MODULE_IMAGES = {
  business: '/assets/gold-business.jpg',
  food: '/assets/gold-offers.jpg',
  market: '/assets/gold-market.jpg',
  property: '/assets/gold-properties.jpg',
  jobs: '/assets/gold-jobs.jpg',
  services: '/assets/gold-business.jpg',
  news: '/assets/gold-news.jpg',
  events: '/assets/gold-events.jpg',
  education: '/assets/gold-jobs.jpg',
  healthcare: '/assets/gold-business.jpg',
  travel: '/city.jpg',
  community: '/assets/gold-events.jpg',
  offers: '/assets/gold-deals.jpg',
  ads: '/assets/gold-deals.jpg',
}

const svgIcon = (name, size = 20, cls = '') =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><path d="${ICON_PATHS[name] || ICON_PATHS.spark}"/></svg>`

const relTime = (unix, mr) => {
  if (!unix) return ''
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - Number(unix))
  if (diff < 3600) return mr ? 'आत्ताच' : 'Just now'
  if (diff < 86400) return mr ? 'आज' : 'Today'
  const days = Math.floor(diff / 86400)
  if (days === 1) return mr ? 'काल' : 'Yesterday'
  if (days < 30) return mr ? `${days} दिवसांपूर्वी` : `${days}d ago`
  return dateValue(unix).slice(0, 10)
}

const endsIn = (unix, mr) => {
  if (!unix) return ''
  const diff = Number(unix) - Math.floor(Date.now() / 1000)
  if (diff <= 0) return mr ? 'मुदत संपली' : 'Ended'
  const days = Math.ceil(diff / 86400)
  if (days <= 1) return mr ? 'आज शेवट' : 'Ends today'
  if (days <= 14) return mr ? `${days} दिवसांत संपते` : `${days}d left`
  return (mr ? 'मुदत: ' : 'Ends ') + dateValue(unix).slice(0, 10)
}

const fmtShortMoney = (n, mr = false) => {
  const num = Number(n)
  if (Number.isNaN(num)) return ''
  if (num >= 10000000) return '₹' + (num / 10000000).toFixed(num % 10000000 === 0 ? 0 : 2) + (mr ? ' कोटी' : ' Cr')
  if (num >= 100000) return '₹' + (num / 100000).toFixed(num % 100000 === 0 ? 0 : 2) + (mr ? ' लाख' : ' L')
  return '₹' + num.toLocaleString('en-IN')
}
const cleanParams = obj => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(obj || {})) {
    if (v !== undefined && v !== null && String(v).trim() !== '' && !(k === 'page' && String(v) === '1')) p.set(k, String(v))
  }
  return p
}

function catalogView(c, items = []) {
  if (!Array.isArray(items) || !items.length) return ''
  const { t, mr, money } = c
  return `<section aria-label="${t('Products and services|उत्पादने आणि सेवा')}" class="catalog"><h2>${t('Products and services|उत्पादने आणि सेवा')}</h2><div class="catalog-grid">${items.map(x => `<article class="catalog-card"><small>${t(catalogKinds[x.kind])}</small><h3>${h(mr && x.nameMr || x.name)}</h3>${x.price == null ? '' : `<strong>${money(x.price)}</strong>`}${x.description || x.descriptionMr ? `<p>${h(mr && x.descriptionMr || x.description)}</p>` : ''}</article>`).join('')}</div></section>`
}

const stages = {
  pending: 'Pending|प्रलंबित',
  draft: 'Draft|मसुदा',
  review: 'Under review|तपासणी',
  approved: 'Approved|मंजूर',
  published: 'Published|प्रकाशित',
  rejected: 'Rejected|नामंजूर',
  changes: 'Changes requested|बदल आवश्यक',
  withdrawn: 'Withdrawn|मागे घेतले',
  inactive: 'Inactive|निष्क्रिय',
  expired: 'Expired|मुदत संपली',
  sold: 'Sold|विकले',
  suspended: 'Suspended|निलंबित',
}

const stageBadgeClass = s => ({
  published: 'badge-verified',
  approved: 'badge-verified',
  pending: 'badge-pending',
  review: 'badge-pending',
  changes: 'badge-warn',
  rejected: 'badge-danger',
  suspended: 'badge-danger',
}[s] || '')

const actions = {
  review: 'Start review|तपासणी सुरू करा',
  approved: 'Approve|मंजूर करा',
  published: 'Publish|प्रकाशित करा',
  changes: 'Request changes|बदल सुचवा',
  rejected: 'Reject|नाकारा',
  withdrawn: 'Withdraw|मागे घ्या',
  inactive: 'Deactivate|निष्क्रिय करा',
  sold: 'Mark sold|विकले',
  suspended: 'Suspend|निलंबित करा',
  pending: 'Reopen|पुन्हा उघडा',
}

const TERM_LABELS = {
  Sale: 'Sale|विक्री', Rent: 'Rent|भाडे', Lease: 'Lease|करार',
  Fixed: 'Fixed|ठरलेली', Negotiable: 'Negotiable|बोलणी',
  New: 'New|नवीन', Used: 'Used|वापरलेले', Refurbished: 'Refurbished|दुरुस्त',
  'Full time': 'Full time|पूर्णवेळ', Full: 'Full time|पूर्णवेळ',
  'Part time': 'Part time|अर्धवेळ', Part: 'Part time|अर्धवेळ',
}
const UNIT_LABELS = {
  'sq ft': 'sq ft|चौ. फूट',
  'sq m': 'sq m|चौ. मीटर',
  acre: 'acre|एकर',
}

function cardSpecs(p, d, mr, t, money) {
  const pills = []
  if (p.module === 'property') {
    if (d.terms) pills.push(t(TERM_LABELS[d.terms] || d.terms))
    if (d.beds) pills.push(mr ? `${d.beds} खोल्या` : `${d.beds} BHK`)
    if (d.size) pills.push(`${d.size} ${t(UNIT_LABELS[d.unit] || d.unit || 'sq ft|चौ. फूट')}`)
    if (d.seller) pills.push(d.seller)
  } else if (p.module === 'market') {
    if (d.condition) pills.push(t(TERM_LABELS[d.condition] || d.condition))
    if (d.terms) pills.push(t(TERM_LABELS[d.terms] || d.terms))
  } else if (p.module === 'jobs') {
    if (d.employment) pills.push(t(TERM_LABELS[d.employment] || d.employment))
    if (d.qualification) pills.push(d.qualification)
    pills.push(t('No fees|शुल्क नाही'))
  } else if (p.module === 'food') {
    if (d.cuisine) pills.push(d.cuisine)
    if (d.hours) pills.push(d.hours)
  } else if (p.module === 'offers' && p.ends) {
    pills.push(endsIn(p.ends, mr))
  } else if (['business', 'services', 'healthcare', 'education', 'travel'].includes(p.module) && d.hours) {
    pills.push(d.hours)
  } else if (p.module === 'events' && p.starts) {
    pills.push(dateValue(p.starts).slice(0, 10))
  }
  return pills.slice(0, 3)
}

function cardPriceText(p, d, mr, money) {
  if (p.module === 'jobs' && p.price != null) {
    const min = fmtShortMoney(p.price, mr)
    const max = d.salaryMax ? '–' + fmtShortMoney(d.salaryMax, mr) : ''
    return `${min}${max}${mr ? '/महिना' : '/mo'}`
  }
  if (p.price == null) return ''
  return p.price >= 100000 && p.module === 'property' ? fmtShortMoney(p.price, mr) : money(p.price)
}

function context(e, url, u, lang, req = null) {
  const rawTheme = req?.headers?.get('cookie')?.match(/(?:^|;\s*)ag_theme=(light|dark)(?:;|$)/)?.[1]
  const ssrTheme = rawTheme === 'light' ? 'light' : 'dark'
  const mr = lang === 'mr'
  const L = '/' + lang
  const t = str => str?.split('|')[mr ? 1 : 0] || str?.split('|')[0] || ''
  const q = Object.fromEntries(url.searchParams)
  const mod = k => t(modules[k])
  const name = p => (mr && JSON.parse(p.details).titleMr) || p.title
  const places = async () => (await rows(e, "SELECT * FROM locations WHERE kind IN ('city','village','locality') ORDER BY id LIMIT 300")).map(x => [x.id, x[lang]])
  const cats = async m => (await rows(e, 'SELECT c.*,p.en parenten,p.mr parentmr FROM categories c LEFT JOIN categories p ON p.id=c.parent WHERE c.module=? AND c.active=1 AND (c.parent IS NULL OR (p.active=1 AND p.module=c.module)) ORDER BY coalesce(p.rank,c.rank),coalesce(c.parent,c.id),c.parent IS NOT NULL,c.rank,c.id LIMIT 300', m)).map(x => [x.id, (x.parent ? x['parent' + lang] + ' / ' : '') + x[lang]])
  const href = p => `${L}/${p.module}/${encodeURIComponent(p.slug)}`
  const money = n => n == null ? '' : '₹' + Number(n).toLocaleString('en-IN')
  const nav = Object.keys(modules)
  const topNavItems = [
    ['offers', 'Offers|ऑफर'],
    ['food', 'Food|खाद्यपदार्थ'],
    ['property', 'Property|मालमत्ता'],
    ['market', 'Buy & sell|खरेदी विक्री'],
    ['jobs', 'Jobs|नोकरी'],
    ['business', 'Businesses|व्यवसाय'],
  ]

  const search = `<form class="search" role="search" action="${L}/search">${svgIcon('search', 18, 'search-icon')}${input('q', q.q, 'search', `placeholder="${t('Search offers, homes, items, jobs…|ऑफर, घरे, वस्तू, नोकऱ्या शोधा…')}" aria-label="${t('Search|शोध')}" list="ideas" autocomplete="off" maxlength="75"`)}${q.location ? hidden('location', q.location) : ''}<datalist id="ideas"></datalist>${btn(t('Search|शोधा'))}</form>`

  const footer = {
    about: 'About|आमच्याबद्दल',
    contact: 'Contact|संपर्क',
    advertise: 'Advertise with us|जाहिरात द्या',
    privacy: 'Privacy|गोपनीयता',
    terms: 'Terms|अटी',
    guidelines: 'Posting guidelines|नियम',
    disclaimer: 'Disclaimer|सूचना',
    report: 'Report a listing|तक्रार करा',
  }

  const postLink = link(L + '/post', '＋ ' + t('Post an ad|जाहिरात द्या'), 'cta btn-sm')
  const accountLink = link(L + (u ? '/account' : '/login'), u ? t('My account|माझे खाते') : t('Sign in|लॉग इन'), 'header-link')
  const staffLinks = u?.staff
    ? (u.can('manage') ? link(L + '/admin?tab=analytics', t('Admin dashboard|प्रशासन डॅशबोर्ड')) : '') +
      link(L + '/admin', t('Review queue|तपासणी यादी'))
    : ''

  const currentSeg = url.pathname.split('/')[2] || ''
  const coreDrawerKeys = ['offers', 'food', 'property', 'market', 'jobs', 'business', 'services']
  const sideLinks =
    `<a href="${L}"${url.pathname === L ? ' class="current" aria-current="page"' : ''}>${t('Home|मुख्यपृष्ठ')}</a>` +
    link(L + '/search', t('All listings|सर्व जाहिराती'), currentSeg === 'search' ? 'current' : '') +
    coreDrawerKeys.map(k => link(L + '/' + k, mod(k), currentSeg === k ? 'current' : '')).join('')

  async function layout(title, body, meta = {}) {
    const origin = e.MODE === 'production' ? 'https://ambajogai.com' : url.origin
    const canonical = origin + url.pathname + (Number(q.page) > 1 ? '?page=' + Number(q.page) : '')
    const other = (mr ? '/en' : '/mr') + url.pathname.slice(3)
    const desc = h(meta.desc || title + ' · ' + t('Local directory, offers, real estate, buy & sell, jobs and city updates in Ambajogai.|अंबाजोगाईतील व्यवसाय, ऑफर, मालमत्ता, खरेदी-विक्री, नोकऱ्या आणि बातम्या.'))
    const pageTitle = h(title) + ' · Ambajogai.com'
    const ogImg = meta.image ? origin + meta.image : origin + '/city.jpg'
    const enAlt = origin + '/en' + url.pathname.slice(3)
    const mrAlt = origin + '/mr' + url.pathname.slice(3)
    const isHome = !!meta.home
    const isDetail = !!meta.detail
    const navLink = (hrefUrl, label, active) => `<a href="${h(hrefUrl)}"${active ? ' class="current" aria-current="page"' : ''}>${h(label)}</a>`

    return new Response(`<!doctype html>
<html lang="${lang}"${ssrTheme === 'light' ? ' data-theme="light"' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="${ssrTheme === 'light' ? '#faf6ee' : '#0c0c0b'}">
  <title>${pageTitle}</title>
  <meta name="description" content="${desc}">
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="canonical" href="${h(canonical)}">
  <link rel="alternate" hreflang="en" href="${h(enAlt)}">
  <link rel="alternate" hreflang="mr" href="${h(mrAlt)}">
  <link rel="alternate" hreflang="x-default" href="${h(enAlt)}">
  <meta property="og:site_name" content="Ambajogai.com">
  <meta property="og:type" content="${meta.ogType || 'website'}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${h(canonical)}">
  <meta property="og:image" content="${h(ogImg)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${h(ogImg)}">
  ${e.SEARCH_CONSOLE ? `<meta name="google-site-verification" content="${h(e.SEARCH_CONSOLE)}">` : ''}
  ${meta.json ? `<script type="application/ld+json">${JSON.stringify(meta.json).replaceAll('<', '\\u003c')}</script>` : ''}
  <link href="/city.css" rel="stylesheet">
  <script src="/client.js" defer></script>
</head>
<body${isDetail ? ' class="has-detail-bar"' : ''}>
  <a class="skip-link" href="#main">${t('Skip to content|मुख्य मजकुरावर जा')}</a>
  <header class="site-header">
    <div class="wrap header-bar">
      <a class="brand" href="${L}" aria-label="${t('Ambajogai.com home|अंबाजोगाई डॉट कॉम मुख्यपृष्ठ')}">
        <img class="brand-mark brand-mark-dark" src="/assets/logo-dark.svg" alt="" width="36" height="36">
        <img class="brand-mark brand-mark-light" src="/assets/logo-light.svg" alt="" width="36" height="36">
        <span class="brand-text"><strong>ambajogai<span class="brand-dot">.com</span></strong></span>
      </a>
      <nav class="primary-nav" aria-label="${t('Main navigation|मुख्य नेव्हिगेशन')}">
        ${topNavItems.map(([k, label]) => navLink(L + '/' + k, t(label), currentSeg === k)).join('')}
        <button class="menu-toggle" type="button" data-menu-toggle aria-controls="site-drawer" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          <span>${t('More|अधिक')}</span>
        </button>
      </nav>
      <div class="header-tools">
        <button class="icon-pill" type="button" data-theme-toggle aria-pressed="${ssrTheme === 'light'}" aria-label="${t('Switch light or dark theme|गडद किंवा उजळ थीम बदला')}" title="${t('Daylight / Dark theme|उजळ / गडद थीम')}">
          <span class="theme-icon-sun">${svgIcon('sun', 16)}</span>
          <span class="theme-icon-moon">${svgIcon('moon', 16)}</span>
        </button>
        ${link(other + url.search, mr ? 'English' : 'मराठी', 'lang-pill')}
        ${u?.can('manage') ? link(L + '/admin?tab=analytics', t('Admin|प्रशासन'), 'header-link') : ''}
        ${accountLink}
        ${postLink}
        <button class="menu-toggle menu-toggle-desktop" type="button" data-menu-toggle aria-controls="site-drawer" aria-expanded="false" aria-label="${t('Open menu|मेनू उघडा')}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          <span>${t('Menu|मेनू')}</span>
        </button>
      </div>
    </div>
  </header>

  <div class="drawer-layer" id="drawer-layer" hidden>
    <button class="drawer-scrim" type="button" data-menu-close aria-label="${t('Close menu|मेनू बंद करा')}"></button>
    <aside class="site-drawer" id="site-drawer" role="dialog" aria-modal="true" aria-label="${t('Site menu|वेबसाइट मेनू')}">
      <div class="drawer-heading">
        <strong>${t('Explore Ambajogai|अंबाजोगाई शोधा')}</strong>
        <button class="drawer-close" type="button" data-menu-close aria-label="${t('Close menu|मेनू बंद करा')}">×</button>
      </div>
      <div class="drawer-actions">
        ${link(L + '/post', '＋ ' + t('Post an ad|जाहिरात द्या'), 'cta')}
        ${link(L + (u ? '/account' : '/login'), u ? t('My account|माझे खाते') : t('Sign in|लॉग इन'))}
        ${staffLinks}
      </div>
      <nav aria-label="${t('Sections|विभाग')}">${sideLinks}</nav>
      <div class="drawer-footer">
        ${link(other + url.search, mr ? 'English' : 'मराठी')}
        ${link(L + '/contact', t(footer.contact))}
      </div>
    </aside>
  </div>

  <main id="main" class="${isHome ? 'home-main' : 'wrap inner-main'}">
    ${isHome ? '' : `<div class="trail"><div class="trail-path">${link(L, t('Home|मुख्यपृष्ठ'))} <span aria-hidden="true">/</span> <span>${h(title)}</span></div>${search}</div>`}
    ${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid footer-grid-simple">
        <div class="footer-brand">
          <a class="brand" href="${L}">
            <img class="brand-mark brand-mark-dark" src="/assets/logo-dark.svg" alt="" width="36" height="36">
            <img class="brand-mark brand-mark-light" src="/assets/logo-light.svg" alt="" width="36" height="36">
            <span class="brand-text"><strong>ambajogai<span class="brand-dot">.com</span></strong></span>
          </a>
          <p>${t('Offers, homes, buy & sell, jobs and local businesses in Ambajogai.|अंबाजोगाईतील ऑफर, घरे, खरेदी-विक्री, नोकऱ्या आणि स्थानिक व्यवसाय.')}</p>
        </div>
        <div class="footer-col">
          <h3>${t('Explore|विभाग')}</h3>
          <ul>
            ${['offers', 'food', 'property', 'market', 'jobs', 'business'].map(k => `<li>${link(L + '/' + k, mod(k))}</li>`).join('')}
          </ul>
        </div>
        <div class="footer-col">
          <h3>${t('Help & Trust|मदत व नियम')}</h3>
          <ul>
            ${['about', 'contact', 'privacy', 'terms', 'report'].map(k => `<li>${link(L + '/' + k, t(footer[k]))}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Ambajogai.com · ${t('Beed District, Maharashtra|बीड जिल्हा, महाराष्ट्र')}</span>
        <span>${link(other + url.search, mr ? 'Read in English' : 'मराठी मध्ये वाचा')}</span>
      </div>
    </div>
  </footer>

  ${isDetail && meta.stickyBar ? meta.stickyBar : `<nav class="mobile-bottom-nav" aria-label="${t('Quick navigation|जलद नेव्हिगेशन')}">
    <a href="${L}"${isHome ? ' class="current"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7"/></svg>${t('Home|मुख्यपृष्ठ')}</a>
    <a href="${L}/search"${currentSeg === 'search' ? ' class="current"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>${t('Explore|शोधा')}</a>
    <a class="mobile-post" href="${L}/post"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>${t('Post|जाहिरात')}</a>
    <a href="${L}${u ? '/account' : '/login'}"${['account', 'login'].includes(currentSeg) ? ' class="current"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/></svg>${t('Account|खाते')}</a>
    <button type="button" data-menu-toggle aria-controls="site-drawer" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>${t('More|अधिक')}</button>
  </nav>`}
</body>
</html>`, {
      status: meta.status || 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        ...(!meta.public || e.MODE !== 'production' ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
      },
    })
  }

  function cards(items, opts = {}) {
    if (!items.length) {
      return `<div class="empty">
        <h3>${h(opts.emptyTitle || t('No matching listings yet|अद्याप जुळणाऱ्या जाहिराती नाहीत'))}</h3>
        <p>${h(opts.emptyText || t('Try a different filter or area — or be the first to publish a reviewed listing for Ambajogai.|दुसरा परिसर किंवा शब्द वापरून पहा — किंवा अंबाजोगाईसाठी पहिली तपासलेली जाहिरात द्या.'))}</p>
        <div class="empty-actions">
          ${opts.clearUrl ? link(opts.clearUrl, t('Clear all filters|सर्व गाळणी काढा'), 'btn btn-sm') : link(L, t('Explore categories|विभाग पहा'), 'btn btn-ghost btn-sm')}
          ${link(L + '/post', '＋ ' + t('Post an ad|जाहिरात द्या'), opts.clearUrl ? 'btn btn-ghost btn-sm' : 'btn btn-sm')}
        </div>
      </div>`
    }
    const gridCls = opts.compact ? 'grid grid-compact' : 'grid'
    return `<div class="${gridCls}">${items.map(p => {
      const d = JSON.parse(p.details)
      const img = d.images?.[0]
      const parent = (mr && p.parentTitleMr) || p.parentTitle
      const isAd = p.module === 'ads'
      const isOffer = p.module === 'offers'
      const priceText = cardPriceText(p, d, mr, money)
      const specs = cardSpecs(p, d, mr, t, money)
      const fresh = relTime(p.updated, mr)
      return `<article class="card${isOffer ? ' card-offer' : ''}" data-module="${h(p.module)}">
        <div class="card-media">
          <a class="card-media-link" href="${href(p)}" tabindex="-1" aria-hidden="true">
            ${img
              ? `<img src="/media/${img}/small" alt="" loading="lazy" decoding="async">`
              : `<div class="card-media-placeholder">${svgIcon(p.module, 30)}<span>${h(mod(p.module))}</span></div>`}
          </a>
          <div class="card-overlay-badges">
            <span class="badge ${isAd ? 'badge-sponsored' : isOffer ? 'badge-deal' : 'badge-module'}">${h(isAd ? t('Sponsored · Ad|प्रायोजित · जाहिरात') : mod(p.module))}</span>
            <button class="heart-btn" type="button" data-save-card="${h(p.id)}" data-save-title="${h(name(p))}" aria-pressed="false" aria-label="${t('Save listing|जतन करा')}">${svgIcon('heart', 15)}</button>
          </div>
          ${p.verified ? `<span class="badge badge-verified card-verified-pin">${svgIcon('check', 11)} ${t('Verified|पडताळणी')}</span>` : ''}
        </div>
        <a class="card-main" href="${href(p)}">
          <div class="card-body">
            ${priceText ? `<div class="card-price-top">${h(priceText)}</div>` : ''}
            <h3>${h(name(p))}</h3>
            ${parent ? `<div class="card-parent">${h(parent)}</div>` : ''}
            ${specs.length ? `<div class="spec-pills">${specs.map(s => `<span class="spec-pill">${h(s)}</span>`).join('')}</div>` : ''}
            <div class="card-foot">
              <span class="card-loc">${svgIcon('pin', 12)} ${h(mr ? p.areamr : p.area)}</span>
              ${fresh ? `<span class="card-expiry">${h(fresh)}</span>` : ''}
            </div>
          </div>
        </a>
        ${d.contact ? `<div class="card-actions">
          <a href="${h('tel:+91' + d.contact)}">${svgIcon('phone', 14)} ${t('Call|फोन')}</a>
          ${d.whatsapp ? `<a class="card-wa" href="${h('https://wa.me/91' + d.whatsapp)}" rel="noopener noreferrer">WhatsApp</a>` : ''}
        </div>` : ''}
      </article>`
    }).join('')}</div>`
  }

  const page = Math.max(1, Math.min(10000, parseInt(q.page) || 1))
  const pager = more => (page > 1 || more)
    ? `<nav class="pager" aria-label="${t('Pagination|पृष्ठे')}">${page > 1 ? link('?' + cleanParams({ ...q, page: page - 1 }), t('← Previous|← मागील')) : ''}${more ? link('?' + cleanParams({ ...q, page: page + 1 }), t('Next →|पुढील →')) : ''}</nav>`
    : ''

  return { e, url, u, lang, mr, L, t, q, mod, name, places, cats, href, money, nav, footer, search, layout, cards, page, pager }
}

export {
  context, h, input, hidden, opt, list, btn, field, form, link, optionPairs,
  stages, stageBadgeClass, actions, catalogView, svgIcon, MODULE_IMAGES, relTime, endsIn, fmtShortMoney, cleanParams, TERM_LABELS,
}
