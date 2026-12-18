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
