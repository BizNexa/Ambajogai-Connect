import {one,rows,run,statement,log,uid,assert,assertMsg,now} from './auth.js'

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
  assertMsg(name&&name.length<=100&&nameMr.length<=100&&description.length<=400&&descriptionMr.length<=400&&Object.hasOwn(catalogKinds,kind),400,'Check catalogue item name, type and lengths.','यादीतील वस्तूचे नाव, प्रकार आणि मजकुराची मर्यादा तपासा.')
  assertMsg(kind!=='menu'||m==='food',400,'Menu items are only allowed for Food & restaurant profiles.','मेनूमधील पदार्थ फक्त खाद्यपदार्थ प्रोफाइलसाठी आहेत.')
  assertMsg(!price||/^\d{1,9}(?:\.\d{1,2})?$/.test(price),400,'Catalogue item price must be a non-negative number.','यादीतील किंमत शून्य किंवा त्यापेक्षा जास्त संख्या असावी.')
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
const isOpenEditStatus=s=>['pending','review','changes'].includes(s)
const openEditFor=async(e,postId)=>one(e,"SELECT * FROM post_edits WHERE post=? AND status IN ('pending','review','changes') ORDER BY updated DESC LIMIT 1",postId)
const editById=async(e,editId)=>{const ed=await one(e,'SELECT * FROM post_edits WHERE id=?',editId);assert(ed,404);return ed}
async function submit(e,u,f,mediaFiles={images:[],videos:[]}){
 const p=f.id?await oldRecord(e,f.id):null,m=p?.module||f.module
 const staff=p&&p.owner!==u.id
 assert(staff?canReview(u,m):canPost(u,m),403)
 assert(!p||staff||p.status!=='suspended',403)
 assertMsg(!p||p.version===+f.version,409,'This listing changed since you opened it. Reload before saving.','तुम्ही उघडल्यानंतर या जाहिरातीत बदल झाला आहे. कृपया पुन्हा उघडा.')
 const owner=p?.owner||u.id,id=p?.id||uid()
 const editingLive=p&&p.status==='published'&&f.intent!=='draft'
 const existingEdit=editingLive?await openEditFor(e,p.id):null
 const baseDetails=existingEdit?JSON.parse(existingEdit.details):p?JSON.parse(p.details):{}
 const values={}
 for(const raw of spec(m)){
  const key=raw.replace('!',''),v=(f[key]||'').trim()
  const fldName=labels[key]?.split('|')[0]||key
  const fldMr=labels[key]?.split('|')[1]||key
  assertMsg(v||!raw.endsWith('!'),400,`Please fill in "${fldName}".`,`कृपया "${fldMr}" भरा.`)
  if(!v)continue
  assertMsg(v.length<=({title:110,titleMr:110,body:12000,bodyMr:12000,menu:3000,products:2000,seo:90,description:200,slug:70}[key]||300),400,`"${fldName}" is too long.`,`"${fldMr}" खूप मोठा आहे.`)
  if(['contact','whatsapp'].includes(key))assertMsg(/^[6-9]\d{9}$/.test(v),400,`"${fldName}" must be a valid 10-digit Indian mobile number.`,`"${fldMr}" वैध १० अंकी भारतीय मोबाइल क्रमांक असावा.`)
  if(links.includes(key))assertMsg(URL.canParse(v)&&new URL(v).protocol==='https:',400,`"${fldName}" must start with https://.`,`"${fldMr}" लिंक https:// ने सुरू व्हावी.`)
  if(numeric.includes(key))assertMsg(/^\d{1,11}$/.test(v),400,`"${fldName}" must be a whole number (0 or more).`,`"${fldMr}" पूर्ण संख्या (० किंवा अधिक) असावी.`)
  if(choices(m,key))assertMsg(choices(m,key).some(x=>x.split('|')[0]===v),400,`Invalid choice for "${fldName}".`,`"${fldMr}" साठी अवैध पर्याय.`)
  values[key]=v
 }
 const {title,body,price,parent,starts,ends,slug:custom,...details}=values
 assertMsg(!details.salaryMax||+details.salaryMax>=Number(price||0),400,'Maximum monthly salary cannot be less than minimum salary.','कमाल मासिक पगार किमान पगारापेक्षा कमी असू शकत नाही.')
 const start=dateNumber(starts)??0,end=dateNumber(ends)??(m==='market'?now()+90*86400:null)
 assertMsg(Number.isSafeInteger(start)&&(!ends||Number.isSafeInteger(end)),400,'Enter valid start and end dates.','कृपया वैध सुरुवात व शेवटची तारीख टाका.')
 assertMsg(end===null||end>Math.max(now(),start),400,'End date must be in the future and after the start date.','शेवटची तारीख भविष्यातील आणि सुरुवातीच्या तारखेनंतरची असावी.')
 if(parent)assertMsg(await one(e,`SELECT id FROM live WHERE owner=? AND id=? AND module IN ('business','food','services','education','healthcare','travel')`,owner,parent),400,'Choose one of your published business profiles.','तुमचे प्रकाशित व्यवसाय प्रोफाइल निवडा.')
 assertMsg(await one(e,'SELECT c.id FROM categories c WHERE c.active=1 AND c.module=? AND c.id=? AND (c.parent IS NULL OR EXISTS(SELECT 1 FROM categories p WHERE p.id=c.parent AND p.active=1 AND p.module=c.module))',m,f.category),400,'Choose an active category for this section.','कृपया या विभागासाठी सक्रिय प्रकार निवडा.')
 assertMsg(await one(e,`SELECT id FROM locations WHERE id=? AND kind IN ('city','locality','village')`,f.location),400,'Choose a valid area in Ambajogai.','कृपया अंबाजोगाईतील वैध परिसर निवडा.')
 const current=baseDetails.images||[]
 const videos=baseDetails.videos||[]
 if(profiles.includes(m))details.catalog=catalogData(f,m,baseDetails.catalog)
 details.images=[...current.filter(k=>!f['remove-'+k]),...mediaFiles.images]
 details.videos=[...videos.filter(k=>!f['remove-'+k]),...mediaFiles.videos]
 assertMsg(details.images.length+details.videos.length<=6,400,'You can attach up to 6 photos or videos in total.','एकूण ६ पर्यंत फोटो किंवा व्हिडिओ जोडता येतात.')
 const slug=p?.slug||((custom||title).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu,'-').slice(0,80).replace(/^-|-$/g,'')||m)+'-'+id.slice(0,10)
 if(editingLive){
  // Stage edit in post_edits so the approved live listing stays visible until admin approval!
  const editId=uid()
  const editJson=JSON.stringify(details)
  const snapshot={post:id,edit:editId,base_version:p.version,title,body,category:Number(f.category),location:Number(f.location),price:price===undefined?null:+price,parent:parent||null,starts:start,ends:end,details:JSON.parse(editJson),status:'pending'}
  const ops=[]
  if(existingEdit){
   ops.push(statement(e,"UPDATE post_edits SET status='withdrawn',reason='Superseded by newer edit',version=version+1,updated=unixepoch() WHERE id=? AND status IN ('pending','review','changes')",existingEdit.id))
  }
  ops.push(
   statement(e,`INSERT INTO post_edits(id,post,owner,actor,base_version,title,body,category,location,price,parent,starts,ends,details,status,reason,version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','',1)`,editId,id,owner,u.id,p.version,title,body,Number(f.category),Number(f.location),price===undefined?null:+price,parent||null,start,end,editJson),
   log(e,u.id,'edit.pending',editId,existingEdit?{superseded:existingEdit.id,post:id}:{post:id,base_version:p.version},snapshot),
   statement(e,"INSERT OR IGNORE INTO notices(uid,post,message) VALUES(?,?,?)",owner,id,'changes #edit '+editId.slice(0,8)+' Edit submitted for review; live version stays online until approved.')
  )
  await e.DB.batch(ops)
  return id
 }
 const data=[title,body,Number(f.category),Number(f.location),price===undefined?null:+price,parent||null,start,end,JSON.stringify(details),f.intent==='draft'?'draft':'pending',u.id]
 if(!p)await run(e,`INSERT INTO posts(title,body,category,location,price,parent,starts,ends,details,status,actor,id,module,slug,owner) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,...data,id,m,slug,owner)
 else assertMsg(await one(e,`UPDATE posts SET title=?,body=?,category=?,location=?,price=?,parent=?,starts=?,ends=?,details=?,status=?,actor=?,version=version+1,updated=unixepoch(),reason='',verified=0,featured=0 WHERE id=? AND version=? RETURNING id`,...data,id,p.version),409,'This listing changed. Reload before saving.','या जाहिरातीत बदल झाला आहे. कृपया पुन्हा उघडा.')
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
 assertMsg(reason.length<=400&&(!['rejected','changes','suspended','verified'].includes(action)||reason),400,'Please provide a reason for this action.','कृपया या कृतीसाठी कारण नमूद करा.')
 if(action==='published'){
  assertMsg(!p.ends||p.ends>now(),409,'Expired listings cannot be published.','मुदत संपलेली जाहिरात प्रकाशित करता येत नाही.')
  if(p.parent)assertMsg(await one(e,'SELECT id FROM live WHERE id=?',p.parent),409,'The parent business must be live first.','प्रथम मूळ व्यवसाय सक्रिय असणे आवश्यक आहे.')
 }
 const sql=flag?`${action}=1-${action}`:'status=?'
 assertMsg(await one(e,`UPDATE posts SET ${sql},actor=?,reason=?,version=version+1,updated=unixepoch() WHERE id=? AND version=? RETURNING id`,...(flag?[]:[action]),u.id,reason,p.id,p.version),409,'This listing changed. Reload and try again.','जाहिरातीत बदल झाला आहे. कृपया पुन्हा उघडा.')
}

async function reviewEdit(e,u,f){
 const edit=await editById(e,f.editId)
 const p=await oldRecord(e,edit.post)
 const action=f.status
 const reason=(f.reason||'').trim()
 assert(canReview(u,p.module),403)
 assertMsg(u.id!==edit.actor,403,'Another reviewer must approve or review this edit.','हा बदल इतर नियंत्रकाने तपासणे आवश्यक आहे.')
 assertMsg(edit.version===+f.editVersion,409,'This edit changed. Reload before acting.','या बदलात पुन्हा फेरफार झाला आहे. कृपया पुन्हा उघडा.')
 assertMsg(reason.length<=400&&(!['rejected','changes'].includes(action)||reason),400,'Please provide a reason when rejecting or requesting changes.','नाकारण्यासाठी किंवा बदल सुचवण्यासाठी कारण आवश्यक आहे.')
 const validNext={review:['pending'],changes:['pending','review'],rejected:['pending','review','changes'],approved:['pending','review']}
 assertMsg(Object.hasOwn(validNext,action)&&validNext[action].includes(edit.status),403,'Invalid edit status transition.','बदलाची ही अवस्था बदलता येत नाही.')
 if(action!=='approved'){
  const before={id:edit.id,post:p.id,status:edit.status,reason:edit.reason}
  const after={id:edit.id,post:p.id,status:action,reason}
  await e.DB.batch([
   statement(e,'UPDATE post_edits SET status=?,reason=?,version=version+1,updated=unixepoch() WHERE id=? AND version=?',action,reason,edit.id,edit.version),
   log(e,u.id,'edit.'+action,edit.id,before,after),
   statement(e,'INSERT OR IGNORE INTO notices(uid,post,message) VALUES(?,?,?)',p.owner,p.id,action+' #edit '+edit.id.slice(0,8)+' '+reason)
  ])
  return p.id
 }
 // Approve: verify live post hasn't shifted under us and prerequisites still hold
 assertMsg(p.status==='published'&&p.version===edit.base_version,409,'The live listing changed after this edit was submitted. Please reject this edit or ask the owner to resubmit.','बदल पाठवल्यानंतर मूळ जाहिरात बदलली आहे. कृपया हा बदल नाकारा किंवा पुन्हा पाठवण्यास सांगा.')
 assertMsg(!edit.ends||edit.ends>now(),409,'An edit with an expired end date cannot be approved.','मुदत संपलेली तारीख असलेला बदल मंजूर करता येत नाही.')
 if(edit.parent)assertMsg(await one(e,'SELECT id FROM live WHERE id=?',edit.parent),409,'The parent business must be live first.','प्रथम मूळ व्यवसाय सक्रिय असणे आवश्यक आहे.')
 const oldD=JSON.parse(p.details),newD=JSON.parse(edit.details)
 const identityChanged=p.title!==edit.title||oldD.address!==newD.address||oldD.ownerName!==newD.ownerName||oldD.contact!==newD.contact||p.category!==edit.category
 const keepVerified=identityChanged?0:p.verified
 await e.DB.batch([
  statement(e,`UPDATE posts SET title=?,body=?,category=?,location=?,price=?,parent=?,starts=?,ends=?,details=?,actor=?,reason=?,verified=?,version=version+1,updated=unixepoch() WHERE id=? AND version=? AND status='published'`,edit.title,edit.body,edit.category,edit.location,edit.price,edit.parent,edit.starts,edit.ends,edit.details,u.id,reason||'Edit approved',keepVerified,p.id,p.version),
  statement(e,`UPDATE post_edits SET status='approved',reason=?,version=version+1,updated=unixepoch() WHERE id=? AND version=?`,reason||'Edit approved',edit.id,edit.version),
  log(e,u.id,'edit.approved',edit.id,{post:p.id,base_version:p.version,old_title:p.title,old_price:p.price},{post:p.id,new_title:edit.title,new_price:edit.price,verified_retained:Boolean(keepVerified),reason}),
  statement(e,'INSERT OR IGNORE INTO notices(uid,post,message) VALUES(?,?,?)',p.owner,p.id,'approved #edit '+edit.id.slice(0,8)+' '+(reason||'Your edit is now live.'))
 ])
 return p.id
}

async function withdrawEdit(e,u,f){
 const edit=await editById(e,f.editId)
 const p=await oldRecord(e,edit.post)
 assert(p.owner===u.id,403)
 assertMsg(isOpenEditStatus(edit.status),409,'Only open edits can be withdrawn.','फक्त प्रलंबित बदलच मागे घेता येतात.')
 await e.DB.batch([
  statement(e,"UPDATE post_edits SET status='withdrawn',reason='Withdrawn by owner',version=version+1,updated=unixepoch() WHERE id=? AND version=?",edit.id,edit.version),
  log(e,u.id,'edit.withdrawn',edit.id,{post:p.id,status:edit.status},{post:p.id,status:'withdrawn'})
 ])
 return p.id
}

export { modules,profiles,labels,spec,choices,numeric,links,canReview,canPost,dateValue,oldRecord,openEditFor,editById,submit,allowed,change,reviewEdit,withdrawEdit,catalogLimit,catalogKinds }
