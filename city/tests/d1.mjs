import {getPlatformProxy} from 'wrangler'
import {readFileSync,readdirSync} from 'node:fs'
import {equal,ok,rejects} from 'node:assert/strict'
import {handle} from '../src/worker.js'
import {submit,change} from '../src/domain.js'
import {maintenance} from '../src/media.js'
const persist={path:'.wrangler/isolated-'+crypto.randomUUID()}
const proxy=await getPlatformProxy({persist})
let publishedId
try{
 const e=proxy.env,db=e.DB
 const sql=readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort().map(name=>readFileSync('migrations/'+name,'utf8')).join('\n')
 let pending=''
 for(const line of sql.split(/\r?\n/)){
  pending+=line+'\n'
  if(!line.endsWith(';')||pending.trim().startsWith('CREATE TRIGGER')&&!line.endsWith('END;'))continue
  if(pending.trim())try{await db.prepare(pending.trim()).run()}catch(error){console.error(pending.slice(0,100));throw error}
  pending=''
 }
 equal(pending.trim(),'')
 const a={id:'a',has:()=>false,can:()=>false},admin={id:'b',can:()=>true}
 await db.prepare("INSERT INTO users(id,phone) VALUES ('a','1'),('b','2')").run()
 await rejects(db.batch([db.prepare("INSERT INTO users(id,phone) VALUES ('c','3')"),db.prepare("INSERT INTO members VALUES('c','invalid')")]))
 equal(await db.prepare("SELECT * FROM users WHERE id='c'").first(),null)
 const id=await submit(e,a,{module:'business',title:'D1 test',body:'City',category:'1',location:'4',contact:'9999999911',address:'Local',ownerName:'Private'})
 publishedId=id
 await change(e,admin,{id,version:1,status:'approved'})
 equal(await db.prepare('SELECT id FROM live').first(),null)
 await change(e,admin,{id,version:2,status:'published'})
 ok(await db.prepare('SELECT id FROM live').first())
 equal((await db.prepare('SELECT COUNT(*) n FROM history').first()).n,3)
 const res=await handle(new Request('http://localhost/en'),e)
 equal(res.status,200)
 ok((await res.text()).includes('D1 test'))
 await maintenance(e)
 const blobId=crypto.randomUUID()
 await e.MEDIA.put(blobId,new TextEncoder().encode('isolated R2 smoke test'))
 equal(await (await e.MEDIA.get(blobId)).text(),'isolated R2 smoke test')
 await e.MEDIA.delete(blobId)
 equal(await e.MEDIA.get(blobId),null)
 console.log('Isolated Wrangler D1 schema, atomic rollback, publication and maintenance passed')
}finally{await proxy.dispose()}
const reopened=await getPlatformProxy({persist})
try{
 equal((await reopened.env.DB.prepare('SELECT status FROM posts WHERE id=?').bind(publishedId).first()).status,'published')
 equal((await reopened.env.DB.prepare('SELECT count(*) n FROM history WHERE post=?').bind(publishedId).first()).n,3)
 console.log('Durable local D1 state survived runtime restart; isolated R2 put/read/delete passed')
}finally{await reopened.dispose()}
