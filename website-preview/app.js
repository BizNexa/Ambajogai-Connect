const page = document.getElementById('ambajogai-gold-preview') || document;
const find = selector => page.querySelector(selector);
const imageForCategory = id => 'assets/gold-' + id + '.jpg';

const icons = {
  brand: '<path d="M4 20h16M6 20V11h12v9M4 11h16l-8-7-8 7Zm5-3V6m6 2V6M10 20v-5h4v5"/>',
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
  edit: '<path d="m4 16 12-12 4 4L8 20H4v-4Zm10-10 4 4"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

const categories = [
  { id: 'all', label: 'All activity', icon: 'grid', heading: 'Featured in Ambajogai' },
  { id: 'offers', label: 'Restaurant offers', badge: 'Offer', icon: 'offer', heading: 'Restaurant offers' },
  { id: 'market', label: 'Buy & sell', badge: 'Buy & sell', icon: 'bag', heading: 'Buy & sell' },
  { id: 'properties', label: 'Properties', badge: 'Property', icon: 'home', heading: 'Properties' },
  { id: 'events', label: 'Events', badge: 'Event', icon: 'calendar', heading: 'Events around Ambajogai' },
  { id: 'jobs', label: 'Jobs', badge: 'Job', icon: 'jobs', heading: 'Local jobs' },
  { id: 'news', label: 'Local news', badge: 'News', icon: 'news', heading: 'Local news' }
];
const categoryById = new Map(categories.map(category => [category.id, category]));

const listings = [
  { id: 'thali', category: 'offers', title: '20% off Maharashtrian thalis', meta: 'Restaurant special', area: 'City centre', value: '20% off', date: '2026-12-12', description: 'A traditional thali with bhakri, seasonal vegetables, dal and rice. The sample offer applies to dine-in orders.' },
  { id: 'bicycle', category: 'market', title: 'City commuter bicycle', meta: 'Used · Good condition', area: 'Bus stand area', value: '₹4,500', date: '2026-12-11', description: 'A used commuter bicycle with a rear carrier, mudguards and a comfortable upright riding position. Local pickup is part of this example listing.' },
  { id: 'flat', category: 'properties', title: '2 BHK flat with balcony', meta: 'For rent · 850 sq ft', area: 'Beed Road', value: '₹11,500 / month', date: '2026-12-10', description: 'A two-bedroom flat with a balcony, separate kitchen and good natural light. The price, area and availability illustrate how a rental listing would appear.' },
  { id: 'makers', category: 'events', title: 'Weekend handmade market', meta: 'Crafts & culture', area: 'City centre', value: 'Free entry', date: '2026-12-14', description: 'A sample community market with pottery, textiles and handmade goods. A live event listing would show the organiser, exact venue and timing.' },
  { id: 'associate', category: 'jobs', title: 'Retail sales associate', meta: 'Full time · On site', area: 'Main market area', value: '₹12k–₹16k / month', date: '2026-12-13', description: 'A sample local job for someone comfortable helping customers, maintaining stock and handling the counter. An employer profile and application details would appear on a live listing.' },
  { id: 'street', category: 'news', title: 'Community street clean-up', meta: 'Neighbourhood update', area: 'Ambajogai', date: '2026-12-15', description: 'An example community update showing how a neighbourhood group could share details about a clean-up drive and invite residents to participate.' },
  { id: 'lunch', category: 'offers', title: 'Weekday lunch for two', meta: 'Dine-in offer', area: 'Main market area', value: '₹399 for two', date: '2026-12-08', description: 'A sample weekday lunch deal for two guests, showing how a restaurant can list the price, service hours and offer terms.' },
  { id: 'cycle-second', category: 'market', title: 'Steel-frame road bicycle', meta: 'Used · Owner listing', area: 'Beed Road', value: '₹6,200', date: '2026-12-09', description: 'A sample second-hand bicycle listing with local pickup. Buyers would be able to review the item condition and seller details before contacting the owner.' },
  { id: 'studio', category: 'properties', title: 'Furnished studio apartment', meta: 'For rent · 420 sq ft', area: 'City centre', value: '₹7,500 / month', date: '2026-12-07', description: 'A sample furnished studio rental with a compact kitchen and storage. This listing demonstrates how smaller rentals would appear in the directory.' },
  { id: 'pottery', category: 'events', title: 'Beginner pottery workshop', meta: 'Arts & workshops', area: 'Ambajogai', value: '₹350 / person', date: '2026-12-06', description: 'A sample beginner pottery session for people who want to try hand building. A confirmed workshop would list the instructor, materials and booking details.' },
  { id: 'office', category: 'jobs', title: 'Office and billing assistant', meta: 'Full time · On site', area: 'Beed Road', value: '₹14k–₹18k / month', date: '2026-12-05', description: 'A sample administrative role covering receipts, billing and daily records. A live listing would include the hiring organisation and its requirements.' },
  { id: 'library', category: 'news', title: 'A new neighbourhood reading group', meta: 'Community update', area: 'City centre', date: '2026-12-04', description: 'An example announcement for a local reading group. This format could include registration details, meeting times and the organiser’s name.' }
];
const listingsById = new Map(listings.map(listing => [listing.id, listing]));

const savedKey = 'ambajogai-preview-saved-v2';
const draftsKey = 'ambajogai-preview-drafts-v2';
function getStoredItems(key) {
  try {
    const items = JSON.parse(localStorage.getItem(key));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}
function storeItems(key, items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

const state = {
  view: 'explore',
  category: 'all',
  query: '',
  sort: 'featured',
  limit: 6,
  saved: new Set(getStoredItems(savedKey).filter(id => listingsById.has(id))),
  drafts: getStoredItems(draftsKey).filter(draft => draft && typeof draft.id === 'string' &&
    ['title', 'area', 'description', 'value'].every(key => typeof draft[key] === 'string') &&
    draft.category !== 'all' && categoryById.has(draft.category))
};
let draftToEdit = null;
let draftToDelete = null;
let detailId = null;
let toastTimer;

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, char => entities[char]);
}

function notify(message) {
  const toast = find('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}

function updateSavedCount() {
  const total = find('#saved-total');
  total.textContent = state.saved.size;
  total.hidden = state.saved.size === 0;
  find('#dashboard-saved').textContent = state.saved.size;
}

function visibleListings() {
  const keywords = state.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return listings.filter(listing => {
    if (state.view === 'saved' && !state.saved.has(listing.id)) return false;
    if (state.category !== 'all' && state.category !== listing.category) return false;
    const term = [listing.title, listing.meta, listing.area, listing.description, categoryById.get(listing.category).label].join(' ').toLocaleLowerCase();
    return keywords.every(keyword => term.includes(keyword));
  }).sort((first, second) => state.sort === 'newest' ? second.date.localeCompare(first.date) : 0);
}

function listingCard(listing) {
  const category = categoryById.get(listing.category);
  const saved = state.saved.has(listing.id);
  return '<article class="card">' +
    '<div class="card-media"><img alt="" src="' + imageForCategory(category.id) + '" width="512" height="512" loading="lazy">' +
    '<span class="card-badge">' + icon(category.icon) + escapeHtml(category.badge) + '</span></div>' +
    '<button class="icon-button card-save" type="button" data-save="' + listing.id + '" aria-label="Save ' + escapeHtml(listing.title) + '" aria-pressed="' + saved + '">' + icon('bookmark') + '</button>' +
    '<div class="card-content"><p class="card-meta">' + escapeHtml(listing.meta) + '</p><h3><button type="button" data-details="' + listing.id + '">' + escapeHtml(listing.title) + '</button></h3>' +
    '<div class="card-bottom"><span class="card-location">' + icon('pin') + escapeHtml(listing.area) + '</span>' +
    (listing.value ? '<strong class="card-price">' + escapeHtml(listing.value) + '</strong>' : '') + '</div></div></article>';
}

function renderFeed() {
  const isSaved = state.view === 'saved';
  const matches = visibleListings();
  find('#category-bar').querySelectorAll('[data-category]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.category === state.category));
  });
  find('#list-title').textContent = isSaved ? 'Saved listings' : state.query ? 'Search results' : categoryById.get(state.category).heading;
  find('#result-count').textContent = matches.length + (matches.length === 1 ? ' listing' : ' listings') + (isSaved ? ' saved' : '');
  find('#active-search').hidden = !state.query;
  find('#active-query').textContent = state.query ? 'Search: ' + state.query : '';
  find('#listing-grid').innerHTML = matches.slice(0, state.limit).map(listingCard).join('');
  find('#show-more').hidden = matches.length <= state.limit;
  find('#empty-state').hidden = matches.length > 0;
  find('#empty-title').textContent = isSaved ? 'No saved listings yet' : 'No matching listings';
  find('#empty-description').textContent = isSaved ? 'Use the bookmark button on a listing to save it here.' : 'Try a different search or choose another category.';
}

function renderDashboard() {
  updateSavedCount();
  find('#dashboard-drafts').textContent = state.drafts.length;
  const content = find('#drafts');
  if (state.drafts.length === 0) {
    content.innerHTML = '<div class="draft-empty"><p>You haven’t saved any drafts.</p><button class="button outline" type="button" data-create>Create a draft</button></div>';
    return;
  }
  content.innerHTML = state.drafts.map(draft => {
    const id = escapeHtml(draft.id);
    return '<div class="draft-row"><div><h3>' + escapeHtml(draft.title) + '</h3><p>' + escapeHtml(categoryById.get(draft.category).label) + ' · ' + escapeHtml(draft.area) +
      '</p></div><div class="draft-row-actions"><button class="button outline" type="button" data-edit="' + id + '">Edit</button>' +
      '<button class="button outline" type="button" data-delete="' + id + '">Delete</button></div></div>';
  }).join('');
}

function resetFilters() {
  state.category = 'all';
  state.query = '';
  state.sort = 'featured';
  state.limit = 6;
  find('#query').value = '';
  find('#sort').value = 'featured';
}

function showView(view, focus = true) {
  const changed = state.view !== view;
  if (changed) resetFilters();
  state.view = view;
  find('#explore-screen').hidden = view === 'dashboard';
  find('#dashboard-screen').hidden = view !== 'dashboard';
  find('.hero').hidden = view === 'saved';
  find('#category-bar').hidden = view === 'saved';
  page.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (view === 'dashboard') renderDashboard();
  else renderFeed();
  if (focus && changed) {
    window.scrollTo(0, 0);
    find(view === 'dashboard' ? '#dashboard-title' : view === 'saved' ? '#list-title' : '#main').focus({ preventScroll: true });
  }
}

function routeForHash() {
  const hash = location.hash.slice(1);
  if (hash === 'saved' || hash === 'dashboard') return hash;
  return 'explore';
}

function navigate(view) {
  if (page === document && location.hash !== '#' + view) history.pushState({}, '', '#' + view);
  showView(view);
}

function filterToCategory(id) {
  state.category = id;
  state.limit = 6;
  renderFeed();
}

function detailSaveButton(listing) {
  const saved = state.saved.has(listing.id);
  return '<button class="button ' + (saved ? 'outline' : 'gold') + '" type="button" data-save="' + listing.id + '" aria-pressed="' + saved + '">' +
    icon('bookmark') + (saved ? 'Saved' : 'Save listing') + '</button>';
}

function openDetails(id) {
  const listing = listingsById.get(id);
  if (!listing) return;
  const category = categoryById.get(listing.category);
  detailId = id;
  find('#listing-detail').innerHTML = '<img class="detail-media" alt="" src="' + imageForCategory(category.id) + '">' +
    '<div class="detail-copy"><div class="kicker">' + escapeHtml(category.label) + '</div><h2 id="detail-title">' + escapeHtml(listing.title) + '</h2>' +
    '<p>' + icon('pin') + ' ' + escapeHtml(listing.area) + ' · ' + escapeHtml(listing.meta) + '</p>' +
    (listing.value ? '<p class="detail-price">' + escapeHtml(listing.value) + '</p>' : '') +
    '<p>' + escapeHtml(listing.description) + '</p><p class="detail-note">Sample listing · For demonstration</p>' +
    '<div id="detail-save-control">' + detailSaveButton(listing) + '</div></div>';
  find('#listing-dialog').showModal();
}

function toggleSaved(id, control) {
  const listing = listingsById.get(id);
  if (!listing) return;
  const wasSaved = state.saved.has(id);
  if (wasSaved) state.saved.delete(id);
  else state.saved.add(id);
  const didPersist = storeItems(savedKey, [...state.saved]);
  updateSavedCount();
  if (state.view === 'saved') {
    renderFeed();
    if (!find('#listing-dialog').open) {
      (find('#listing-grid [data-save]') || find('#list-title')).focus({ preventScroll: true });
    }
  } else {
    const button = find('.card-save[data-save="' + id + '"]');
    if (button) button.setAttribute('aria-pressed', String(!wasSaved));
  }
  if (find('#listing-dialog').open && detailId === id) {
    find('#detail-save-control').innerHTML = detailSaveButton(listing);
    if (control.closest('#listing-dialog')) find('#detail-save-control button').focus();
  }
  notify(wasSaved ? 'Listing removed from saved.' : didPersist ? 'Listing saved.' : 'Saved for this session.');
}

function openDraft(id = null) {
  const draft = id ? state.drafts.find(item => item.id === id) : null;
  draftToEdit = draft?.id ?? null;
  const form = find('#draft-form');
  form.reset();
  find('#draft-error').hidden = true;
  find('#form-title').textContent = draft ? 'Edit draft' : 'Post a listing';
  if (draft) {
    for (const field of ['category', 'title', 'area', 'value', 'description']) form.elements.namedItem(field).value = draft[field];
  } else if (state.view === 'explore' && state.category !== 'all') {
    form.elements.namedItem('category').value = state.category;
  }
  find('#draft-dialog').showModal();
}

function saveDraft(event) {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  const draft = {
    id: draftToEdit || 'draft-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    category: String(values.get('category')),
    title: String(values.get('title')).trim(),
    area: String(values.get('area')).trim(),
    value: String(values.get('value')).trim(),
    description: String(values.get('description')).trim()
  };
  if (draft.title.length < 5 || !draft.area || draft.description.length < 15 || draft.category === 'all' || !categoryById.has(draft.category)) {
    const error = find('#draft-error');
    error.textContent = 'Choose a category, enter an area, and provide a title and description.';
    error.hidden = false;
    return;
  }
  if (draftToEdit) state.drafts = state.drafts.map(item => item.id === draftToEdit ? draft : item);
  else state.drafts.unshift(draft);
  const didPersist = storeItems(draftsKey, state.drafts);
  find('#draft-dialog').close();
  navigate('dashboard');
  notify(didPersist ? 'Draft saved.' : 'Draft saved for this session.');
}

function confirmDeleteDraft(id) {
  const draft = state.drafts.find(item => item.id === id);
  if (!draft) return;
  draftToDelete = id;
  find('#delete-description').textContent = draft.title;
  find('#delete-dialog').showModal();
}

page.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
find('#category-bar').innerHTML = categories.map(category =>
  '<button class="category" type="button" data-category="' + category.id + '" aria-pressed="false">' +
  icon(category.icon) + escapeHtml(category.label) + '</button>').join('');
find('#draft-category').innerHTML = '<option value="">Select a category</option>' + categories.slice(1).map(category =>
  '<option value="' + category.id + '">' + escapeHtml(category.label) + '</option>').join('');

page.addEventListener('click', event => {
  const control = event.target.closest('button,a');
  if (!control) return;
  const href = control.getAttribute('href');
  if (['#explore', '#saved', '#dashboard'].includes(href)) {
    event.preventDefault();
    if (href === '#explore' && state.view === 'explore') {
      resetFilters();
      renderFeed();
      window.scrollTo(0, 0);
    } else {
      navigate(href.slice(1));
    }
  } else if (control.dataset.category) filterToCategory(control.dataset.category);
  else if (control.dataset.save) toggleSaved(control.dataset.save, control);
  else if (control.dataset.details) openDetails(control.dataset.details);
  else if (control.dataset.edit) openDraft(control.dataset.edit);
  else if (control.dataset.delete) confirmDeleteDraft(control.dataset.delete);
  else if (control.hasAttribute('data-create')) openDraft();
  else if (control.hasAttribute('data-close')) control.closest('dialog').close();
});

page.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
}));

