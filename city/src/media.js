import jpeg from 'jpeg-js'
import {one,run,uid,rows,assert} from './auth.js'
import {canReview} from './domain.js'

async function upload(e,u,files,allowVideos=false){
 const result={images:[],videos:[]}
 const contains=(bytes,text,start=0,end=bytes.length)=>{
  const wanted=new TextEncoder().encode(text)
  for(let i=start;i<=end-wanted.length;i++){
   let found=true
   for(let j=0;j<wanted.length;j++)if(bytes[i+j]!==wanted[j]){found=false;break}
   if(found)return true
  }
  return false
 }
 for(const file of files){
  if(!file.size)continue
  assert(result.images.length+result.videos.length<6)
  if(file.type==='video/mp4'||file.type==='video/webm'){
   assert(allowVideos&&file.size<=12582912)
   const bytes=new Uint8Array(await file.arrayBuffer())
   const mp4=file.type==='video/mp4'&&bytes.length>=16&&String.fromCharCode(bytes[4],bytes[5],bytes[6],bytes[7])==='ftyp'&&contains(bytes,'mdat')
   const webm=file.type==='video/webm'&&bytes.length>=16&&bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3&&contains(bytes,'webm',0,Math.min(bytes.length,4096))
   assert(mp4||webm)
   const key=uid()
   await run(e,'INSERT INTO media(id,owner,content_type) VALUES(?,?,?)',key,u.id,file.type)
   await e.MEDIA.put(key,bytes,{httpMetadata:{contentType:file.type}})
   result.videos.push(key)
   continue
  }
  assert(file.type==='image/jpeg'&&file.size<=1048576)
  let img
  try{img=jpeg.decode(new Uint8Array(await file.arrayBuffer()),{useTArray:true,maxResolutionInMP:2,maxMemoryUsageInMB:24,tolerantDecoding:false})}catch{assert(false)}
  assert(img.width>0&&img.height>0&&img.width<=2000&&img.height<=2000)
  const key=uid()
  await run(e,'INSERT INTO media(id,owner,content_type) VALUES(?,?,?)',key,u.id,'image/jpeg')
  for(const [width,suffix] of [[1200,''],[420,'/small']]){
   const w=Math.min(width,img.width),height=Math.max(1,Math.round(img.height*w/img.width)),data=new Uint8Array(w*height*4)
   for(let y=0;y<height;y++)for(let x=0;x<w;x++){
    const offset=(Math.floor(y*img.height/height)*img.width+Math.floor(x*img.width/w))*4
    data.set(img.data.subarray(offset,offset+4),4*(y*w+x))
   }
   const bytes=jpeg.encode({width:w,height,data},80).data
   await e.MEDIA.put(key+suffix,bytes,{httpMetadata:{contentType:'image/jpeg'}})
  }
  result.images.push(key)
 }
 return result
}
async function media(e,u,key,variant,req){
 assert(/^[a-f0-9-]{36}$/.test(key)&&(!variant||variant==='small'),404)
 const p=await one(e,`SELECT p.id,p.owner,p.module,EXISTS(SELECT 1 FROM live WHERE id=p.id) visible FROM posts p WHERE EXISTS(SELECT 1 FROM json_each(p.details,'$.images') j WHERE j.value=?) OR EXISTS(SELECT 1 FROM json_each(p.details,'$.videos') j WHERE j.value=?)`,key,key)
 const pendingEdit=!p?await one(e,`SELECT pe.owner,p.module FROM post_edits pe JOIN posts p ON p.id=pe.post WHERE pe.status IN ('pending','review','changes') AND (EXISTS(SELECT 1 FROM json_each(pe.details,'$.images') j WHERE j.value=?) OR EXISTS(SELECT 1 FROM json_each(pe.details,'$.videos') j WHERE j.value=?)) LIMIT 1`,key,key):null
 const icon=p||pendingEdit?null:await one(e,`SELECT c.id,c.active AND (c.parent IS NULL OR EXISTS(SELECT 1 FROM categories b WHERE b.id=c.parent AND b.active=1)) visible FROM categories c WHERE c.icon=?`,key)
 assert(p&&(p.visible||p.owner===u?.id||canReview(u,p.module))||pendingEdit&&(pendingEdit.owner===u?.id||canReview(u,pendingEdit.module))||icon&&(icon.visible||u?.can('manage')),404)
 const file=await one(e,'SELECT content_type FROM media WHERE id=?',key)
 assert(file&&(!variant||file.content_type==='image/jpeg'),404)
 const objectKey=key+(variant?'/small':'')
 let options,status=200,contentRange
 const requested=req.headers.get('range')
 if(requested&&file.content_type.startsWith('video/')){
  const metadata=await e.MEDIA.head(objectKey)
  assert(metadata,404)
  const match=requested.match(/^bytes=(\d*)-(\d*)$/)
  let start,end
  if(match&&match[1]){
   start=Number(match[1]);end=match[2]?Number(match[2]):metadata.size-1
  }else if(match&&match[2]){
   const suffix=Number(match[2]);start=Math.max(0,metadata.size-suffix);end=metadata.size-1
  }else return new Response(null,{status:416,headers:{'Content-Range':`bytes */${metadata.size}`}})
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=metadata.size||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${metadata.size}`}})
  end=Math.min(end,metadata.size-1)
  options={range:{offset:start,length:end-start+1}}
  status=206
  contentRange=`bytes ${start}-${end}/${metadata.size}`
 }
 const obj=await e.MEDIA.get(objectKey,options)
 assert(obj,404)
 const headers={'Content-Type':file.content_type,'X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}
 if(file.content_type.startsWith('video/'))headers['Accept-Ranges']='bytes'
 if(contentRange){headers['Content-Range']=contentRange;headers['Content-Length']=String(options.range.length)}
 return new Response(obj.body,{status,headers})
}
async function cleanup(e){
 const stale=await rows(e,`SELECT id FROM media WHERE created<unixepoch()-86400 AND NOT EXISTS(SELECT 1 FROM posts p WHERE EXISTS(SELECT 1 FROM json_each(p.details,'$.images') j WHERE j.value=media.id) OR EXISTS(SELECT 1 FROM json_each(p.details,'$.videos') j WHERE j.value=media.id)) AND NOT EXISTS(SELECT 1 FROM post_edits pe WHERE pe.status IN ('pending','review','changes') AND (EXISTS(SELECT 1 FROM json_each(pe.details,'$.images') j WHERE j.value=media.id) OR EXISTS(SELECT 1 FROM json_each(pe.details,'$.videos') j WHERE j.value=media.id))) AND NOT EXISTS(SELECT 1 FROM categories WHERE icon=media.id) LIMIT 50`)
 for(const {id} of stale){
  await e.MEDIA.delete([id,id+'/small'])
  await run(e,'DELETE FROM media WHERE id=?',id)
 }
}
async function maintenance(e){
 await e.DB.batch(['DELETE FROM sessions WHERE expires<=unixepoch()','DELETE FROM otp WHERE expires<=unixepoch()','DELETE FROM email_otp WHERE expires<=unixepoch()','DELETE FROM budget WHERE expires<=unixepoch()',`INSERT OR IGNORE INTO notices(uid,post,message) SELECT owner,id,'Expiring soon / मुदत लवकरच संपेल '||ends FROM posts WHERE status='published' AND ends BETWEEN unixepoch() AND unixepoch()+86400`,`UPDATE posts SET version=version+1,status='expired',reason='Automatic expiry',actor=owner,updated=unixepoch() WHERE id IN (SELECT id FROM posts WHERE status='published' AND ends<=unixepoch() LIMIT 100)`].map(sql=>e.DB.prepare(sql)))
 if(e.MAINTENANCE)await e.MAINTENANCE.send({task:'cleanup'})
 else await cleanup(e)
}

export { upload,media,maintenance,cleanup }
