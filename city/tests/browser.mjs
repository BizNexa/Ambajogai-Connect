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
 console.log=(k,v)=>{if(k==='Local OTP')codes.push(v);else original(k,v)}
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
  async function signIn(phone){
   const page=await browser.newPage({baseURL})
   page.setDefaultTimeout(6000)
   await page.goto('/en/login')
   await page.locator('[name=phone]').fill(phone)
   await page.getByRole('button',{name:'Send OTP'}).click()
   await page.locator('[name=code]').waitFor()
   await page.locator('[name=code]').fill(codes.shift())
   await page.getByRole('button',{name:'Verify'}).click()
   await page.waitForURL('**/en/account')
   return page
  }
  const visitor=await browser.newPage({baseURL})
  for(const width of [320,390,768,1200,1440]){
   await visitor.setViewportSize({width,height:900})
   for(const url of ['/en','/mr','/en/login',...Object.keys(modules).map(k=>'/mr/'+k)]){
    const response=await visitor.goto(url)
    equal(response.status(),200,url)
    equal(await visitor.locator('html').getAttribute('lang'),url.startsWith('/mr')?'mr':'en')
    ok(await visitor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url+' overflow at '+width)
   }
   if(process.env.SCREENSHOTS){
    await visitor.goto('/en')
    await visitor.screenshot({path:`.wrangler/home-${width}.png`})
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
  const owner=await signIn('9999999991'),reviewer=await signIn('9999999992')
  env.sqlite.exec("INSERT INTO members SELECT id,'super' FROM users WHERE phone='9999999992'")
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
  await visitor.goto('/en')
  await visitor.locator('input[name=q]').fill('bicycle')
  await visitor.locator('input[name=q]').press('Enter')
  await visitor.getByText('Local bicycle',{exact:true}).first().click()
  await visitor.getByText('Recently serviced',{exact:true}).waitFor()
  await visitor.locator('.mobile-detail-bar').waitFor()
  await visitor.locator('header .menu-toggle-desktop').click()
  await visitor.locator('#site-drawer').getByRole('link',{name:'मराठी',exact:true}).click()
  await visitor.getByRole('heading',{name:'स्थानिक सायकल',exact:true}).waitFor()
  await visitor.locator('[data-theme-toggle]').click()
  equal(await visitor.locator('html').getAttribute('data-theme'),'light')
  await visitor.locator('[data-theme-toggle]').click()
  equal(await visitor.locator('html').getAttribute('data-theme'),null)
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
