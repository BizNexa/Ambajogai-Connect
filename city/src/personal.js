import { rows, assert } from './auth.js'
import { modules, profiles, spec, labels, choices, numeric, links, canPost, canReview, oldRecord, openEditFor, allowed, dateValue, catalogLimit, catalogKinds } from './domain.js'
import { h, input, hidden, list, btn, field, form, link, stages, stageBadgeClass, actions, svgIcon } from './view.js'

function controls(c, p) {
  const { L, u, t } = c
  const buttons = allowed(p, u).map(k => btn(t(actions[k]), 'status', k, k === 'rejected' || k === 'suspended' ? 'btn btn-ghost btn-sm' : 'btn btn-sm')).join('')
  const flags = u.can('manage') && u.id !== p.owner && p.status === 'published'
    ? btn(t(p.featured ? 'Unfeature|निवडकातून काढा' : 'Feature|निवडक करा'), 'status', 'featured', 'btn btn-gold-outline btn-sm') +
      (profiles.includes(p.module) ? btn(t(p.verified ? 'Remove verification|पडताळणी काढा' : 'Verify business|व्यवसाय पडताळा'), 'status', 'verified', 'btn btn-gold-outline btn-sm') : '')
    : ''
  return `<div class="row">${u.id === p.owner && p.status === 'suspended' ? '' : link(L + '/edit/' + p.id, t('Edit|बदला'), 'btn btn-ghost btn-sm')}${buttons || flags ? form(L + '/change', hidden('id', p.id) + hidden('version', p.version) + (u.id === p.owner ? '' : input('reason', '', 'text', `placeholder="${t('Reason|कारण')}" maxlength="400"`)) + buttons + flags, 'class="row"') : ''}</div>`
}

function catalogEditor(c, m, items = []) {
  const { t } = c
  if (!profiles.includes(m)) return ''
  return `<fieldset class="catalog-editor"><legend>${t('Product and service catalogue|उत्पादने व सेवांची यादी')}</legend>${hidden('catalogMode', '1')}<p>${t('Add up to 12 items. Leave unused items empty; leave the price blank for an enquiry. Catalogue changes require review.|१२ पर्यंत वस्तू जोडा. न वापरलेली रकाने रिकामी ठेवा; चौकशीसाठी किंमत रिकामी ठेवा. बदलांची तपासणी होईल.')}</p>${Array.from({ length: catalogLimit }, (_, i) => {
    const x = items[i] || {}, key = k => 'catalog' + k + i
    return `<details${x.name || i === 0 ? ' open' : ''}><summary>${h(x.name || t('Item|वस्तू') + ' ' + (i + 1))}</summary><div class="catalog-fields">${field(t('Name|नाव'), input(key('Name'), x.name, 'text', 'maxlength="100"'))}${field(t('Marathi name|मराठी नाव'), input(key('NameMr'), x.nameMr, 'text', 'maxlength="100"'))}${field(t('Type|प्रकार'), list(key('Kind'), Object.entries(catalogKinds).filter(([k]) => m === 'food' || k !== 'menu').map(([k, v]) => [k, t(v)]), x.kind, t('Select type|प्रकार निवडा')))}${field(t('Price ₹|किंमत ₹'), input(key('Price'), x.price, 'number', 'min="0" max="999999999.99" step="0.01"'))}${field(t('Description|वर्णन'), input(key('Description'), x.description, 'text', 'maxlength="400"'))}${field(t('Marathi description|मराठी वर्णन'), input(key('DescriptionMr'), x.descriptionMr, 'text', 'maxlength="400"'))}</div></details>`
  }).join('')}</fieldset>`
}

function profileCompleteness(p) {
  const d = JSON.parse(p.details || '{}')
  const checks = [
    Boolean(d.images?.length),
    Boolean(d.address),
    Boolean(d.hours),
    Boolean(d.contact),
    Boolean(d.catalog?.length || d.products || d.menu),
  ]
  const done = checks.filter(Boolean).length
  return Math.round((done / checks.length) * 100)
}

