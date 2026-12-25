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

// ─── Daylight Warm-Ivory / Dark Black-and-Gold Theme Toggle (SSR cookie + localStorage = zero flash!) ───
const THEME_KEY = 'ag-theme'
const applyTheme = mode => {
  if (mode === 'light') document.documentElement.dataset.theme = 'light'
  else delete document.documentElement.dataset.theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', mode === 'light' ? '#faf6ee' : '#0c0c0b')
  for (const b of document.querySelectorAll('[data-theme-toggle]')) b.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false')
}
try {
  const cookieMatch = document.cookie.match(/(?:^|;\s*)ag_theme=(light|dark)(?:;|$)/)?.[1]
  const savedTheme = cookieMatch || localStorage.getItem(THEME_KEY)
  if (savedTheme === 'light' || savedTheme === 'dark') applyTheme(savedTheme)
} catch {}
for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
    applyTheme(next)
    try { localStorage.setItem(THEME_KEY, next) } catch {}
    document.cookie = `ag_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`
    showToast(next === 'light' ? (mr ? 'उजळ थीम सुरू' : 'Daylight theme on') : (mr ? 'गडद थीम सुरू' : 'Dark theme on'))
  })
}

// ─── Live Search Suggestions via datalist ───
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

// Strip blank inputs from GET filter forms so URLs stay clean and readable
for (const f of document.querySelectorAll('form[data-filter-form]')) {
  const errEl = f.querySelector('[data-filter-error]')
  const setErr = (msg, els = []) => {
    f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'))
    if (errEl) { errEl.textContent = msg; errEl.hidden = !msg }
    els.forEach(x => x?.setAttribute('aria-invalid', 'true'))
  }
  const validateFilters = () => {
    const minEl = f.querySelector('[name="min"]')
    const maxEl = f.querySelector('[name="max"]')
    const numFields = [...f.querySelectorAll('[name="min"],[name="max"],[name="beds"],[name="size"]')]
    for (const el of numFields) {
      const v = el.value.trim()
      if (v && !/^\d{1,11}$/.test(v)) {
        const msg = mr ? 'कृपया शून्य किंवा त्यापेक्षा जास्त पूर्ण संख्या टाका.' : 'Please enter a whole number (0 or more).'
        setErr(msg, [el]); return false
      }
    }
    const minV = minEl?.value.trim(), maxV = maxEl?.value.trim()
    if (minV && maxV && Number(minV) > Number(maxV)) {
      const msg = mr ? 'किमान किंमत कमाल किमतीपेक्षा जास्त असू शकत नाही.' : 'Minimum price cannot exceed maximum price.'
      setErr(msg, [minEl, maxEl]); return false
    }
    setErr('')
    return true
  }
  f.addEventListener('input', validateFilters)
  f.addEventListener('submit', e => {
    if (!validateFilters()) {
      e.preventDefault()
      f.querySelector('[aria-invalid]')?.focus()
      return
    }
    for (const el of f.querySelectorAll('input,select')) {
      if (!el.value || !el.value.trim()) el.disabled = true
    }
    setTimeout(() => f.querySelectorAll('input:disabled,select:disabled').forEach(el => { el.disabled = false }), 100)
  })
}

