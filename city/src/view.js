import {rows} from './auth.js'
import {modules,dateValue,catalogKinds} from './domain.js'

const h=v=>String(v??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
const input=(key,value='',type='text',extra='')=>`<input name="${key}" type="${type}" value="${h(value)}" ${extra}>`
const hidden=(k,v)=>input(k,v,'hidden')
const opt=(k,v,cur)=>`<option value="${h(k)}" ${String(cur)===String(k)?'selected':''}>${h(v)}</option>`
const list=(k,items,current,empty='',required=false)=>`<select name="${k}" ${required?'required':''}>${opt('',empty,current)}${items.map(([value,label])=>opt(value,label,current)).join('')}</select>`
const btn=(caption,k='',v='')=>`<button ${k?`name="${k}" value="${h(v)}"`:''}>${h(caption)}</button>`
const field=(label,control)=>`<label>${h(label)}${control}</label>`
const form=(action,body,extra='')=>`<form method="post" action="${action}" ${extra}>${body}</form>`
const link=(url,caption,cl='')=>`<a href="${h(url)}" class="${cl}">${h(caption)}</a>`
const optionPairs=arr=>arr.map(x=>[x,x])
function catalogView(c,items=[]){
 if(!Array.isArray(items)||!items.length)return ''
 const {t,mr,money}=c
 return `<section aria-label="${t('Products and services|उत्पादने आणि सेवा')}" class="catalog"><h2>${t('Products and services|उत्पादने आणि सेवा')}</h2><div class="catalog-grid">${items.map(x=>`<article class="catalog-card"><small>${t(catalogKinds[x.kind])}</small><h3>${h(mr&&x.nameMr||x.name)}</h3>${x.price==null?'':`<strong>${money(x.price)}</strong>`}${x.description||x.descriptionMr?`<p>${h(mr&&x.descriptionMr||x.description)}</p>`:''}</article>`).join('')}</div></section>`
}
const stages={pending:'Pending|प्रलंबित',draft:'Draft|मसुदा',review:'Under review|तपासणी',approved:'Approved|मंजूर',published:'Published|प्रकाशित',rejected:'Rejected|नामंजूर',changes:'Changes requested|बदल आवश्यक',withdrawn:'Withdrawn|मागे घेतले',inactive:'Inactive|निष्क्रिय',expired:'Expired|मुदत संपली',sold:'Sold|विकले',suspended:'Suspended|निलंबित'}
const actions={review:'Start review|तपासणी सुरू करा',approved:'Approve|मंजूर करा',published:'Publish|प्रकाशित करा',changes:'Request changes|बदल सुचवा',rejected:'Reject|नाकारा',withdrawn:'Withdraw|मागे घ्या',inactive:'Deactivate|निष्क्रिय करा',sold:'Mark sold|विकले',suspended:'Suspend|निलंबित करा',pending:'Reopen|पुन्हा उघडा'}
function context(e,url,u,lang){
 const mr=lang==='mr',L='/'+lang,t=str=>str?.split('|')[mr?1:0]||str?.split('|')[0]||'',q=Object.fromEntries(url.searchParams)
 const mod=k=>t(modules[k]), name=p=>mr&&JSON.parse(p.details).titleMr||p.title
 const places=async()=> (await rows(e,"SELECT * FROM locations WHERE kind IN ('city','village','locality') ORDER BY id LIMIT 300")).map(x=>[x.id,x[lang]])
 const cats=async m=>(await rows(e,'SELECT c.*,p.en parenten,p.mr parentmr FROM categories c LEFT JOIN categories p ON p.id=c.parent WHERE c.module=? AND c.active=1 AND (c.parent IS NULL OR (p.active=1 AND p.module=c.module)) ORDER BY coalesce(p.rank,c.rank),coalesce(c.parent,c.id),c.parent IS NOT NULL,c.rank,c.id LIMIT 300',m)).map(x=>[x.id,(x.parent?x['parent'+lang]+' / ':'')+x[lang]])
 const href=p=>`${L}/${p.module}/${encodeURIComponent(p.slug)}`
 const money=n=>n==null?'':'₹'+Number(n).toLocaleString('en-IN')
 const nav=Object.keys(modules)
 const search=`<form class="search" action="${L}/search">${input('q',q.q,'search',`placeholder="${t('What are you looking for in Ambajogai?|अंबाजोगाईत काय शोधत आहात?')}" aria-label="${t('Search|शोध')}" list="ideas" autocomplete="off" maxlength="75"`)}<datalist id="ideas"></datalist>${btn(t('Search|शोधा'))}</form>`
 const footer={about:'About|आमच्याबद्दल',contact:'Contact|संपर्क',advertise:'Advertise with us|जाहिरात द्या',privacy:'Privacy|गोपनीयता',terms:'Terms|अटी',guidelines:'Posting guidelines|नियम',disclaimer:'Disclaimer|सूचना',report:'Report a listing|तक्रार करा'}
 const postLink=link(L+'/post','＋ '+t('Post an ad|जाहिरात द्या'),'cta')
 function layout(title,body,meta={}){
 const origin=e.MODE==='production'?'https://ambajogai.com':url.origin
 const canonical=origin+url.pathname+(Number(q.page)>1?'?page='+Number(q.page):'')
 const other=(mr?'/en':'/mr')+url.pathname.slice(3)
 const desc=h(meta.desc||title+' · '+t('Local directory, listings and city updates in Ambajogai.|अंबाजोगाईतील व्यवसाय, जाहिराती आणि बातम्या.'))
 const pageTitle=h(title)+' · Ambajogai.com'
 return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${pageTitle}</title><meta name="description" content="${desc}"><link rel="canonical" href="${h(canonical)}"><link rel="alternate" hreflang="${mr?'en':'mr'}" href="${h(origin+other)}"><link rel="alternate" hreflang="${lang}" href="${h(canonical)}"><meta property="og:title" content="${pageTitle}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${h(canonical)}">${meta.image?`<meta property="og:image" content="${h(origin+meta.image)}">`:''}${e.SEARCH_CONSOLE?`<meta name="google-site-verification" content="${h(e.SEARCH_CONSOLE)}">`:''}${meta.json?`<script type="application/ld+json">${JSON.stringify(meta.json).replaceAll('<','\\u003c')}</script>`:''}<link href="/city.css" rel="stylesheet"><script src="/client.js" defer></script></head><body>
 <header><div class="bar wrap"><a class="logo" href="${L}"><b>A</b>Ambajogai<span>.com</span></a><div class="tools">${link(other+url.search,mr?'English':'मराठी')}${link(L+(u?'/account':'/login'),u?t('Account|खाते'):t('Sign in|लॉग इन'))}${u?.staff?link(L+'/admin',t('Admin|प्रशासन')):''}${postLink}</div></div>
 <nav class="wrap">${link(L,t('Home|मुख्यपृष्ठ'))}${nav.map(k=>link(L+'/'+k,mod(k),url.pathname.split('/')[2]===k?'current':'')).join('')}${link(L+'/contact',t(footer.contact))}</nav></header>
 <main class="wrap">${url.pathname===L?'':`<div class="trail">${link(L,t('Home|मुख्यपृष्ठ'))} / ${h(title)}${search}</div>`}${body}</main>
 <footer><div class="wrap"><div class="row">${Object.entries(footer).map(([k,v])=>link(L+'/'+k,t(v))).join('')}</div><p>© ${new Date().getFullYear()} Ambajogai.com</p></div></footer></body></html>`,{headers:{'content-type':'text/html; charset=utf-8',...(!meta.public||e.MODE!=='production'?{'X-Robots-Tag':'noindex, nofollow'}:{})}})
 }
 function cards(items){
 return items.length?`<div class="grid">${items.map(p=>{
  const d=JSON.parse(p.details),img=d.images?.[0]
  const parent=mr&&p.parentTitleMr||p.parentTitle
  return `<article class="card"><a class="card-main" href="${href(p)}">${img?`<img src="/media/${img}/small" alt="" loading="lazy">`:''}<div><small>${h(mod(p.module))} · ${h(mr?p.areamr:p.area)}${p.cat?' · '+h(mr?p.catmr:p.cat):''}</small><h3>${h(name(p))}</h3>${p.verified?`<small>${t('✓ Staff verified business|✓ व्यवसायाची स्वतंत्र पडताळणी')}</small>`:''}${parent?`<p>${h(parent)}</p>`:''}<p>${h((mr&&d.bodyMr||p.body).slice(0,110))}</p><strong>${money(p.price)}</strong>${p.ends?`<small>${h(dateValue(p.ends).replace('T',' '))} IST</small>`:''}</div></a>${d.contact?`<div class="card-actions">${link('tel:+91'+d.contact,t('Call|फोन करा'))}${d.whatsapp?link('https://wa.me/91'+d.whatsapp,'WhatsApp'):''}</div>`:''}</article>`
 }).join('')}</div>`:`<div class="empty"><h3>${t('No matching listings|जाहिराती सापडल्या नाहीत')}</h3><p>${t('Try another area or share a local listing.|दुसरा परिसर निवडा किंवा जाहिरात द्या.')}</p>${link(L,t('Explore categories|विभाग पहा'))} · ${link(L+'/post',t('Post an ad|जाहिरात द्या'))}</div>`
 }
 const page=Math.max(1,Math.min(10000,parseInt(q.page)||1))
 const pager=(more)=>`<div class="row">${page>1?link('?'+new URLSearchParams({...q,page:page-1}),t('← Previous|← मागील')):''}${more?link('?'+new URLSearchParams({...q,page:page+1}),t('Next →|पुढील →')):''}</div>`
 return {e,url,u,lang,mr,L,t,q,mod,name,places,cats,href,money,nav,footer,search,layout,cards,page,pager}
}

export { context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions,catalogView }
