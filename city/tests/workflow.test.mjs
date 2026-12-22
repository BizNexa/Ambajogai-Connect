import {test} from 'node:test'
import {ok,throws,equal,rejects} from 'node:assert/strict'
import {setup} from './db.mjs'
import {submit,modules,change} from '../src/domain.js'

const actor=(id,...roles)=>({id,has:k=>roles.includes(k),can:k=>roles.includes('super')||roles.includes(k)})
const a=actor('a','business','news'),b=actor('b'),admin=actor('c','super')
function init(){
 const e=setup()
 e.sqlite.exec("INSERT INTO users(id,phone) VALUES ('a','1'),('b','2'),('c','3')")
 return e
}
const payload=(e,module)=>({module,location:'4',category:String(e.sqlite.prepare('SELECT id FROM categories WHERE module=?').get(module).id),title:'Test display',body:'Text',contact:'9999999900',ownerName:'Owner',address:'Road',cuisine:'Local',seller:'seller',price:'150',condition:'Used',terms:module==='market'?'Fixed':'Sale',unit:'acre',size:'4',employer:'Company',qualification:'Degree',employment:'Full',author:'author',language:'English',summary:'News',organizer:'club',venue:'hall',starts:'2025-01-01T12:00',ends:'2099-03-01T10:00',placement:'Home'})
const visible=(e,id)=>e.sqlite.prepare('SELECT id FROM live WHERE id=?').get(id)
async function publish(e,id){
 await change(e,admin,{id,version:1,status:'approved'})
 ok(!visible(e,id))
 await change(e,admin,{id,version:2,status:'published'})
}
for(const module of Object.keys(modules))test(module+' moderation and withdrawal',async()=>{
 const e=init(),f=payload(e,module)
 if(['ads','offers'].includes(module)){
  f.parent=await submit(e,a,payload(e,'business'));await publish(e,f.parent)
 }
 const id=await submit(e,a,f)
 ok(!visible(e,id))
 await rejects(change(e,a,{id,status:'approved',version:1}),r=>r.status===403)
 await rejects(submit(e,b,{...f,id,version:1}),r=>r.status===403)
 await publish(e,id);ok(visible(e,id))
 await rejects(change(e,admin,{id,version:1,status:'approved'}),r=>r.status===409)
 await change(e,a,{id,version:3,status:'withdrawn'});ok(!visible(e,id))
 equal(e.sqlite.prepare('SELECT count(*) n FROM history WHERE post=?').get(id).n,4)
 throws(()=>e.sqlite.exec('DELETE FROM history'))
 throws(()=>e.sqlite.exec('DELETE FROM audit'))
})
test('changes, edit, rejection and atomic audit failure',async()=>{
 const e=init(),f=payload(e,'market'),id=await submit(e,a,f)
 await change(e,admin,{id,version:1,status:'review'})
 await change(e,admin,{id,version:2,status:'changes',reason:'price'})
 await submit(e,a,{...f,id,version:3,price:'50'})
 await submit(e,admin,{...f,id,version:4,title:'Changed'})
 await change(e,admin,{id,version:5,status:'rejected',reason:'Invalid'})
 equal(JSON.parse(e.sqlite.prepare('SELECT snapshot FROM history WHERE version=1').get().snapshot).title,'Test display')
 e.sqlite.exec("CREATE TRIGGER fail BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT,'audit fail');END;")
 await rejects(submit(e,a,{...f,id,version:6}));equal(e.sqlite.prepare('SELECT version FROM posts').get().version,6)
})

export {  }
