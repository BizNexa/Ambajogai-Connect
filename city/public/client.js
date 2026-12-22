// Ambajogai.com — progressive enhancements (CSP-safe, no inline JS).

const lang = document.documentElement.lang === 'mr' ? 'mr' : 'en'

// Live search suggestions via datalist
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
      const response = await fetch('/' + lang + '/suggest?q=' + encodeURIComponent(value), { signal: controller.signal })
      if (response.ok) {
        for (const item of await response.json()) target.append(new Option(item.category, item.title))
      }
    } catch {}
  }, 240)
})

// Toast feedback helper
function showToast(message) {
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
  showToast.t = setTimeout(() => toast.classList.remove('show'), 2600)
}

// Share listing (Web Share API with clipboard fallback)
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
      showToast(lang === 'mr' ? 'लिंक कॉपी झाली!' : 'Link copied!')
    } catch {
      showToast(url)
    }
  })
}

// Navigation drawer (accessible focus trap + Escape close)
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
  const focusable = [...drawer.querySelectorAll('.site-drawer a[href], .site-drawer button:not(:disabled)')]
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
  if (event.key === 'Escape') closeMenu()
})

// Mark POST forms busy while submitting
document.addEventListener('submit', event => {
  if (event.target.method === 'post') event.target.setAttribute('aria-busy', 'true')
})

if (query && matchMedia('(max-width: 680px)').matches) {
  query.placeholder = lang === 'mr' ? 'ऑफर, घरे, नोकऱ्या शोधा…' : 'Search offers, homes, jobs…'
}

// Client-side image resize & upload validation
for (const images of document.querySelectorAll('input[name="images"]')) {
  images.addEventListener('change', async () => {
    const form = images.form
    const buttons = form.querySelectorAll('button')
    const mr = lang === 'mr'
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
