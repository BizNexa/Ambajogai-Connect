import {one,rows,run,statement,assert,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions,catalogView} from './view.js'

const metric=(e,kind,item)=>run(e,`INSERT INTO metrics VALUES(date('now','+330 minutes'),?,?,1) ON CONFLICT(day,kind,item) DO UPDATE SET n=n+1`,kind,item)
async function browse(c,m,suggest=false){
 const {q,e,page,t,L,nav,mod,cards,pager,places,cats,layout,name,href}=c
 const where=['1'],args=[],add=(cond,arg)=>{where.push(cond);args.push(arg)}
 if(m)add('module=?',m)
 if(q.location){where.push('(location=? OR location IN (SELECT id FROM locations WHERE parent=?))');args.push(q.location,q.location)}
 if(q.category){where.push('(category=? OR category IN (SELECT id FROM categories WHERE parent=? AND active=1))');args.push(q.category,q.category)}
 for(const k of ['min','max','beds','size'])if(q[k]){assert(/^\d{1,11}$/.test(q[k]));add(({min:'price>=?',max:'price<=?',beds:"CAST(json_extract(details,'$.beds') AS INTEGER)>=?",size:"CAST(json_extract(details,'$.size') AS INTEGER)>=?"})[k],+q[k])}
 for(const k of ['cuisine','qualification','terms','employment','condition','furnishing'])if(q[k])add(`instr(lower(json_extract(details,'$.${k}')),lower(?))`,q[k].slice(0,75))
 const search=(q.q||'').trim().slice(0,75)
 for(const term of search.split(/\s+/).filter(Boolean).slice(0,6)){
  const hits=Object.keys(modules).filter(k=>modules[k].toLowerCase().includes(term.toLowerCase()))
  const expr=['title','body','cat','catmr','area','areamr','module',...['titleMr','bodyMr','products','menu','catalog','cuisine','address','qualification','employer','venue'].map(k=>`coalesce(json_extract(details,'$.${k}'),'')`)].join("||' '||")
  add(`(instr(lower(${expr}),lower(?)) ${hits.length?'OR module IN ('+hits.map(k=>`'${k}'`).join(',')+')':''})`,term)
 }
 const sort=q.sort==='latest'?'updated DESC':{low:'price IS NULL,price',high:'price DESC',soon:'starts'}[q.sort]
 const posts=await rows(e,`SELECT * FROM live WHERE ${where.join(' AND ')} ORDER BY ${typeof sort==='string'?sort:'featured DESC,updated DESC'},id LIMIT ? OFFSET ?`,...args,suggest?6:13,(page-1)*12)
 if(suggest)return Response.json(posts.map(p=>({title:name(p),url:href(p),category:mod(p.module)})))
 if(search&&posts.length)await metric(e,'search',posts[0].module)
 const title=m?mod(m):t('Search results|शोधाचे निकाल')
 const filters=`<form class="filters">${input('q',search,'search',`placeholder="${t('Keyword|शब्द')}" aria-label="Search"`)}${m?list('category',await cats(m),q.category,t('All categories|सर्व प्रकार')):list('module',nav.map(k=>[k,mod(k)]),q.module,t('All sections|सर्व विभाग'))}${list('location',await places(),q.location,t('All areas|सर्व परिसर'))}
 ${['market','property','jobs','offers',''].includes(m)?['min','max'].map((k,i)=>field(t(i?'Max ₹|कमाल ₹':'Min ₹|किमान ₹'),input(k,q[k],'number','min="0"'))).join(''):''}
 ${m==='property'?list('terms',choices(m,'terms').map(x=>[x.split('|')[0],t(x)]),q.terms,t('All terms|सर्व व्यवहार'))+field(t(labels.beds),input('beds',q.beds,'number'))+field(t(labels.size),input('size',q.size,'number')):''}
 ${m==='jobs'?field(t(labels.qualification),input('qualification',q.qualification))+field(t(labels.employment),input('employment',q.employment)):m==='food'?field(t(labels.cuisine),input('cuisine',q.cuisine)):m==='market'?list('condition',choices(m,'condition').map(x=>[x.split('|')[0],t(x)]),q.condition,t('Any condition|सर्व स्थिती')):''}
 ${list('sort',[['low',t('Price ↑|किंमत ↑')],['high',t('Price ↓|किंमत ↓')],['soon',t('By date|तारखेनुसार')],['latest',t('Newest|नवीन')]],q.sort,t('Featured|निवडक'))}${btn(t('Apply|शोधा'))}${link(L+'/'+(m||'search'),t('Clear|काढा'))}</form>`
 const promos=['business','food','services'].includes(m)&&page===1?await rows(e,`SELECT p.* FROM live p JOIN live b ON b.id=p.parent WHERE p.module='ads' AND json_extract(p.details,'$.placement')='Directory' AND b.module=? ORDER BY p.featured DESC,p.updated DESC LIMIT 3`,m):[]
 for(const p of promos)await metric(e,'impression',p.id)
 const iconCats=m&&!q.category&&page===1?await rows(e,`SELECT c.id,c.en,c.mr,c.icon FROM categories c LEFT JOIN categories p ON p.id=c.parent WHERE c.module=? AND c.active=1 AND c.icon<>'' AND (c.parent IS NULL OR p.active=1) ORDER BY c.rank,c.id LIMIT 18`,m):[]
 const iconNav=iconCats.length?`<div class="category-links">${iconCats.map(x=>`<a href="?${h(new URLSearchParams({...q,category:x.id,page:1}))}"><img loading="lazy" src="/media/${h(x.icon)}/small" alt="">${h(x[c.lang])}</a>`).join('')}</div>`:''
 return layout(title,`<h1>${title}</h1>${iconNav}${filters}${promos.length?`<section><h2>${t('Advertisements|जाहिराती')}</h2>${cards(promos)}</section>`:''}${cards(posts.slice(0,12))}${pager(posts.length>12)}`,{public:!!m&&!Object.keys(q).some(k=>k!=='page')})
}
async function home(c){
 const {e,L,t,nav,search,mod,layout,cards,lang}=c
 const sections=await rows(e,'SELECT * FROM sections WHERE active=1 ORDER BY rank')
 const latest=await rows(e,`SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY module ORDER BY featured DESC,updated DESC) pos FROM live) WHERE pos<=4`)
 const popular=await rows(e,"SELECT item,sum(n) total FROM metrics WHERE kind='search' AND day>=date('now','-30 days') GROUP BY item ORDER BY total DESC LIMIT 5")
 const trends=await rows(e,`SELECT p.*,sum(m.n) hits FROM live p JOIN metrics m ON m.item=p.id AND m.kind='view' WHERE m.day>=date('now','-7 days') GROUP BY p.id ORDER BY hits DESC LIMIT 4`)
 const intro=t('Everything Local.|आपलं शहर.'),city=t('Everything Ambajogai.|आपलं अंबाजोगाई.')
 const icons=["M3 10l2-7h14l2 7M4 12v9h16v-9M2 10q2 5 5 0 3 5 5 0 3 5 5 0 3 5 5 0M9 21v-5h6v5","M3 3v6q0 3 4 3t4-3V3M7 3v18M20 3q-5 3-5 11h5M20 3v18","M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3","M2 11l10-8 10 8M5 9v12h5v-7h4v7h5V9","M3 7h18v14H3zM8 7V3h8v4M3 12q9 5 18 0M12 13v4","M14 3a6 6 0 0 0-6 8L2 17l5 5 6-6a6 6 0 0 0 8-7l-4 4-5-5 4-4z","M7 3h14v15q0 3-3 3H5q-3 0-3-3V8h5M7 3v15q0 3-2 3M11 7h6v4h-6zM11 15h6","M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1","M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v8","M9 3h6v6h6v6h-6v6H9v-6H3V9h6z","M5 4q7-3 14 0l2 12v3H3v-3zM5 6h14M4 13h16M6 16h1m10 0h1M6 19v2m12-2v2","M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2q0-5 7-5t7 5v2M17 4q6 4 0 8M19 15q3 1 3 6","M2 12L12 2h9v9L11 22zM15 7h1","M3 9v6h5l12 5V4L8 9zM8 9v6M6 15l2 6h3l-2-6"]
 const hero=`<section class="hero"><small>महाराष्ट्र &nbsp; / &nbsp; ${t('Beed district|बीड जिल्हा')}</small><h1>${intro}<em>${city}</em></h1><p>${t('Discover local businesses, offers, properties, jobs, services and everything happening around your city.|शहरातील व्यवसाय, ऑफर, मालमत्ता, नोकऱ्या, सेवा आणि घडामोडी एकाच ठिकाणी शोधा.')}</p>${search}</section>`
 const category=`<section><h2>${t('Explore Ambajogai|अंबाजोगाई शोधा')}</h2><div class="tiles">${nav.map((k,i)=>`<a href="${L}/${k}"><b aria-hidden="true"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg></b>${mod(k)}</a>`).join('')}</div></section>`
 const content=sections.map(({module:k})=>{
  const items=k==='trending'?trends:latest.filter(p=>p.module===k&&(k!=='ads'||JSON.parse(p.details).placement==='Home'))
  const pop=k==='trending'&&popular.length?`<p>${t('Popular searches|लोकप्रिय शोध')} · ${popular.map(x=>link(L+'/'+x.item,mod(x.item))).join(' · ')}</p>`:''
  if(!items.length)return pop
  return `<section><div class="row"><h2>${k==='trending'?t('Trending this week|या आठवड्यात लोकप्रिय'):mod(k)}</h2>${k==='trending'?'':link(L+'/'+k,t('View all →|सर्व पहा →'))}</div>${cards(items)}${pop}</section>`
 }).join('')
 for(const p of latest.filter(p=>p.module==='ads'&&JSON.parse(p.details).placement==='Home'&&sections.some(x=>x.module==='ads')))await metric(e,'impression',p.id)
 return layout(intro+' '+city,hero+category+(content||`<section class="empty"><h2>${t('Run a local business?|तुमचा स्थानिक व्यवसाय आहे का?')}</h2>${link(L+'/post?module=business',t('List your business for free →|व्यवसायाची मोफत नोंदणी करा →'))}</section>`),{public:true,image:'/city.jpg'})
}
async function detail(c,m,slug,recordView=true){
 const {e,u,t,L,mr,url,mod,cards,layout,name,href,money}=c
 const p=await one(e,'SELECT * FROM live WHERE module=? AND slug=?',m,slug)
 assert(p,404)
 if(recordView){await metric(e,'view',p.id);if(m==='ads')await metric(e,'click',p.id)}
 const d=JSON.parse(p.details),title=name(p),body=mr&&d.bodyMr||p.body
 const related=await rows(e,'SELECT * FROM live WHERE id<>? AND (parent=? OR module=?) ORDER BY (parent=?) DESC,updated DESC LIMIT 4',p.id,p.id,m,p.id)
 const parent=p.parent&&await one(e,'SELECT * FROM live WHERE id=?',p.parent)
 const saved=u&&await one(e,'SELECT 1 FROM saved WHERE uid=? AND post=?',u.id,p.id)
 const gallery=d.images.map(id=>`<img loading="lazy" src="/media/${id}" srcset="/media/${id}/small 420w, /media/${id} 1200w" alt="${h(title)}">`).join('')
 const values={...d,starts:p.starts?dateValue(p.starts).replace('T',' ')+' IST':'',ends:p.ends?dateValue(p.ends).replace('T',' ')+' IST':''}
 const facts=Object.entries(values).filter(([k,v])=>v&&labels[k]&&!['ownerName','contact','whatsapp','titleMr','bodyMr','seo','description'].includes(k)).map(([k,v])=>`<dt>${t(labels[k])}</dt><dd>${links.includes(k)?link(v,t(labels[k])):h(t(choices(m,k)?.find(x=>x.split('|')[0]===v))||v)}</dd>`).join('')
 const path=url.origin+href(p)
 const breadcrumbs={'@type':'BreadcrumbList',itemListElement:[mod(m),title].map((n,i)=>({'@type':'ListItem',position:i+1,name:n,item:i?path:url.origin+L+'/'+m}))}
 const type=({business:'LocalBusiness',food:'Restaurant',services:'LocalBusiness',news:'Article',events:'Event'})[m]
 const entity=type?{'@type':type,name:title,description:body,url:path,...(d.images.length?{image:d.images.map(id=>url.origin+'/media/'+id)}:{}),...(profiles.includes(m)?{address:{'@type':'PostalAddress',streetAddress:d.address,addressLocality:mr?p.areamr:p.area,addressCountry:'IN'},telephone:'+91'+d.contact}:{}),...(m==='food'?{servesCuisine:d.cuisine}:{}),...(m==='news'?{headline:title,author:{'@type':'Person',name:d.author},dateModified:new Date(p.updated*1000).toISOString(),inLanguage:mr?'mr':'en'}:{}),...(m==='events'?{startDate:new Date(p.starts*1000).toISOString(),endDate:new Date(p.ends*1000).toISOString(),location:{'@type':'Place',name:d.venue,address:mr?p.areamr:p.area},organizer:{'@type':'Organization',name:d.organizer}}:{})}:null
 const json={'@context':'https://schema.org','@graph':entity?[breadcrumbs,entity]:[breadcrumbs]}
 const warning=m==='property'?t('Verify title and documents independently.|मालकी आणि कागदपत्रे स्वतः तपासा.'):m==='jobs'?t('Check the employer directly. Government updates are unofficial.|नियोक्त्याशी खात्री करा. शासकीय अपडेट अधिकृत नाहीत.'):''
 return layout(!mr&&d.seo||title,`<article class="paper">${link(L+'/'+m,mod(m))} / ${h(mr?p.areamr:p.area)} · ${h(mr?p.catmr:p.cat)}<h1>${h(title)}</h1>${p.verified?`<strong>${t('Business checked by staff|व्यवसायाची स्वतंत्र पडताळणी झाली')}</strong>`:''}
 ${m==='news'?'<p>'+t('Published|प्रकाशित')+' · '+dateValue(p.updated).replace('T',' ')+' IST</p>':''}${parent?link(href(parent),name(parent)):''}<div class="gallery">${gallery}</div>${p.price==null?'':`<h2>${money(p.price)}</h2>`}<p class="copy">${h(body)}</p><dl>${facts}</dl>${catalogView(c,d.catalog)}<p>${warning}</p><div class="row">${d.contact?link('tel:+91'+d.contact,'☎ '+d.contact,'cta'):''}${d.whatsapp?link('https://wa.me/91'+d.whatsapp,'WhatsApp'):''}${link('https://wa.me/?text='+encodeURIComponent(title+' '+path),t('Share|शेअर करा'))}${u?form(L+'/save',hidden('id',p.id)+btn(t(saved?'Unsave|काढा':'Save|जतन करा'))):link(L+'/login',t('Sign in to save|जतन करण्यासाठी लॉग इन करा'))}${link(L+'/report?id='+p.id,t('Report|तक्रार'))}</div></article>${related.length?`<h2>${t('Related|संबंधित')}</h2>`+cards(related):''}`,{public:true,json,desc:!mr&&d.description||body.slice(0,155),image:d.images.length?'/media/'+d.images[0]:null})
}

export { home,browse,detail,metric }
