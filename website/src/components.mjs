import {icon,name,href,mr} from './content.mjs';

// SVG icons (same shapes as build-pages.mjs, reused by preview script).
export const ICONS = {
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4V4Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dashboard: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18m-11 0v12"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  offer: '<path d="M3 4h8l9 9-7 7-9-9V4Z"/><circle cx="8" cy="8" r="1"/>',
  bag: '<path d="M5 8h14l1.5 12h-17L5 8Zm3 0V7a4 4 0 0 1 8 0v1"/>',
  home: '<path d="m3 11 9-7 9 7m-2-1v10H5V10m5 10v-6h4v6"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v6m8-6v6M4 11h16"/>',
  jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12c4 3 14 3 18 0"/>',
  news: '<rect x="5" y="4" width="15" height="16" rx="1"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20H4v-4Zm10-10 4 4"/>',
};

export const TILE = ({title, eyebrow, h1, subtitle, heroImage, searchPlaceholder, intro, links}) => `
  <section class="section" aria-labelledby="${h1.id}">
    <div class="shell">
      <div class="section-head">
        <div>
          <h2 id="${h1.id}">${h1.en || h1.mr}</h2>
          <p>${subtitle}</p>
        </div>
      </div>
      <div class="tiles">
        ${links}
      </div>
    </section>
  </section>`;

export const EMPTY_STATE = `
  <section class="empty" role="region" aria-label="Empty state">
    <b>${emptyTitle.en}</b> [TO BE PROVIDED] &mdash; listing data will appear here once content is onboarded.
    <p>${emptyText.en}</p>
    <button id="reset-feed" class="button outline" type="button">Explore all listings</button>
  </section>`;

export const SECTION_HEAD = (titleEn, titleMr, intro) => `
  <section class="section" aria-labelledby="${titleEn}">
    <div class="shell">
      <div class="section-head">
        <div>
          <h2 id="${titleEn}">${titleEn}</h2>
          <p>${intro}</p>
        </div>
      </div>
    </section>
  </section>`;

export const BREADCRUMBS = (mod, titleEn, titleMr, intro) => `
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/en/${mod}">Home</a> &rarr; <span>${titleEn}</span>
  </nav>
  <div class="section-head">
    <div>
      <h2 id="${titleEn}">${titleEn}</h2>
      <p>${intro}</p>
    </div>
  </div>
  <div class="cards" role="region" aria-live="polite">
    <div class="card empty"><b>${emptyTitle.en}</b>[TO BE PROVIDED] &mdash; listing data will appear here once content is onboarded.</div>
  </div>
  <p style="margin-top: 22px; color: var(--dim); font-size: 13.5px;">You can explore the rest of the city in these sections:</p>
  <ul class="tiles" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); list-style:none; padding:0; margin:14px 0 0; gap:12px;">
    ${links}
  </ul>
</div>
</section>`;

export const SEARCH_FORM = `
  <form class="search" role="search" action="./search.html" method="get" data-search-form>
    <label class="sr-only" for="query">Search Ambajogai</label>
    <input type="search" id="query" name="q" placeholder="${escapeHtml(searchPlaceholder.en)}" maxlength="100" autocomplete="off">
    <button class="button gold" type="submit">Search</button>
  </form>
  <p class="search-note">Search works across all modules. Empty results lead back to discovery.</p>`;

export const POST_DIALOG = `
  <dialog id="listing-dialog" class="dialog" aria-labelledby="detail-title">
    <button class="icon-button modal-close" type="button" data-close aria-label="Close listing details"><span data-icon="close"></span></button>
    <div id="listing-detail"></div>
  </dialog>`;

export const DELETE_DIALOG = `
  <dialog id="delete-dialog" class="dialog confirm-dialog" aria-labelledby="delete-title">
    <h2 id="delete-title">Delete this draft?</h2>
    <p id="delete-description"></p>
    <div class="form-actions"><button type="button" class="button outline" data-close>Keep draft</button><button type="button" class="button gold" id="delete-confirm">Delete draft</button></div>
  </dialog>`;

export const TOAST = `
  <div id="toast" role="status" aria-live="polite"></div>`;

export const PAGER = `
  <div id="show-more" type="button" class="button outline show-more" hidden>Show more listings <span data-icon="plus"></span></button>`;

export const DETAIL_ACTION = `
  <article class="paper"><h1>${titleEn}</h1><p>${body.en}</p><dl>${facts.en}</dl><div class="row">${drafts.en}${u.en ? form.en : ''}<p>${warning.en}</p><div class="row">${related.en}</div></article>`;
