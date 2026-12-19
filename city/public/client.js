const query=document.querySelector('input[list="ideas"]')
let timer,controller
query?.addEventListener('input',()=>{
 clearTimeout(timer)
 controller?.abort()
 const value=query.value.trim(),target=document.querySelector('#ideas')
 target.replaceChildren()
 if(value.length<2)return
 timer=setTimeout(async()=>{
  controller=new AbortController()
  try{
   const response=await fetch('/'+document.documentElement.lang+'/suggest?q='+encodeURIComponent(value),{signal:controller.signal})
   if(response.ok)for(const item of await response.json())target.append(new Option(item.category,item.title))
  }catch{}
 },240)
})
document.addEventListener('submit',event=>{
 if(event.target.method==='post')event.target.setAttribute('aria-busy','true')
})
if(query&&matchMedia('(max-width: 620px)').matches)query.placeholder=document.documentElement.lang==='mr'?'शोधा…':'Search locally…'
for(const images of document.querySelectorAll('input[name="images"]'))images.addEventListener('change',async()=>{
 const form=images.form,buttons=form.querySelectorAll('button')
 const mr=document.documentElement.lang==='mr'
 images.setCustomValidity('')
 buttons.forEach(b=>b.disabled=true)
 try{
  const files=new DataTransfer()
  if(images.files.length>(images.multiple?6:1))throw Error()
  for(const file of images.files){
   if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>10000000)throw Error()
   const bitmap=await createImageBitmap(file)
   const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
   bitmap.close()
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.8))
   if(!blob||blob.size>1048576)throw Error()
   files.items.add(new File([blob],'photo.jpg',{type:'image/jpeg'}))
  }
  images.files=files.files
 }catch{images.setCustomValidity(mr?'६ पर्यंत लहान फोटो निवडा.':'Choose up to 6 smaller JPEG, WebP or PNG images.');images.reportValidity()}
 finally{buttons.forEach(b=>b.disabled=false)}
})