find('#city-search').addEventListener('submit', event => {
  event.preventDefault();
  state.query = find('#query').value.trim();
  state.category = 'all';
  state.limit = 6;
  renderFeed();
  find('#list-title').focus({ preventScroll: true });
  find('#directory').scrollIntoView({ block: 'start' });
});
find('#clear-search').addEventListener('click', () => { resetFilters(); renderFeed(); find('#list-title').focus(); });
find('#sort').addEventListener('change', event => { state.sort = event.target.value; state.limit = 6; renderFeed(); });
find('#show-more').addEventListener('click', () => {
  const previousLimit = state.limit;
  state.limit += 6;
  renderFeed();
  find('#listing-grid').querySelectorAll('[data-details]')[previousLimit]?.focus();
});
find('#reset-feed').addEventListener('click', () => { resetFilters(); navigate('explore'); find('#directory').scrollIntoView(); });
find('#draft-form').addEventListener('submit', saveDraft);
find('#delete-confirm').addEventListener('click', () => {
  if (!draftToDelete) return;
  state.drafts = state.drafts.filter(draft => draft.id !== draftToDelete);
  storeItems(draftsKey, state.drafts);
  draftToDelete = null;
  find('#delete-dialog').close();
  renderDashboard();
  find('#draft-title').scrollIntoView({ block: 'nearest' });
  notify('Draft deleted.');
});
if (page === document) window.addEventListener('popstate', () => showView(routeForHash()));
updateSavedCount();
showView(page === document ? routeForHash() : 'explore', false);