async function editor(c, id) {
  const { u, q, L, e, mod, t, layout, places, cats } = c
  const p = id ? await oldRecord(e, id) : null
  const m = p?.module || q.module
  const title = t('Post an ad|जाहिरात द्या')

  if (!m) {
    const citizenKeys = ['market', 'property', 'jobs', 'events', 'community'].filter(k => canPost(u, k))
    const businessKeys = ['business', 'food', 'services', 'healthcare', 'education', 'travel'].filter(k => canPost(u, k))
    const promoKeys = ['offers', 'ads', 'news'].filter(k => canPost(u, k))
    const groupHtml = (heading, desc, keys) => keys.length
      ? `<section class="post-group"><h2>${heading}</h2><p>${desc}</p><div class="tiles">${keys.map(k => `<a href="${L}/post?module=${k}"><b>${svgIcon(k, 21)}</b><span class="tile-meta"><strong>${h(mod(k))}</strong><small>${t('Create listing →|नोंद करा →')}</small></span></a>`).join('')}</div></section>`
      : ''
    return layout(title,
      `<section class="page-banner compact-banner"><span class="eyebrow">${t('Free submission|मोफत नोंदणी')}</span><h1>${title}</h1><p>${t('Free to post. Every listing is reviewed before going public. For offers and ads, first publish a business profile.|मोफत जाहिरात. प्रत्येक नोंद तपासली जाते. ऑफर व जाहिरातीसाठी प्रथम व्यवसाय नोंदवा.')}</p></section>` +
      groupHtml(t('Resident classifieds|रहिवाशांच्या जाहिराती'), t('Sell goods, list homes, share job openings, events or community updates.|वस्तू विक्री, घरे, नोकऱ्या, कार्यक्रम किंवा समुदाय माहिती.'), citizenKeys) +
      groupHtml(t('Business & service profiles|व्यवसाय व सेवा प्रोफाइल'), t('Build a searchable profile with products, restaurant menus, hours and contact details.|उत्पादने, मेनू, वेळा आणि संपर्कासह व्यवसाय प्रोफाइल तयार करा.'), businessKeys) +
      groupHtml(t('Promotions & editorial|प्रमोशन व संपादकीय'), t('Available for approved business accounts and editors.|मंजूर व्यवसाय खाती व संपादकांसाठी उपलब्ध.'), promoKeys) +
      (promoKeys.length === 0 ? `<div class="review-notice">${t('Want to post dated Offers or Advertisements? First publish a Business, Food or Services profile — then offer posting unlocks automatically.|ऑफर किंवा जाहिरात पोस्ट करायची आहे का? प्रथम व्यवसाय, खाद्य किंवा सेवा प्रोफाइल प्रकाशित करा.')}</div>` : '')
    )
  }

  assert(Object.hasOwn(modules, m) && (p && p.owner !== u.id ? canReview(u, m) : canPost(u, m)), 403)
  const pendingEdit = p && p.status === 'published' ? await openEditFor(e, p.id) : null
  const activeRec = pendingEdit || p
  const details = activeRec ? JSON.parse(activeRec.details) : {}
  const v = activeRec ? { ...activeRec, ...details, starts: dateValue(activeRec.starts), ends: dateValue(activeRec.ends) } : {}
  const parents = ['offers', 'ads'].includes(m)
    ? (await rows(e, `SELECT id,title FROM live WHERE owner=? AND module IN ('business','services','food','education','healthcare','travel') LIMIT 100`, p?.owner || u.id)).map(x => [x.id, x.title])
    : []

  // Group fields into intuitive guided wizard sections (all remain live in DOM for zero-friction accessibility & tests!)
  const makeControl = raw => {
    const k = raw.replace('!', ''), req = raw.endsWith('!'), attr = req ? 'required' : '', opts = choices(m, k)
    const control = opts
      ? list(k, opts.map(x => [x.split('|')[0], t(x)]), v[k], '—', req)
      : k === 'parent'
        ? list(k, parents, v[k], '—', true)
        : ['body', 'bodyMr', 'menu', 'products'].includes(k)
          ? `<textarea name="${k}" ${attr}>${h(v[k])}</textarea>`
          : input(k, v[k], numeric.includes(k) ? 'number' : links.includes(k) ? 'url' : ['starts', 'ends'].includes(k) ? 'datetime-local' : ['contact', 'whatsapp'].includes(k) ? 'tel' : 'text', attr + (['contact', 'whatsapp'].includes(k) ? ' pattern="[6-9][0-9]{9}" placeholder="10 digits"' : numeric.includes(k) ? ' min="0"' : ''))
    return field((k === 'price' && m === 'jobs' ? t('Minimum monthly salary ₹|किमान मासिक वेतन ₹') : t(labels[k])) + (req ? ' *' : ''), control)
  }

  const allSpec = spec(m)
  const contactKeys = new Set(['ownerName', 'contact', 'whatsapp', 'address', 'maps', 'website', 'social', 'hours', 'seller'])
  const extraKeys = new Set(['titleMr', 'bodyMr', 'seo', 'description', 'slug'])
  const coreFields = allSpec.filter(r => { const k = r.replace('!', ''); return !contactKeys.has(k) && !extraKeys.has(k) })
  const contactFields = allSpec.filter(r => contactKeys.has(r.replace('!', '')))
  const extraFields = allSpec.filter(r => extraKeys.has(r.replace('!', '')))

  const existingMedia = [
    ...(details.images || []).map(key => `<label class="media-existing"><img class="thumb" src="/media/${key}/small" alt="">${input('remove-' + key, 1, 'checkbox')}${t('Remove photo|फोटो काढा')}</label>`),
    ...(details.videos || []).map(key => `<label class="media-existing"><video class="thumb" src="/media/${key}" controls playsinline preload="metadata" aria-label="${t('Existing video|सध्याचा व्हिडिओ')}"></video>${input('remove-' + key, 1, 'checkbox')}${t('Remove video|व्हिडिओ काढा')}</label>`),
  ].join('')
  const mediaLabel = t('Photos or videos · up to 6 files (first photo is the cover)|फोटो किंवा व्हिडिओ · ६ फाइलपर्यंत (पहिला फोटो मुखपृष्ठ)')

  const wizardNav = `<nav class="wizard-steps" aria-label="${t('Submission steps|नोंदणी टप्पे')}">
    <a href="#step-core" class="wizard-step active"><b>1</b><span>${t('Basics & price|माहिती व किंमत')}</span></a>
    <a href="#step-media" class="wizard-step"><b>2</b><span>${t('Photos|फोटो')}</span></a>
    <a href="#step-contact" class="wizard-step"><b>3</b><span>${t('Area & contact|परिसर व संपर्क')}</span></a>
    <a href="#step-extras" class="wizard-step"><b>4</b><span>${t('Marathi & extras|मराठी व अधिक')}</span></a>
  </nav>`

  const livePreview = `<aside class="preview-aside" aria-label="${t('Live card preview|थेट कार्ड नमुना')}">
    <div class="rail-card featured-rail">
      <span class="eyebrow">${t('Live preview|थेट नमुना')}</span>
      <article class="card preview-card">
        <div class="card-media">
          <div class="card-media-placeholder" data-preview-cover>${svgIcon(m, 30)}<span>${h(mod(m))}</span></div>
          <div class="card-overlay-badges"><span class="badge badge-module">${h(mod(m))}</span></div>
        </div>
        <div class="card-body">
          <div class="card-price-top" data-preview-price>${v.price ? '₹' + Number(v.price).toLocaleString('en-IN') : '₹ —'}</div>
          <h3 data-preview-title>${h(v.title || t('Your listing title appears here|तुमचे शीर्षक येथे दिसेल'))}</h3>
          <div class="card-foot"><span class="card-loc">${svgIcon('pin', 12)} <span data-preview-loc>${t('Ambajogai|अंबाजोगाई')}</span></span><span class="card-expiry">${t('Preview|नमुना')}</span></div>
        </div>
      </article>
      <p class="cred-note" data-draft-status>${t('Drafts auto-save locally in your browser while you type.|टाइप करताना मसुदा आपोआप तुमच्या ब्राउझरमध्ये जतन होतो.')}</p>
      ${!p ? `<button type="button" class="btn btn-ghost btn-sm btn-block" data-clear-draft>${t('Clear local draft|मसुदा पुसा')}</button>` : ''}
    </div>
  </aside>`

  const editLiveBanner = p && p.status === 'published'
    ? `<div class="review-notice edit-pending-banner"><strong>${t('Live version stays online:|सक्रिय आवृत्ती ऑनलाइन राहील:')}</strong> ${t('Your edits are staged for admin approval. Visitors keep seeing the approved version until this edit is approved.|तुमचे बदल प्रशासकाच्या मंजुरीसाठी पाठवले जातील. मंजुरी मिळेपर्यंत जुनी मंजूर जाहिरात लोकांना दिसत राहील.')}${pendingEdit ? ` <span class="badge ${stageBadgeClass(pendingEdit.status)}">${t(stages[pendingEdit.status])}</span>${pendingEdit.reason ? ` — ${h(pendingEdit.reason)}` : ''}` : ''}</div>`
    : `<p class="review-notice">${t('Your post stays private until a moderator approves and publishes it.|मॉडरेटरची मंजुरी आणि प्रकाशन होईपर्यंत तुमची जाहिरात खाजगी राहील.')}</p>`

  return layout(title,
    `<section class="page-banner compact-banner"><span class="eyebrow">${t('Submission form|नोंदणी अर्ज')}</span><h1>${mod(m)}</h1><p>${t('Edits return to review. Only enter contact details you agree to publish.|बदल पुन्हा तपासले जातील. सार्वजनिक संपर्क माहितीच द्या.')}</p></section>` +
    wizardNav +
    editLiveBanner +
    `<div class="post-layout">` +
    form(
      L + '/submit',
      hidden('module', m) +
        hidden('version', p?.version) +
        hidden('id', p?.id) +
        `<section id="step-core" class="wizard-card"><h2>1. ${t('Category, title & price|प्रकार, शीर्षक व किंमत')}</h2><div class="sheet-grid">` +
          field(t('Category|प्रकार') + ' *', list('category', await cats(m), v.category, '—', true)) +
          field(t('Area|परिसर') + ' *', list('location', await places(), v.location, '—', true)) +
          coreFields.map(makeControl).join('') +
        `</div></section>` +
        `<section id="step-media" class="wizard-card"><h2>2. ${t('Photos & video|फोटो व व्हिडिओ')}</h2>` +
          (existingMedia ? `<div class="media-grid">${existingMedia}</div>` : '') +
          field(mediaLabel, '<input type="file" name="images" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm">') +
        `</section>` +
        `<section id="step-contact" class="wizard-card"><h2>3. ${t('Public contact details|सार्वजनिक संपर्क तपशील')}</h2><p class="hint-text">${t('Only share phone/WhatsApp numbers meant for buyers or customers. Your private sign-in number is never shown.|फक्त ग्राहकांसाठी असलेलाच नंबर द्या. खाजगी लॉग इन नंबर कधीही दिसत नाही.')}</p><div class="sheet-grid">` +
          contactFields.map(makeControl).join('') +
        `</div></section>` +
        `<section id="step-extras" class="wizard-card"><h2>4. ${t('Marathi translation, SEO & catalogue|मराठी माहिती, एसईओ व यादी')}</h2><div class="sheet-grid">` +
          extraFields.map(makeControl).join('') +
        `</div>` + catalogEditor(c, m, details.catalog) + `</section>` +
        `<div class="wizard-submit">${btn(t('Submit for review|तपासणीसाठी पाठवा'), 'intent', 'submit')}${btn(t('Save draft|मसुदा जतन करा'), 'intent', 'draft', 'btn btn-ghost')}</div>`,
      `class="wizard-form" enctype="multipart/form-data" data-post-wizard data-draft-key="ag-draft-${h(m)}-${h(p?.id || 'new')}"`
    ) + livePreview + `</div>`
  )
}

