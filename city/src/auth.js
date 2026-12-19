const now=()=>Math.floor(Date.now()/1000)
const uid=()=>crypto.randomUUID()
const statement=(e,q,...args)=>e.DB.prepare(q).bind(...args)
const one=(e,q,...args)=>statement(e,q,...args).first()
const rows=async(e,q,...args)=>(await statement(e,q,...args).all()).results
const run=(e,q,...args)=>statement(e,q,...args).run()
const assert=(v,status=400)=>{if(!v)throw new Response(null,{status})}
const token=()=>uid()+uid()
const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),n=>n.toString(16).padStart(2,'0')).join('')
const local=(e,url)=>e.MODE==='local'&&['localhost','127.0.0.1'].includes(url.hostname)
const log=(e,actor,action,target='',a=null,b=null)=>statement(e,`INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(?,?,?,?,?)`,actor,action,target,JSON.stringify(a),JSON.stringify(b))
async function limit(e,key,n,ttl){
 const row=await one(e,`INSERT INTO budget VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN expires<=unixepoch() THEN 1 ELSE n+1 END,expires=CASE WHEN expires<=unixepoch() THEN excluded.expires ELSE expires END RETURNING n`,key,now()+ttl)
 assert(row.n<=n,429)
}
async function identity(e,req){
 const session=await digest(req.headers.get('cookie')?.match(/(?:^|;\s*)city=([a-f0-9-]{72})(?:;|$)/)?.[1]||'')
 const user=await one(e,`SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND expires>unixepoch() AND u.state='active'`,session)
 if(!user)return null
 const grants=await rows(e,'SELECT role,permission FROM members LEFT JOIN grants USING(role) WHERE uid=?',user.id)
 return {...user,session,has:k=>grants.some(g=>g.role===k),can:k=>grants.some(g=>g.permission==='*'||g.permission===k),staff:grants.some(g=>g.permission)}
}
async function send(e,req,f){
 const url=new URL(req.url),phone=f.phone,dev=local(e,url)
 assert(/^[6-9]\d{9}$/.test(phone))
 assert(e.OTP_KEY?.length>=32,503)
 await limit(e,'ip'+await digest(req.headers.get('CF-Connecting-IP')||'local'),20,3600)
 if(!dev){
  assert(e.TURNSTILE_SECRET&&e.SMS_PROVIDER==='msg91'&&e.MSG91_KEY&&e.MSG91_TEMPLATE,503)
  const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:e.TURNSTILE_SECRET,response:f['cf-turnstile-response']||''}),signal:AbortSignal.timeout(7000)})
  const result=await response.json()
  assert(result.success&&result.hostname===url.hostname&&result.action==='login',403)
 }
 await limit(e,'wait'+await digest(phone),1,60)
 await limit(e,'phone'+await digest(phone),5,3600)
 await limit(e,'total',Number(e.SMS_DAILY_LIMIT||500),86400)
 let num
 do{num=crypto.getRandomValues(new Uint32Array(1))[0]}while(num>=4294000000)
 const code=String(num%1000000).padStart(6,'0')
 const hash=await digest(`${e.OTP_KEY}:${phone}:${code}`)
 await run(e,'INSERT OR REPLACE INTO otp VALUES(?,?,?,0)',phone,hash,now()+300)
 if(dev&&e.SMS_PROVIDER==='console'){console.log('Local OTP',code);return}
 try{
  assert(e.SMS_PROVIDER==='msg91'&&e.MSG91_KEY&&e.MSG91_TEMPLATE,503)
  const params=new URLSearchParams({template_id:e.MSG91_TEMPLATE,mobile:'91'+phone,otp:code,otp_length:'6',otp_expiry:'5'})
  const response=await fetch('https://control.msg91.com/api/v5/otp?'+params,{method:'POST',headers:{authkey:e.MSG91_KEY,'content-type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!response.ok||(await response.json()).type!=='success')throw Error()
 }catch{await run(e,'DELETE FROM otp WHERE phone=? AND digest=?',phone,hash);assert(false,503)}
}
async function verify(e,f,req){
 assert(/^[6-9]\d{9}$/.test(f.phone)&&/^\d{6}$/.test(f.code))
 assert(e.OTP_KEY?.length>=32,503)
 await limit(e,'verify'+await digest(req.headers.get('CF-Connecting-IP')||'local'),50,600)
 const hash=await digest(`${e.OTP_KEY}:${f.phone}:${f.code}`)
 const found=await one(e,`UPDATE otp SET tries=tries+1,expires=CASE WHEN digest=? THEN 0 ELSE expires END WHERE phone=? AND expires>unixepoch() AND tries<5 RETURNING digest`,hash,f.phone)
 assert(found?.digest===hash,401)
 const secret=token(),session=await digest(secret)
 await run(e,`INSERT INTO users(id,phone) VALUES(?,?) ON CONFLICT(phone) DO NOTHING`,uid(),f.phone)
 const user=await one(e,"SELECT id FROM users WHERE phone=? AND state='active'",f.phone)
 assert(user,403)
 await e.DB.batch([statement(e,'INSERT INTO sessions VALUES(?,?,?)',session,user.id,now()+86400),log(e,user.id,'login')])
 return secret
}

export { now,uid,one,rows,run,statement,assert,local,log,limit,identity,send,verify,digest }
