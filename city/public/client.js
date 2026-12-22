// Ambajogai.com — progressive enhancements (CSP-safe, zero inline JS).

const lang = document.documentElement.lang === 'mr' ? 'mr' : 'en'
const mr = lang === 'mr'

// ─── Toast Helper ───
function showToast(message, ms = 2600) {
  let toast = document.querySelector('#toast')
  if (!toast) {
    toast = document.createElement('div')
    toast.id = 'toast'
    toast.setAttribute('role', 'status')
    toast.setAttribute('aria-live', 'polite')
    document.body.append(toast)
  }
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(showToast.t)
  showToast.t = setTimeout(() => toast.classList.remove('show'), ms)
}

// ─── Daylight Warm-Ivory / Dark Black-and-Gold Theme Toggle ───
const THEME_KEY = 'ag-theme'
const applyTheme = mode => {
  if (mode === 'light') document.documentElement.dataset.theme = 'light'
  else delete document.documentElement.dataset.theme
}
try {
  const savedTheme = localStorage.getItem(THEME_KEY)
  if (savedTheme === 'light' || savedTheme === 'dark') applyTheme(savedTheme)
} catch {}
for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
    applyTheme(next)
    try { localStorage.setItem(THEME_KEY, next) } catch {}
    showToast(next === 'light' ? (mr ? 'उजळ थीम सुरू' : 'Daylight theme on') : (mr ? 'गडद थीम सुरू' : 'Dark theme on'))
  })
}

// ─── Persistent Location Picker (header) ───
const LOC_KEY = 'ag-loc'
const locPicker = document.querySelector('[data-loc-picker]')
if (locPicker) {
  try {
    const cur = new URLSearchParams(location.search).get('location')
    const saved = localStorage.getItem(LOC_KEY)
    if (!cur && saved && [...locPicker.options].some(o => o.value === saved)) locPicker.value = saved
  } catch {}
  locPicker.addEventListener('change', () => {
    const val = locPicker.value
    try { if (val) localStorage.setItem(LOC_KEY, val); else localStorage.removeItem(LOC_KEY) } catch {}
    const u = new URL(location.href)
    if (/\/(search|business|food|market|property|jobs|services|news|events|education|healthcare|travel|community|offers|ads)\/?$/.test(u.pathname)) {
      if (val) u.searchParams.set('location', val); else u.searchParams.delete('location')
      u.searchParams.delete('page')
      location.href = u.toString()
    } else if (val) {
      const target = locPicker.getAttribute('data-search-url') || ('/' + lang + '/search')
      location.href = target + '?location=' + encodeURIComponent(val)
    }
  })
}

// ─── Live Search Suggestions via datalist + recent search memory ───
const query = document.querySelector('input[list="ideas"]')
let timer, controller
query?.addEventListener('input', () => {
  clearTimeout(timer)
  controller?.abort()
  const value = query.value.trim()
  const target = document.querySelector('#ideas')
  if (!target) return
  target.replaceChildren()
  if (value.length < 2) return
  timer = setTimeout(async () => {
    controller = new AbortController()
    try {
      const base = document.documentElement.dataset.base || ''
      const response = await fetch(base + '/' + lang + '/suggest?q=' + encodeURIComponent(value), { signal: controller.signal })
      if (response.ok) {
        for (const item of await response.json()) target.append(new Option(item.category, item.title))
      }
    } catch {}
  }, 240)
})

// Attach remembered location on hero search submit when not already set
for (const f of document.querySelectorAll('form.search')) {
  f.addEventListener('submit', () => {
    try {
      const loc = localStorage.getItem(LOC_KEY)
      if (loc && !f.querySelector('input[name="location"]')) {
        const hi = document.createElement('input')
        hi.type = 'hidden'; hi.name = 'location'; hi.value = loc
        f.append(hi)
      }
    } catch {}
  })
}

