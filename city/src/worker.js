import {one,rows,run,statement,assert,AppError,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions} from './view.js'
import {identity,send,verify,sendEmailOtp,verifyEmailOtp,loginWithFirebaseGoogle,local} from './auth.js'
import {change,submit,reviewEdit,withdrawEdit} from './domain.js'
import {home,detail,browse,metric} from './public.js'
import {editor,account} from './personal.js'
import {admin,manage} from './staff.js'
import {upload,media,maintenance,cleanup} from './media.js'

const redirect=(location,cookie)=>new Response(null,{status:303,headers:{location,...(cookie?{'Set-Cookie':cookie}:{})}})
const cookie=(secret,dev)=>`city=${secret}; HttpOnly; Path=/; Max-Age=${secret?86400:0}; SameSite=Lax${dev?'':'; Secure'}`
async function boundedForm(req,max){
 const declared=req.headers.get('content-length')
 if(declared!==null)assert(/^\d+$/.test(declared)&&Number(declared)<=max,413)
 assert(/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(req.headers.get('content-type')||''),415)
 assert(req.body)
 const reader=req.body.getReader(),parts=[];let total=0
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();assert(false,413)}parts.push(value)}}finally{reader.releaseLock()}
 try{return await new Response(new Blob(parts),{headers:{'content-type':req.headers.get('content-type')}}).formData()}catch{assert(false,400)}
}
async function post(c,req,k){
 const {u,e,L,url,t,layout}=c
 assert(req.headers.get('origin')===url.origin,403)
 const max=k==='submit'?24*1024*1024:k==='manage'?1200000:64000
 if(!['send','verify','send-email','verify-email','auth'].includes(k))assert(u,401)
 const formData=await boundedForm(req,max)
 const f=Object.fromEntries([...formData].filter(([k,v])=>typeof v==='string'))
 const dev=local(e,url)
 if(k==='auth'){
  assert(url.pathname.endsWith('/auth/google'),404)
  return redirect(L+'/account',cookie(await loginWithFirebaseGoogle(e,f,req),dev))
 }
 if(k==='send-email'){
  const sent=await sendEmailOtp(e,req,f)
  const devNotice=dev&&sent?.devCode?`<p class="review-notice">${t('Development · No email provider configured yet. Local test code:|डेव्हलपमेंट · ईमेल सेवा जोडलेली नाही. स्थानिक चाचणी कोड:')} <strong>${h(sent.devCode)}</strong></p>`:''
  return layout('Email OTP',`<section class="paper paper-narrow"><div class="auth-steps"><div class="auth-step"><b>1</b>${t('Email|ईमेल')}</div><div class="auth-step active"><b>2</b>${t('Verify OTP|ओटीपी तपासा')}</div></div><h1>${t('Check your email|तुमचा ईमेल तपासा')}</h1><p>${t('Enter the 6-digit verification code we sent. It expires in 5 minutes.|आम्ही पाठवलेला ६ अंकी कोड टाका. तो ५ मिनिटे वैध आहे.')}</p>${devNotice}${form(L+'/verify-email',hidden('email',String(f.email||'').trim().toLowerCase())+field(t('Six-digit code|सहा अंकी कोड'),input('code','','text','autocomplete="one-time-code" pattern="[0-9]{6}" inputmode="numeric" required placeholder="000000"'))+btn(t('Verify|तपासा'),'','','btn btn-block'))}<div class="row">${link(L+'/login',t('Request another code|नवीन कोड मागवा'),'section-link')}</div></section>`)
 }
 if(k==='verify-email')return redirect(L+'/account',cookie(await verifyEmailOtp(e,f,req),dev))
 if(k==='send'){
  await send(e,req,f)
  return layout('OTP',`<section class="paper paper-narrow"><div class="auth-steps"><div class="auth-step"><b>1</b>${t('Mobile|मोबाइल')}</div><div class="auth-step active"><b>2</b>${t('Verify OTP|ओटीपी तपासा')}</div></div><h1>${t('Verify your mobile|मोबाइल तपासा')}</h1><p>${t('The code expires in 5 minutes.|कोड ५ मिनिटे वैध आहे.')}</p>${form(L+'/verify',hidden('phone',f.phone)+field(t('Six-digit code|सहा अंकी कोड'),input('code','','text','autocomplete="one-time-code" pattern="[0-9]{6}" inputmode="numeric" required placeholder="000000"'))+btn(t('Verify|तपासा'),'','','btn btn-block'))}<div class="row">${link(L+'/login',t('Request another code|नवीन कोड मागवा'),'section-link')}</div></section>`)
 }
 if(k==='verify')return redirect(L+'/account',cookie(await verify(e,f,req),dev))
 if(k==='logout'){
  await e.DB.batch([statement(e,'DELETE FROM sessions WHERE token=?',u.session),log(e,u.id,'logout')]);return redirect(L,cookie('',dev))
 }
 if(k==='profile'){
  assert(f.name?.trim()&&f.name.length<=70)
  await run(e,'UPDATE users SET name=? WHERE id=?',f.name.trim(),u.id)
 }else if(k==='submit'){
  const existing=f.id?await oldRecord(e,f.id):null
  assert(existing&&existing.owner!==u.id?canReview(u,existing.module):canPost(u,existing?.module||f.module),403)
  assert(!existing||existing.owner!==u.id||existing.status!=='suspended',403)
  assert(!existing||existing.version===+f.version,409)
  await limit(e,'post'+u.id,40,3600)
  const id=await submit(e,u,f,await upload(e,u,formData.getAll('images'),true))
  if(f.id&&u.staff&&(await oldRecord(e,id)).owner!==u.id)return redirect(L+'/admin/'+id)
 }else if(k==='change'){
  await change(e,u,f)
  if(u.staff&&(await oldRecord(e,f.id)).owner!==u.id)return redirect(L+'/admin/'+f.id)
 }else if(k==='review-edit'){
  const postId=await reviewEdit(e,u,f)
  return redirect(L+'/admin/edit/'+encodeURIComponent(f.editId||''))
 }else if(k==='withdraw-edit'){
  await withdrawEdit(e,u,f)
  return redirect(L+'/account')
 }else if(k==='manage'){
  assert(u.can('manage'),403)
  const files=formData.getAll('images').filter(file=>file.size)
  assert(!files.length||f.op==='category'&&files.length===1)
  const icons=files.length?await upload(e,u,files):{images:[]}
  await manage(e,u,f,icons.images[0]);return redirect(L+'/admin?'+new URLSearchParams({tab:f.tab||'queue',module:f.module||''}))
 }else if(k==='save'){
  assert(await one(e,'SELECT id FROM live WHERE id=?',f.id),404)
  if(await one(e,'SELECT post FROM saved WHERE uid=? AND post=?',u.id,f.id))await run(e,'DELETE FROM saved WHERE uid=? AND post=?',u.id,f.id)
  else await run(e,'INSERT OR IGNORE INTO saved VALUES(?,?)',u.id,f.id)
 }else if(k==='report'){
  await limit(e,'report'+u.id,10,3600)
  assert(f.message?.trim()&&f.message.length<=700)
  if(f.id)assert(await one(e,'SELECT id FROM live WHERE id=?',f.id),404)
  await run(e,'INSERT INTO reports(uid,post,message) VALUES(?,?,?)',u.id,f.id||null,f.message)
  return layout(t('Report received|तक्रार मिळाली'),`<h1>${t('Thank you. Your report is in review.|तुमची तक्रार तपासणीसाठी पाठवली आहे.')}</h1>`)
 }else assert(false,404)
 return redirect(L+'/account')
}
async function sitemap(e,url){
 const page=Math.min(100000,Math.max(1,parseInt(url.searchParams.get('page'))||1))
 const base=url.origin+'/sitemap.xml'
 const size=500
 if(!url.searchParams.has('page')){
  const count=(await one(e,'SELECT count(*) n FROM live')).n
  return xml('sitemapindex',Array.from({length:Math.max(1,Math.ceil(count/size))},(_,i)=>`<sitemap><loc>${base}?page=${i+1}</loc></sitemap>`).join(''))
 }
 const items=await rows(e,'SELECT module,slug FROM live ORDER BY id LIMIT ? OFFSET ?',size,(page-1)*size)
 const urls=[...(page===1?['',...Object.keys(modules).map(m=>'/'+m)]:[]),...items.map(p=>'/'+p.module+'/'+encodeURIComponent(p.slug))]
 return xml('urlset',['en','mr'].flatMap(l=>urls.map(path=>`<url><loc>${url.origin}/${l}${path}</loc></url>`)).join(''))
}
const xml=(tag,body)=>new Response(`<?xml version="1.0" encoding="UTF-8"?><${tag} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</${tag}>`,{headers:{'content-type':'application/xml'}})
async function route(req,e){
 const url=new URL(req.url)
 if(e.MODE==='production'){
  assert(['ambajogai.com','www.ambajogai.com'].includes(url.hostname),404)
  if(url.origin!=='https://ambajogai.com')return new Response(null,{status:308,headers:{Location:'https://ambajogai.com'+url.pathname+url.search}})
 }
 assert(['GET','POST','HEAD'].includes(req.method),405)
 if(url.pathname==='/')return redirect('/en')
 if(url.pathname==='/robots.txt')return new Response('User-agent: *\n'+(e.MODE==='production'?'Allow: /\nSitemap: '+url.origin+'/sitemap.xml':'Disallow: /'))
 if(url.pathname==='/sitemap.xml')return sitemap(e,url)
 const [,lang,k='',id='',extraSeg,...rest]=url.pathname.split('/')
 assert(!rest.length&&(!extraSeg||(lang==='en'||lang==='mr')&&k==='admin'&&id==='edit'),404)
 const u=req.headers.has('cookie')?await identity(e,req):null
 if(lang==='media')return media(e,u,k,id,req)
 assert(lang==='en'||lang==='mr',404)
 const c=context(e,url,u,lang,req)
 const {L,q,layout,t,footer}=c
 if(req.method==='POST')return post(c,req,k)
 if(!k){if(req.method==='GET')await metric(e,'visit','home');return home(c)}
 if(k==='search'||k==='suggest'){
  assert(!q.module||Object.hasOwn(modules,q.module))
  if(k==='search'&&req.method==='GET')await metric(e,'visit','search')
  return browse(c,q.module||'',k==='suggest')
 }
 if(Object.hasOwn(modules,k)){
  let slug
  try{slug=decodeURIComponent(id)}catch{assert(false,404)}
  const response=await (id?detail(c,k,slug,req.method==='GET'):browse(c,k))
  if(req.method==='GET')await metric(e,'visit',k)
  return response
 }
 if(['send','verify','send-email','verify-email','auth','review-edit','withdraw-edit'].includes(k))return redirect(L+(u?'/account':'/login'))
 if(k==='login'){
  const title=t('Sign in or register|लॉग इन किंवा नोंदणी')
  const fbReady=Boolean(e.FIREBASE_API_KEY&&e.FIREBASE_AUTH_DOMAIN&&e.FIREBASE_PROJECT_ID)
  const dev=local(e,url)
  const emailConfigured=Boolean(dev||(e.EMAIL_PROVIDER==='resend'&&e.RESEND_KEY&&e.EMAIL_FROM)||(e.EMAIL_PROVIDER==='brevo'&&e.BREVO_KEY&&e.EMAIL_FROM))
  const googleBlock=fbReady
    ? `<button type="button" class="btn btn-google btn-block" data-firebase-google data-api-key="${h(e.FIREBASE_API_KEY)}" data-auth-domain="${h(e.FIREBASE_AUTH_DOMAIN)}" data-project-id="${h(e.FIREBASE_PROJECT_ID)}">${t('Continue with Google|Google सह सुरू ठेवा')}</button><p class="auth-status" data-google-status hidden role="status"></p><script type="module" src="/firebase-auth.js"></script>`
    : `<p class="review-notice">${t('Google Sign-In activates once Firebase web config keys are added.|Firebase वेब कॉन्फिगरेशन जोडल्यानंतर Google लॉग इन सुरू होईल.')}</p>`
  const emailBlock=emailConfigured
    ? `<div class="auth-divider">${t('or email OTP|किंवा ईमेल OTP')}</div>${form(L+'/send-email',field(t('Email address|ईमेल पत्ता'),input('email','','email','required autocomplete="email" maxlength="120" placeholder="you@example.com"'))+(!dev&&e.TURNSTILE_SITE&&e.TURNSTILE_SECRET?`<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><div class="cf-turnstile" data-sitekey="${h(e.TURNSTILE_SITE)}" data-action="login"></div>`:'')+btn(t('Send Email OTP|ईमेलवर कोड पाठवा'),'','','btn btn-gold-outline btn-block'))}`
    : ''
  return layout(title,`<article class="paper paper-narrow"><div class="auth-steps"><div class="auth-step active"><b>1</b>${t('Sign in|लॉग इन')}</div><div class="auth-step"><b>2</b>${t('Account ready|खाते तयार')}</div></div><h1>${title}</h1><p>${t('Free, passwordless sign-in for Ambajogai residents and businesses.|अंबाजोगाई रहिवासी आणि व्यवसायांसाठी मोफत, पासवर्डशिवाय लॉग इन.')}</p>${googleBlock}${emailBlock}<div class="auth-privacy-note"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"/></svg><span>${t('Your sign-in email stays strictly private. It is used only for account security and moderation.|तुमचा लॉग इन ईमेल नेहमी खाजगी राहतो. तो केवळ खाते सुरक्षा आणि तपासणीसाठी वापरला जातो.')}</span></div><p class="row">${link(L+'/privacy',t(footer.privacy),'section-link')} · ${link(L+'/terms',t(footer.terms),'section-link')}</p></article>`)
 }
 if(Object.hasOwn(footer,k)){
  const contact=e.PUBLIC_CONTACT?link('mailto:'+e.PUBLIC_CONTACT,e.PUBLIC_CONTACT,'btn btn-gold-outline btn-sm'):link(L+'/report',t('Contact moderation|व्यवस्थापकांना कळवा'),'btn btn-gold-outline btn-sm')
  const info={about:'Ambajogai.com brings together local businesses, restaurant offers, real estate, buy-and-sell classifieds, jobs, events and city news for Ambajogai and nearby villages. Residents can browse freely without signing in; every published listing and edit is reviewed by staff.|अंबाजोगाई व आसपासच्या गावांसाठी स्थानिक व्यवसाय, रेस्टॉरंट ऑफर, मालमत्ता, खरेदी-विक्री, नोकऱ्या, कार्यक्रम व बातम्या एकाच ठिकाणी. लॉग इनशिवाय शोधा; प्रत्येक प्रसिद्ध नोंद व बदल तपासला जातो.',privacy:'Your sign-in details — Google account email or Email OTP address — are used strictly for authentication, account security and moderation accountability, and are never published or sold. Only contact details deliberately entered into a listing are displayed publicly. Listing revisions, pending edits and review decisions are retained in an audit history. Contact us to request correction or removal.|तुमची लॉग इन माहिती — Google ईमेल किंवा ईमेल OTP पत्ता — केवळ प्रवेश, खाते सुरक्षा आणि तपासणीसाठी वापरली जाते; ती कधीही सार्वजनिक किंवा विकली जात नाही. फक्त जाहिरातीमध्ये स्वतः दिलेला संपर्कच सार्वजनिक दिसतो. आवृत्त्या, प्रलंबित बदल व तपासणी निर्णय नोंदीत ठेवले जातात. दुरुस्ती किंवा काढून टाकण्यासाठी संपर्क करा.',terms:'Post only accurate information you have permission to share. All listings and edits are reviewed before going public and may be modified or removed. Transactions take place directly between the parties involved.|अधिकृत आणि योग्य माहितीच द्या. सर्व जाहिराती आणि बदल प्रसिद्धीपूर्वी तपासले जातात व काढले जाऊ शकतात. व्यवहार संबंधित व्यक्तींमध्ये थेट होतो.',guidelines:'Use original photos, current prices and valid expiry dates. One listing per item or service. No illegal goods, impersonation, duplicate ads or advance-fee job postings.|स्वतःचे फोटो, योग्य किंमत व मुदत तारीख द्या. एका वस्तूसाठी एकच नोंद. बेकायदेशीर वस्तू, बनावट जाहिराती व आगाऊ शुल्क घेणाऱ्या नोकऱ्या निषिद्ध.',disclaimer:'Verify sellers, property ownership, documents and employers directly before transacting. Ambajogai.com does not handle payments or guarantee any offer, product or job.|विक्रेता, मालकी, कागदपत्रे आणि नोकरीची थेट खात्री करा. आम्ही पेमेंट हाताळत नाही किंवा कोणत्याही ऑफर, वस्तू वा नोकरीची हमी देत नाही.',advertise:'Posting during the initial release is free. Publish an approved business profile before creating dated offers or labelled advertisements. Advertising never affects organic approval.|प्रारंभिक टप्प्यात जाहिरात मोफत आहे. ऑफर किंवा प्रायोजित जाहिरातीसाठी प्रथम व्यवसाय प्रोफाइल प्रकाशित करा. जाहिरातीचा इतरांच्या मंजुरीवर परिणाम होत नाही.'}
  const report=u?form(L+'/report',hidden('id',q.id)+field(t('Reason or listing URL|कारण किंवा लिंक'),'<textarea name="message" maxlength="700" required></textarea>')+btn(t('Submit|पाठवा'))):link(L+'/login',t('Sign in to report|तक्रारीसाठी लॉग इन करा'),'btn btn-sm')
  return layout(t(footer[k]),`<article class="paper prose-card"><span class="eyebrow">${t('Ambajogai.com · Policy & Help|अंबाजोगाई डॉट कॉम · मदत')}</span><h1>${t(footer[k])}</h1><p>${t(info[k])}</p><div class="row">${k==='report'?report:k==='advertise'?link(L+'/post',t('Post|जाहिरात द्या'),'btn btn-sm'):contact}${link(L,t('Back to home|मुख्यपृष्ठावर जा'),'btn btn-ghost btn-sm')}</div></article>`,{public:k!=='report'})
 }
 if(k==='admin'){
  assert(u,403)
  const [,, ,segA='',segB='']=url.pathname.split('/')
  if(segA==='edit'&&segB)return admin(c,segB,'edit')
  return admin(c,id)
 }
 assert(['account','post','edit'].includes(k),404)
 if(!u)return redirect(L+'/login')
 if(k==='account')return account(c)
 return editor(c,id)
}
async function handle(req,e){
 let res
 try{res=await route(req,e)}
 catch(err){
  const status=err instanceof AppError||err instanceof Response?err.status:500
  if(status===500)console.error('request failed',err.name,err.stack?.split('\n')[1])
  const mr=new URL(req.url).pathname.startsWith('/mr')
  const messages={400:'Check the required fields and dates.|माहिती व तारीख तपासा.',401:'Code or session invalid or expired.|कोड किंवा सत्र वैध नाही.',403:'Access denied.|परवानगी नाही.',404:'Page unavailable.|पृष्ठ उपलब्ध नाही.',409:'This record changed. Reload before continuing.|माहिती बदलली आहे. पुन्हा उघडा.',413:'The submission is too large. Reduce the images or text.|माहिती मोठी आहे. फोटो किंवा मजकूर कमी करा.',415:'Unsupported submission format.|माहितीचा प्रकार समर्थित नाही.',429:'Too many attempts. Try again later.|काही वेळाने पुन्हा प्रयत्न करा.',503:'Sign-in service unavailable.|लॉग इन सेवा उपलब्ध नाही.'}
  const detailText=err instanceof AppError?(mr?err.mr:err.en):(messages[status]||'Unable to complete request.|विनंती पूर्ण झाली नाही.').split('|')[mr?1:0]
  res=new Response(`<!doctype html><html lang="${mr?'mr':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${status} · Ambajogai.com</title><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/city.css"></head><body><main class="wrap"><div class="error-card"><h1>${status}</h1><p>${h(detailText)}</p><div class="empty-actions">${status===401?`<a class="btn btn-sm" href="/${mr?'mr':'en'}/login">${mr?'पुन्हा लॉग इन करा':'Try sign in again'}</a>`:`<a class="btn btn-sm" href="/${mr?'mr':'en'}">${mr?'मुख्यपृष्ठ':'Home'}</a>`}<a class="btn btn-ghost btn-sm" href="/${mr?'mr':'en'}/search">${mr?'जाहिराती पहा':'Browse listings'}</a></div></div></main></body></html>`,{status,headers:{'content-type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}})
 }
 const headers=new Headers(res.headers)
 headers.set('Cache-Control','private, no-store')
 headers.set('X-Content-Type-Options','nosniff')
 headers.set('X-Frame-Options','DENY')
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()')
 headers.set('Referrer-Policy','same-origin')
 if(e.MODE==='production')headers.set('Strict-Transport-Security','max-age=31536000; includeSubDomains')
 const development=local(e,new URL(req.url))
 const fb=Boolean(e.FIREBASE_API_KEY&&e.FIREBASE_AUTH_DOMAIN&&e.FIREBASE_PROJECT_ID)
 const fbScripts=fb?' https://www.gstatic.com https://apis.google.com':''
 const fbConnect=fb?` https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://${e.FIREBASE_AUTH_DOMAIN}`:''
 const fbFrames=fb?` https://${e.FIREBASE_AUTH_DOMAIN} https://accounts.google.com`:''
 const scripts=development?`script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${fbScripts}`:`script-src 'self' https://challenges.cloudflare.com${fbScripts}`
 const connections=development?`connect-src 'self' ws://127.0.0.1:* ws://localhost:* https://challenges.cloudflare.com${fbConnect}`:`connect-src 'self' https://challenges.cloudflare.com${fbConnect}`
 headers.set('Content-Security-Policy',`default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'self'; ${scripts}; frame-src https://challenges.cloudflare.com${fbFrames}; ${connections}`)
 return new Response(req.method==='HEAD'?null:res.body,{status:res.status,headers})
}

export { handle }
export default {fetch:handle,async scheduled(event,e){await maintenance(e)},async queue(batch,e){await cleanup(e)}}
