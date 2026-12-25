import test from 'node:test'
import {equal,ok,match,doesNotMatch} from 'node:assert/strict'
import {setup} from './db.mjs'
import {handle} from '../src/worker.js'
import {modules} from '../src/domain.js'
import {readFileSync} from 'node:fs'

const base='http://localhost'
async function req(e,path,cookie='',data){
 const body=data===undefined?undefined:data instanceof FormData?data:new URLSearchParams(data)
 return handle(new Request(base+path,{method:body?'POST':'GET',headers:{cookie,origin:base},body}),e)
}
async function login(e,phone){
 let code;const out=console.log;console.log=(k,v)=>{if(k==='Local OTP')code=v}
 try{equal((await req(e,'/en/send','',{phone})).status,200)}finally{console.log=out}
 match(code,/^\d{6}$/)
 const r=await req(e,'/en/verify','',{phone,code});equal(r.status,303)
 return r.headers.get('set-cookie').split(';')[0]
}
const record=(e,id)=>e.sqlite.prepare('SELECT * FROM posts WHERE id=?').get(id)
const uid=(e,phone)=>e.sqlite.prepare('SELECT id FROM users WHERE phone=?').get(phone).id
const role=(e,phone,r)=>e.sqlite.prepare('INSERT INTO members VALUES(?,?)').run(uid(e,phone),r)
const fixture=(e,m)=>({module:m,title:`QA ${m} listing`,body:'QA description',titleMr:`मराठी ${m} नोंद`,bodyMr:'स्थानिक चाचणी',location:'5',category:String(e.sqlite.prepare('SELECT id FROM categories WHERE module=? ORDER BY id').get(m).id),contact:'9999998888',ownerName:'Private QA owner',address:'QA Road',cuisine:'Maharashtrian',seller:'QA seller',price:'400',terms:m==='market'?'Negotiable':'Sale',condition:'Used',size:'500',unit:'sq ft',beds:'2',baths:'1',furnishing:'Furnished',employer:'QA employer',qualification:'Degree',employment:'Full time',salaryMax:'500',author:'QA author',summary:'QA summary',language:'English',organizer:'QA club',venue:'QA hall',starts:'2025-01-01T12:00',ends:'2099-01-01T16:00',placement:'Home'})
const moderate=(e,c,id,status,version,reason='')=>req(e,'/en/change',c,{id,status,version:String(version),reason})
async function publish(e,c,id){equal((await moderate(e,c,id,'approved',1)).status,303);equal((await moderate(e,c,id,'published',2)).status,303)}

test('end-to-end public, citizen, business, editorial and staff workflows for every module',async()=>{
 const e=setup(),citizen=await login(e,'9999998001'),superuser=await login(e,'9999998002'),editor=await login(e,'9999998003'),moderator=await login(e,'9999998004');role(e,'9999998002','super');role(e,'9999998003','editor');role(e,'9999998004','moderator')
 const ids={},paths={}
 equal((await req(e,'/en/admin',citizen)).status,403)
 equal((await req(e,'/en/admin?tab=users',editor)).status,403)
 equal((await req(e,'/en/manage',moderator,{op:'permission',role:'moderator',permission:'news'})).status,403)
 equal((await req(e,'/en/submit',citizen,fixture(e,'news'))).status,403)
 equal((await req(e,'/en/submit',citizen,fixture(e,'offers'))).status,403)
 for(const m of Object.keys(modules)){
  const owner=m==='news'?editor:citizen,f=fixture(e,m)
  if(['offers','ads'].includes(m))f.parent=ids.business
  equal((await req(e,'/en/submit',owner,f)).status,303,m)
  const p=e.sqlite.prepare('SELECT * FROM posts WHERE module=? ORDER BY created DESC LIMIT 1').get(m);ids[m]=p.id;paths[m]='/en/'+m+'/'+encodeURIComponent(p.slug)
  equal(p.status,'pending');equal((await req(e,paths[m])).status,404)
  equal((await req(e,'/en/suggest?q='+encodeURIComponent(p.title))).status,200)
  equal((await moderate(e,owner,p.id,'approved',1)).status,403)
  if(m==='news')equal((await moderate(e,moderator,p.id,'approved',1)).status,403)
  if(m==='market')equal((await moderate(e,editor,p.id,'approved',1)).status,403)
  equal((await moderate(e,superuser,p.id,'approved',1)).status,303)
  equal((await req(e,paths[m])).status,404)
  equal((await moderate(e,superuser,p.id,'published',2)).status,303)
  const detail=await req(e,paths[m]);equal(detail.status,200,m);const html=await detail.text();match(html,/QA description/);doesNotMatch(html,/Private QA owner/);doesNotMatch(html,/9999998001/)
  const marathi=await req(e,paths[m].replace('/en/','/mr/'));equal(marathi.status,200);match(await marathi.text(),/स्थानिक चाचणी/)
  const results=await req(e,'/mr/search?module='+m+'&q='+encodeURIComponent('मराठी'));match(await results.text(),new RegExp('मराठी '+m+' नोंद'))
  equal((await req(e,'/en/admin/'+p.id,superuser)).status,200)
  equal(e.sqlite.prepare('SELECT COUNT(*) n FROM history WHERE post=?').get(p.id).n,3)
 }
 ok(e.sqlite.prepare("SELECT 1 FROM members WHERE uid=? AND role='business'").get(uid(e,'9999998001')))
 equal((await moderate(e,citizen,ids.market,'sold',3)).status,303);equal((await req(e,paths.market)).status,404)
 equal((await moderate(e,superuser,ids.business,'suspended',3,'Review')).status,303)
 equal((await req(e,paths.offers)).status,404);equal((await req(e,paths.ads)).status,404)
 equal((await req(e,'/en/manage',superuser,{op:'permission',role:'moderator',permission:'news'})).status,303)
 equal((await req(e,'/en/admin/'+ids.news,moderator)).status,200)
 equal((await req(e,'/en/manage',superuser,{op:'user',id:uid(e,'9999998001'),state:'blocked'})).status,303)
 equal((await req(e,'/en/account',citizen)).status,303);equal((await req(e,paths.food)).status,404)
 const sitemap=await (await req(e,'/sitemap.xml?page=1')).text();doesNotMatch(sitemap,new RegExp(record(e,ids.food).slug));match(sitemap,new RegExp(record(e,ids.news).slug))
 equal((await req(e,'/en/logout',editor,{})).status,303);equal((await req(e,'/en/account',editor)).status,303)
})

