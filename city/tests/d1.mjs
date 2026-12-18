import {getPlatformProxy} from 'wrangler'
import {readFileSync} from 'node:fs'
import {equal,ok,rejects} from 'node:assert/strict'
import {handle} from '../src/worker.js'
import {submit,change} from '../src/domain.js'
import {maintenance} from '../src/media.js'
const proxy=await getPlatformProxy({persist:false})
try{
 const e=proxy.env,db=e.DB
 const sql=readFileSync('migrations/0001_city.sql','utf8')
 let pending=''
 for(const line of sql.split(/\r?\n/)){
  pending+=line+'\n'
  if(!line.endsWith(';')||pending.trim().startsWith('CREATE TRIGGER')&&!line.endsWith('END;'))continue
  if(pending.trim())await db.prepare(pending).run()
  pending=''
 }
 equal(pending.trim(),'')
 const a={id:'a',has:()=>false,can:()=>false},admin={id:'b',can:()=>true}
 await db.prepare("INSERT INTO users(id,phone) VALUES ('a','1'),('b','2')").run()
 await rejects(db.batch([db.prepare("INSERT INTO users(id,phone) VALUES ('c','3')"),db.prepare("INSERT INTO members VALUES('c','invalid')")]))
 equal(await db.prepare("SELECT * FROM users WHERE id='c'").first(),null)
 const id=await submit(e,a,{module:'business',title:'D1 test',body:'City',category:'1',location:'4',contact:'9999999911',address:'Local',ownerName:'Private'})
 await change(e,admin,{id,version:1,status:'approved'})
 equal(await db.prepare('SELECT id FROM live').first(),null)
 await change(e,admin,{id,version:2,status:'published'})
 ok(await db.prepare('SELECT id FROM live').first())
 equal((await db.prepare('SELECT COUNT(*) n FROM history').first()).n,3)
 const res=await handle(new Request('http://localhost/en'),e)
 equal(res.status,200)
 ok((await res.text()).includes('D1 test'))
 await maintenance(e)
 console.log('Isolated Wrangler D1 schema, atomic rollback, publication and maintenance passed')
}finally{await proxy.dispose()}
