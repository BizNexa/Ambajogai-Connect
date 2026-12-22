import {one,rows,run,statement,assert,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions,catalogView} from './view.js'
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
 }else assert(false)
 ops.push(log(e,u.id,op,id||f.module||f.role||f.en,before||null,f))
 await e.DB.batch(ops)
}
async function admin(c,id){
 const {e,u,L,layout,q,nav,mod,page,pager,t}=c
 assert(u.staff,403)
 const all=u.can('manage'),scope=nav.filter(m=>canReview(u,m))
 const title=q.tab==='analytics'?t('Admin dashboard|प्रशासन डॅशबोर्ड'):t('Review desk|तपासणी कक्ष'),base=L+'/admin'
 const roleNames={admin:'Admin|प्रशासक',manager:'Manager|व्यवस्थापक',moderator:'Moderator|नियंत्रक',advertiser:'Advertiser|जाहिरातदार',editor:'Editor|संपादक',business:'Business|व्यवसाय',citizen:'Citizen|नागरिक',super:'Super admin|मुख्य प्रशासक'}
 const stateNames={active:'Active|सक्रिय',blocked:'Blocked|अवरोधित',suspended:'Suspended|निलंबित'}
 const stateOptions=Object.entries(stateNames).map(([k,v])=>[k,t(v)])
 const statsLabels={pending:'Pending|प्रलंबित',users:'Users|वापरकर्ते',operators:'Businesses|व्यवसाय',active:'Live listings|सक्रिय नोंदी',visits:'Visits|भेटी'}
 const tabs=['queue',...(all?['users','home','categories','reports','analytics','audit']:[])]
 const header=`<h1>${title}</h1><div class="row tabs">${tabs.map((k,i)=>link(base+'?tab='+k,t(['Queue|प्रलंबित','Accounts|खाती','Homepage|मुख्यपृष्ठ','Categories|विभाग','Reports|तक्रारी','Dashboard|डॅशबोर्ड','Audit|इतिहास'][i]))).join('')}</div>`
 const panel=body=>layout(title,header+body)
 const tool=(op,id,body,caption=t('Save|जतन करा'),extra='')=>form(L+'/manage',hidden('op',op)+hidden('id',id)+hidden('tab',q.tab)+body+btn(caption),'class="row" '+extra)
 const offset=(page-1)*20
 if(id){
  const p=await oldRecord(e,id)
  assert(canReview(u,p.module),403)
  const history=await rows(e,'SELECT * FROM history WHERE post=? ORDER BY version DESC LIMIT 21 OFFSET ?',id,offset)
  const d=JSON.parse(p.details)
  const values={...d,title:p.title,body:p.body,price:p.price,starts:dateValue(p.starts),ends:dateValue(p.ends)}
  const facts=Object.entries(values).filter(([k,v])=>labels[k]&&v!==null&&v!==undefined&&v!=='').map(([k,v])=>`<dt>${t(labels[k])}</dt><dd>${h(t(choices(p.module,k)?.find(x=>x.split('|')[0]===v))||v)}</dd>`).join('')
  const media=[...d.images.map(i=>`<img src="/media/${i}" alt="">`),...(d.videos||[]).map(i=>`<video controls playsinline preload="metadata" src="/media/${i}" aria-label="${h(c.name(p))}"></video>`)].join('')
  return panel(`<article class="panel"><h2>${h(c.name(p))}</h2><p>${t(stages[p.status])} · ${mod(p.module)} · ${h(p.owner)}</p><div class="gallery">${media}</div><dl>${facts}</dl>${catalogView(c,d.catalog)}${p.reason?`<p>${h(p.reason)}</p>`:''}${controls(c,p)}</article><h2>${t('Revisions|आवृत्त्या')}</h2>`+history.slice(0,20).map(v=>`<details><summary>#${v.version} · ${t(stages[v.status])} · ${dateValue(v.at)} · ${h(v.actor)}</summary><pre>${h(v.snapshot)}</pre></details>`).join('')+pager(history.length>20))
 }
 assert(tabs.includes(q.tab||'queue'),403)
 if(q.tab==='users'){
  const users=await rows(e,`SELECT u.*,group_concat(m.role) roles FROM users u JOIN members m ON m.uid=u.id WHERE (instr(u.name,?) OR instr(phone,?) OR u.id=?) AND (?='' OR state=?) GROUP BY u.id ORDER BY created DESC LIMIT 21 OFFSET ?`,q.term||'',q.term||'',q.term||'',q.state||'',q.state||'',offset)
  const roles=['admin','manager','moderator','advertiser','editor','business'].map(k=>[k,t(roleNames[k])])
  return panel(`<form class="row">${hidden('tab','users')}${input('term',q.term)}${list('state',stateOptions,q.state,t('State|स्थिती'))}${btn(t('Search|शोधा'))}</form>`+users.slice(0,20).map(x=>`<section class="panel"><b>${h(x.name)} · ${h(/^[6-9]\d{9}$/.test(x.phone)?x.phone:x.email||'—')} ✓</b> ${h(x.roles.split(',').map(k=>t(roleNames[k])||k).join(', '))} · ${link(base+'?owner='+x.id,t('Submissions|अर्ज'))} · ${link(base+'?tab=audit&actor='+x.id,t('Activity|क्रियाकलाप'))}${tool('user',x.id,list('state',stateOptions,x.state,t('State|स्थिती'),true))}${u.can('*')?tool('role',x.id,list('role',roles,null,t('Role|भूमिका'),true),t('Grant / revoke role|भूमिका द्या किंवा काढा')):''}</section>`).join('')+pager(users.length>20)+(u.can('*')?`<h2>${t('Module permissions|विभाग परवानग्या')}</h2><pre>${h(JSON.stringify(await rows(e,'SELECT role,group_concat(permission) permissions FROM grants GROUP BY role'),null,2))}</pre>`+tool('permission','',list('role',roles.slice(1,-1),null,t('Role|भूमिका'),true)+list('permission',nav.map(k=>[k,mod(k)]),null,t('Module|विभाग'),true),t('Grant / revoke review|तपासणी परवानगी द्या किंवा काढा')):''))
 }
 const rank=x=>field(t('Order|क्रम'),input('rank',x.rank||0,'number'))+field(t('Active|सक्रिय'),input('active','1','checkbox',x.active?'checked':''))
 if(q.tab==='home')return panel((await rows(e,'SELECT * FROM sections ORDER BY rank')).map(x=>tool('section',x.module,h(mod(x.module)||t('Trending|लोकप्रिय'))+rank(x))).join(''))
 if(q.tab==='categories'){
  const m=Object.hasOwn(modules,q.module)?q.module:'business'
  const items=await rows(e,'SELECT * FROM categories WHERE module=? ORDER BY rank,id LIMIT 101',m)
  const names=x=>field('English',input('en',x.en,'text','required'))+field('मराठी',input('mr',x.mr,'text','required'))
  return panel(`<div class="row">${nav.map(k=>link('?tab=categories&module='+k,mod(k))).join('')}</div><h2>${mod(m)}</h2>`+[{active:1},...items].map(x=>tool('category',x.id,hidden('module',m)+names(x)+rank(x)+list('parent',items.filter(i=>!i.parent&&i.id!==x.id).map(i=>[i.id,i[c.lang]]),x.parent,t('Parent category|मुख्य प्रकार'))+(x.icon?`<img class="thumb" src="/media/${h(x.icon)}/small" alt="">${field(t('Remove icon|चिन्ह काढा'),input('removeIcon',1,'checkbox'))}`:'')+field(t('Category image|प्रकाराचे चित्र'),'<input type="file" name="images" accept="image/jpeg,image/png,image/webp">'),x.id?t('Save|जतन करा'):t('Add|जोडा'),'enctype="multipart/form-data"')).join('')+`<h2>${t('New area|नवीन परिसर')}</h2>`+tool('location','',names({})+list('kind',[['locality',t('Locality|परिसर')],['village',t('Village|गाव')]],null,t('Type|प्रकार'),true)+list('parent',(await rows(e,"SELECT * FROM locations WHERE kind='city'")).map(x=>[x.id,x[c.lang]]),null,t('City|शहर'),true)))
 }
 if(q.tab==='reports')return panel((await rows(e,'SELECT * FROM reports WHERE closed=0 ORDER BY id DESC LIMIT 21 OFFSET ?',offset)).map(r=>tool('resolve',r.id,h(r.message)+(r.post?link(base+'/'+r.post,t('View|पहा')):'')+' '+h(r.uid),t('Resolve|निकाली काढा'))).join('')||t('No open reports|प्रलंबित तक्रारी नाहीत'))
 if(q.tab==='audit'){
  const logRows=await rows(e,"SELECT * FROM audit WHERE (?='' OR actor=?) ORDER BY id DESC LIMIT 21 OFFSET ?",q.actor||'',q.actor||'',offset)
  return panel(logRows.slice(0,20).map(x=>`<details><summary>${dateValue(x.at)} · ${h(x.action)} · ${h(x.actor)}</summary><pre>${h(JSON.stringify(x,null,2))}</pre></details>`).join('')+pager(logRows.length>20))
 }
 if(q.tab==='analytics'){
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
  const summary=await one(e,`SELECT (SELECT count(*) FROM live) active,(SELECT count(*) FROM posts WHERE status='pending') pending,(SELECT count(*) FROM users WHERE state='active') users,(SELECT coalesce(sum(n),0) FROM metrics WHERE kind='visit' AND day>=date('now','-30 days')) visits`)
  let body=`<div class="dashboard-metrics">${Object.entries(summary).map(([k,v])=>`<article class="dashboard-metric"><small>${t(({active:'Live listings|सक्रिय जाहिराती',pending:'Awaiting review|तपासणी बाकी',users:'Active accounts|सक्रिय खाती',visits:'Visits · 30 days|भेटी · ३० दिवस'})[k])}</small><strong>${Number(v).toLocaleString(c.mr?'mr-IN':'en-IN')}</strong></article>`).join('')}</div>`
  for(const [heading,sql,columns] of reports){
   const result=await rows(e,sql),last=columns.at(-1)[0],max=Math.max(1,...result.map(x=>Number(x[last])||0))
   body+=`<section class="panel"><h2>${heading}</h2>${result.length?`<div class="table-wrap"><table><thead><tr>${columns.map(([k,label])=>`<th scope="col">${t(label)}</th>`).join('')}</tr></thead><tbody>${result.map(x=>`<tr>${columns.map(([k,label])=>`<td>${h(cell(k,x[k]))}${k===last?` <meter aria-label="${t(label)}" min="0" max="${max}" value="${Number(x[k])||0}"></meter>`:''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p>${t('No data yet|अद्याप माहिती नाही')}</p>`}</section>`
  }
  return panel(body)
 }
 const args=[],where=[`module IN (${scope.map(()=>'?').join(',')})`]
 for(const k of ['module','category','owner','status'])if(q[k]){where.push(k+'=?');args.push(q[k])}
 if(q.date){where.push("date(created,'unixepoch','+330 minutes')=?");args.push(q.date)}
 const posts=await rows(e,`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY (status='pending') DESC, updated DESC LIMIT 21 OFFSET ?`,...scope,...args,offset)
 const stats=await one(e,`SELECT count(*) pending ${all?`,(SELECT count(*) FROM users) users,(SELECT count(*) FROM members WHERE role='business') operators,(SELECT count(*) FROM live) active,(SELECT coalesce(sum(n),0) FROM metrics WHERE kind='visit') visits`:''} FROM posts WHERE status='pending' AND module IN (${scope.map(()=>'?')})`,...scope)
 const counts=all?await rows(e,'SELECT module,count(*) n FROM live GROUP BY module'):[]
 return panel(`<div class="tiles">${Object.entries(stats).map(([k,v])=>`<span><b>${v}</b>${t(statsLabels[k])||h(k)}</span>`).join('')}${counts.map(x=>`<span><b>${x.n}</b>${mod(x.module)}</span>`).join('')}</div><form class="filters">${list('module',scope.map(k=>[k,mod(k)]),q.module,t('Module|विभाग'))}${list('status',Object.entries(stages).map(([k,v])=>[k,t(v)]),q.status,t('Status|स्थिती'))}${q.module?list('category',await c.cats(q.module),q.category,t('Category|प्रकार')):''}${input('owner',q.owner,'text',`placeholder="${t('User ID|वापरकर्ता आयडी')}"`)}${input('date',q.date,'date')}${btn(t('Filter|गाळणी'))}</form>`+posts.slice(0,20).map(p=>`<article class="panel"><small>${mod(p.module)} · ${t(stages[p.status])} · ${dateValue(p.created)}</small><h3>${link(base+'/'+p.id,c.name(p)+' →')}</h3></article>`).join('')+pager(posts.length>20))
}

export { manage,admin }
