// Shared layout: header, footer, navigation, head helpers, search form,
// CTA strip and empty state. All copy comes from content.mjs (UI, HOME, MODULES).

const en = (s) => s.en;
const mr = (s) => s.mr;

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const HEADER = (current) => `<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="./index.html" aria-label="${en(UI.brandHome)}">
      <img src="./assets/mark.svg" alt="" width="36" height="36">
      <span><strong>AMBAJOGAI</strong><small>CONNECT</small></span>
    </a>
    <nav class="header-nav" aria-label="${en(UI.nav)}">
${NAV.map((n) => `      <a href="${n.href}"${current === n.key ? ' aria-current="page"' : ''}>${en(C.NAV_LABELS[n.key])}</a>`).join('\n')}
    </nav>
    <div class="header-actions">
      <a class="lang-switch" href="./mr/index.html" hreflang="en" lang="mr">${en(UI.langSwitch)}</a>
      <a class="button gold small" href="./post.html">${en(UI.postCta)}</a>
    </div>
  </div>
</header>`;

export const FOOTER = () => `<footer class="site-footer">
  <div class="shell">
    <div class="footer-grid">
      <div>
        <h3>${en(UI.footerDiscover)}</h3>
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
        <h3>${en(UI.footerCity)}</h3>
        <ul>
          <li><a href="./news.html">News</a></li>
          <li><a href="./events.html">Events</a></li>
          <li><a href="./offers.html">Offers</a></li>
          <li><a href="./community.html">Community</a></li>
        </ul>
      </div>
      <div>
        <h3>${en(UI.footerAbout)}</h3>
        <ul>
          <li><a href="./about.html">About</a></li>
          <li><a href="./contact.html">Contact</a></li>
          <li><a href="./advertise.html">Advertise</a></li>
          <li><a href="./privacy.html">Privacy</a></li>
          <li><a href="./terms.html">Terms</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-note">${en(UI.footerNote)}</p>
  </div>
</footer>`;

// navigation from content.mjs
import {UI, NAV_LABELS} from './content.mjs';
import * as C from './content.mjs';

export const NAV = C.NAV || [];
export const UI = C.UI;

export const searchForm = (lang) => {
  const t = lang === 'mr' ? mr : en;
  return `<form class="search" role="search" action="./search.html" method="get" data-search-form>
      <label class="sr-only" for="query">${t(UI.searchLabel)}</label>
      <input type="search" id="query" name="q" placeholder="${lang === 'mr' ? mr(UI.searchPlaceholder) : en(UI.searchPlaceholder)}" maxlength="100" autocomplete="off">
      <button class="button gold" type="submit">${t(UI.search)}</button>
    </form>
    <p class="search-note">${t(UI.searchNote)}</p>`;
};

export const ctaStrip = (lang) => {
  const t = lang === 'mr' ? mr : en;
  return `<section class="strip" aria-labelledby="cta-title">
  <div class="shell strip-inner">
    <div>
      <h2 id="cta-title">${t(UI.ctaTitle)}</h2>
      <p>${t(UI.ctaText)}</p>
    </div>
    <a class="button gold" href="./post.html">${t(UI.postCta)}</a>
  </div>
</section>`;
};

export const emptyState = (lang) => {
  const t = lang === 'mr' ? mr : en;
  return `<div class="empty" role="region" aria-label="Empty state">
  <b>${t(UI.emptyTitle)}</b>
  <p>${t(UI.emptyText)}</p>
  <a class="button ghost small" href="./index.html">${lang === 'mr' ? 'मुख्यपृष्ठ' : 'Home'}</a>
</div>`;
};

export const head = (opts) => {
  const {title, description, lang, canonical} = opts;
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#111211">
  <meta name="description" content="${escapeHtml(lang === 'mr' ? description.mr : description.en)}">
  <link rel="icon" href="assets/mark.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <a class="skip-link" href="#main">${escapeHtml(lang === 'mr' ? UI.skip.mr : UI.skip.en)}</a>
`;
};

export {en, mr, escapeHtml};
export default {HEADER, FOOTER, searchForm, ctaStrip, emptyState, head};
