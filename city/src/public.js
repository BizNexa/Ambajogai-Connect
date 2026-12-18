import {one,rows,run,statement,assert,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions} from './view.js'

const metric=(e,kind,item)=>run(e,`INSERT INTO metrics VALUES(date('now','+330 minutes'),?,?,1) ON CONFLICT(day,kind,item) DO UPDATE SET n=n+1`,kind,item)
async function browse(c,m,suggest=false){
 const {q,e,page,t,L,nav,mod,cards,pager,places,cats,layout,name,href}=c
 const where=['1'],args=[],add=(cond,arg)=>{where.push(cond);args.push(arg)}
 if(m)add('module=?',m)
 if(q.location)add('location=?',q.location)
 if(q.category)add('category=?',q.category)
 for(const k of ['min','max','beds','size'])if(q[k]){assert(/^\d{1,11}$/.test(q[k]));add(({min:'price>=?',max:'price<=?',beds:"CAST(json_extract(details,'$.beds') AS INTEGER)>=?",size:"CAST(json_extract(details,'$.size') AS INTEGER)>=?"})[k],+q[k])}
 for(const k of ['cuisine','qualification','terms'])if(q[k])add(`instr(lower(json_extract(details,'$.${k}')),lower(?))`,q[k].slice(0,75))
 const search=(q.q||'').trim().slice(0,75)
 for(const term of search.split(/\s+/).filter(Boolean).slice(0,6)){
  const hits=Object.keys(modules).filter(k=>modules[k].toLowerCase().includes(term.toLowerCase()))
  const expr=['title','body','cat','catmr','area','areamr','module',...['titleMr','bodyMr','products','menu','cuisine','address','qualification','employer','venue'].map(k=>`coalesce(json_extract(details,'$.${k}'),'')`)].join("||' '||")
  add(`(instr(lower(${expr}),lower(?)) ${hits.length?'OR module IN ('+hits.map(k=>`'${k}'`).join(',')+')':''})`,term)
 }
 const sort={low:'price IS NULL,price',high:'price DESC',soon:'starts'}[q.sort]
 const posts=await rows(e,`SELECT * FROM live WHERE ${where.join(' AND ')} ORDER BY ${typeof sort==='string'?sort:'featured DESC,updated DESC'},id LIMIT ? OFFSET ?`,...args,suggest?6:13,(page-1)*12)
 if(suggest)return Response.json(posts.map(p=>({title:name(p),url:href(p),category:mod(p.module)})))
 if(search&&posts.length)await metric(e,'search',posts[0].module)
 const title=m?mod(m):t('Search results|शोधाचे निकाल')
 const filters=`<form class="filters">${input('q',search,'search',`placeholder="${t('Keyword|शब्द')}" aria-label="Search"`)}${m?list('category',await cats(m),q.category,t('All categories|सर्व प्रकार')):list('module',nav.map(k=>[k,mod(k)]),q.module,t('All sections|सर्व विभाग'))}${list('location',await places(),q.location,t('All areas|सर्व परिसर'))}
 ${['market','property','jobs','offers',''].includes(m)?['min','max'].map((k,i)=>field(t(i?'Max ₹|कमाल ₹':'Min ₹|किमान ₹'),input(k,q[k],'number','min="0"'))).join(''):''}
 ${m==='property'?list('terms',choices(m,'terms').map(x=>[x.split('|')[0],t(x)]),q.terms,t('All terms|सर्व व्यवहार'))+field(t(labels.beds),input('beds',q.beds,'number'))+field(t(labels.size),input('size',q.size,'number')):''}
 ${m==='jobs'?field(t(labels.qualification),input('qualification',q.qualification)):m==='food'?field(t(labels.cuisine),input('cuisine',q.cuisine)):''}
 ${list('sort',[['low',t('Price ↑|किंमत ↑')],['high',t('Price ↓|किंमत ↓')],['soon',t('By date|तारखेनुसार')]],q.sort,t('Newest|नवीन'))}${btn(t('Apply|शोधा'))}${link(L+'/'+(m||'search'),t('Clear|काढा'))}</form>`
 return layout(title,`<h1>${title}</h1>${filters}${cards(posts.slice(0,12))}${pager(posts.length>12)}`,{public:!!m&&!Object.keys(q).some(k=>k!=='page')})
}
async function home(c){
 const {e,L,t,nav,search,mod,layout,cards,lang}=c
 await metric(e,'visit','home')
 const sections=await rows(e,'SELECT * FROM sections WHERE active=1 ORDER BY rank')
 const latest=await rows(e,`SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY module ORDER BY featured DESC,updated DESC) pos FROM live) WHERE pos<=4`)
 const popular=await rows(e,"SELECT item,sum(n) total FROM metrics WHERE kind='search' AND day>=date('now','-30 days') GROUP BY item ORDER BY total DESC LIMIT 5")
 const trends=await rows(e,`SELECT p.*,sum(m.n) hits FROM live p JOIN metrics m ON m.item=p.id AND m.kind='view' WHERE m.day>=date('now','-7 days') GROUP BY p.id ORDER BY hits DESC LIMIT 4`)
 const intro=t('Everything Local.|आपलं शहर.'),city=t('Everything Ambajogai.|आपलं अंबाजोगाई.')
 const icons=['▤','♨','◇','⌂','▣','⚙','▥','◷','✎','✚','➤','◎','％','✦']
 const hero=`<section class="hero"><small>महाराष्ट्र &nbsp; / &nbsp; ${t('Beed district|बीड जिल्हा')}</small><h1>${intro}<em>${city}</em></h1><p>${t('Discover local businesses, offers, properties, jobs, services and everything happening around your city.|शहरातील व्यवसाय, ऑफर, मालमत्ता, नोकऱ्या, सेवा आणि घडामोडी एकाच ठिकाणी शोधा.')}</p>${search}</section>`
 const category=`<section><h2>${t('Explore Ambajogai|अंबाजोगाई शोधा')}</h2><div class="tiles">${nav.map((k,i)=>`<a href="${L}/${k}"><b aria-hidden="true">${icons[i]}</b>${mod(k)}</a>`).join('')}</div></section>`
 const content=sections.map(({module:k})=>{
  const items=k==='trending'?trends:latest.filter(p=>p.module===k&&(k!=='ads'||JSON.parse(p.details).placement==='Home'))
  const pop=k==='trending'&&popular.length?`<p>${t('Popular searches|लोकप्रिय शोध')} · ${popular.map(x=>link(L+'/'+x.item,mod(x.item))).join(' · ')}</p>`:''
  if(!items.length)return pop
  return `<section><div class="row"><h2>${k==='trending'?t('Trending this week|या आठवड्यात लोकप्रिय'):mod(k)}</h2>${k==='trending'?'':link(L+'/'+k,t('View all →|सर्व पहा →'))}</div>${cards(items)}${pop}</section>`
 }).join('')
 for(const p of latest.filter(p=>p.module==='ads'&&JSON.parse(p.details).placement==='Home'&&sections.some(x=>x.module==='ads')))await metric(e,'impression',p.id)
 return layout(intro+' '+city,hero+category+(content||`<section class="empty"><h2>${t('Run a local business?|तुमचा स्थानिक व्यवसाय आहे का?')}</h2>${link(L+'/post?module=business',t('List your business for free →|व्यवसायाची मोफत नोंदणी करा →'))}</section>`),{public:true,image:'/city.jpg'})
}
async function detail(c,m,slug){
 const {e,u,t,L,mr,url,mod,cards,layout,name,href,money}=c
 const p=await one(e,'SELECT * FROM live WHERE module=? AND slug=?',m,slug)
 assert(p,404)
 await metric(e,'view',p.id)
 if(m==='ads')await metric(e,'click',p.id)
 const d=JSON.parse(p.details),title=name(p),body=mr&&d.bodyMr||p.body
 const related=await rows(e,'SELECT * FROM live WHERE id<>? AND (parent=? OR module=?) ORDER BY (parent=?) DESC,updated DESC LIMIT 4',p.id,p.id,m,p.id)
 const parent=p.parent&&await one(e,'SELECT * FROM live WHERE id=?',p.parent)
 const saved=u&&await one(e,'SELECT 1 FROM saved WHERE uid=? AND post=?',u.id,p.id)
 const gallery=d.images.map(id=>`<img loading="lazy" src="/media/${id}" srcset="/media/${id}/small 420w, /media/${id} 1200w" alt="${h(title)}">`).join('')
 const values={...d,starts:p.starts?dateValue(p.starts).replace('T',' ')+' IST':'',ends:p.ends?dateValue(p.ends).replace('T',' ')+' IST':''}
 const facts=Object.entries(values).filter(([k,v])=>v&&labels[k]&&!['ownerName','contact','whatsapp','titleMr','bodyMr','seo','description'].includes(k)).map(([k,v])=>`<dt>${t(labels[k])}</dt><dd>${links.includes(k)?link(v,t(labels[k])):h(v)}</dd>`).join('')
 const path=url.origin+href(p)
 const json={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[mod(m),title].map((n,i)=>({'@type':'ListItem',position:i+1,name:n,item:i?path:url.origin+L+'/'+m}))}
 const warning=m==='property'?t('Verify title and documents independently.|मालकी आणि कागदपत्रे स्वतः तपासा.'):m==='jobs'?t('Check the employer directly. Government updates are unofficial.|नियोक्त्याशी खात्री करा. शासकीय अपडेट अधिकृत नाहीत.'):''
 return layout(!mr&&d.seo||title,`<article class="paper">${link(L+'/'+m,mod(m))} / ${h(mr?p.areamr:p.area)} · ${h(mr?p.catmr:p.cat)}<h1>${h(title)}</h1>${p.verified?`<strong>${t('Business checked by staff|व्यवसायाची स्वतंत्र पडताळणी झाली')}</strong>`:''}
 ${parent?link(href(parent),name(parent)):''}<div class="gallery">${gallery}</div><h2>${money(p.price)}</h2><p class="copy">${h(body)}</p><dl>${facts}</dl><p>${warning}</p><div class="row">${d.contact?link('tel:+91'+d.contact,'☎ '+d.contact,'cta'):''}${d.whatsapp?link('https://wa.me/91'+d.whatsapp,'WhatsApp'):''}${link('https://wa.me/?text='+encodeURIComponent(title+' '+path),t('Share|शेअर करा'))}${u?form(L+'/save',hidden('id',p.id)+btn(t(saved?'Unsave|काढा':'Save|जतन करा'))):link(L+'/login',t('Sign in to save|जतन करण्यासाठी लॉग इन करा'))}${link(L+'/report?id='+p.id,t('Report|तक्रार'))}</div></article>${related.length?`<h2>${t('Related|संबंधित')}</h2>`+cards(related):''}`,{public:true,json,desc:!mr&&d.description||body.slice(0,155),image:d.images.length?'/media/'+d.images[0]:null})
}

export { home,browse,detail,metric }