// ─── Guest 1-Tap Save / Heart Toggle (localStorage) ───
const SAVES_KEY = 'ag-saved'
const readSaves = () => {
  try { return JSON.parse(localStorage.getItem(SAVES_KEY) || '[]') } catch { return [] }
}
const writeSaves = list => {
  try { localStorage.setItem(SAVES_KEY, JSON.stringify(list)) } catch {}
}
const syncHearts = () => {
  const saved = new Set(readSaves().map(x => x.id))
  for (const el of document.querySelectorAll('[data-save-card]')) {
    const id = el.getAttribute('data-save-card')
    const active = saved.has(id)
    el.classList.toggle('is-saved', active)
    el.setAttribute('aria-pressed', active ? 'true' : 'false')
  }
}
syncHearts()
document.addEventListener('click', event => {
  const el = event.target.closest('[data-save-card]')
  if (!el) return
  event.preventDefault()
  event.stopPropagation()
  const id = el.getAttribute('data-save-card')
  const title = el.getAttribute('data-save-title') || ''
  const list = readSaves()
  const idx = list.findIndex(x => x.id === id)
  if (idx >= 0) {
    list.splice(idx, 1)
    writeSaves(list)
    showToast(mr ? 'जतन केलेले काढले' : 'Removed from saved')
  } else {
    list.unshift({ id, title, at: Date.now() })
    writeSaves(list.slice(0, 50))
    showToast(mr ? 'जतन केले!' : 'Saved!')
  }
  syncHearts()
})

// ─── Unified Home "Fresh in Ambajogai" Tabbed Feed ───
const freshGrid = document.querySelector('[data-fresh-grid]')
if (freshGrid) {
  const tabs = [...document.querySelectorAll('[data-feed-tab]')]
  const cards = [...freshGrid.querySelectorAll('.card')]
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-feed-tab')
      tabs.forEach(t => {
        const active = t === tab
        t.classList.toggle('active', active)
        t.setAttribute('aria-selected', active ? 'true' : 'false')
      })
      let shown = 0
      for (const card of cards) {
        const match = target === 'all' || card.getAttribute('data-module') === target
        card.hidden = !match
        if (match) shown++
      }
      let emptyMsg = freshGrid.querySelector('.feed-tab-empty')
      if (!shown) {
        if (!emptyMsg) {
          emptyMsg = document.createElement('div')
          emptyMsg.className = 'empty feed-tab-empty'
          emptyMsg.innerHTML = `<p>${mr ? 'या विभागात नवीन नोंद नाही.' : 'No recent listings in this tab yet.'}</p><a class="btn btn-sm" href="${document.documentElement.dataset.base || ''}/${lang}/${target}">${mr ? 'विभाग पहा →' : 'Open section →'}</a>`
          freshGrid.append(emptyMsg)
        }
        emptyMsg.hidden = false
      } else if (emptyMsg) {
        emptyMsg.hidden = true
      }
    })
  }
}

// ─── Filter Sheet Drawer (Category / Search pages) ───
const filterSheet = document.querySelector('#filter-sheet')
const filterToggles = [...document.querySelectorAll('[data-filter-toggle]')]
const closeFilters = (restore = true) => {
  if (!filterSheet || filterSheet.hidden) return
  filterSheet.hidden = true
  document.body.classList.remove('drawer-open')
  filterToggles.forEach(b => b.setAttribute('aria-expanded', 'false'))
  if (restore) filterToggles[0]?.focus()
}
filterToggles.forEach(b => b.addEventListener('click', () => {
  if (!filterSheet) return
  if (filterSheet.hidden) {
    filterSheet.hidden = false
    document.body.classList.add('drawer-open')
    filterToggles.forEach(t => t.setAttribute('aria-expanded', 'true'))
    filterSheet.querySelector('select,input,button')?.focus()
  } else closeFilters()
}))
filterSheet?.addEventListener('click', e => { if (e.target.closest('[data-filter-close]')) closeFilters() })

