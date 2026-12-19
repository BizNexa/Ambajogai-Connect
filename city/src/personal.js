import {one,rows,run,statement,assert,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue,catalogLimit,catalogKinds} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions} from './view.js'

function controls(c,p){
 const {L,u,t}=c
 const buttons=allowed(p,u).map(k=>btn(t(actions[k]),'status',k)).join('')
 const flags=u.can('manage')&&u.id!==p.owner&&p.status==='published'?btn(t(p.featured?'Unfeature|निवडकातून काढा':'Feature|निवडक करा'),'status','featured')+(profiles.includes(p.module)?btn(t(p.verified?'Remove verification|पडताळणी काढा':'Verify business|व्यवसाय पडताळा'),'status','verified'):''):''
 return `<div class="row">${u.id===p.owner&&p.status==='suspended'?'':link(L+'/edit/'+p.id,t('Edit|बदला'))}${buttons||flags?form(L+'/change',hidden('id',p.id)+hidden('version',p.version)+(u.id===p.owner?'':input('reason','','text',`placeholder="${t('Reason|कारण')}" maxlength="400"`))+buttons+flags,'class="row"'):''}</div>`
}
function catalogEditor(c,m,items=[]){
 const {t}=c
 if(!profiles.includes(m))return ''
 return `<fieldset class="catalog-editor"><legend>${t('Product and service catalogue|उत्पादने व सेवांची यादी')}</legend>${hidden('catalogMode','1')}<p>${t('Add up to 12 items. Leave unused items empty; leave the price blank for an enquiry. Catalogue changes require review.|१२ पर्यंत वस्तू जोडा. न वापरलेली रकाने रिकामी ठेवा; चौकशीसाठी किंमत रिकामी ठेवा. बदलांची तपासणी होईल.')}</p>${Array.from({length:catalogLimit},(_,i)=>{
  const x=items[i]||{},key=k=>'catalog'+k+i
  return `<details${x.name||i===0?' open':''}><summary>${h(x.name||t('Item|वस्तू')+' '+(i+1))}</summary><div class="catalog-fields">${field(t('Name|नाव'),input(key('Name'),x.name,'text','maxlength="100"'))}${field(t('Marathi name|मराठी नाव'),input(key('NameMr'),x.nameMr,'text','maxlength="100"'))}${field(t('Type|प्रकार'),list(key('Kind'),Object.entries(catalogKinds).filter(([k])=>m==='food'||k!=='menu').map(([k,v])=>[k,t(v)]),x.kind,t('Select type|प्रकार निवडा')))}${field(t('Price ₹|किंमत ₹'),input(key('Price'),x.price,'number','min="0" max="999999999.99" step="0.01"'))}${field(t('Description|वर्णन'),input(key('Description'),x.description,'text','maxlength="400"'))}${field(t('Marathi description|मराठी वर्णन'),input(key('DescriptionMr'),x.descriptionMr,'text','maxlength="400"'))}</div></details>`
 }).join('')}</fieldset>`
}
async function editor(c,id){
 const {u,q,L,e,mod,nav,t,layout,places,cats}=c
 const p=id?await oldRecord(e,id):null
 const m=p?.module||q.module
 const title=t('Post an ad|जाहिरात द्या')
 if(!m)return layout(title,`<h1>${title}</h1><p>${t('Free to post. Every listing is reviewed. For offers, first publish a business profile.|मोफत जाहिरात. प्रत्येक नोंद तपासली जाते. ऑफरसाठी प्रथम व्यवसाय नोंदवा.')}</p><div class="tiles">${nav.filter(k=>canPost(u,k)).map(k=>link(L+'/post?module='+k,mod(k))).join('')}</div>`)
 assert(Object.hasOwn(modules,m)&&(p&&p.owner!==u.id?canReview(u,m):canPost(u,m)),403)
 const details=p?JSON.parse(p.details):{}
 const v=p?{...p,...details,starts:dateValue(p.starts),ends:dateValue(p.ends)}:{}
 const parents=['offers','ads'].includes(m)?(await rows(e,`SELECT id,title FROM live WHERE owner=? AND module IN ('business','services','food','education','healthcare','travel') LIMIT 100`,p?.owner||u.id)).map(x=>[x.id,x.title]):[]
 const fields=spec(m).map(raw=>{
  const k=raw.replace('!',''),req=raw.endsWith('!'),attr=req?'required':'',opts=choices(m,k)
  const control=opts?list(k,opts.map(x=>[x.split('|')[0],t(x)]),v[k],'—',req):k==='parent'?list(k,parents,v[k],'—',true):['body','bodyMr','menu','products'].includes(k)?`<textarea name="${k}" ${attr}>${h(v[k])}</textarea>`:input(k,v[k],numeric.includes(k)?'number':links.includes(k)?'url':['starts','ends'].includes(k)?'datetime-local':['contact','whatsapp'].includes(k)?'tel':'text',attr+(['contact','whatsapp'].includes(k)?' pattern="[6-9][0-9]{9}" placeholder="10 digits"':numeric.includes(k)?' min="0"':''))
  return field((k==='price'&&m==='jobs'?t('Minimum monthly salary ₹|किमान मासिक वेतन ₹'):t(labels[k]))+(req?' *':''),control)
 }).join('')
 return layout(title,`<h1>${mod(m)}</h1><p>${t('Edits return to review. Only enter contact details you agree to publish.|बदल पुन्हा तपासले जातील. सार्वजनिक संपर्क माहितीच द्या.')}</p>`+form(L+'/submit',hidden('module',m)+hidden('version',p?.version)+hidden('id',p?.id)+field(t('Category|प्रकार'),list('category',await cats(m),v.category,'—',true))+field(t('Area|परिसर'),list('location',await places(),v.location,'—',true))+fields+catalogEditor(c,m,details.catalog)+(details.images||[]).map(key=>`<label><img class="thumb" src="/media/${key}/small" alt="">${input('remove-'+key,1,'checkbox')}${t('Remove|काढा')}</label>`).join('')+field(t('Photos · up to 6, optimized before upload|फोटो · जास्तीत जास्त ६'),'<input type="file" name="images" multiple accept="image/jpeg,image/png,image/webp">')+`<div class="row">${btn(t('Submit for review|तपासणीसाठी पाठवा'),'intent','submit')}${btn(t('Save draft|मसुदा जतन करा'),'intent','draft')}</div>`,'class="sheet" enctype="multipart/form-data"'))
}
async function account(c){
 const {e,u,L,t,page,pager,cards,mod,layout}=c
 const posts=await rows(e,"SELECT p.*,(SELECT sum(n) FROM metrics WHERE item=p.id AND kind='view') views FROM posts p WHERE owner=? ORDER BY updated DESC LIMIT 13 OFFSET ?",u.id,(page-1)*12)
 const saved=await rows(e,'SELECT p.* FROM live p JOIN saved s ON p.id=s.post WHERE s.uid=? ORDER BY p.updated DESC LIMIT 24',u.id)
 const notes=await rows(e,'SELECT message,title FROM notices n LEFT JOIN posts p ON n.post=p.id WHERE uid=? ORDER BY n.id DESC LIMIT 20',u.id)
 const title=t('My account|माझे खाते')
 return layout(title,`<div class="row"><h1>${title}</h1>${form(L+'/logout',btn(t('Sign out|लॉग आउट')))}</div><div class="panel">${h(u.phone)} · ${t('Mobile confirmed|मोबाइल तपासला')} · ${u.has('business')?t('Business|व्यवसाय'):t('Citizen|नागरिक')}${form(L+'/profile',input('name',u.name,'text','placeholder="Name / नाव" maxlength="70" required')+btn(t('Save name|नाव जतन करा')),'class="row"')}</div>
 <h2>${t('My listings|माझ्या जाहिराती')}</h2>${posts.slice(0,12).map(p=>`<article class="panel"><small>${mod(p.module)} · ${t(stages[p.status])} · ${p.views||0} ${t('views|वेळा पाहिले')}</small><h3>${h(p.title)}</h3><p>${h(p.reason)}</p>${controls(c,p)}</article>`).join('')||link(L+'/post',t('Create your first listing →|पहिली जाहिरात द्या →'))}${pager(posts.length>12)}
 <h2>${t('Notifications|सूचना')}</h2>${notes.map(n=>`<p>${h(n.title)} · ${h(n.message.replace(/^\w+/,k=>Object.hasOwn(stages,k)?t(stages[k]):k))}</p>`).join('')||'—'}
 <h2>${t('Saved|जतन केलेले')}</h2>${saved.length?cards(saved):'—'}`)
}

export { editor,account,controls }