async function account(c) {
  const { e, u, L, t, page, pager, cards, mod, layout } = c
  const [posts, saved, notes, openEdits] = await Promise.all([
    rows(e, "SELECT p.*,(SELECT sum(n) FROM metrics WHERE item=p.id AND kind='view') views FROM posts p WHERE owner=? ORDER BY updated DESC LIMIT 13 OFFSET ?", u.id, (page - 1) * 12),
    rows(e, 'SELECT p.* FROM live p JOIN saved s ON p.id=s.post WHERE s.uid=? ORDER BY p.updated DESC LIMIT 24', u.id),
    rows(e, 'SELECT message,title FROM notices n LEFT JOIN posts p ON n.post=p.id WHERE uid=? ORDER BY n.id DESC LIMIT 20', u.id),
    rows(e, "SELECT id,post,title,status,reason,version,updated FROM post_edits WHERE owner=? AND status IN ('pending','review','changes','rejected') ORDER BY updated DESC LIMIT 30", u.id),
  ])
  const editByPost = new Map()
  for (const ed of openEdits) if (!editByPost.has(ed.post)) editByPost.set(ed.post, ed)
  const title = t('My account|माझे खाते')
  const profilePost = posts.find(p => profiles.includes(p.module))
  const completeness = profilePost ? profileCompleteness(profilePost) : null

  return layout(title,
    `<div class="row"><h1>${title}</h1>${link(L + '/post', '＋ ' + t('Post an ad|जाहिरात द्या'), 'btn btn-sm')}${form(L + '/logout', btn(t('Sign out|लॉग आउट'), '', '', 'btn btn-ghost btn-sm'))}</div>` +
    `<div class="panel profile-card">
      <div class="profile-meta">
        <span class="badge badge-verified">${svgIcon('check', 13)} ${u.email && !/^[6-9]\d{9}$/.test(u.phone) ? t('Email confirmed|ईमेल तपासला') : t('Mobile confirmed|मोबाइल तपासला')}</span>
        <strong>${h(/^[6-9]\d{9}$/.test(u.phone) ? u.phone : u.email || '—')}</strong>
        <span class="badge badge-gold">${u.has('business') ? t('Business|व्यवसाय') : t('Citizen|नागरिक')}</span>
      </div>
      ${form(L + '/profile', input('name', u.name, 'text', 'placeholder="Name / नाव" maxlength="70" required') + btn(t('Save name|नाव जतन करा'), '', '', 'btn btn-sm'), 'class="row"')}
    </div>` +
    (completeness !== null ? `<div class="panel completeness-card">
      <div class="account-listing-head">
        <strong>${t('Business profile completeness|व्यवसाय प्रोफाइल पूर्णता')}</strong>
        <span class="badge badge-gold">${completeness}%</span>
      </div>
      <div class="meter-track" role="progressbar" aria-valuenow="${completeness}" aria-valuemin="0" aria-valuemax="100"><span class="meter-fill" data-width="${completeness}"></span></div>
      <p><small>${t('Add photos, address, opening hours, contact & menu/catalogue to build instant local trust.|विश्वास वाढवण्यासाठी फोटो, पत्ता, वेळ, संपर्क व मेनू/यादी जोडा.')}</small></p>
    </div>` : '') +
    `<section class="section-block compact"><h2>${t('My listings|माझ्या जाहिराती')}</h2>` +
    (posts.slice(0, 12).map(p => {
      const ed = editByPost.get(p.id)
      const editNote = ed
        ? `<div class="review-notice edit-pending-banner"><span class="badge ${stageBadgeClass(ed.status)}">${t('Edit:|बदल:')} ${t(stages[ed.status])}</span> ${h(ed.title)}${ed.reason ? ` — ${h(ed.reason)}` : ''}${['pending', 'review', 'changes'].includes(ed.status) ? ' ' + form(L + '/withdraw-edit', hidden('editId', ed.id) + btn(t('Withdraw edit|बदल मागे घ्या'), '', '', 'btn btn-ghost btn-sm'), 'class="inline-form"') : ''}</div>`
        : ''
      return `<article class="panel account-listing">
      <div class="account-listing-head">
        <small>${h(mod(p.module))} · ${p.views || 0} ${t('views|वेळा पाहिले')}</small>
        <span class="badge ${stageBadgeClass(p.status)}">${t(stages[p.status])}</span>
      </div>
      <h3>${h(p.title)}</h3>
      ${p.reason ? `<p>${h(p.reason)}</p>` : ''}
      ${editNote}
      ${controls(c, p)}
    </article>`
    }).join('') || `<div class="empty"><h3>${t('No submissions yet|अजून कोणतीही जाहिरात नाही')}</h3><p>${t('Share a local item, home, job, event or business profile for free.|वस्तू, घर, नोकरी, कार्यक्रम किंवा व्यवसाय प्रोफाइल मोफत पोस्ट करा.')}</p>${link(L + '/post', t('Create your first listing →|पहिली जाहिरात द्या →'), 'btn btn-sm')}</div>`) +
    pager(posts.length > 12) + `</section>` +
    `<section class="section-block compact"><h2>${t('Notifications|सूचना')}</h2>` +
    (notes.map(n => `<div class="notice-row"><strong>${h(n.title || t('Account|खाते'))}</strong> · ${h(n.message.replace(/^\w+/, k => Object.hasOwn(stages, k) ? t(stages[k]) : k))}</div>`).join('') || `<p>${t('No notifications yet.|अद्याप सूचना नाहीत.')}</p>`) + `</section>` +
    `<section class="section-block compact"><h2>${t('Saved|जतन केलेले')}</h2>${saved.length ? cards(saved) : `<p>${t('Save listings while browsing to keep them handy here.|ब्राउझ करताना जाहिराती जतन करा, त्या येथे दिसतील.')}</p>`}</section>`
  )
}

export { editor, account, controls }