test('category hierarchy, location hierarchy, filtered search, ads placement, SEO and request bounds',async()=>{
 const e=setup(),owner=await login(e,'9999998101'),staff=await login(e,'9999998102');role(e,'9999998102','super')
 const bucket=new Map();e.MEDIA={put:(k,v)=>bucket.set(k,v),get:k=>bucket.has(k)?{body:bucket.get(k)}:null,delete:keys=>keys.forEach(k=>bucket.delete(k))}
 const f=fixture(e,'business'),parent=Number(f.category)
 e.sqlite.prepare("INSERT INTO categories(module,en,mr,parent) VALUES('business','QA Subcategory','चाचणी प्रकार',?)").run(parent)
 f.category=String(e.sqlite.prepare("SELECT id FROM categories WHERE en='QA Subcategory'").get().id)
 const iconForm=new FormData();for(const [k,v] of Object.entries({op:'category',id:f.category,module:'business',en:'QA Subcategory',mr:'चाचणी प्रकार',parent:String(parent),active:'1',rank:'1',tab:'categories'}))iconForm.set(k,v)
 iconForm.set('images',new Blob([readFileSync('public/city.jpg')],{type:'image/jpeg'}),'icon.jpg')
 equal((await req(e,'/en/manage',owner,iconForm)).status,403)
 equal((await req(e,'/en/manage',staff,iconForm)).status,303)
 const icon=e.sqlite.prepare('SELECT icon FROM categories WHERE id=?').get(f.category).icon;ok(icon)
 equal((await req(e,'/media/'+icon+'/small')).status,200)
 match(await (await req(e,'/en/business')).text(),new RegExp('/media/'+icon+'/small'))
 equal((await req(e,'/en/submit',owner,f)).status,303)
 const p=e.sqlite.prepare("SELECT * FROM posts WHERE module='business'").get();await publish(e,staff,p.id)
 const listing=await req(e,`/en/business?category=${parent}&location=4`);match(await listing.text(),/QA business listing/)
 const a={...fixture(e,'ads'),parent:p.id,placement:'Directory'};equal((await req(e,'/en/submit',owner,a)).status,303)
 const ad=e.sqlite.prepare("SELECT * FROM posts WHERE module='ads'").get();await publish(e,staff,ad.id)
 match(await (await req(e,'/en/business')).text(),/QA ads listing/)
 doesNotMatch(await (await req(e,'/en')).text(),/QA ads listing/)
 equal(e.sqlite.prepare("SELECT SUM(n) n FROM metrics WHERE kind='impression' AND item=?").get(ad.id).n,1)
 const production={...e,MODE:'production'}
 const publicPage=await handle(new Request('https://ambajogai.com/en/business/'+p.slug),production);equal(publicPage.status,200);equal(publicPage.headers.get('x-robots-tag'),null)
 const body=await publicPage.text();match(body,/rel="canonical" href="https:\/\/ambajogai.com\/en\/business\//);match(body,/"@type":"LocalBusiness"/)
 const privatePage=await handle(new Request('https://ambajogai.com/en/login'),production);match(privatePage.headers.get('x-robots-tag'),/noindex/)
 const robots=await handle(new Request('https://ambajogai.com/robots.txt'),production);match(await robots.text(),/Sitemap: https:\/\/ambajogai.com\/sitemap.xml/)
 equal((await handle(new Request('https://www.ambajogai.com/en'),production)).status,308)
 e.sqlite.prepare('UPDATE categories SET active=0 WHERE id=?').run(parent)
 equal((await req(e,'/media/'+icon+'/small')).status,404)
 equal((await req(e,'/media/'+icon+'/small',staff)).status,200)
 equal((await req(e,'/en/business/'+p.slug)).status,404);equal((await req(e,'/en/ads/'+ad.slug)).status,404)
 equal((await req(e,'/en/submit',owner,f)).status,400)
 const oversized=new Request(base+'/en/profile',{method:'POST',headers:{cookie:owner,origin:base,'content-type':'application/x-www-form-urlencoded'},body:'name='+('x'.repeat(65000))});equal((await handle(oversized,e)).status,413)
 const wrongType=new Request(base+'/en/profile',{method:'POST',headers:{cookie:owner,origin:base,'content-type':'text/plain'},body:'name=foo'});equal((await handle(wrongType,e)).status,415)
})

test('structured business and restaurant catalogues stay private until approved and support localized search and edits',async()=>{
 const e=setup(),owner=await login(e,'9999998201'),staff=await login(e,'9999998202');role(e,'9999998202','super')
 const f={...fixture(e,'business'),catalogMode:'1',catalogName0:'Copper pot',catalogNameMr0:'तांब्याचे भांडे',catalogKind0:'product',catalogPrice0:'149.50',catalogDescription0:'Handmade',catalogName1:'Repair service',catalogKind1:'service',catalogPrice1:''}
 const invalid={...f,catalogPrice0:'-1'};equal((await req(e,'/en/submit',owner,invalid)).status,400)
 equal((await req(e,'/en/submit',owner,{...f,catalogKind0:'menu'})).status,400)
 const create=await req(e,'/mr/post?module=business',owner);equal(create.status,200);match(await create.text(),/उत्पादने व सेवांची यादी/)
 equal((await req(e,'/en/submit',owner,f)).status,303)
 const p=e.sqlite.prepare("SELECT * FROM posts WHERE module='business'").get();const path='/en/business/'+p.slug
 const data=JSON.parse(p.details).catalog;equal(data.length,2);equal(data[0].price,149.5);equal(data[1].price,null)
 equal((await req(e,path)).status,404)
 const pendingResults=await req(e,'/en/suggest?q=Copper%20pot');equal((await pendingResults.json()).length,0)
 const privateReview=await req(e,'/mr/admin/'+p.id,staff);match(await privateReview.text(),/तांब्याचे भांडे/)
 await publish(e,staff,p.id)
 const detail=await req(e,path);match(await detail.text(),/Copper pot/)
 const mrDetail=await req(e,path.replace('/en/','/mr/'));match(await mrDetail.text(),/तांब्याचे भांडे/)
 const results=await req(e,'/mr/search?q='+encodeURIComponent('तांब्याचे भांडे'));match(await results.text(),/मराठी business नोंद/)
 const edit=await req(e,'/en/edit/'+p.id,owner);match(await edit.text(),/value="Copper pot"/)
 equal((await req(e,'/en/submit',owner,{...f,id:p.id,version:'3',catalogName0:'New copper pot'})).status,303)
 // Old live version stays online until edit is approved!
 const liveBeforeApproval=await req(e,path);equal(liveBeforeApproval.status,200)
 const liveHtmlBefore=await liveBeforeApproval.text()
 match(liveHtmlBefore,/Copper pot/);equal(liveHtmlBefore.includes('New copper pot'),false)
 const stagedEdit=e.sqlite.prepare("SELECT * FROM post_edits WHERE post=? AND status='pending'").get(p.id);ok(stagedEdit)
 equal((await req(e,'/en/review-edit',staff,{editId:stagedEdit.id,editVersion:String(stagedEdit.version),status:'approved'})).status,303)
 match(await (await req(e,path)).text(),/New copper pot/)
 const restaurant={...fixture(e,'food'),catalogMode:'1',catalogName0:'Misal',catalogNameMr0:'मिसळ',catalogKind0:'menu',catalogPrice0:'60'}
 equal((await req(e,'/en/submit',owner,restaurant)).status,303)
 const food=e.sqlite.prepare("SELECT * FROM posts WHERE module='food'").get();await publish(e,staff,food.id)
 match(await (await req(e,'/mr/food/'+food.slug)).text(),/मिसळ/)
 for(const [tab,label] of [['queue','गाळणी'],['edits','प्रस्तावित बदल|बदल'],['verify','पडताळणी'],['ads','जाहिराती'],['users','भूमिका'],['home','क्रम'],['categories','प्रकाराचे चित्र'],['reports','प्रलंबित तक्रारी नाहीत'],['analytics','दैनिक भेटी'],['audit','इतिहास']]){
  const page=await req(e,'/mr/admin?tab='+tab,staff);equal(page.status,200,tab);match(await page.text(),new RegExp(label))
 }
})
