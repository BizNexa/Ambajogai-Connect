import {one,rows,run,statement,assert,assertMsg,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,editById,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,stageBadgeClass,actions,catalogView} from './view.js'
import {controls} from './personal.js'

async function manage(e,u,f,uploadedIcon){
 const {op,id}=f
 assert(u.can('manage'),403)
 const stm=(sql,...a)=>statement(e,sql,...a)
 let before,ops=[]
 const check=async(sql,...args)=>{before=await one(e,sql,...args);assert(before,404)}
 if(op==='user'||op==='role'){
  await check('SELECT id,state FROM users WHERE id=?',id)
  assert(id!==u.id&&!await one(e,"SELECT 1 FROM members WHERE uid=? AND role='super'",id),403)
  if(op==='role'){
   assert(u.can('*')&&!['super','citizen'].includes(f.role)&&await one(e,'SELECT 1 FROM roles WHERE role=?',f.role),403)
   const existing=await one(e,'SELECT 1 FROM members WHERE uid=? AND role=?',id,f.role)
   before.hadRole=!!existing
   ops.push(stm(existing?'DELETE FROM members WHERE uid=? AND role=?':'INSERT INTO members VALUES(?,?)',id,f.role))
  }else{
   assert(['active','blocked','suspended'].includes(f.state))
   if(!u.can('*'))assert(!await one(e,'SELECT 1 FROM members JOIN grants USING(role) WHERE uid=?',id),403)
   ops.push(stm('UPDATE users SET state=? WHERE id=?',f.state,id),stm("INSERT INTO notices(uid,message) VALUES(?,?)",id,'Account '+f.state))
  }
  ops.push(stm('DELETE FROM sessions WHERE uid=?',id))
 }else if(op==='permission'){
  assert(u.can('*')&&!['super','citizen','business'].includes(f.role)&&Object.hasOwn(modules,f.permission),403)
  before=await one(e,'SELECT * FROM grants WHERE role=? AND permission=?',f.role,f.permission)
  ops.push(stm(before?'DELETE FROM grants WHERE role=? AND permission=?':'INSERT INTO grants VALUES(?,?)',f.role,f.permission))
 }else if(op==='section'){
  await check('SELECT * FROM sections WHERE module=?',id)
  assert(Number.isInteger(+f.rank))
  ops.push(stm('UPDATE sections SET rank=?,active=? WHERE module=?',+f.rank,f.active?1:0,id))
 }else if(op==='category'){
  assert(Object.hasOwn(modules,f.module)&&f.en&&f.mr&&f.en.length<=70&&f.mr.length<=70&&Number.isInteger(+f.rank))
  if(f.parent)assert(await one(e,'SELECT 1 FROM categories WHERE id=? AND module=? AND parent IS NULL AND id<>?',f.parent,f.module,id||0))
  if(id)await check('SELECT * FROM categories WHERE id=? AND module=?',id,f.module)
  const icon=uploadedIcon||(f.removeIcon?'':before?.icon||'')
  if(uploadedIcon){assert(await one(e,'SELECT id FROM media WHERE id=? AND owner=?',uploadedIcon,u.id));f.icon=uploadedIcon}
  const args=[f.en,f.mr,+f.rank,f.active?1:0,f.parent||null,icon]
  ops.push(stm(id?'UPDATE categories SET en=?,mr=?,rank=?,active=?,parent=?,icon=? WHERE id=?':'INSERT INTO categories(en,mr,rank,active,parent,icon,module) VALUES(?,?,?,?,?,?,?)',...args,id||f.module))
 }else if(op==='location'){
  assert(f.en&&f.mr&&['locality','village'].includes(f.kind)&&await one(e,"SELECT 1 FROM locations WHERE id=? AND kind='city'",f.parent))
  ops.push(stm('INSERT INTO locations(en,mr,kind,parent) VALUES(?,?,?,?)',f.en,f.mr,f.kind,f.parent))
 }else if(op==='resolve'){
  await check('SELECT * FROM reports WHERE id=?',id)
  ops.push(stm('UPDATE reports SET closed=1 WHERE id=?',id))
 }else if(op==='settings'){
  const allowedKeys=['home_announcement_en','home_announcement_mr']
  assert(allowedKeys.includes(f.key),400)
  const val=String(f.value||'').trim()
  assertMsg(val.length<=240,400,'Announcement must be 240 characters or fewer.','सूचना २४० अक्षरांपेक्षा कमी असावी.')
  before=await one(e,'SELECT * FROM settings WHERE key=?',f.key)
  ops.push(stm('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',f.key,val))
 }else assert(false)
 ops.push(log(e,u.id,op,id||f.key||f.module||f.role||f.en,before||null,f))
 await e.DB.batch(ops)
}

