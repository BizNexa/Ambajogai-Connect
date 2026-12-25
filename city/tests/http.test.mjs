import {test} from 'node:test'
import {equal,match} from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setup} from './db.mjs'
import {handle} from '../src/worker.js'
import {modules} from '../src/domain.js'
import {maintenance} from '../src/media.js'

async function visit(e,path,session='',body,extraHeaders={}){
 const req=new Request('http://localhost'+path,{method:body?'POST':'GET',headers:{cookie:session,origin:'http://localhost',...extraHeaders},body:body instanceof FormData?body:body?new URLSearchParams(body):undefined})
 return handle(req,e)
}
async function signIn(e,phone){
 let code
 const out=console.log;console.log=(k,v)=>{if(k==='Local OTP')code=v}
 try{equal((await visit(e,'/en/send','',{phone})).status,200)}finally{console.log=out}
 match(code,/^\d{6}$/)
 const res=await visit(e,'/en/verify','',{phone,code})
 equal(res.status,303)
 return res.headers.get('set-cookie').split(';')[0]
}
test('Worker requests, private uploads, management, publication and expiry',async()=>{
 const e=setup(),bucket=new Map()
 e.MEDIA={put:(k,v)=>bucket.set(k,v),get:(k,options)=>{const bytes=bucket.get(k);return {body:options?.range?bytes.slice(options.range.offset,options.range.offset+options.range.length):bytes}},head:k=>bucket.has(k)?{size:bucket.get(k).length}:null,delete:keys=>keys.forEach(k=>bucket.delete(k))}
 const citizen=await signIn(e,'9999999902'),staff=await signIn(e,'9999999903')
 e.sqlite.exec("INSERT INTO members SELECT id,'super' FROM users WHERE phone='9999999903'")
 const get=(path,s,headers)=>visit(e,path,s,undefined,headers)
 const post=(path,s,data)=>visit(e,'/en/'+path,s,data)
 const developmentPolicy=(await get('/en')).headers.get('content-security-policy')
 match(developmentPolicy,/script-src[^;]*'unsafe-inline'/)
 match(developmentPolicy,/connect-src[^;]*ws:\/\/127\.0\.0\.1:\*/)
 e.MODE='production'
 const productionResponse=await handle(new Request('https://ambajogai.com/en'),e)
 equal((productionResponse.headers.get('content-security-policy')||'').includes("'unsafe-inline'"),false)
 e.MODE='local'
 equal((await get('/en/admin',citizen)).status,403)
 equal((await post('manage',citizen,{op:'role',role:'admin'})).status,403)
 equal((await handle(new Request('http://localhost/en/submit',{method:'POST',headers:{origin:'https://evil.invalid'}}),e)).status,403)
 for(const module of Object.keys(modules)){
  equal((await get('/en/'+module)).status,200)
  equal((await get('/mr/'+module)).status,200)
  if(!['news','offers','ads'].includes(module))equal((await get('/mr/post?module='+module,citizen)).status,200)
 }
 const data={title:'Bicycle <script>',titleMr:'सायकल',body:'Blue',category:String(e.sqlite.prepare("SELECT id FROM categories WHERE module='market'").get().id),location:'4',contact:'9876543210',seller:'Me',price:'2000',terms:'Fixed',condition:'Used',module:'market',status:'published'}
 const form=new FormData()
 for(const [k,v] of Object.entries(data))form.set(k,v)
 form.set('images',new Blob(['not a JPEG'],{type:'image/jpeg'}),'bad.jpg')
 equal((await post('submit',citizen,form)).status,400)
 form.set('images',new Blob([readFileSync('public/city.jpg')],{type:'image/jpeg'}),'good.jpg')
 const videoBytes=new Uint8Array(32)
 videoBytes.set([0,0,0,32,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d])
 videoBytes.set([0x6d,0x64,0x61,0x74],24)
 form.append('images',new Blob([videoBytes],{type:'video/mp4'}),'clip.mp4')
 equal((await post('submit',citizen,form)).status,303)
 const p=e.sqlite.prepare('SELECT * FROM posts').get()
 const attachments=JSON.parse(p.details),path='/en/market/'+p.slug,img='/media/'+attachments.images[0],video='/media/'+attachments.videos[0]
 equal(p.status,'pending')
 equal((await get(img)).status,404)
 equal((await get(img,staff)).status,200)
 equal((await get(video)).status,404)
 equal((await get(video,staff)).headers.get('content-type'),'video/mp4')
 const chunk=await get(video,staff,{range:'bytes=0-3'})
 equal(chunk.status,206)
 equal(chunk.headers.get('content-range'),`bytes 0-3/${videoBytes.length}`)
 equal((await chunk.arrayBuffer()).byteLength,4)
 equal((await get(path)).status,404)
 equal((await get('/en/admin/'+p.id,staff)).status,200)
 match(await (await get('/en/admin?tab=analytics',staff)).text(),/Admin dashboard/)
 for(const tab of ['queue','categories','analytics','home','users','audit','reports'])equal((await get('/en/admin?tab='+tab,staff)).status,200)
 const action=(status,version)=>post('change',staff,{id:p.id,version,status})
 equal((await action('approved',1)).status,303)
 equal((await get(path)).status,404)
 equal((await action('published',2)).status,303)
 equal((await get(img)).status,200)
 equal((await get(video)).headers.get('content-type'),'video/mp4')
 match(await (await get(path)).text(),/Bicycle &lt;script&gt;/)
 match(await (await get('/en')).text(),/Bicycle/)
 match(await (await get('/mr/search?q=सायकल')).text(),/सायकल/)
 equal((await (await get('/en/suggest?q=bicy')).json()).length,1)
 match(await (await get('/sitemap.xml?page=1')).text(),new RegExp(p.slug))
 equal((await post('save',citizen,{id:p.id})).status,303)
 equal((await post('report',citizen,{id:p.id,message:'Check'})).status,200)
 equal((await get('/en/account',citizen)).status,200)
 const edit={...data,id:p.id,version:3,title:'Updated bicycle'}
 equal((await post('submit',citizen,edit)).status,303)
 // Old live version & media remain visible while edit waits for approval
 equal((await get(img)).status,200)
 match(await (await get(path)).text(),/Bicycle &lt;script&gt;/)
 const ed=e.sqlite.prepare("SELECT * FROM post_edits WHERE post=? AND status='pending'").get(p.id)
 equal((await post('review-edit',staff,{editId:ed.id,editVersion:String(ed.version),status:'approved'})).status,303)
 match(await (await get(path)).text(),/Updated bicycle/)
 e.sqlite.exec("UPDATE posts SET ends=unixepoch()-1,version=version+1")
 equal((await get(path)).status,404)
 await maintenance(e)
 equal(e.sqlite.prepare('SELECT status FROM posts').get().status,'expired')
 equal((await post('logout',citizen,{})).status,303)
 equal((await get('/en/account',citizen)).status,303)
})

export {  }
