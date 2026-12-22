#!/usr/bin/env node
/**
 * Generates the static pages for the Ambajogai Connect website.
 * Run: node build-pages.mjs
 *
 * All pages are plain HTML/CSS/JS. Content that does not exist yet is
 * marked [TO BE PROVIDED] — nothing real is invented.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = here;

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// ---------- shared pieces (kept in sync with styles.css) ----------

const HEADER = (current) => `<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="./index.html" aria-label="Ambajogai Connect home">
      <img src="./assets/mark.svg" alt="" width="36" height="36">
      <span><strong>AMBAJOGAI</strong><small>CONNECT</small></span>
    </a>
    <nav class="header-nav" aria-label="Main navigation">
      <a href="./index.html" ${current === 'home' ? 'aria-current="page"' : ''}>Explore</a>
      <a href="./business.html" ${current === 'business' ? 'aria-current="page"' : ''}>Business</a>
      <a href="./offers.html" ${current === 'offers' ? 'aria-current="page"' : ''}>Offers</a>
      <a href="./jobs.html" ${current === 'jobs' ? 'aria-current="page"' : ''}>Jobs</a>
      <a href="./property.html" ${current === 'property' ? 'aria-current="page"' : ''}>Property</a>
      <a href="./news.html" ${current === 'news' ? 'aria-current="page"' : ''}>News</a>
    </nav>
    <div class="header-actions">
      <a class="lang-switch" href="./mr/index.html" hreflang="mr" lang="mr">मराठी</a>
      <a class="button gold small" href="./post.html">Post a listing</a>
    </div>
  </div>
</header>`;

const FOOTER = () => `<footer class="site-footer">
  <div class="shell">
    <div class="footer-grid">
      <div>
        <h3>Discover</h3>
        <ul>
          <li><a href="./business.html">Businesses</a></li>
          <li><a href="./food.html">Food</a></li>
          <li><a href="./services.html">Services</a></li>
          <li><a href="./market.html">Buy &amp; Sell</a></li>
          <li><a href="./property.html">Property</a></li>
          <li><a href="./jobs.html">Jobs</a></li>
        </ul>
      </div>
      <div>
        <h3>City</h3>
        <ul>
          <li><a href="./news.html">News</a></li>
          <li><a href="./events.html">Events</a></li>
          <li><a href="./offers.html">Offers</a></li>
          <li><a href="./community.html">Community</a></li>
        </ul>
      </div>
      <div>
        <h3>About</h3>
        <ul>
          <li><a href="./about.html">About [TO BE PROVIDED]</a></li>
          <li><a href="./contact.html">Contact [TO BE PROVIDED]</a></li>
          <li><a href="./advertise.html">Advertise [TO BE PROVIDED]</a></li>
          <li><a href="./privacy.html">Privacy [TO BE PROVIDED]</a></li>
          <li><a href="./terms.html">Terms [TO BE PROVIDED]</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-note">Ambajogai Connect &mdash; a community platform for Ambajogai and nearby villages, in English and Marathi. Contact details and organisation information: [TO BE PROVIDED].</p>
  </div>
</footer>`;

const SEARCH_NOTE = (placeholder) => `<form class="search" role="search" action="./search.html" method="get" data-search-form>
      <label class="sr-only" for="query">Search Ambajogai</label>
      <input type="search" id="query" name="q" placeholder="${escapeHtml(placeholder)}" maxlength="100" autocomplete="off">
      <button class="button gold" type="submit">Search</button>
    </form>
    <p class="search-note">Search works across all modules. Empty results lead back to discovery.</p>`;

const NAV_FOOTER_LINKS = (skip) => (current) => {
  const links = [
    ['business.html', 'Businesses', 'business'],
    ['food.html', 'Food', 'food'],
    ['services.html', 'Services', 'services'],
    ['market.html', 'Buy & Sell', 'market'],
    ['property.html', 'Property', 'property'],
    ['jobs.html', 'Jobs', 'jobs'],
    ['news.html', 'News', 'news'],
    ['events.html', 'Events', 'events'],
    ['offers.html', 'Offers', 'offers'],
    ['ads.html', 'Advertisements', 'ads'],
    ['education.html', 'Education', 'education'],
    ['healthcare.html', 'Healthcare', 'healthcare'],
    ['travel.html', 'Travel', 'travel'],
    ['community.html', 'Community', 'community'],
  ];
  return links
    .filter(([file]) => !(skip && skip.includes(file)))
    .map(([file, label, key]) => `<a href="./${file}">${label}</a>`)
    .join('\n        ');
};

// ---------- page generator ----------

const renderPage = ({ title, description, h1, subtitle, eyebrow, heroImage, searchPlaceholder, current, body, ctaButton, ctaLabel }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#111211">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index, follow">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="./assets/mark.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="./styles.css">
  <script type="module" src="./app.js"></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${HEADER(current)}
  <main id="main">
    <section class="hero" aria-labelledby="page-title">
      <picture class="hero-media"><img src="./assets/${heroImage}" alt="A street in Ambajogai at golden hour." fetchpriority="high" width="1600" height="667"></picture>
      <div class="shell hero-inner">
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h1 id="page-title">${escapeHtml(h1)}</h1>
        <p>${escapeHtml(subtitle)}</p>
        ${SEARCH_NOTE(searchPlaceholder)}
      </div>
    </section>
    ${body}
  </main>
  <section class="strip" aria-label="Next step">
    <div class="shell strip-inner">
      <div>
        <h2>Share something with your city</h2>
        <p>Residents can post goods, homes, jobs and events. Businesses can apply for a directory profile.</p>
      </div>
      <a class="button gold" href="./post.html">${escapeHtml(ctaLabel)}</a>
    </div>
  </section>
  ${FOOTER()}
</body>
</html>`;

// A shared section body for each category page
const categoryBody = ({ current, crumb, intro, tiles, links }) => `<section class="section" aria-labelledby="cta-section">
  <div class="shell">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="./index.html">Home</a> &rarr; <span>${escapeHtml(crumb)}</span>
    </nav>
    <div class="section-head">
      <div>
        <h2 id="cta-section">${escapeHtml(crumb)}</h2>
        <p>${escapeHtml(intro)}</p>
      </div>
    </div>
    <div class="cards" role="region" aria-live="polite">
      <div class="card empty"><b>No approved listings yet</b>[TO BE PROVIDED] &mdash; listing data will appear here once content is onboarded.</div>
    </div>
    <p style="margin-top: 22px; color: var(--dim); font-size: 13.5px;">You can explore the rest of the city in these sections:</p>
    <ul class="tiles" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); list-style:none; padding:0; margin:14px 0 0; gap:12px;">
      ${links}
    </ul>
  </div>
</section>`;

const allPages = () => [
  {
    file: 'business.html', current: 'business', crumb: 'Business directory', h1: 'Businesses',
    subtitle: 'Directory profiles for businesses and professional services in Ambajogai. Details shown here only when deliberately entered for publication.',
    eyebrow: 'Business directory', heroImage: 'gold-market.jpg', searchPlaceholder: 'Search businesses…',
    intro: 'Local businesses and professional services with published profiles.',
    links: NAV_FOOTER_LINKS(['business.html'])(current => current),
  },
  {
    file: 'food.html', current: 'food', crumb: 'Food', h1: 'Food &amp; drink',
    subtitle: 'Restaurants, local eateries and cafes — menus, opening hours and contact details where provided. No unverified supply or reviews are shown.',
    eyebrow: 'Food &amp; drink', heroImage: 'gold-offers.jpg', searchPlaceholder: 'Search restaurants…',
    intro: 'Where to eat in Ambajogai — profiles and menus where provided.',
    links: NAV_FOOTER_LINKS(['food.html'])(current => current),
  },
  {
    file: 'services.html', current: 'services', crumb: 'Services', h1: 'Services',
    subtitle: 'Professional and home services — printing, tailoring, repairs, cleaning and more.',
    eyebrow: 'Services', heroImage: 'gold-market.jpg', searchPlaceholder: 'Search services…',
    intro: 'Professional and home services in the city.',
    links: NAV_FOOTER_LINKS(['services.html'])(current => current),
  },
  {
    file: 'market.html', current: 'market', crumb: 'Market — buy &amp; sell', h1: 'Buy &amp; Sell',
    subtitle: 'Second-hand goods, furniture, vehicles and more, listed by local residents. Every item is pending moderation before it appears here.',
    eyebrow: 'Classifieds', heroImage: 'gold-market.jpg', searchPlaceholder: 'Search items for sale…',
    intro: 'Locally listed goods for sale, posted by residents.',
    links: NAV_FOOTER_LINKS(['market.html'])(current => current),
  },
  {
    file: 'property.html', current: 'property', crumb: 'Property', h1: 'Property',
    subtitle: 'Homes, shops and plots for sale or rent in Ambajogai. Images and details appear only after approval.',
    eyebrow: 'Property', heroImage: 'gold-properties.jpg', searchPlaceholder: 'Search properties…',
    intro: 'Homes, shops and plots for sale or rent.',
    links: NAV_FOOTER_LINKS(['property.html'])(current => current),
  },
  {
    file: 'jobs.html', current: 'jobs', crumb: 'Jobs', h1: 'Jobs',
    subtitle: 'Openings posted by employers around Ambajogai. Informational listings — not a government service.',
    eyebrow: 'Jobs', heroImage: 'gold-jobs.jpg', searchPlaceholder: 'Search job openings…',
    intro: 'Openings posted by employers around the city.',
    links: NAV_FOOTER_LINKS(['jobs.html'])(current => current),
  },
  {
    file: 'news.html', current: 'news', crumb: 'News', h1: 'News',
    subtitle: 'Original local articles and city updates, with corrections marked where they apply.',
    eyebrow: 'News', heroImage: 'gold-news.jpg', searchPlaceholder: 'Search news…',
    intro: 'Original local articles and city updates.',
    links: NAV_FOOTER_LINKS(['news.html'])(current => current),
  },
  {
    file: 'events.html', current: 'events', crumb: 'Events', h1: 'Events',
    subtitle: 'Gatherings, programmes and community events around Ambajogai.',
    eyebrow: 'Events', heroImage: 'gold-events.jpg', searchPlaceholder: 'Search events…',
    intro: 'Gatherings, programmes and community events.',
    links: NAV_FOOTER_LINKS(['events.html'])(current => current),
  },
  {
    file: 'offers.html', current: 'offers', crumb: 'Offers', h1: 'Offers',
    subtitle: 'Current dated offers from approved businesses. Offers expire and disappear from view automatically.',
    eyebrow: 'Offers', heroImage: 'gold-offers.jpg', searchPlaceholder: 'Search offers…',
    intro: 'Current dated offers from approved businesses.',
    links: NAV_FOOTER_LINKS(['offers.html'])(current => current),
  },
  {
    file: 'ads.html', current: 'ads', crumb: 'Advertisements', h1: 'Advertisements',
    subtitle: 'Advertising placements for businesses and organisations. Every placement is labelled as an advertisement and dated.',
    eyebrow: 'Advertisements', heroImage: 'gold-offers.jpg', searchPlaceholder: 'Search advertisements…',
    intro: 'Labelled advertising placements — dated and sponsor-identified.',
    links: NAV_FOOTER_LINKS(['ads.html'])(current => current),
  },
  {
    file: 'education.html', current: 'education', crumb: 'Education', h1: 'Education',
    subtitle: 'Schools, colleges, coaching centres and learning resources in Ambajogai.',
    eyebrow: 'Education', heroImage: 'gold-news.jpg', searchPlaceholder: 'Search education…',
    intro: 'Schools, colleges and learning resources.',
    links: NAV_FOOTER_LINKS(['education.html'])(current => current),
  },
  {
    file: 'healthcare.html', current: 'healthcare', crumb: 'Healthcare', h1: 'Healthcare',
    subtitle: 'Hospitals, clinics, pharmacies and health providers in Ambajogai.',
    eyebrow: 'Healthcare', heroImage: 'gold-properties.jpg', searchPlaceholder: 'Search healthcare…',
    intro: 'Hospitals, clinics, pharmacies and health providers.',
    links: NAV_FOOTER_LINKS(['healthcare.html'])(current => current),
  },
  {
    file: 'travel.html', current: 'travel', crumb: 'Travel', h1: 'Travel',
    subtitle: 'Nearby places, sights, routes and travellers&rsquo; guidance for people visiting Ambajogai.',
    eyebrow: 'Travel', heroImage: 'gold-events.jpg', searchPlaceholder: 'Search places to visit…',
    intro: 'Nearby places and travellers&rsquo; guidance.',
    links: NAV_FOOTER_LINKS(['travel.html'])(current => current),
  },
  {
    file: 'community.html', current: 'community', crumb: 'Community', h1: 'Community',
    subtitle: 'Community posts — announcements, local causes and neighbourhood threads from residents.',
    eyebrow: 'Community', heroImage: 'gold-events.jpg', searchPlaceholder: 'Search community…',
    intro: 'Announcements, local causes and neighbourhood threads.',
    links: NAV_FOOTER_LINKS(['community.html'])(current => current),
  },
  {
    file: 'search.html', current: 'search', crumb: 'Search', h1: 'Search',
    subtitle: 'Search across news, offers, businesses, property, jobs, events and more. Filter, sort and browse.',
    eyebrow: 'Discover', heroImage: 'gold-hero.jpg', searchPlaceholder: 'Search Ambajogai…',
    intro: 'Search across every module. Results are approved public content only.',
    links: NAV_FOOTER_LINKS([])(current => current),
  },
  {
    file: 'post.html', current: 'post', crumb: 'Post a listing', h1: 'Post a listing',
    subtitle: 'Share goods, homes, jobs and events with your city. Every submission is pending moderation before it appears publicly.',
    eyebrow: 'Post', heroImage: 'gold-offers.jpg', searchPlaceholder: 'Search Ambajogai…',
    intro: 'Share goods, homes, jobs and events with your city.',
    links: NAV_FOOTER_LINKS([])(current => current),
  },
  {
    file: 'detail.html', current: 'detail', crumb: 'Sample listing detail', h1: 'Listing detail',
    subtitle: 'How a published listing appears — title, body, media, contact and related items. [TO BE PROVIDED] real content.',
    eyebrow: 'Detail', heroImage: 'gold-properties.jpg', searchPlaceholder: 'Search Ambajogai…',
    intro: 'How a published listing appears.',
    links: NAV_FOOTER_LINKS([])(current => current),
  },
];

// Info & about pages (policy content is [TO BE PROVIDED])
const infoPages = [
  { file: 'about.html', current: 'about', crumb: 'About', h1: 'About Ambajogai Connect',
    subtitle: '[TO BE PROVIDED] &mdash; organisation background, mission and contact details.', eyebrow: 'About',
    description: 'About Ambajogai Connect.',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; the organisation story, mission and team.</p>
      <p>[TO BE PROVIDED]</p>
    </div></section>` },
  { file: 'contact.html', current: 'contact', crumb: 'Contact', h1: 'Contact',
    subtitle: '[TO BE PROVIDED] &mdash; where residents and businesses can reach the team.', eyebrow: 'Contact',
    description: 'Contact Ambajogai Connect.',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED]</p>
      <p>[TO BE PROVIDED]</p>
    </div></section>` },
  { file: 'advertise.html', current: 'advertise', crumb: 'Advertise', h1: 'Advertise',
    subtitle: '[TO BE PROVIDED] &mdash; how businesses can advertise on the site. Every placement is dated and labelled.', eyebrow: 'Advertise',
    description: 'Advertise on Ambajogai Connect.',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; rates, placements and how to request an advertisement.</p>
      <p>[TO BE PROVIDED]</p>
    </div></section>` },
  { file: 'privacy.html', current: 'privacy', crumb: 'Privacy', h1: 'Privacy',
    subtitle: '[TO BE PROVIDED] &mdash; what data is collected, how it is used, and how residents can request deletion.', eyebrow: 'Privacy',
    description: 'Privacy policy — [TO BE PROVIDED].',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; full privacy policy text.</p>
      <ul><li>[TO BE PROVIDED]</li></ul>
    </div></section>` },
  { file: 'terms.html', current: 'terms', crumb: 'Terms', h1: 'Terms of use',
    subtitle: '[TO BE PROVIDED] &mdash; terms of use for residents, businesses and contributors.', eyebrow: 'Terms',
    description: 'Terms of use — [TO BE PROVIDED].',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; full terms of use text.</p>
      <ul><li>[TO BE PROVIDED]</li></ul>
    </div></section>` },
  { file: 'guidelines.html', current: 'guidelines', crumb: 'Guidelines', h1: 'Community guidelines',
    subtitle: '[TO BE PROVIDED] &mdash; the community rules residents and businesses must follow.', eyebrow: 'Guidelines',
    description: 'Community guidelines — [TO BE PROVIDED].',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; community guidelines.</p>
      <ul><li>[TO BE PROVIDED]</li></ul>
    </div></section>` },
  { file: 'disclaimer.html', current: 'disclaimer', crumb: 'Disclaimer', h1: 'Disclaimer',
    subtitle: '[TO BE PROVIDED] &mdash; liability and content caveats.', eyebrow: 'Disclaimer',
    description: 'Disclaimer — [TO BE PROVIDED].',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">[TO BE PROVIDED] &mdash; disclaimer text.</p>
      <p>[TO BE PROVIDED]</p>
    </div></section>` },
  { file: 'report.html', current: 'report', crumb: 'Report', h1: 'Report a listing',
    subtitle: 'If something here is wrong, report it. Reports are reviewed by staff.', eyebrow: 'Report',
    description: 'Report a listing — Ambajogai Connect.',
    body: `<section class="section"><div class="shell narrow prose">
      <p class="lede">Spot something that should not be here? Report it and it will be reviewed.</p>
      <form class="field" style="display:grid; gap:14px; margin:20px 0 0;" onsubmit="event.preventDefault(); alert('[TO BE PROVIDED] — report handling is not wired yet.');">
        <p style="color: var(--dim); font-size:14px;">[TO BE PROVIDED] &mdash; report form destination.</p>
        <span class="button ghost small" role="button">Report a listing</span>
      </form>
    </div></section>` },
];

const specialBody = (name) => {
  switch (name) {
    case 'search.html':
      return `<section class="section" aria-labelledby="results-heading"><div class="shell">
        <div class="results-head">
          <h2 id="results-heading">Search results</h2>
          <span style="color: var(--dim); font-size: 13.5px;">Approved public content only</span>
        </div>
        <div class="empty" role="region" aria-label="Empty state">
          <b>Searching for&hellip;</b>
          <p>Enter a query above or browse the modules below. Once content is onboarded, approved listings will appear here.</p>
          <button class="button ghost small" type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})">Back to search box</button>
        </div>
      </div></section>`;
    case 'post.html':
      return `<section class="section" aria-labelledby="form-heading"><div class="shell narrow">
        <h2 id="form-heading">Post a listing</h2>
        <p style="color: var(--muted); margin-bottom: 24px;">This is a form skeleton. Submission to the live backend is [TO BE PROVIDED].</p>
        <form class="field-row" aria-label="New listing" onsubmit="event.preventDefault(); alert('[TO BE PROVIDED] — submitting to the live backend is not wired yet.');">
          <div class="field"><label for="post-module">Module</label>
            <select id="post-module" name="module"><option value="goods">Buy &amp; sell</option><option value="property">Property</option><option value="job">Job</option><option value="event">Event</option><option value="offer">Offer</option></select>
          </div>
          <div class="field"><label for="post-title">Title</label><input id="post-title" name="title" type="text" maxlength="120" placeholder="[TO BE PROVIDED]"></div>
          <div class="field" style="grid-column:1/-1"><label for="post-body">Description</label><textarea id="post-body" name="body" rows="4" maxlength="2000" placeholder="[TO BE PROVIDED]"></textarea></div>
          <div class="field"><label for="post-price">Price</label><input id="post-price" name="price" type="number" min="0" placeholder="[TO BE PROVIDED]"></div>
          <div class="field"><label for="post-location">Location</label><input id="post-location" name="location" type="text" maxlength="120" placeholder="[TO BE PROVIDED]"></div>
          <div class="submit-row" style="grid-column:1/-1"><button class="button gold" type="submit">Submit for review</button><a class="button ghost small" href="./index.html">Cancel</a></div>
        </form>
        <p style="color: var(--dim); font-size: 13px; margin-top: 16px;">Every new listing stays pending until approved by staff.</p>
      </div></section>`;
    case 'detail.html':
      return `<section class="detail-hero"><div class="shell">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a> &rarr; <a href="./property.html">Property</a> &rarr; <span>Sample listing</span></nav>
        <h2 class="detail-title">[TO BE PROVIDED] — Sample listing title</h2>
        <p class="lede" style="max-width: 60ch">[TO BE PROVIDED] &mdash; the approved listing would show its title, body, media, locality and contact details here.</p>
        <div class="detail-actions" style="margin-top: 22px;">
          <b>Keep this listing</b>
          <p>Saved listings are private to you. [TO BE PROVIDED]</p>
          <div class="field-row" style="grid-template-columns: 1fr 1fr; margin-bottom: 0;">
            <a class="button ghost small" href="./property.html">Back to property</a>
            <a class="button gold small" href="./contact.html">Get in touch</a>
          </div>
        </div>
      </div></section>`;
    default:
      return '';
  }
};

const titleCase = (s) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

for (const page of allPages()) {
  const body = specialBody(page.file) || categoryBody({
    current: page.current,
    crumb: page.crumb,
    intro: page.intro,
    links: page.links(page.current),
  });
  const html = renderPage({
    title: `${titleCase(page.current)} — Ambajogai Connect`,
    description: page.subtitle,
    eyebrow: page.eyebrow,
    h1: page.h1,
    subtitle: page.subtitle,
    heroImage: page.heroImage,
    searchPlaceholder: page.searchPlaceholder,
    current: page.current,
    body,
    ctaLabel: 'Post a listing',
  });
  writeFileSync(join(outDir, page.file), html);
  console.log('built', page.file);
}

for (const page of infoPages) {
  const html = renderPage({
    title: `${page.crumb} — Ambajogai Connect`,
    description: page.description || page.subtitle,
    eyebrow: page.eyebrow,
    h1: page.h1,
    subtitle: page.subtitle,
    heroImage: 'gold-hero.jpg',
    searchPlaceholder: 'Search Ambajogai…',
    current: page.current,
    body: page.body,
    ctaLabel: 'Contact',
  });
  writeFileSync(join(outDir, page.file), html);
  console.log('built', page.file);
}

console.log('done.');