// ─── Photo Gallery Counter + Lightbox Viewer ───
const lightbox = document.querySelector('#lightbox')
const lbBtns = [...document.querySelectorAll('[data-lightbox-src]')]
if (lightbox && lbBtns.length) {
  const lbImg = document.querySelector('#lightbox-img')
  const lbCap = document.querySelector('#lightbox-caption')
  const sources = lbBtns.map(b => b.getAttribute('data-lightbox-src'))
  let idx = 0
  const show = i => {
    idx = (i + sources.length) % sources.length
    lbImg.src = sources[idx]
    lbCap.textContent = `${idx + 1} / ${sources.length}`
    const gCount = document.querySelector('[data-gallery-count]')
    if (gCount) gCount.textContent = `${idx + 1} / ${sources.length}`
  }
  const closeLb = () => {
    lightbox.hidden = true
    document.body.classList.remove('drawer-open')
    lbBtns[idx]?.focus()
  }
  lbBtns.forEach(b => b.addEventListener('click', () => {
    show(Number(b.getAttribute('data-lightbox-index')) || 0)
    lightbox.hidden = false
    document.body.classList.add('drawer-open')
    lightbox.querySelector('[data-lb-close]')?.focus()
  }))
  lightbox.querySelector('[data-lb-close]')?.addEventListener('click', closeLb)
  lightbox.querySelector('[data-lb-prev]')?.addEventListener('click', () => show(idx - 1))
  lightbox.querySelector('[data-lb-next]')?.addEventListener('click', () => show(idx + 1))
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLb() })
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return
    if (e.key === 'Escape') closeLb()
    if (e.key === 'ArrowLeft') show(idx - 1)
    if (e.key === 'ArrowRight') show(idx + 1)
  })
}

// ─── Post Wizard Live Preview + Local Draft Autosave ───
const wizard = document.querySelector('[data-post-wizard]')
if (wizard) {
  const key = wizard.getAttribute('data-draft-key')
  const statusEl = document.querySelector('[data-draft-status]')
  const pTitle = document.querySelector('[data-preview-title]')
  const pPrice = document.querySelector('[data-preview-price]')
  const pLoc = document.querySelector('[data-preview-loc]')
  const pCover = document.querySelector('[data-preview-cover]')

  const updatePreview = () => {
    const title = wizard.querySelector('[name="title"]')?.value?.trim()
    const price = wizard.querySelector('[name="price"]')?.value?.trim()
    const locSel = wizard.querySelector('[name="location"]')
    const locText = locSel?.selectedOptions?.[0]?.value ? locSel.selectedOptions[0].textContent : ''
    if (pTitle) pTitle.textContent = title || (mr ? 'तुमचे शीर्षक येथे दिसेल' : 'Your listing title appears here')
    if (pPrice) pPrice.textContent = price ? '₹' + Number(price).toLocaleString('en-IN') : '₹ —'
    if (pLoc && locText) pLoc.textContent = locText
  }

  // Restore saved draft only for new posts
  if (key && key.endsWith('-new')) {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const data = JSON.parse(raw)
        for (const [k, val] of Object.entries(data)) {
          const el = wizard.querySelector(`[name="${k}"]`)
          if (el && el.type !== 'file' && el.type !== 'hidden' && !el.value) el.value = val
        }
        if (statusEl) statusEl.textContent = mr ? 'जतन केलेला मसुदा परत आणला.' : 'Restored your locally saved draft.'
      }
    } catch {}
  }
  updatePreview()

  let draftTimer
  wizard.addEventListener('input', () => {
    updatePreview()
    if (!key || !key.endsWith('-new')) return
    clearTimeout(draftTimer)
    draftTimer = setTimeout(() => {
      try {
        const obj = {}
        for (const el of wizard.querySelectorAll('input,select,textarea')) {
          if (!el.name || el.type === 'file' || el.type === 'hidden') continue
          obj[el.name] = el.value
        }
        localStorage.setItem(key, JSON.stringify(obj))
        if (statusEl) statusEl.textContent = mr ? 'मसुदा जतन केला.' : 'Draft saved locally.'
      } catch {}
    }, 600)
  })
  wizard.addEventListener('submit', () => {
    try { if (key) localStorage.removeItem(key) } catch {}
  })

  // Cover preview from selected file
  const imgInput = wizard.querySelector('input[name="images"]')
  imgInput?.addEventListener('change', () => {
    const file = imgInput.files?.[0]
    if (file && file.type.startsWith('image/') && pCover) {
      const reader = new FileReader()
      reader.onload = () => {
        const img = document.createElement('img')
        img.src = reader.result
        img.alt = ''
        pCover.replaceChildren(img)
        pCover.classList.add('has-img')
      }
      reader.readAsDataURL(file)
    }
  })

  // Active wizard step highlight on click
  const stepLinks = [...document.querySelectorAll('.wizard-step')]
  stepLinks.forEach(a => a.addEventListener('click', () => {
    stepLinks.forEach(x => x.classList.toggle('active', x === a))
  }))
}

