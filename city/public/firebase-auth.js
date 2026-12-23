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

  // Preload Firebase SDK immediately so signInWithPopup runs inside the click gesture
  // (awaiting dynamic import() inside the click handler triggers popup blockers in browsers).
  let sdkPromise = null
  const loadSdk = () => {
    if (!sdkPromise) {
      sdkPromise = Promise.all([
        import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),
      ]).then(([appMod, authMod]) => {
        const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(config)
        const auth = authMod.getAuth(app)
        const provider = new authMod.GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        return { auth, provider, signInWithPopup: authMod.signInWithPopup }
      }).catch(err => {
        sdkPromise = null
        throw err
      })
    }
    return sdkPromise
  }
  let readySdk = null
  loadSdk().then(sdk => { readySdk = sdk }).catch(() => {})

  trigger.addEventListener('click', async () => {
    trigger.disabled = true
    setStatus(mr ? 'Google साइन-इन उघडत आहे…' : 'Opening Google sign-in…')
    try {
      const { auth, provider, signInWithPopup } = readySdk || await loadSdk()
      readySdk = { auth, provider, signInWithPopup }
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
      const code = String(err?.code || '')
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setStatus('')
        return
      }
      console.error('Firebase Google Sign-In failed:', code || err?.message || err)
      const messages = {
        'auth/configuration-not-found': mr
          ? 'या Firebase प्रोजेक्टवर Authentication सुरू केलेले नाही. Firebase Console मध्ये Authentication → Google सुरू करा किंवा ईमेल OTP वापरा.'
          : 'Firebase Authentication is not enabled yet for this project. Enable Authentication → Google in Firebase Console, or use Email OTP.',
        'auth/operation-not-allowed': mr
          ? 'Firebase Console मध्ये Google Sign-In बंद आहे. Authentication → Sign-in method मध्ये Google सुरू करा.'
          : 'Google Sign-In is disabled in Firebase Console. Enable Google under Authentication → Sign-in method.',
        'auth/unauthorized-domain': mr
          ? `${location.hostname} हे डोमेन Firebase मध्ये अधिकृत नाही. Authentication → Settings → Authorized domains मध्ये जोडा.`
          : `${location.hostname} is not authorized in Firebase yet. Add it under Authentication → Settings → Authorized domains.`,
        'auth/popup-blocked': mr
          ? 'ब्राउझरने Google पॉपअप थांबवले आहे. पॉपअपला परवानगी द्या आणि पुन्हा प्रयत्न करा.'
          : 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.',
        'auth/network-request-failed': mr
          ? 'Google सेवेशी संपर्क झाला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.'
          : 'Could not reach Google Sign-In. Check your internet connection and try again.',
        'auth/invalid-api-key': mr
          ? 'Firebase API key अवैध आहे. कृपया वेब कॉन्फिगरेशन तपासा.'
          : 'The Firebase API key appears invalid. Please check your Firebase web config.',
      }
      setStatus(
        messages[code] ||
          (mr
            ? `Google लॉग इन पूर्ण झाले नाही${code ? ` (${code})` : ''}. पुन्हा प्रयत्न करा किंवा ईमेल OTP वापरा.`
            : `Google sign-in could not be completed${code ? ` (${code})` : ''}. Please try again or use Email OTP.`),
        true
      )
    }
  })
}
