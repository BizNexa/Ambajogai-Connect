import jpeg from 'jpeg-js'
import {one,run,uid,rows,assert} from './auth.js'
import {canReview} from './domain.js'

async function upload(e,u,files){
 const result=[]
 for(const file of files){
  if(!file.size)continue
  assert(file.type==='image/jpeg'&&file.size<=1048576&&result.length<6)
  let img
  try{img=jpeg.decode(new Uint8Array(await file.arrayBuffer()),{useTArray:true,maxResolutionInMP:2,maxMemoryUsageInMB:24,tolerantDecoding:false})}catch{assert(false)}
  assert(img.width>0&&img.height>0&&img.width<=2000&&img.height<=2000)
  const key=uid()
  await run(e,'INSERT INTO media(id,owner) VALUES(?,?)',key,u.id)
  for(const [width,suffix] of [[1200,''],[420,'/small']]){
   const w=Math.min(width,img.width),height=Math.max(1,Math.round(img.height*w/img.width)),data=new Uint8Array(w*height*4)
   for(let y=0;y<height;y++)for(let x=0;x<w;x++){
    const offset=(Math.floor(y*img.height/height)*img.width+Math.floor(x*img.width/w))*4
    data.set(img.data.subarray(offset,offset+4),4*(y*w+x))
   }
   const bytes=jpeg.encode({width:w,height,data},80).data
   await e.MEDIA.put(key+suffix,bytes,{httpMetadata:{contentType:'image/jpeg'}})
  }
  result.push(key)
 }
 return result
}
async function media(e,u,key,variant){
 assert(/^[a-f0-9-]{36}$/.test(key)&&(!variant||variant==='small'),404)
 const p=await one(e,`SELECT p.id,p.owner,p.module, EXISTS(SELECT 1 FROM live WHERE id=p.id) visible FROM posts p JOIN json_each(p.details,'$.images') j WHERE j.value=?`,key)
 const icon=p?null:await one(e,`SELECT c.id,c.active AND (c.parent IS NULL OR EXISTS(SELECT 1 FROM categories b WHERE b.id=c.parent AND b.active=1)) visible FROM categories c WHERE c.icon=?`,key)
 assert(p&&(p.visible||p.owner===u?.id||canReview(u,p.module))||icon&&(icon.visible||u?.can('manage')),404)
 const obj=await e.MEDIA.get(key+(variant?'/small':''))
 assert(obj,404)
 return new Response(obj.body,{headers:{'Content-Type':'image/jpeg','X-Robots-Tag':'noindex'}})
}
async function cleanup(e){
 const stale=await rows(e,`SELECT id FROM media WHERE created<unixepoch()-86400 AND NOT EXISTS(SELECT 1 FROM posts p JOIN json_each(p.details,'$.images') j WHERE j.value=media.id) AND NOT EXISTS(SELECT 1 FROM categories WHERE icon=media.id) LIMIT 50`)
 for(const {id} of stale){
  await e.MEDIA.delete([id,id+'/small'])
  await run(e,'DELETE FROM media WHERE id=?',id)
 }
}
async function maintenance(e){
 await e.DB.batch(['DELETE FROM sessions WHERE expires<=unixepoch()','DELETE FROM otp WHERE expires<=unixepoch()','DELETE FROM budget WHERE expires<=unixepoch()',`INSERT OR IGNORE INTO notices(uid,post,message) SELECT owner,id,'Expiring soon / मुदत लवकरच संपेल '||ends FROM posts WHERE status='published' AND ends BETWEEN unixepoch() AND unixepoch()+86400`,`UPDATE posts SET version=version+1,status='expired',reason='Automatic expiry',actor=owner,updated=unixepoch() WHERE id IN (SELECT id FROM posts WHERE status='published' AND ends<=unixepoch() LIMIT 100)`].map(sql=>e.DB.prepare(sql)))
 if(e.MAINTENANCE)await e.MAINTENANCE.send({task:'cleanup'})
 else await cleanup(e)
}

export { upload,media,maintenance,cleanup }