// ─── Completeness Meter Bar Width (no inline style attribute — CSP clean!) ───
for (const fill of document.querySelectorAll('.meter-fill[data-width]')) {
  fill.style.width = `${Math.max(0, Math.min(100, Number(fill.getAttribute('data-width')) || 0))}%`
}

// ─── Share listing (Web Share API with clipboard fallback) ───
for (const button of document.querySelectorAll('[data-share-url]')) {
  button.addEventListener('click', async () => {
    const url = button.getAttribute('data-share-url') || location.href
    const title = button.getAttribute('data-share-title') || document.title
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      showToast(mr ? 'लिंक कॉपी झाली!' : 'Link copied!')
    } catch {
      showToast(url)
    }
  })
}

// ─── Navigation Drawer (accessible focus trap + Escape close) ───
const drawer = document.querySelector('#drawer-layer')
const menuToggles = [...document.querySelectorAll('[data-menu-toggle]')]
let lastTrigger = null

function closeMenu(returnFocus = true) {
  if (!drawer || drawer.hidden) return
  drawer.hidden = true
  document.body.classList.remove('drawer-open')
  menuToggles.forEach(button => button.setAttribute('aria-expanded', 'false'))
  if (returnFocus) (lastTrigger || menuToggles[0])?.focus()
}

menuToggles.forEach(button => button.addEventListener('click', () => {
  if (!drawer) return
  if (drawer.hidden) {
    lastTrigger = button
    drawer.hidden = false
    document.body.classList.add('drawer-open')
    menuToggles.forEach(toggle => toggle.setAttribute('aria-expanded', 'true'))
    drawer.querySelector('.site-drawer a')?.focus()
  } else {
    closeMenu()
  }
}))

drawer?.addEventListener('click', event => {
  if (event.target.closest('[data-menu-close]')) closeMenu()
  if (event.target.closest('a')) closeMenu(false)
})

drawer?.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return
  const focusable = [...drawer.querySelectorAll('.site-drawer a[href],.site-drawer button:not(:disabled)')]
  const first = focusable[0]
  const last = focusable.at(-1)
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenu()
    closeFilters(false)
  }
})

// Mark POST forms busy while submitting
document.addEventListener('submit', event => {
  if (event.target.method === 'post') event.target.setAttribute('aria-busy', 'true')
})

if (query && matchMedia('(max-width: 680px)').matches) {
  query.placeholder = mr ? 'ऑफर, घरे, नोकऱ्या शोधा…' : 'Search offers, homes, jobs…'
}

// Client-side image resize & upload validation
for (const images of document.querySelectorAll('input[name="images"]')) {
  images.addEventListener('change', async () => {
    const form = images.form
    const buttons = form.querySelectorAll('button')
    images.setCustomValidity('')
    buttons.forEach(b => (b.disabled = true))
    try {
      const files = new DataTransfer()
      if (images.files.length > (images.multiple ? 6 : 1)) throw Error()
      let total = 0
      for (const file of images.files) {
        if (['video/mp4', 'video/webm'].includes(file.type)) {
          if (file.size > 12582912) throw Error()
          total += file.size
          files.items.add(file)
          continue
        }
        if (!['image/jpeg', 'image/webp', 'image/png'].includes(file.type) || file.size > 10000000) throw Error()
        const bitmap = await createImageBitmap(file)
        const canvas = document.createElement('canvas')
        const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        bitmap.close()
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82))
        if (!blob || blob.size > 1048576) throw Error()
        total += blob.size
        files.items.add(new File([blob], 'photo.jpg', { type: 'image/jpeg' }))
      }
      if (total > 22020096) throw Error()
      images.files = files.files
    } catch {
      images.setCustomValidity(
        mr
          ? '६ पर्यंत लहान फोटो किंवा १२ MB पेक्षा कमी व्हिडिओ निवडा.'
          : 'Choose up to 6 photos or MP4/WebM videos (12 MB max per video, 21 MB total).'
      )
      images.reportValidity()
    } finally {
      buttons.forEach(b => (b.disabled = false))
    }
  })
}
