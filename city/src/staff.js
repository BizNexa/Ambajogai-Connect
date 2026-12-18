import {one,rows,run,statement,assert,now,log,limit,uid} from './auth.js'
import {modules,profiles,spec,labels,choices,numeric,links,canPost,canReview,oldRecord,allowed,dateValue} from './domain.js'
import {context,h,input,hidden,opt,list,btn,field,form,link,optionPairs,stages,actions} from './view.js'
import {controls} from './personal.js'

async function manage(e,u,f){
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
  const args=[f.en,f.mr,+f.rank,f.active?1:0,f.parent||null]
  if(id)await check('SELECT * FROM categories WHERE id=? AND module=?',id,f.module)
  ops.push(stm(id?'UPDATE categories SET en=?,mr=?,rank=?,active=?,parent=? WHERE id=?':'INSERT INTO categories(en,mr,rank,active,parent,module) VALUES(?,?,?,?,?,?)',...args,id||f.module))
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
 const title=t('Review desk|तपासणी कक्ष'),base=L+'/admin'
 const tabs=['queue',...(all?['users','home','categories','reports','analytics','audit']:[])]
 const header=`<h1>${title}</h1><div class="row tabs">${tabs.map((k,i)=>link(base+'?tab='+k,t(['Queue|प्रलंबित','Accounts|खाती','Homepage|मुख्यपृष्ठ','Categories|विभाग','Reports|तक्रारी','Analytics|आकडेवारी','Audit|इतिहास'][i]))).join('')}</div>`
 const panel=body=>layout(title,header+body)
 const tool=(op,id,body,caption='Save / जतन करा')=>form(L+'/manage',hidden('op',op)+hidden('id',id)+hidden('tab',q.tab)+body+btn(caption),'class="row"')
 const offset=(page-1)*20
 if(id){
  const p=await oldRecord(e,id)
  assert(canReview(u,p.module),403)
  const history=await rows(e,'SELECT * FROM history WHERE post=? ORDER BY version DESC LIMIT 21 OFFSET ?',id,offset)
  const d=JSON.parse(p.details)
  return panel(`<article class="panel"><h2>${h(p.title)}</h2><p>${h(p.status)} · ${mod(p.module)} · ${h(p.owner)}</p><div class="gallery">${d.images.map(i=>`<img src="/media/${i}" alt="">`).join('')}</div><pre>${h(JSON.stringify({...p,details:d},null,2))}</pre>${controls(c,p)}</article><h2>Revisions / आवृत्त्या</h2>`+history.slice(0,20).map(v=>`<details><summary>#${v.version} · ${v.status} · ${dateValue(v.at)} · ${h(v.actor)}</summary><pre>${h(v.snapshot)}</pre></details>`).join('')+pager(history.length>20))
 }
 assert(tabs.includes(q.tab||'queue'),403)
 if(q.tab==='users'){
  const users=await rows(e,`SELECT u.*,group_concat(m.role) roles FROM users u JOIN members m ON m.uid=u.id WHERE (instr(u.name,?) OR instr(phone,?) OR u.id=?) AND (?='' OR state=?) GROUP BY u.id ORDER BY created DESC LIMIT 21 OFFSET ?`,q.term||'',q.term||'',q.term||'',q.state||'',q.state||'',offset)
  const roles=optionPairs(['admin','manager','moderator','advertiser','editor','business'])
  return panel(`<form class="row">${hidden('tab','users')}${input('term',q.term)}${list('state',optionPairs(['active','blocked','suspended']),q.state,'State')}${btn('Search')}</form>`+users.slice(0,20).map(x=>`<section class="panel"><b>${h(x.name)} · ${h(x.phone)} ✓</b> ${h(x.roles)} · ${link(base+'?owner='+x.id,'Submissions')} · ${link(base+'?tab=audit&actor='+x.id,'Activity')}${tool('user',x.id,list('state',optionPairs(['active','blocked','suspended']),x.state,'State',true))}${u.can('*')?tool('role',x.id,list('role',roles,null,'Role',true),'Grant / revoke role'):''}</section>`).join('')+pager(users.length>20)+(u.can('*')?`<h2>Module permissions</h2><pre>${h(JSON.stringify(await rows(e,'SELECT role,group_concat(permission) permissions FROM grants GROUP BY role'),null,2))}</pre>`+tool('permission','',list('role',roles.slice(1,-1),null,'Role',true)+list('permission',optionPairs(nav),null,'Module',true),'Grant / revoke review'):''))
 }
 const rank=x=>field('Order',input('rank',x.rank||0,'number'))+field('Active',input('active','1','checkbox',x.active?'checked':''))
 if(q.tab==='home')return panel((await rows(e,'SELECT * FROM sections ORDER BY rank')).map(x=>tool('section',x.module,h(x.module)+rank(x))).join(''))
 if(q.tab==='categories'){
  const m=Object.hasOwn(modules,q.module)?q.module:'business'
  const items=await rows(e,'SELECT * FROM categories WHERE module=? ORDER BY rank,id LIMIT 101',m)
  const names=x=>field('English',input('en',x.en,'text','required'))+field('मराठी',input('mr',x.mr,'text','required'))
  return panel(`<div class="row">${nav.map(k=>link('?tab=categories&module='+k,mod(k))).join('')}</div><h2>${mod(m)}</h2>`+[{active:1},...items].map(x=>tool('category',x.id,hidden('module',m)+names(x)+rank(x)+list('parent',items.filter(i=>!i.parent&&i.id!==x.id).map(i=>[i.id,i.en]),x.parent,'Parent'),x.id?'Save':'Add')).join('')+'<h2>New area</h2>'+tool('location','',names({})+list('kind',optionPairs(['locality','village']),null,'Type',true)+list('parent',(await rows(e,"SELECT * FROM locations WHERE kind='city'")).map(x=>[x.id,x.en]),null,'City',true)))
 }
 if(q.tab==='reports')return panel((await rows(e,'SELECT * FROM reports WHERE closed=0 ORDER BY id DESC LIMIT 21 OFFSET ?',offset)).map(r=>tool('resolve',r.id,h(r.message)+(r.post?link(base+'/'+r.post,'View'):'')+' '+h(r.uid),'Resolve')).join('')||'No open reports')
 if(q.tab==='audit'){
  const logRows=await rows(e,"SELECT * FROM audit WHERE (?='' OR actor=?) ORDER BY id DESC LIMIT 21 OFFSET ?",q.actor||'',q.actor||'',offset)
  return panel(logRows.slice(0,20).map(x=>`<details><summary>${dateValue(x.at)} · ${h(x.action)} · ${h(x.actor)}</summary><pre>${h(JSON.stringify(x,null,2))}</pre></details>`).join('')+pager(logRows.length>20))
 }
 if(q.tab==='analytics'){
  const reports=['SELECT module,status,count(*) n FROM posts GROUP BY module,status','SELECT area,count(*) n FROM live GROUP BY area ORDER BY n DESC LIMIT 30','SELECT day,sum(n) visits FROM metrics WHERE kind="visit" GROUP BY day ORDER BY day DESC LIMIT 31'.replace('"visit"',"'visit'"),`SELECT substr(day,1,7) month,sum(n) visits FROM metrics WHERE kind='visit' GROUP BY month ORDER BY month DESC LIMIT 12`,`SELECT kind,coalesce(p.title,item) item,sum(n) total FROM metrics m LEFT JOIN posts p ON p.id=m.item GROUP BY kind,m.item ORDER BY total DESC LIMIT 50`,`SELECT action,count(*) total FROM audit GROUP BY action`]
  let body=''
  for(const sql of reports)body+=`<section class="panel">${(await rows(e,sql)).map(x=>Object.entries(x).map(([k,v])=>h(k)+' '+h(v)).join(' · ')).join('<br>')||'—'}</section>`
  return panel(body)
 }
 const args=[],where=[`module IN (${scope.map(()=>'?').join(',')})`]
 for(const k of ['module','category','owner','status'])if(q[k]){where.push(k+'=?');args.push(q[k])}
 if(q.date){where.push("date(created,'unixepoch','+330 minutes')=?");args.push(q.date)}
 const posts=await rows(e,`SELECT * FROM posts WHERE ${where.join(' AND ')} ORDER BY (status='pending') DESC, updated DESC LIMIT 21 OFFSET ?`,...scope,...args,offset)
 const stats=await one(e,`SELECT count(*) pending ${all?`,(SELECT count(*) FROM users) users,(SELECT count(*) FROM members WHERE role='business') operators,(SELECT count(*) FROM live) active,(SELECT coalesce(sum(n),0) FROM metrics WHERE kind='visit') visits`:''} FROM posts WHERE status='pending' AND module IN (${scope.map(()=>'?')})`,...scope)
 const counts=all?await rows(e,'SELECT module,count(*) n FROM live GROUP BY module'):[]
 return panel(`<div class="tiles">${Object.entries(stats).map(([k,v])=>`<span><b>${v}</b>${k}</span>`).join('')}${counts.map(x=>`<span><b>${x.n}</b>${mod(x.module)}</span>`).join('')}</div><form class="filters">${list('module',scope.map(k=>[k,mod(k)]),q.module,'Module')}${list('status',Object.entries(stages).map(([k,v])=>[k,t(v)]),q.status,'Status')}${q.module?list('category',await c.cats(q.module),q.category,'Category'):''}${input('owner',q.owner,'text','placeholder="User ID"')}${input('date',q.date,'date')}${btn('Filter')}</form>`+posts.slice(0,20).map(p=>`<article class="panel"><small>${mod(p.module)} · ${t(stages[p.status])} · ${dateValue(p.created)}</small><h3>${link(base+'/'+p.id,p.title+' →')}</h3></article>`).join('')+pager(posts.length>20))
}

export { manage,admin }
