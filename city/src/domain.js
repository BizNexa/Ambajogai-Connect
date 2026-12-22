import {one,run,uid,assert,now} from './auth.js'

const modules={business:'Businesses|व्यवसाय',food:'Food & restaurants|खाद्यपदार्थ',market:'Buy & sell|खरेदी विक्री',property:'Property|मालमत्ता',jobs:'Jobs|नोकरी',services:'Local services|सेवा',news:'News|बातम्या',events:'Events|कार्यक्रम',education:'Education|शिक्षण',healthcare:'Healthcare|आरोग्य',travel:'Travel|प्रवास',community:'Community|समुदाय',offers:'Offers|ऑफर',ads:'Advertisements|जाहिराती'}
const profiles=['business','food','services','healthcare','travel','education']
const catalogLimit=12
const catalogKinds={product:'Product|उत्पादन',service:'Service|सेवा',menu:'Menu item|मेनूमधील पदार्थ'}
function catalogData(f,m,old){
 if(!profiles.includes(m))return []
 if(f.catalogMode!=='1')return Array.isArray(old)?old:[]
 const items=[]
 for(let i=0;i<catalogLimit;i++){
  const get=k=>(f['catalog'+k+i]||'').trim()
  const name=get('Name'),nameMr=get('NameMr'),kind=get('Kind'),price=get('Price'),description=get('Description'),descriptionMr=get('DescriptionMr')
  if(!name&&!nameMr&&!price&&!description&&!descriptionMr&&!kind)continue
  assert(name&&name.length<=100&&nameMr.length<=100&&description.length<=400&&descriptionMr.length<=400&&Object.hasOwn(catalogKinds,kind))
  assert(kind!=='menu'||m==='food')
  assert(!price||/^\d{1,9}(?:\.\d{1,2})?$/.test(price))
  items.push({name,nameMr,kind,price:price===''?null:Number(price),description,descriptionMr})
 }
 return items
}
const labels={
 title:'Title or name|शीर्षक किंवा नाव',body:'Description|वर्णन',titleMr:'Marathi title|मराठी शीर्षक',bodyMr:'Marathi description|मराठी माहिती',contact:'Public mobile|सार्वजनिक मोबाइल',whatsapp:'WhatsApp number|व्हॉट्सॲप क्रमांक',address:'Address|पत्ता',maps:'Map URL|नकाशाची लिंक',website:'Website|वेबसाइट',social:'Social link|समाजमाध्यम लिंक',hours:'Opening hours|वेळ',products:'Products and services|उत्पादने आणि सेवा',cuisine:'Cuisine|खाद्यप्रकार',menu:'Menu|मेनू',seller:'Posted by|जाहिरातदार',price:'Price ₹|किंमत ₹',terms:'Terms|अट',condition:'Condition|स्थिती',size:'Area|क्षेत्रफळ',unit:'Unit|एकक',beds:'Bedrooms|शयनकक्ष',baths:'Bathrooms|स्नानगृह',furnishing:'Furnishing|फर्निचर',employer:'Employer|नियोक्ता',qualification:'Qualification|पात्रता',experience:'Experience|अनुभव',employment:'Employment type|नोकरी प्रकार',salaryMax:'Maximum monthly salary ₹|कमाल मासिक पगार ₹',author:'Author|लेखक',summary:'Summary|सारांश',language:'Language|भाषा',organizer:'Organizer|आयोजक',venue:'Venue|ठिकाण',registration:'Registration URL|नोंदणी लिंक',starts:'Starts (IST)|सुरुवात',ends:'Ends (IST)|शेवट',parent:'Business|व्यवसाय',placement:'Placement|जाहिरात स्थान',seo:'SEO title|एसईओ शीर्षक',description:'SEO description|एसईओ वर्णन',ownerName:'Owner name (private)|मालकाचे नाव (खाजगी)',slug:'URL name|लिंक नाव'}
