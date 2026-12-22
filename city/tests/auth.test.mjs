import test from 'node:test'
import { equal,ok,rejects,throws } from 'node:assert/strict'
import {setup} from './db.mjs'
import {send,verify,identity} from '../src/auth.js'

const req=new Request('http://localhost/auth')
const phone='9999999901'
async function challenge(e){
 let code
 const out=console.log
 console.log=(label,value)=>code=value
 try{await send(e,req,{phone})}finally{console.log=out}
 return {phone,code}
}
test('expiry, attempt ceiling, resend protection and single consumption',async()=>{
 const e=setup(),f=await challenge(e)
 await rejects(send(e,req,f),r=>r.status===429)
 await rejects(verify(e,{...f,code:f.code==='000000'?'000001':'000000'},req),r=>r.status===401)
 const session=await verify(e,f,req)
 await rejects(verify(e,f,req),r=>r.status===401)
 const authed=new Request(req,{headers:{cookie:'city='+session}})
 ok((await identity(e,authed)).has('citizen'))
 e.sqlite.exec('UPDATE sessions SET expires=0')
 equal(await identity(e,authed),null)
 for(const sql of ['UPDATE otp SET tries=5','UPDATE otp SET expires=0']){
  const x=setup(),v=await challenge(x);x.sqlite.exec(sql);await rejects(verify(x,v,req),r=>r.status===401)
 }
})
test('production never uses local console OTP',async()=>{
 await rejects(send({...setup(),MODE:'production'},req,{phone}),r=>r.status===503)
})
test('OTP generation preserves leading zeros and accepts all six digits',async(t)=>{
 t.mock.method(crypto,'getRandomValues',array=>{array[0]=36889;return array})
 const e=setup(),f=await challenge(e)
 equal(f.code,'036889')
 ok(await verify(e,f,req))
})
test('foreign keys and failed batches roll back',()=>{
 const e=setup()
 throws(()=>e.DB.batch([e.DB.prepare("INSERT INTO users(id,phone) VALUES('a','1')").bind(),e.DB.prepare("INSERT INTO members VALUES('a','fake')").bind()]))
 equal(e.sqlite.prepare('SELECT count(*) n FROM users').get().n,0)
})

export {  }
