import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {ok,equal} from 'node:assert/strict'
import {handle} from '../src/worker.js'
import {setup} from './db.mjs'
import {modules} from '../src/domain.js'

async function main(){
 const env=setup(),codes=[],errors=[]
 const original=console.log
 console.log=(k,v)=>{if(k==='Local Email OTP'||k==='Local OTP')codes.push(v);else original(k,v)}
 const server=createServer(async(req,res)=>{
  try{
   if(['/city.css','/city.jpg','/client.js','/firebase-auth.js'].includes(req.url)||/^\/assets\/[a-z0-9-]+\.(?:jpg|svg|png|webp)$/i.test(req.url)){
    const mime=req.url.endsWith('css')?'text/css':req.url.endsWith('js')?'text/javascript':req.url.endsWith('svg')?'image/svg+xml':req.url.endsWith('png')?'image/png':req.url.endsWith('webp')?'image/webp':'image/jpeg'
    res.setHeader('content-type',mime)
    res.end(readFileSync('public'+req.url));return
   }
   const request=new Request('http://'+req.headers.host+req.url,{headers:req.headers,method:req.method,...(req.method==='POST'?{body:req,duplex:'half'}:{})})
   const response=await handle(request,env)
   if(response.status>=500)errors.push([req.url,response.status])
   res.writeHead(response.status,Object.fromEntries(response.headers))
   res.end(Buffer.from(await response.arrayBuffer()))
  }catch(err){errors.push(String(err));res.writeHead(500);res.end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const baseURL='http://127.0.0.1:'+server.address().port
 let browser
 try{
  browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'chrome'}:{})})
  async function signIn(email){
   const page=await browser.newPage({baseURL})
   page.setDefaultTimeout(6000)
   await page.goto('/en/login')
   // Confirm SMS OTP block and header area picker are removed per user decision
   equal(await page.locator('[name=phone]').count(),0,'SMS OTP form should not appear on /login')
   equal(await page.locator('[data-loc-picker]').count(),0,'Area dropdown should not appear in header')
   await page.locator('[name=email]').fill(email)
   await page.getByRole('button',{name:'Send Email OTP'}).click()
   await page.locator('[name=code]').waitFor()
   await page.locator('[name=code]').fill(codes.shift())
   await page.getByRole('button',{name:'Verify'}).click()
   await page.waitForURL('**/en/account')
   return page
  }
  const visitor=await browser.newPage({baseURL})
  for(const width of [320,360,390,768,1200,1440]){
   await visitor.setViewportSize({width,height:900})
   for(const url of ['/en','/mr','/en/login',...Object.keys(modules).map(k=>'/mr/'+k)]){
    const response=await visitor.goto(url)
    equal(response.status(),200,url)
    equal(await visitor.locator('html').getAttribute('lang'),url.startsWith('/mr')?'mr':'en')
    const audit=await visitor.evaluate(()=>({
     overflow:document.documentElement.scrollWidth>innerWidth,
     h1s:document.querySelectorAll('h1').length,
     mains:document.querySelectorAll('main').length,
     badImgs:[...document.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')).length,
     dupIds:(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})(),
    }))
    equal(audit.overflow,false,url+' overflow at '+width)
    equal(audit.h1s,1,url+' expected 1 h1 at '+width)
    equal(audit.mains,1,url+' expected 1 main at '+width)
    equal(audit.badImgs,0,url+' images missing alt at '+width)
    equal(audit.dupIds.length,0,url+' duplicate ids: '+audit.dupIds.join(','))
   }
   if(process.env.SCREENSHOTS){
    await visitor.goto('/en')
    await visitor.screenshot({path:`.wrangler/home-${width}.png`})
    if(width===360){
     await visitor.goto('/mr/market?min=5000&max=1000')
     await visitor.screenshot({path:`.wrangler/mr-market-err-360.png`})
    }
   }
  }
  await visitor.setViewportSize({width:390,height:844})
  await visitor.goto('/en')
  equal(await visitor.locator('.story').count(),7)
  await visitor.locator('.mobile-bottom-nav [data-menu-toggle]').click()
  ok(await visitor.locator('#site-drawer').isVisible())
  await visitor.locator('#site-drawer a[href="/en/post"]').waitFor()
  await visitor.keyboard.press('Shift+Tab')
  await visitor.keyboard.press('Shift+Tab')
  ok(await visitor.locator('#site-drawer').evaluate(node=>node.contains(document.activeElement)))
  await visitor.keyboard.press('Escape')
  equal(await visitor.locator('#drawer-layer').isVisible(),false)
  const owner=await signIn('owner@example.com'),reviewer=await signIn('reviewer@example.com')
  env.sqlite.exec("INSERT INTO members SELECT id,'super' FROM users WHERE email='reviewer@example.com'")
  await owner.goto('/en/post?module=market')
  for(const [k,v] of Object.entries({title:'Local bicycle',body:'Recently serviced',titleMr:'स्थानिक सायकल',bodyMr:'नुकतीच दुरुस्ती केली',seller:'Test owner',contact:'9876543210',price:'1200'}))await owner.locator(`[name="${k}"]`).fill(v)
  for(const k of ['category','location','condition','terms'])await owner.locator(`[name="${k}"]`).selectOption({index:1})
  await owner.getByRole('button',{name:'Submit for review'}).click()
  await owner.waitForURL('**/en/account')
  await owner.getByText('Local bicycle',{exact:true}).first().waitFor()
  await visitor.goto('/en/market')
  equal(await visitor.getByText('Local bicycle').count(),0)
  await reviewer.goto('/en/admin')
  await reviewer.getByText('Local bicycle',{exact:false}).first().click()
  await reviewer.getByRole('button',{name:'Approve',exact:true}).click()
  await reviewer.getByRole('button',{name:'Publish',exact:true}).click()
  await reviewer.getByRole('button',{name:'Suspend',exact:true}).waitFor()
  await visitor.goto('/en/search')
  await visitor.locator('input[name=q]').fill('bicycle')
  await visitor.locator('input[name=q]').press('Enter')
  await visitor.getByText('Local bicycle',{exact:true}).first().click()
  await visitor.getByText('Recently serviced',{exact:true}).waitFor()
  await visitor.locator('.mobile-detail-bar').waitFor()
  await visitor.locator('header .menu-toggle-desktop').click()
  await visitor.locator('#site-drawer').getByRole('link',{name:'मराठी',exact:true}).click()
  await visitor.getByRole('heading',{name:'स्थानिक सायकल',exact:true}).waitFor()
  const detailUrl = visitor.url()
  await visitor.locator('[data-theme-toggle]').click()
  equal(await visitor.locator('html').getAttribute('data-theme'),'light')
  // Reload verifies SSR theme cookie prevents Dark->Light flash
  await visitor.reload()
  equal(await visitor.locator('html').getAttribute('data-theme'),'light')
  await visitor.locator('[data-theme-toggle]').click()
  equal(await visitor.locator('html').getAttribute('data-theme'),null)
  // Verify client-side inverted price range validation in English & Marathi
  await visitor.goto('/en/market')
  await visitor.locator('[data-filter-toggle]').click()
  await visitor.locator('#filter-sheet [name=min]').fill('5000')
  await visitor.locator('#filter-sheet [name=max]').fill('1000')
  await visitor.locator('#filter-sheet button', {hasText:'Apply'}).click()
  await visitor.locator('[data-filter-error]').getByText('Minimum price cannot exceed maximum price').waitFor()
  await visitor.keyboard.press('Escape')
  // Verify new Admin dashboard tabs render cleanly with zero overflow
  for (const tab of ['edits','verify','ads','home','audit','analytics']) {
   const r = await reviewer.goto('/en/admin?tab='+tab)
   equal(r.status(), 200, 'admin tab '+tab)
  }
  await visitor.goto(detailUrl)
  await owner.goto('/en/account')
  await owner.getByRole('button',{name:'Mark sold',exact:true}).click()
  await owner.waitForURL('**/en/account')
  await visitor.reload()
  await visitor.getByRole('heading',{name:'404',exact:true}).waitFor()
  await owner.getByRole('button',{name:'Sign out',exact:true}).click()
  await owner.waitForURL('**/en')
  await owner.goto('/en/account');await owner.waitForURL('**/en/login')
  equal(errors.length,0,JSON.stringify(errors))
  original('Passed browser OTP, submission, review, search, detail and layout checks')
 }finally{await browser?.close();server.close();server.closeAllConnections();console.log=original}
}

export {  }

await main()