const fields={
 market:'seller! contact! price! terms! condition! ends',property:'seller! contact! price! terms! size! unit! beds baths furnishing address maps ends',
 jobs:'employer! contact! price salaryMax qualification! experience employment! ends!',news:'author! summary! language! starts slug',
 events:'organizer! venue! starts! ends! contact! registration maps',community:'organizer contact starts ends venue registration',
 offers:'parent! contact! price starts ends!',ads:'parent! placement! contact! starts! ends! website'
}
function spec(m){
 const extra=profiles.includes(m)?'ownerName! contact! address! maps hours products website social'+(m==='food'?' cuisine! menu':''):fields[m]
 return ('title! body! '+extra+' whatsapp titleMr bodyMr seo description').split(' ')
}
const choices=(m,k)=>({terms:m==='market'?['Fixed|ठरलेली','Negotiable|बोलणी']:['Sale|विक्री','Rent|भाडे','Lease|करार'],condition:['New|नवीन','Used|वापरलेले','Refurbished|दुरुस्त'],unit:['sq ft|चौ. फूट','sq m|चौ. मीटर','acre|एकर'],language:['English|इंग्रजी','Marathi|मराठी'],placement:['Home|मुख्यपृष्ठ','Directory|निर्देशिका']})[k]
const numeric=['price','salaryMax','size','beds','baths']
const links=['registration','website','maps','social']
const canReview=(u,m)=>u&&(u.can('all')||u.can(m))
const canPost=(u,m)=>Object.hasOwn(modules,m)&&(m==='news'?canReview(u,m):['ads','offers'].includes(m)?u.has('business'):true)
const dateValue=v=>v?new Date((v+19800)*1000).toISOString().slice(0,16):''
const dateNumber=v=>v?Math.floor(Date.parse(v+':00+05:30')/1000):null
const oldRecord=async(e,id)=>{const p=await one(e,'SELECT * FROM posts WHERE id=?',id);assert(p,404);return p}
async function submit(e,u,f,mediaFiles={images:[],videos:[]}){
 const p=f.id?await oldRecord(e,f.id):null,m=p?.module||f.module
 const staff=p&&p.owner!==u.id
 assert(staff?canReview(u,m):canPost(u,m),403)
 assert(!p||staff||p.status!=='suspended',403)
 assert(!p||p.version===+f.version,409)
 const owner=p?.owner||u.id,id=p?.id||uid()
 const values={}
 for(const raw of spec(m)){
  const key=raw.replace('!',''),v=(f[key]||'').trim()
  assert(v||!raw.endsWith('!'))
  if(!v)continue
  assert(v.length<=({title:110,titleMr:110,body:12000,bodyMr:12000,menu:3000,products:2000,seo:90,description:200,slug:70}[key]||300))
  if(['contact','whatsapp'].includes(key))assert(/^[6-9]\d{9}$/.test(v))
  if(links.includes(key))assert(URL.canParse(v)&&new URL(v).protocol==='https:')
  if(numeric.includes(key))assert(/^\d{1,11}$/.test(v))
  if(choices(m,key))assert(choices(m,key).some(x=>x.split('|')[0]===v))
  values[key]=v
 }
 const {title,body,price,parent,starts,ends,slug:custom,...details}=values
 assert(!details.salaryMax||+details.salaryMax>=Number(price||0))
 const start=dateNumber(starts)??0,end=dateNumber(ends)??(m==='market'?now()+90*86400:null)
 assert(Number.isSafeInteger(start)&&(!ends||Number.isSafeInteger(end))&&(end===null||end>Math.max(now(),start)))
 if(parent)assert(await one(e,`SELECT id FROM live WHERE owner=? AND id=? AND module IN ('business','food','services','education','healthcare','travel')`,owner,parent))
 assert(await one(e,'SELECT c.id FROM categories c WHERE c.active=1 AND c.module=? AND c.id=? AND (c.parent IS NULL OR EXISTS(SELECT 1 FROM categories p WHERE p.id=c.parent AND p.active=1 AND p.module=c.module))',m,f.category))
 assert(await one(e,`SELECT id FROM locations WHERE id=? AND kind IN ('city','locality','village')`,f.location))
 const previous=p?JSON.parse(p.details):{}
 const current=previous.images||[]
 const videos=previous.videos||[]
 if(profiles.includes(m))details.catalog=catalogData(f,m,previous.catalog)
 details.images=[...current.filter(k=>!f['remove-'+k]),...mediaFiles.images]
 details.videos=[...videos.filter(k=>!f['remove-'+k]),...mediaFiles.videos]
 assert(details.images.length+details.videos.length<=6)
 const slug=p?.slug||((custom||title).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu,'-').slice(0,80).replace(/^-|-$/g,'')||m)+'-'+id.slice(0,10)
 const data=[title,body,Number(f.category),Number(f.location),price===undefined?null:+price,parent||null,start,end,JSON.stringify(details),f.intent==='draft'?'draft':'pending',u.id]
 if(!p)await run(e,`INSERT INTO posts(title,body,category,location,price,parent,starts,ends,details,status,actor,id,module,slug,owner) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,...data,id,m,slug,owner)
 else assert(await one(e,`UPDATE posts SET title=?,body=?,category=?,location=?,price=?,parent=?,starts=?,ends=?,details=?,status=?,actor=?,version=version+1,updated=unixepoch(),reason='',verified=0,featured=0 WHERE id=? AND version=? RETURNING id`,...data,id,p.version),409)
 return id
}
const transitions={review:['pending'],changes:['pending','review','approved'],rejected:['pending','review','approved'],approved:['pending','review'],published:['approved'],suspended:['published','approved','pending','review'],pending:['suspended'],withdrawn:['published','pending','review','approved','draft','changes','rejected','expired','sold','inactive'],sold:['published'],inactive:['published']}
function allowed(p,u){
 if(!u)return []
 const own=p.owner===u.id
 if(!own&&!canReview(u,p.module))return []
 return Object.keys(transitions).filter(k=>transitions[k].includes(p.status)&&own===['sold','inactive','withdrawn'].includes(k)&&(k!=='sold'||p.module==='market'))
}
async function change(e,u,f){
 const p=await oldRecord(e,f.id),action=f.status,reason=(f.reason||'').trim()
 assert(p.version===+f.version,409)
 const flag=['featured','verified'].includes(action)
 if(flag)assert(u.can('manage')&&u.id!==p.owner&&p.status==='published'&&(action==='featured'||profiles.includes(p.module)),403)
 else assert(allowed(p,u).includes(action),403)
 assert(reason.length<=400&&(!['rejected','changes','suspended','verified'].includes(action)||reason))
 if(action==='published'){
  assert(!p.ends||p.ends>now(),409)
  if(p.parent)assert(await one(e,'SELECT id FROM live WHERE id=?',p.parent),409)
 }
 const sql=flag?`${action}=1-${action}`:'status=?'
 assert(await one(e,`UPDATE posts SET ${sql},actor=?,reason=?,version=version+1,updated=unixepoch() WHERE id=? AND version=? RETURNING id`,...(flag?[]:[action]),u.id,reason,p.id,p.version),409)
}

export { modules,profiles,labels,spec,choices,numeric,links,canReview,canPost,dateValue,oldRecord,submit,allowed,change,catalogLimit,catalogKinds }
