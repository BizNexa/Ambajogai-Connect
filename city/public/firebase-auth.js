// Firebase Google Sign-In client module (CSP-safe external module, zero inline scripts).
// Only activated when the server renders [data-firebase-google] with public Firebase Web config.

const trigger = document.querySelector('[data-firebase-google]')
if (trigger) {
  const statusEl = document.querySelector('[data-google-status]')
  const lang = document.documentElement.lang === 'mr' ? 'mr' : 'en'
  const mr = lang === 'mr'
  const setStatus = (msg, isError = false) => {
    if (!statusEl) return
    statusEl.hidden = !msg
    statusEl.textContent = msg
    statusEl.classList.toggle('auth-error', isError)
  }

  const config = {
    apiKey: trigger.getAttribute('data-api-key'),
    authDomain: trigger.getAttribute('data-auth-domain'),
    projectId: trigger.getAttribute('data-project-id'),
  }

  trigger.addEventListener('click', async () => {
    trigger.disabled = true
    setStatus(mr ? 'Google साइन-इन उघडत आहे…' : 'Opening Google sign-in…')
    try {
      const [{ initializeApp }, { getAuth, GoogleAuthProvider, signInWithPopup }] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),
      ])
      const app = initializeApp(config)
      const auth = getAuth(app)
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const cred = await signInWithPopup(auth, provider)
      const idToken = await cred.user.getIdToken()

      const form = document.createElement('form')
      form.method = 'post'
      form.action = `/${lang}/auth/google`
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = 'idToken'
      input.value = idToken
      form.append(input)
      document.body.append(form)
      form.submit()
    } catch (err) {
      trigger.disabled = false
      if (err?.code === 'auth/popup-closed-by-user') {
        setStatus('')
        return
      }
      setStatus(
        mr ? 'Google लॉग इन पूर्ण झाले नाही. पुन्हा प्रयत्न करा किंवा ईमेल OTP वापरा.' : 'Google sign-in could not be completed. Please try again or use Email OTP.',
        true
      )
    }
  })
}