const editActions={
 review:'Start review|तपासणी सुरू करा',
 changes:'Request changes|बदल सुचवा',
 rejected:'Reject|नाकारा',
 approved:'Approve & update live|मंजूर करून प्रकाशित करा',
}

async function admin(c,id,mode=''){
 const {e,u,L,layout,q,nav,mod,page,pager,t}=c
 assert(u.staff,403)
 const all=u.can('manage'),scope=nav.filter(m=>canReview(u,m))
 const canAds=all||canReview(u,'ads')||canReview(u,'offers')
 const canVerify=all||profiles.some(m=>canReview(u,m))
 const title=q.tab==='analytics'?t('Admin dashboard|प्रशासन डॅशबोर्ड'):t('Review desk|तपासणी कक्ष'),base=L+'/admin'
 const roleNames={admin:'Admin|प्रशासक',manager:'Manager|व्यवस्थापक',moderator:'Moderator|नियंत्रक',advertiser:'Advertiser|जाहिरातदार',editor:'Editor|संपादक',business:'Business|व्यवसाय',citizen:'Citizen|नागरिक',super:'Super admin|मुख्य प्रशासक'}
 const stateNames={active:'Active|सक्रिय',blocked:'Blocked|अवरोधित',suspended:'Suspended|निलंबित'}
 const stateOptions=Object.entries(stateNames).map(([k,v])=>[k,t(v)])
 const statsLabels={pending:'Pending|प्रलंबित',edits:'Pending edits|प्रलंबित बदल',users:'Users|वापरकर्ते',operators:'Businesses|व्यवसाय',active:'Live listings|सक्रिय नोंदी',visits:'Visits|भेटी'}
 const tabDefs=[
  ['queue','Queue|प्रलंबित'],
  ['edits','Edits|बदल'],
  ...(canVerify?[['verify','Verification|पडताळणी']]:[]),
  ...(canAds?[['ads','Ads & Offers|जाहिराती व ऑफर']]:[]),
  ...(all?[['users','Accounts|खाती'],['home','Homepage|मुख्यपृष्ठ'],['categories','Categories|विभाग'],['reports','Reports|तक्रारी'],['analytics','Dashboard|डॅशबोर्ड'],['audit','Audit|इतिहास']]:[]),
 ]
 const tabs=tabDefs.map(([k])=>k)
 const activeTab=mode==='edit'?'edits':(q.tab||'queue')
 const scopeMarks=scope.map(()=>'?').join(',')
 const [pendingCnt,editCnt,reportCnt]=await Promise.all([
  one(e,`SELECT count(*) n FROM posts WHERE status='pending' AND module IN (${scopeMarks})`,...scope),
  one(e,`SELECT count(*) n FROM post_edits pe JOIN posts p ON p.id=pe.post WHERE pe.status IN ('pending','review') AND p.module IN (${scopeMarks})`,...scope),
  all?one(e,'SELECT count(*) n FROM reports WHERE closed=0'):Promise.resolve({n:0}),
 ])
 const badgeMap={queue:pendingCnt?.n||0,edits:editCnt?.n||0,reports:reportCnt?.n||0}
 const header=`<h1>${title}</h1><nav class="row tabs" aria-label="${t('Admin sections|प्रशासन विभाग')}">${tabDefs.map(([k,lbl])=>{const act=!id&&activeTab===k||mode==='edit'&&k==='edits';const n=badgeMap[k];return `<a href="${base+'?tab='+k}"${act?' class="current" aria-current="page"':''}>${t(lbl)}${n?` <b class="tab-badge">${n}</b>`:''}</a>`}).join('')}</nav>`
 const panel=body=>layout(title,header+body)
 const tool=(op,id,body,caption=t('Save|जतन करा'),extra='')=>form(L+'/manage',hidden('op',op)+hidden('id',id)+hidden('tab',activeTab)+body+btn(caption),'class="row" '+extra)
 const offset=(page-1)*20
 const maskContact=x=>/^[6-9]\d{9}$/.test(x.phone)?x.phone:(x.email||'—')

 if(mode==='edit'&&id){
  const ed=await editById(e,id)
  const p=await oldRecord(e,ed.post)
  assert(canReview(u,p.module),403)
  const [catRows,locRows,oldParent,newParent]=await Promise.all([
   rows(e,'SELECT id,en,mr FROM categories WHERE id IN (?,?)',p.category,ed.category),
   rows(e,'SELECT id,en,mr FROM locations WHERE id IN (?,?)',p.location,ed.location),
   p.parent?one(e,'SELECT title FROM posts WHERE id=?',p.parent):Promise.resolve(null),
   ed.parent?one(e,'SELECT title FROM posts WHERE id=?',ed.parent):Promise.resolve(null),
  ])
  const catName=cid=>{const r=catRows.find(x=>String(x.id)===String(cid));return r?(c.mr?r.mr:r.en):String(cid)}
  const locName=lid=>{const r=locRows.find(x=>String(x.id)===String(lid));return r?(c.mr?r.mr:r.en):String(lid)}
  const fmtCatalog=arr=>Array.isArray(arr)&&arr.length?arr.map(x=>`${c.mr&&x.nameMr||x.name} (${x.kind}${x.price!=null?' · ₹'+x.price:''})`).join('\n'):''
  const oldD=JSON.parse(p.details),newD=JSON.parse(ed.details)
  const choiceLbl=(k,val)=>val?(t(choices(p.module,k)?.find(x=>x.split('|')[0]===val))||val):''
  const diffRows=[
   ['Title|शीर्षक',p.title,ed.title],
   ['Marathi title|मराठी शीर्षक',oldD.titleMr||'',newD.titleMr||''],
   ['Description|वर्णन',p.body,ed.body],
   ['Marathi description|मराठी माहिती',oldD.bodyMr||'',newD.bodyMr||''],
   ['Category|प्रकार',catName(p.category),catName(ed.category)],
   ['Area|परिसर',locName(p.location),locName(ed.location)],
   ['Business|व्यवसाय',oldParent?.title||'',newParent?.title||''],
   ['Price ₹|किंमत ₹',p.price??'',ed.price??''],
   ['Maximum salary ₹|कमाल पगार ₹',oldD.salaryMax||'',newD.salaryMax||''],
   ['Terms|अट',choiceLbl('terms',oldD.terms),choiceLbl('terms',newD.terms)],
   ['Condition|स्थिती',choiceLbl('condition',oldD.condition),choiceLbl('condition',newD.condition)],
   ['Bedrooms|शयनकक्ष',oldD.beds||'',newD.beds||''],
   ['Area size|क्षेत्रफळ',oldD.size?`${oldD.size} ${oldD.unit||''}`.trim():'',newD.size?`${newD.size} ${newD.unit||''}`.trim():''],
   ['Furnishing|फर्निचर',oldD.furnishing||'',newD.furnishing||''],
   ['Cuisine|खाद्यप्रकार',oldD.cuisine||'',newD.cuisine||''],
   ['Employment type|नोकरी प्रकार',oldD.employment||'',newD.employment||''],
   ['Qualification|पात्रता',oldD.qualification||'',newD.qualification||''],
   ['Employer|नियोक्ता',oldD.employer||'',newD.employer||''],
   ['Public mobile|सार्वजनिक मोबाइल',oldD.contact||'',newD.contact||''],
   ['WhatsApp|व्हॉट्सॲप',oldD.whatsapp||'',newD.whatsapp||''],
   ['Owner name (private)|मालकाचे नाव (खाजगी)',oldD.ownerName||'',newD.ownerName||''],
   ['Address|पत्ता',oldD.address||'',newD.address||''],
   ['Opening hours|वेळ',oldD.hours||'',newD.hours||''],
   ['Catalogue / Menu|उत्पादने / मेनू',fmtCatalog(oldD.catalog),fmtCatalog(newD.catalog)],
   ['Starts|सुरुवात',dateValue(p.starts),dateValue(ed.starts)],
   ['Ends|शेवट',dateValue(p.ends),dateValue(ed.ends)],
  ].filter(([,a,b])=>String(a)!==String(b)||a!=='')
  const newMedia=[...(newD.images||[]).map(i=>`<img src="/media/${i}" alt="">`),...(newD.videos||[]).map(i=>`<video controls playsinline preload="metadata" src="/media/${i}"></video>`)].join('')
  const canAct=u.id!==ed.actor&&['pending','review','changes'].includes(ed.status)
  const nextStates={review:['pending'],changes:['pending','review'],rejected:['pending','review','changes'],approved:['pending','review']}
  const btns=canAct?['review','changes','rejected','approved'].filter(a=>nextStates[a].includes(ed.status)).map(a=>btn(t(editActions[a]),'status',a,a==='approved'?'btn btn-sm':a==='rejected'?'btn btn-danger-outline btn-sm':'btn btn-ghost btn-sm')).join(''):''
  const staleWarn=p.status!=='published'||p.version!==ed.base_version?`<div class="review-notice auth-error">${t(`Note: The live listing changed or is no longer published (current #${p.version} vs edit base #${ed.base_version}). Reject or ask owner to resubmit.|सूचना: मूळ जाहिरात बदलली आहे किंवा प्रकाशित नाही.`)}</div>`:''
  return panel(`<article class="panel"><div class="account-listing-head"><small>${mod(p.module)} · ${t('Base version|मूळ आवृत्ती')} #${ed.base_version} · ${t('Edit version|बदल आवृत्ती')} #${ed.version}</small><span class="badge ${stageBadgeClass(ed.status)}">${t(stages[ed.status])}</span></div><h2>${t('Proposed edit for|प्रस्तावित बदल')}: ${h(c.name(p))}</h2><p>${t('The currently live listing remains visible to the public until this edit is approved.|हा बदल मंजूर होईपर्यंत सध्याची सक्रिय आवृत्ती लोकांना दिसत राहील.')} · ${link(base+'/'+p.id,t('View live record|सक्रिय नोंद पहा'),'section-link')}</p>${staleWarn}${ed.reason?`<p class="review-notice"><strong>${t('Reason:|कारण:')}</strong> ${h(ed.reason)}</p>`:''}<div class="table-wrap"><table class="diff-table"><thead><tr><th>${t('Field|माहिती')}</th><th>${t('Live version|सध्याची सक्रिय आवृत्ती')}</th><th>${t('Proposed edit|प्रस्तावित बदल')}</th></tr></thead><tbody>${diffRows.map(([lbl,a,b])=>{const changed=String(a)!==String(b);return `<tr${changed?' class="diff-changed"':''}><th>${t(lbl)}</th><td>${h(String(a||'—'))}</td><td>${h(String(b||'—'))}</td></tr>`}).join('')}</tbody></table></div>${newMedia?`<h3>${t('Proposed media|प्रस्तावित फोटो/व्हिडिओ')}</h3><div class="gallery">${newMedia}</div>`:''}${btns?form(L+'/review-edit',hidden('editId',ed.id)+hidden('editVersion',ed.version)+input('reason','','text',`placeholder="${t('Reason (required for reject / changes)|कारण (नाकारणे किंवा बदलासाठी आवश्यक)')}" maxlength="400"`)+btns,'class="row"'):u.id===ed.actor?`<p class="review-notice">${t('Another reviewer must approve or reject your edit.|तुमचा बदल इतर नियंत्रकाने तपासणे आवश्यक आहे.')}</p>`:''}</article>`)
 }

 if(id){
  const p=await oldRecord(e,id)
  assert(canReview(u,p.module),403)
  const [history,postEdits]=await Promise.all([
   rows(e,'SELECT * FROM history WHERE post=? ORDER BY version DESC LIMIT 21 OFFSET ?',id,offset),
   rows(e,'SELECT id,status,title,reason,version,updated FROM post_edits WHERE post=? ORDER BY updated DESC LIMIT 10',id),
  ])
  const d=JSON.parse(p.details)
  const values={...d,title:p.title,body:p.body,price:p.price,starts:dateValue(p.starts),ends:dateValue(p.ends)}
  const facts=Object.entries(values).filter(([k,v])=>labels[k]&&v!==null&&v!==undefined&&v!=='').map(([k,v])=>`<dt>${t(labels[k])}</dt><dd>${h(t(choices(p.module,k)?.find(x=>x.split('|')[0]===v))||v)}</dd>`).join('')
  const media=[...(d.images||[]).map(i=>`<img src="/media/${i}" alt="">`),...(d.videos||[]).map(i=>`<video controls playsinline preload="metadata" src="/media/${i}" aria-label="${h(c.name(p))}"></video>`)].join('')
  const editBlock=postEdits.length?`<section class="panel"><h3>${t('Edit requests|बदलाच्या विनंत्या')}</h3>${postEdits.map(ed=>`<div class="notice-row"><span class="badge ${stageBadgeClass(ed.status)}">${t(stages[ed.status])}</span> ${link(base+'/edit/'+ed.id,ed.title+' →')} <small>${dateValue(ed.updated)}</small>${ed.reason?` — ${h(ed.reason)}`:''}</div>`).join('')}</section>`:''
  return panel(`<article class="panel"><h2>${h(c.name(p))}</h2><p>${t(stages[p.status])} · ${mod(p.module)} · ${h(p.owner)}</p><div class="gallery">${media}</div><dl>${facts}</dl>${catalogView(c,d.catalog)}${p.reason?`<p>${h(p.reason)}</p>`:''}${controls(c,p)}</article>${editBlock}<h2>${t('Revisions|आवृत्त्या')}</h2>`+history.slice(0,20).map(v=>`<details><summary>#${v.version} · ${t(stages[v.status])} · ${dateValue(v.at)} · ${h(v.actor)}</summary><pre>${h(v.snapshot)}</pre></details>`).join('')+pager(history.length>20))
 }

 assert(tabs.includes(activeTab),403)
 if(activeTab==='edits'){
  const where=[`p.module IN (${scopeMarks})`],args=[...scope]
  if(q.status){where.push('pe.status=?');args.push(q.status)}
  const listRows=await rows(e,`SELECT pe.*,p.module,p.slug FROM post_edits pe JOIN posts p ON p.id=pe.post WHERE ${where.join(' AND ')} ORDER BY (pe.status IN ('pending','review')) DESC, pe.updated DESC LIMIT 21 OFFSET ?`,...args,offset)
  return panel(`<form class="filters">${hidden('tab','edits')}${list('status',[['pending',t(stages.pending)],['review',t(stages.review)],['changes',t(stages.changes)],['approved',t(stages.approved)],['rejected',t(stages.rejected)],['withdrawn',t(stages.withdrawn)]],q.status,t('All statuses|सर्व स्थिती'))}${btn(t('Filter|गाळणी'))}</form>`+(listRows.slice(0,20).map(ed=>`<article class="panel"><div class="account-listing-head"><small>${mod(ed.module)} · ${dateValue(ed.updated)} · ${t('Base|मूळ')} #${ed.base_version}</small><span class="badge ${stageBadgeClass(ed.status)}">${t(stages[ed.status])}</span></div><h3>${link(base+'/edit/'+ed.id,ed.title+' →')}</h3>${ed.reason?`<p><small>${h(ed.reason)}</small></p>`:''}</article>`).join('')||`<div class="empty"><h3>${t('No pending edits|कोणतेही प्रलंबित बदल नाहीत')}</h3><p>${t('When owners edit live listings, proposed changes appear here for approval while the old version stays online.|मालकांनी सक्रिय जाहिरात बदलल्यास प्रस्तावित बदल येथे तपासणीसाठी दिसतील.')}</p></div>`)+pager(listRows.length>20))
 }

 if(activeTab==='verify'){
  const allowedProf=profiles.filter(m=>canReview(u,m))
  const vRows=await rows(e,`SELECT * FROM live WHERE module IN (${allowedProf.map(()=>'?').join(',')}) ORDER BY verified ASC, updated DESC LIMIT 21 OFFSET ?`,...allowedProf,offset)
  return panel(`<p class="hint-text">${t('Independent staff verification for live business, restaurant, service, healthcare, education and travel profiles. A reason is always recorded in the immutable audit log.|व्यवसाय, रेस्टॉरंट, सेवा, आरोग्य, शिक्षण व प्रवास प्रोफाइलची स्वतंत्र पडताळणी. कारण नेहमी नोंदीत राहते.')}</p>`+(vRows.slice(0,20).map(p=>`<article class="panel"><div class="account-listing-head"><small>${mod(p.module)} · ${h(c.mr?p.areamr:p.area)}</small><span class="badge ${p.verified?'badge-verified':'badge-pending'}">${t(p.verified?'Verified|पडताळणी झाली':'Unverified|अद्याप पडताळणी नाही')}</span></div><h3>${link(base+'/'+p.id,c.name(p)+' →')}</h3>${u.can('manage')&&u.id!==p.owner?form(L+'/change',hidden('id',p.id)+hidden('version',p.version)+input('reason','','text',`placeholder="${t('Verification note / evidence|पडताळणीचे कारण / पुरावा')}" maxlength="400" ${p.verified?'':'required'}`)+btn(t(p.verified?'Remove verification|पडताळणी काढा':'Verify business|व्यवसाय पडताळा'),'status','verified','btn btn-gold-outline btn-sm'),'class="row"'):''}</article>`).join('')||`<div class="empty"><p>${t('No live business profiles to verify yet.|अद्याप पडताळणीसाठी सक्रिय व्यवसाय प्रोफाइल नाहीत.')}</p></div>`)+pager(vRows.length>20))
 }

 if(activeTab==='ads'){
  const adMods=['ads','offers'].filter(m=>canReview(u,m))
  const adRows=await rows(e,`SELECT p.*,(SELECT sum(n) FROM metrics WHERE item=p.id AND kind='impression') impressions,(SELECT sum(n) FROM metrics WHERE item=p.id AND kind='click') clicks FROM posts p WHERE p.module IN (${adMods.map(()=>'?').join(',')}) ORDER BY (p.status='pending') DESC, p.updated DESC LIMIT 21 OFFSET ?`,...adMods,offset)
  return panel(`<p class="hint-text">${t('Manage dated offers and clearly labelled sponsored advertisements. Ads stay separated from organic search rankings.|तारखेसह ऑफर आणि स्पष्टपणे नमूद प्रायोजित जाहिरातींचे नियंत्रण.')}</p>`+(adRows.slice(0,20).map(p=>{const d=JSON.parse(p.details);return `<article class="panel"><div class="account-listing-head"><small>${mod(p.module)} · ${h(d.placement||dateValue(p.ends).slice(0,10))} · ${p.impressions||0} ${t('views|दर्शन')} / ${p.clicks||0} ${t('clicks|क्लिक')}</small><span class="badge ${stageBadgeClass(p.status)}">${t(stages[p.status])}</span></div><h3>${link(base+'/'+p.id,c.name(p)+' →')}</h3></article>`}).join('')||`<div class="empty"><p>${t('No offers or advertisements submitted yet.|अद्याप ऑफर किंवा जाहिराती नाहीत.')}</p></div>`)+pager(adRows.length>20))
 }

 if(activeTab==='users'){
  const term=(q.term||'').trim()
  const users=await rows(e,`SELECT u.*,group_concat(m.role) roles FROM users u JOIN members m ON m.uid=u.id WHERE (instr(lower(u.name),lower(?)) OR instr(u.phone,?) OR instr(lower(coalesce(u.email,'')),lower(?)) OR u.id=?) AND (?='' OR state=?) GROUP BY u.id ORDER BY created DESC LIMIT 21 OFFSET ?`,term,term,term,term,q.state||'',q.state||'',offset)
  const roles=['admin','manager','moderator','advertiser','editor','business'].map(k=>[k,t(roleNames[k])])
  return panel(`<form class="row">${hidden('tab','users')}${input('term',q.term,'text',`placeholder="${t('Search name, email, phone or ID|नाव, ईमेल, फोन किंवा आयडी शोधा')}"`)}${list('state',stateOptions,q.state,t('State|स्थिती'))}${btn(t('Search|शोधा'))}</form>`+users.slice(0,20).map(x=>`<section class="panel"><b>${h(x.name||'—')} · ${h(maskContact(x))} ✓</b> ${h(x.roles.split(',').map(k=>t(roleNames[k])||k).join(', '))} · ${link(base+'?owner='+x.id,t('Submissions|अर्ज'))} · ${link(base+'?tab=audit&actor='+x.id,t('Activity|क्रियाकलाप'))}${tool('user',x.id,list('state',stateOptions,x.state,t('State|स्थिती'),true))}${u.can('*')?tool('role',x.id,list('role',roles,null,t('Role|भूमिका'),true),t('Grant / revoke role|भूमिका द्या किंवा काढा')):''}</section>`).join('')+pager(users.length>20)+(u.can('*')?`<h2>${t('Module permissions|विभाग परवानग्या')}</h2><pre>${h(JSON.stringify(await rows(e,'SELECT role,group_concat(permission) permissions FROM grants GROUP BY role'),null,2))}</pre>`+tool('permission','',list('role',roles.slice(1,-1),null,t('Role|भूमिका'),true)+list('permission',nav.map(k=>[k,mod(k)]),null,t('Module|विभाग'),true),t('Grant / revoke review|तपासणी परवानगी द्या किंवा काढा')):''))
 }

 const rank=x=>field(t('Order|क्रम'),input('rank',x.rank||0,'number'))+field(t('Active|सक्रिय'),input('active','1','checkbox',x.active?'checked':''))
 if(activeTab==='home'){
  const [sections,siteRows]=await Promise.all([
   rows(e,'SELECT * FROM sections ORDER BY rank'),
   rows(e,"SELECT key,value FROM settings WHERE key IN ('home_announcement_en','home_announcement_mr')"),
  ])
  const siteMap=Object.fromEntries(siteRows.map(x=>[x.key,x.value]))
  return panel(`<h2>${t('Homepage sections|मुख्यपृष्ठ विभाग')}</h2>`+sections.map(x=>tool('section',x.module,h(mod(x.module)||t('Trending|लोकप्रिय'))+rank(x))).join('')+`<h2>${t('Site announcement banner|साइट सूचना पट्टी')}</h2><p class="hint-text">${t('Leave blank to hide. Shown at the top of the home page when set.|रिकामे ठेवल्यास दिसणार नाही. भरल्यास मुख्यपृष्ठाच्या वर दिसेल.')}</p>`+tool('settings','',hidden('key','home_announcement_en')+field('English (max 240 chars)',input('value',siteMap.home_announcement_en||'','text','maxlength="240" placeholder="Optional notice…"')),t('Save English|इंग्रजी जतन करा'))+tool('settings','',hidden('key','home_announcement_mr')+field('मराठी (कमाल २४० अक्षरे)',input('value',siteMap.home_announcement_mr||'','text','maxlength="240" placeholder="ऐच्छिक सूचना…"')),t('Save Marathi|मराठी जतन करा')))
 }

 if(activeTab==='categories'){
  const m=Object.hasOwn(modules,q.module)?q.module:'business'
  const items=await rows(e,'SELECT * FROM categories WHERE module=? ORDER BY rank,id LIMIT 101',m)
  const names=x=>field('English',input('en',x.en,'text','required'))+field('मराठी',input('mr',x.mr,'text','required'))
  return panel(`<div class="row">${nav.map(k=>link('?tab=categories&module='+k,mod(k))).join('')}</div><h2>${mod(m)}</h2>`+[{active:1},...items].map(x=>tool('category',x.id,hidden('module',m)+names(x)+rank(x)+list('parent',items.filter(i=>!i.parent&&i.id!==x.id).map(i=>[i.id,i[c.lang]]),x.parent,t('Parent category|मुख्य प्रकार'))+(x.icon?`<img class="thumb" src="/media/${h(x.icon)}/small" alt="">${field(t('Remove icon|चिन्ह काढा'),input('removeIcon',1,'checkbox'))}`:'')+field(t('Category image|प्रकाराचे चित्र'),'<input type="file" name="images" accept="image/jpeg,image/png,image/webp">'),x.id?t('Save|जतन करा'):t('Add|जोडा'),'enctype="multipart/form-data"')).join('')+`<h2>${t('New area|नवीन परिसर')}</h2>`+tool('location','',names({})+list('kind',[['locality',t('Locality|परिसर')],['village',t('Village|गाव')]],null,t('Type|प्रकार'),true)+list('parent',(await rows(e,"SELECT * FROM locations WHERE kind='city'")).map(x=>[x.id,x[c.lang]]),null,t('City|शहर'),true)))
 }

 if(activeTab==='reports')return panel((await rows(e,'SELECT * FROM reports WHERE closed=0 ORDER BY id DESC LIMIT 21 OFFSET ?',offset)).map(r=>tool('resolve',r.id,h(r.message)+(r.post?link(base+'/'+r.post,t('View|पहा')):'')+' '+h(r.uid),t('Resolve|निकाली काढा'))).join('')||t('No open reports|प्रलंबित तक्रारी नाहीत'))

 if(activeTab==='audit'){
  const actor=q.actor||'',target=q.target||'',action=q.action||''
  const logRows=await rows(e,"SELECT * FROM audit WHERE (?='' OR actor=?) AND (?='' OR target=?) AND (?='' OR instr(lower(action),lower(?))) ORDER BY id DESC LIMIT 21 OFFSET ?",actor,actor,target,target,action,action,offset)
  return panel(`<form class="row">${hidden('tab','audit')}${input('actor',actor,'text',`placeholder="${t('Actor ID|कर्ता आयडी')}"`)}${input('target',target,'text',`placeholder="${t('Post / Edit ID|नोंद किंवा बदल आयडी')}"`)}${input('action',action,'text',`placeholder="${t('Action (e.g. edit, post)|कृती')}"`)}${btn(t('Filter|गाळणी'))}</form>`+logRows.slice(0,20).map(x=>`<details><summary>${dateValue(x.at)} · ${h(x.action)} · ${h(x.target||'')} · ${h(x.actor)}</summary><pre>${h(JSON.stringify(x,null,2))}</pre></details>`).join('')+pager(logRows.length>20))
 }

 if(activeTab==='analytics'){
  const reports=[
   [t('Listings by status|स्थितीनुसार नोंदी'),'SELECT module,status,count(*) n FROM posts GROUP BY module,status',[['module','Module|विभाग'],['status','Status|स्थिती'],['n','Count|संख्या']]],
   [t('Active listings by area|परिसरानुसार सक्रिय नोंदी'),`SELECT ${c.mr?'areamr':'area'} area,count(*) n FROM live GROUP BY area ORDER BY n DESC LIMIT 30`,[['area','Area|परिसर'],['n','Count|संख्या']]],
   [t('Daily visits|दैनिक भेटी'),"SELECT day,sum(n) visits FROM metrics WHERE kind='visit' GROUP BY day ORDER BY day DESC LIMIT 31",[['day','Date|तारीख'],['visits','Visits|भेटी']]],
   [t('Monthly visits|मासिक भेटी'),"SELECT substr(day,1,7) month,sum(n) visits FROM metrics WHERE kind='visit' GROUP BY month ORDER BY month DESC LIMIT 12",[['month','Month|महिना'],['visits','Visits|भेटी']]],
   [t('Discovery and advertisements|शोध आणि जाहिराती'),`SELECT kind,coalesce(${c.mr?"json_extract(p.details,'$.titleMr'),p.title":"p.title"},item) item,sum(n) total FROM metrics m LEFT JOIN posts p ON p.id=m.item GROUP BY kind,m.item ORDER BY total DESC LIMIT 50`,[['kind','Metric|मोजमाप'],['item','Item|वस्तू'],['total','Total|एकूण']]],
   [t('Administrative actions|प्रशासकीय कृती'),'SELECT action,count(*) total FROM audit GROUP BY action',[['action','Action|कृती'],['total','Total|एकूण']]]
  ]
  const kinds={visit:'Visit|भेट',view:'View|पाहिले',search:'Search|शोध',impression:'Impression|दर्शन',click:'Click|क्लिक'}
  const cell=(k,v)=>k==='module'?mod(v):k==='status'?t(stages[v]):k==='kind'?t(kinds[v])||v:k==='item'&&Object.hasOwn(modules,v)?mod(v):v
  const summary=await one(e,`SELECT (SELECT count(*) FROM live) active,(SELECT count(*) FROM posts WHERE status='pending') pending,(SELECT count(*) FROM post_edits WHERE status IN ('pending','review')) edits,(SELECT count(*) FROM reports WHERE closed=0) reports,(SELECT count(*) FROM users WHERE state='active') users,(SELECT coalesce(sum(n),0) FROM metrics WHERE kind='visit' AND day>=date('now','-30 days')) visits`)
  let body=`<div class="dashboard-metrics">${Object.entries(summary).map(([k,v])=>`<article class="dashboard-metric"><small>${t(({active:'Live listings|सक्रिय जाहिराती',pending:'Awaiting review|तपासणी बाकी',edits:'Pending edits|प्रलंबित बदल',reports:'Open reports|प्रलंबित तक्रारी',users:'Active accounts|सक्रिय खाती',visits:'Visits · 30 days|भेटी · ३० दिवस'})[k])}</small><strong>${Number(v).toLocaleString(c.mr?'mr-IN':'en-IN')}</strong></article>`).join('')}</div>`
  for(const [heading,sql,columns] of reports){
   const result=await rows(e,sql),last=columns.at(-1)[0],max=Math.max(1,...result.map(x=>Number(x[last])||0))
   body+=`<section class="panel"><h2>${heading}</h2>${result.length?`<div class="table-wrap"><table><thead><tr>${columns.map(([k,label])=>`<th scope="col">${t(label)}</th>`).join('')}</tr></thead><tbody>${result.map(x=>`<tr>${columns.map(([k,label])=>`<td>${h(cell(k,x[k]))}${k===last?` <meter aria-label="${t(label)}" min="0" max="${max}" value="${Number(x[k])||0}"></meter>`:''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p>${t('No data yet|अद्याप माहिती नाही')}</p>`}</section>`
  }
  return panel(body)
 }

 const args=[],where=[`module IN (${scopeMarks})`]
 for(const k of ['module','category','owner','status'])if(q[k]){where.push(k+'=?');args.push(q[k])}
 if(q.date){where.push("date(created,'unixepoch','+330 minutes')=?");args.push(q.date)}
 const [posts,stats,counts]=await Promise.all([
  rows(e,`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY (status='pending') DESC, updated DESC LIMIT 21 OFFSET ?`,...scope,...args,offset),
  one(e,`SELECT count(*) pending,(SELECT count(*) FROM post_edits pe JOIN posts p ON p.id=pe.post WHERE pe.status IN ('pending','review') AND p.module IN (${scopeMarks})) edits ${all?`,(SELECT count(*) FROM users) users,(SELECT count(*) FROM members WHERE role='business') operators,(SELECT count(*) FROM live) active,(SELECT coalesce(sum(n),0) FROM metrics WHERE kind='visit') visits`:''} FROM posts WHERE status='pending' AND module IN (${scopeMarks})`,...scope,...scope),
  all?rows(e,'SELECT module,count(*) n FROM live GROUP BY module'):Promise.resolve([]),
 ])
 return panel(`<div class="tiles">${Object.entries(stats).map(([k,v])=>`<span><b>${v}</b>${t(statsLabels[k])||h(k)}</span>`).join('')}${counts.map(x=>`<span><b>${x.n}</b>${mod(x.module)}</span>`).join('')}</div><form class="filters">${list('module',scope.map(k=>[k,mod(k)]),q.module,t('Module|विभाग'))}${list('status',Object.entries(stages).map(([k,v])=>[k,t(v)]),q.status,t('Status|स्थिती'))}${q.module?list('category',await c.cats(q.module),q.category,t('Category|प्रकार')):''}${input('owner',q.owner,'text',`placeholder="${t('User ID|वापरकर्ता आयडी')}"`)}${input('date',q.date,'date')}${btn(t('Filter|गाळणी'))}</form>`+posts.slice(0,20).map(p=>`<article class="panel"><small>${mod(p.module)} · ${t(stages[p.status])} · ${dateValue(p.created)}</small><h3>${link(base+'/'+p.id,c.name(p)+' →')}</h3></article>`).join('')+pager(posts.length>20))
}

export { manage,admin }