// ─── Instagram-Style 24-Hour Live Stories Viewer (CSP-safe, zero inline JS) ───
const igViewer = document.querySelector('#ig-story-viewer')
const igDataEl = document.querySelector('#ig-story-data')
if (igViewer && igDataEl) {
  let stories = []
  try { stories = JSON.parse(igDataEl.textContent || '[]') } catch {}
  const SEEN_KEY = 'ag-stories-seen'
  const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') } catch { return {} } }
  const markSeen = id => {
    const map = readSeen()
    const cutoff = Date.now() - 86400 * 1000
    for (const [k, ts] of Object.entries(map)) if (ts < cutoff) delete map[k]
    map[id] = Date.now()
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(map)) } catch {}
    for (const el of document.querySelectorAll(`[data-story-id="${id}"]`)) el.classList.add('is-seen')
  }
  const seenInit = readSeen()
  for (const el of document.querySelectorAll('[data-story-id]')) {
    const id = el.getAttribute('data-story-id')
    if (seenInit[id] && Date.now() - seenInit[id] < 86400 * 1000) el.classList.add('is-seen')
  }

  const progRow = igViewer.querySelector('[data-ig-progress]')
  const avEl = igViewer.querySelector('[data-ig-avatar]')
  const titleEl = igViewer.querySelector('[data-ig-title]')
  const metaEl = igViewer.querySelector('[data-ig-meta]')
  const imgEl = igViewer.querySelector('[data-ig-img]')
  const vidEl = igViewer.querySelector('[data-ig-video]')
  const fbEl = igViewer.querySelector('[data-ig-fallback]')
  const priceEl = igViewer.querySelector('[data-ig-price]')
  const excerptEl = igViewer.querySelector('[data-ig-excerpt]')
  const linkEl = igViewer.querySelector('[data-ig-link]')
  const callEl = igViewer.querySelector('[data-ig-call]')
  const waEl = igViewer.querySelector('[data-ig-wa]')
  const pauseBtn = igViewer.querySelector('[data-ig-pause]')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  const tracks = stories.map(() => {
    const tr = document.createElement('span')
    tr.className = 'ig-progress-track'
    const fill = document.createElement('span')
    fill.className = 'ig-progress-fill'
    tr.append(fill)
    progRow.append(tr)
    return { tr, fill }
  })

  let curIdx = 0, paused = false, elapsed = 0, tickTimer = null, lastOpener = null
  const DURATION = 6000

  const stopTimer = () => { clearInterval(tickTimer); tickTimer = null }
  const startTimer = () => {
    stopTimer()
    if (paused || reduceMotion || igViewer.hidden) return
    const st = stories[curIdx]
    if (st?.video) return
    tickTimer = setInterval(() => {
      elapsed += 100
      const pct = Math.min(100, (elapsed / DURATION) * 100)
      tracks[curIdx].fill.style.width = pct + '%'
      if (elapsed >= DURATION) {
        if (curIdx < stories.length - 1) showStory(curIdx + 1)
        else closeViewer()
      }
    }, 100)
  }

  const showStory = i => {
    if (!stories.length) return
    curIdx = Math.max(0, Math.min(stories.length - 1, i))
    elapsed = 0
    const st = stories[curIdx]
    markSeen(st.id)
    tracks.forEach(({ tr, fill }, idx) => {
      tr.classList.toggle('done', idx < curIdx)
      fill.style.width = idx < curIdx ? '100%' : '0%'
    })
    avEl.src = st.thumb || '/assets/mark.svg'
    titleEl.textContent = st.title
    metaEl.textContent = `${st.module} · ${st.area} · ${st.leftFull}`
    vidEl.pause(); vidEl.removeAttribute('src'); vidEl.hidden = true
    imgEl.hidden = true; fbEl.hidden = true
    if (st.video) {
      vidEl.src = st.video; vidEl.hidden = false
      vidEl.onended = () => { if (curIdx < stories.length - 1) showStory(curIdx + 1); else closeViewer() }
      vidEl.play().catch(() => {})
    } else if (st.image) {
      imgEl.src = st.image; imgEl.alt = st.title; imgEl.hidden = false
    } else {
      fbEl.textContent = st.title; fbEl.hidden = false
    }
    if (st.price) { priceEl.textContent = st.price; priceEl.hidden = false } else { priceEl.hidden = true }
    excerptEl.textContent = st.excerpt
    linkEl.href = st.href
    if (st.contact) { callEl.href = 'tel:+91' + st.contact; callEl.hidden = false } else { callEl.hidden = true }
    if (st.whatsapp) { waEl.href = 'https://wa.me/91' + st.whatsapp; waEl.hidden = false } else { waEl.hidden = true }
    startTimer()
  }

  const closeViewer = () => {
    if (igViewer.hidden) return
    stopTimer()
    vidEl.pause()
    igViewer.hidden = true
    document.body.classList.remove('drawer-open')
    lastOpener?.focus()
  }

  const togglePause = () => {
    paused = !paused
    pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false')
    pauseBtn.textContent = paused ? '▶' : '❚❚'
    if (paused) { stopTimer(); vidEl.pause() } else { startTimer(); if (!vidEl.hidden) vidEl.play().catch(() => {}) }
  }

  for (const trigger of document.querySelectorAll('[data-ig-story]')) {
    trigger.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      lastOpener = trigger
      paused = false
      pauseBtn.setAttribute('aria-pressed', 'false')
      pauseBtn.textContent = '❚❚'
      igViewer.hidden = false
      document.body.classList.add('drawer-open')
      showStory(Number(trigger.getAttribute('data-ig-story')) || 0)
      igViewer.querySelector('[data-ig-close]')?.focus()
    })
  }
  igViewer.querySelectorAll('[data-ig-close]').forEach(b => b.addEventListener('click', closeViewer))
  igViewer.querySelectorAll('[data-ig-prev]').forEach(b => b.addEventListener('click', () => showStory(curIdx - 1)))
  igViewer.querySelectorAll('[data-ig-next]').forEach(b => b.addEventListener('click', () => {
    if (curIdx < stories.length - 1) showStory(curIdx + 1); else closeViewer()
  }))
  pauseBtn?.addEventListener('click', togglePause)
  igViewer.addEventListener('click', e => { if (e.target === igViewer) closeViewer() })
  igViewer.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeViewer(); return }
    if (e.key === 'ArrowLeft') { showStory(curIdx - 1); return }
    if (e.key === 'ArrowRight') { if (curIdx < stories.length - 1) showStory(curIdx + 1); else closeViewer(); return }
    if (e.key === ' ') { e.preventDefault(); togglePause(); return }
    if (e.key === 'Tab') {
      const focusable = [...igViewer.querySelectorAll('a[href]:not([hidden]),button:not([hidden]):not(:disabled)')].filter(el => el.offsetParent !== null)
      const first = focusable[0], last = focusable.at(-1)
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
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
filterSheet?.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return
  const focusable = [...filterSheet.querySelectorAll('.filter-sheet-panel a[href],.filter-sheet-panel button:not(:disabled),.filter-sheet-panel input:not([type="hidden"]):not(:disabled),.filter-sheet-panel select:not(:disabled)')]
  const first = focusable[0], last = focusable.at(-1)
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
})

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
  lightbox.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return
    const focusable = [...lightbox.querySelectorAll('button:not(:disabled)')]
    const first = focusable[0], last = focusable.at(-1)
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
  })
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

  const validateWizard = () => {
    const priceEl = wizard.querySelector('[name="price"]')
    const salMaxEl = wizard.querySelector('[name="salaryMax"]')
    if (salMaxEl) {
      salMaxEl.setCustomValidity('')
      const minV = priceEl?.value.trim(), maxV = salMaxEl.value.trim()
      if (maxV && minV && Number(maxV) < Number(minV)) {
        salMaxEl.setCustomValidity(mr ? 'कमाल मासिक पगार किमान पगारापेक्षा कमी असू शकत नाही.' : 'Maximum monthly salary cannot be less than minimum salary.')
      }
    }
    const startsEl = wizard.querySelector('[name="starts"]')
    const endsEl = wizard.querySelector('[name="ends"]')
    if (endsEl) {
      endsEl.setCustomValidity('')
      const sV = startsEl?.value, eV = endsEl.value
      if (sV && eV && eV <= sV) {
        endsEl.setCustomValidity(mr ? 'शेवटची तारीख सुरुवातीच्या तारखेनंतरची असावी.' : 'End date must be after the start date.')
      }
    }
  }
  let draftTimer
  wizard.addEventListener('input', () => {
    updatePreview()
    validateWizard()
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
  document.querySelector('[data-clear-draft]')?.addEventListener('click', () => {
    try { if (key) localStorage.removeItem(key) } catch {}
    wizard.reset()
    updatePreview()
    if (statusEl) statusEl.textContent = mr ? 'स्थानिक मसुदा पुसला.' : 'Local draft cleared.'
    showToast(mr ? 'मसुदा पुसला' : 'Draft cleared')
  })
  wizard.addEventListener('submit', e => {
    validateWizard()
    if (!wizard.checkValidity()) { e.preventDefault(); wizard.reportValidity(); return }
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
