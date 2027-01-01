const { test, expect } = require('@playwright/test')
const path = require('node:path')
const { existsSync, readFileSync } = require('node:fs')
const { pathToFileURL, fileURLToPath } = require('node:url')
const {projects,websites} = require('../_src/content.cjs')
const root = path.resolve(__dirname,'..')
const base = new URL(process.env.PORTFOLIO_URL || pathToFileURL(path.join(root,'index.html')))
const url = file => new URL(file,base).href
const local=['localhost','127.0.0.1','[::1]'].includes(base.hostname)
const routes = ['index','about','services','projects','process','faq','contact',...projects.map(p=>'work/'+p.slug)]
test.use({launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}})
test('All pages have valid local links and no visible résumé links',()=>{
 expect(projects).toHaveLength(16)
 expect(new Set(projects.map(p=>p.slug)).size).toBe(projects.length)
 expect(websites).toHaveLength(7)
 for(const name of routes){
   const file = path.join(root,name+'.html')
   const html = readFileSync(file,'utf8')
   expect(html).not.toMatch(/clients\.html|hyperlist|2022|17 projects|\.pdf|download cv|résumé/i)
   for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
     const target=new URL(ref,pathToFileURL(file))
     if(target.protocol!=='file:')continue
     expect(existsSync(fileURLToPath(target)),name+' -> '+ref).toBeTruthy()
     if(target.hash)expect(readFileSync(fileURLToPath(target),'utf8')).toContain('id="'+target.hash.slice(1)+'"')
   }
 }
 expect(readFileSync(path.join(root,'Syed-Usman-Shah-CV.pdf')).subarray(0,5).toString()).toBe('%PDF-')
})
for(const width of [320,390,768,1024,1440]){
 test('Pages render without overflow or broken images at '+width, async({page})=>{
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.setViewportSize({width,height:870})
   for(const route of routes){
     await page.goto(url(route+'.html'))
     await expect(page.locator('h1')).toHaveCount(1)
     const check=await page.evaluate(async()=>{
       await document.fonts.ready
       const images=Array.from(document.images)
       for(const img of images)img.loading='eager'
       await Promise.all(images.map(img=>img.decode().catch(()=>{})))
       return {broken:images.filter(i=>!i.naturalWidth).map(i=>i.src),overflow:document.documentElement.scrollWidth-innerWidth}
     })
     expect(check,route).toEqual({broken:[],overflow:0})
   }
   expect(errors).toEqual([])
 })
}
test('Legacy project and section links still work',async({page})=>{
 for(const p of projects){
   await page.goto(url('index.html#'+p.slug),{waitUntil:'commit'})
   await expect(page).toHaveURL(url('work/'+p.slug+'.html'))
   await expect(page.locator('h1')).toContainText(p.title)
 }
 for(const section of ['projects','toolkit','about','contact']){
   await page.goto(url('index.html#'+section),{waitUntil:'commit'})
   await expect(page).toHaveURL(url(section==='toolkit'?'about.html#toolkit':section+'.html'))
 }
})
test('Filters, theme and mobile menu',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto(url('index.html'))
 await page.locator('.theme').click()
 await expect(page.locator('html')).toHaveAttribute('data-mode','light')
 await page.locator('.menu').click()
 await expect(page.locator('nav')).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(page.locator('nav')).toBeHidden()
 await page.locator('.menu').click()
 await page.locator('nav a[href="projects.html"]').click()
 await expect(page.locator('html')).toHaveAttribute('data-mode','light')
 for(const type of ['Websites','Shopify','WordPress','E-commerce','Web','Mobile','Desktop','APIs','All']){
   await page.locator('[data-filter="'+type+'"]').click()
   const count=projects.filter(p=>type==='All'||p.types.includes(type)).length
   await expect(page.locator('.cards article:visible')).toHaveCount(count)
   await expect(page.locator('.filters [role="status"]')).toHaveText(count+' project'+(count===1?'':'s'))
 }
 await page.goBack()
 await expect(page.locator('[data-filter="APIs"]')).toHaveAttribute('aria-pressed','true')
 await page.goForward()
 await expect(page.locator('[data-filter="All"]')).toHaveAttribute('aria-pressed','true')
})
test.describe('Mobile project filters',()=>{
 test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 test('The first tap works while the shared script is still loading',async({page})=>{
   let resume
   const paused=new Promise(resolve=>{resume=resolve})
   await page.route('**/portfolio.js*',async route=>{
     await paused
     await route.continue()
   })
   const button=page.locator('[data-filter="Websites"]')
   const cards=page.locator('.cards article:visible')
   try{
     await page.goto(url('projects.html'),{waitUntil:'commit'})
     await button.tap()
     expect(await page.evaluate(()=>document.readyState)).not.toBe('complete')
     await expect(button).toHaveAttribute('aria-pressed','true')
     await expect(page).toHaveURL(url('projects.html#websites'))
     await expect(cards).toHaveCount(websites.length)
     await expect(page.locator('.filters [role="status"]')).toHaveText(websites.length+' projects')
   }finally{
     resume()
   }
   await page.waitForLoadState('load')
   await expect(button).toHaveAttribute('aria-pressed','true')
   await expect(cards).toHaveCount(websites.length)
 })
})
test('Website and platform filters open directly',async({page})=>{
 await page.goto(url('projects.html#websites'))
 await expect(page.locator('.cards article:visible')).toHaveCount(7)
 for(const [filter,count] of [['shopify',2],['wordpress',4],['e-commerce',7]]){
   await page.goto(url('projects.html#'+filter))
   await expect(page.locator('.cards article:visible')).toHaveCount(count)
 }
})
test('All seven websites have real desktop and mobile views',async({page})=>{
 for(const p of websites){
   await page.setViewportSize({width:390,height:844})
   await page.goto(url('work/'+p.slug+'.html'))
   await expect(page.locator('.casehead .project-actions a')).toHaveAttribute('href',p.url)
   await expect(page.locator('.views a')).toHaveCount(p.shots.length===4?3:2)
   const shot=page.locator('.enlarge img')
   await shot.evaluate(img=>img.decode())
   expect(await shot.evaluate(img=>img.naturalWidth>img.naturalHeight)).toBeTruthy()
   await page.locator('.views a').nth(1).click()
   await shot.evaluate(img=>img.decode())
   expect(await shot.evaluate(img=>img.naturalHeight>img.naturalWidth*1.7&&img.clientHeight<innerHeight)).toBeTruthy()
   await expect(page.locator('.shot-caption')).toHaveText(p.shots[1])
 }
})
for(const p of projects){
 test(p.title+' gallery, keyboard navigation and focus restoration',async({page})=>{
   await page.goto(url('work/'+p.slug+'.html'))
   const count=await page.locator('.views a').count()
   expect(count).toBeGreaterThanOrEqual(2)
   const urls=await page.locator('.views a').evaluateAll(tabs=>tabs.map(tab=>tab.href))
   expect(new Set(urls).size).toEqual(count)
   for(let n=0;n<count;n++){
     await page.locator('.views a').nth(n).click()
     const file='assets/screens/'+p.slug+(n?'-'+(n+1):'')+'.webp'
     await expect(page.locator('.enlarge img')).toHaveJSProperty('src',url(file))
     await page.locator('.enlarge').click()
     await expect(page.locator('dialog')).toBeVisible()
     await expect(page.locator('dialog img')).toHaveJSProperty('src',url(file))
     await page.locator('dialog img').evaluate(el=>el.decode())
     await page.keyboard.press('ArrowRight')
     await expect(page.locator('dialog img')).toHaveJSProperty('src',urls[(n+1)%count])
     await page.getByRole('button',{name:'Previous screenshot'}).click()
     await expect(page.locator('dialog img')).toHaveJSProperty('src',urls[n])
     await page.keyboard.press('Escape')
     await expect(page.locator('.enlarge')).toBeFocused()
   }
 })
}
test('Copper trails fade completely at rest and keep the system pointer',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.setViewportSize({width:1024,height:750})
 // Sample the animation at known times even when parallel tests load the GPU.
 const start=Date.UTC(2026,0,1)
 await page.clock.install({time:new Date(start)})
 await page.clock.pauseAt(new Date(start+60000))
 await page.goto(url('index.html'))
 const layer=page.locator('canvas.silk-trail')
 const lit=(x,y,w,h)=>layer.evaluate((canvas,box)=>{
   const pixels=canvas.getContext('2d').getImageData(...box).data
   return pixels.some((v,i)=>i%4===3 && v>10)
 },[x,y,w,h])
 await page.mouse.move(100,130)
 await expect(layer).toBeVisible()
 await expect(layer).toHaveCSS('pointer-events','none')
 await page.mouse.move(270,130,{steps:6})
 await page.clock.runFor(48)
 expect(await lit(108,93,135,75)).toBe(true)
 await expect(page.locator('body')).toHaveCSS('cursor','auto')
 await expect(page.locator('.copper-cursor')).toHaveCount(0)
 await page.clock.runFor(400)
 expect(await lit(0,0,1024,750)).toBe(false)
 await page.setViewportSize({width:960,height:650})
 await page.clock.runFor(32)
 await expect(layer).toHaveJSProperty('width',960)
 await expect(layer).toHaveJSProperty('height',650)
})
test('Links, zoom and form fields keep their native cursors with trails enabled',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html'))
 const layer=page.locator('canvas.silk-trail')
 await page.locator('.theme').hover()
 await expect(page.locator('.theme')).toHaveCSS('cursor','pointer')
 await page.locator('.theme').click()
 await expect(page.locator('html')).toHaveAttribute('data-mode','light')
 const thumbnail=page.locator('#tool-angular .tool-shot').first()
 await thumbnail.hover()
 await expect(thumbnail).toHaveCSS('cursor','pointer')
 await thumbnail.click()
 await expect(page).toHaveURL(url('work/hyperspin.html'))
 await page.locator('.enlarge').hover()
 await expect(page.locator('.enlarge')).toHaveCSS('cursor','zoom-in')
 await page.locator('.enlarge').click()
 await expect(page.locator('dialog img')).toHaveCSS('cursor','zoom-in')
 await page.keyboard.press('Escape')
 await page.goto(url('contact.html'))
 await page.locator('.address').hover()
 await expect(layer).toBeVisible()
 const field=page.locator('input[name=name]')
 await field.hover()
 await expect(field).toHaveCSS('cursor','text')
 await expect.poll(()=>layer.evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean))).toBe(false)
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(layer).toHaveCount(0)
 await expect(page.locator('.theme')).toHaveCSS('cursor','pointer')
 await page.emulateMedia({reducedMotion:'no-preference',forcedColors:'active'})
 await expect(layer).toHaveCount(0)
})
test('Touch devices keep native links without a mouse overlay',async({browser})=>{
 const mobile=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
 try{
   await mobile.goto(url('index.html'))
   await mobile.locator('.menu').tap()
   await expect(mobile.locator('#nav')).toBeVisible()
   await expect(mobile.locator('.silk-trail, .copper-cursor')).toHaveCount(0)
 }finally{await mobile.close()}
})
test('Intro and reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html'))
 await expect(page.locator('.hero .backdrop img')).toHaveCSS('animation-name','illuminate')
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(page.locator('.hero .backdrop img')).toHaveCSS('animation-name','none')
 await expect(page.locator('.pick').first()).toHaveCSS('opacity','1')
 await expect(page.locator('[data-reveal]')).toHaveCount(0)
})
for(const width of [390,1280])test('Scroll reveals follow each visible row and replay at '+width,async({page})=>{
 await page.setViewportSize({width,height:820})
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html'))
 await page.evaluate(()=>document.fonts.ready)
 const bringIn=loc=>loc.evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-innerHeight*.62,behavior:'instant'}))
 const title=page.locator('#introduction .section-title')
 const picks=page.locator('.pick')
 const first=picks.first()
 await expect(first).toHaveAttribute('data-reveal','waiting')
 await bringIn(title)
 await expect(title).toHaveAttribute('data-reveal','in')
 await expect(title.locator('h2')).toHaveCSS('animation-name','line-reveal')
 await bringIn(first)
 await expect(first).toHaveAttribute('data-reveal','in')
 const delays=await picks.evaluateAll(els=>els.map(el=>el.style.getPropertyValue('--lag')))
 expect(delays[0]).toBe('0ms')
 if(width>960)expect(delays.slice(0,3)).toEqual(['0ms','105ms','210ms'])
 else {
   await bringIn(picks.nth(1))
   await expect(picks.nth(1)).toHaveCSS('animation-delay','0s')
 }
 await expect(first).toHaveCSS('opacity','1')
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await expect(first).toHaveAttribute('data-reveal','waiting')
 await bringIn(first)
 await expect(first).toHaveAttribute('data-reveal','in')
 expect(await first.locator('.pick-image').evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('scan')
 const contact=page.locator('.ways .btn')
 await contact.focus()
 await expect(contact).toBeFocused()
 await expect(contact).toHaveCSS('opacity','1')
 await expect(contact).toHaveCSS('animation-name','none')
})
test('All below-fold content stays readable without an observer',async({page})=>{
 await page.addInitScript(()=>{delete window.IntersectionObserver})
 await page.goto(url('index.html'))
 await expect(page.locator('[data-reveal]')).toHaveCount(0)
 await expect(page.locator('.pick').last()).toHaveCSS('opacity','1')
 await expect(page.locator('.ways .btn')).toHaveCSS('opacity','1')
})
test('WhatsApp links show the contact number and open the same chat on mobile and desktop',async({page,context})=>{
 const chat='https://wa.me/923167403642'
 await context.route('https://wa.me/**',route=>route.fulfill({status:200,body:'WhatsApp link test'}))
 await page.emulateMedia({reducedMotion:'reduce'})
 for(const width of [320,1366]){
   await page.setViewportSize({width,height:840})
   for(const file of ['index.html','contact.html','work/hyperhq.html']){
     await page.goto(url(file))
     const links=page.locator('a.whatsapp')
     await expect(links).toHaveCount(file.startsWith('work/')?1:2)
     await expect(page.locator('footer .whatsapp')).toHaveCount(1)
     for(const item of await links.all()){
       await expect(item).toBeVisible()
       await expect(item).toContainText('+92 316 7403642')
       await expect(item).toHaveAttribute('href',chat)
       expect(await item.evaluate(a=>a.scrollWidth<=a.clientWidth+1)).toBeTruthy()
     }
     if(file==='contact.html'){
       const popup=page.waitForEvent('popup')
       await page.locator('.channels .whatsapp').click()
       const tab=await popup
       await expect(tab).toHaveURL(chat)
       await tab.close()
     }
   }
 }
})
test('FAQ and contact options',async({page})=>{
 await page.goto(url('faq.html'))
 await page.locator('summary').nth(2).click()
 await expect(page.locator('details[open]')).toHaveCount(1)
 await expect(page.locator('details').nth(2).locator('p')).toBeVisible()
 await page.locator('.actions a').click()
 await expect(page).toHaveURL(url('contact.html'))
 await expect(page.locator('.address')).toHaveAttribute('href','mailto:scar3578@gmail.com')
 await expect(page.locator('form')).toHaveAttribute('action',local?/^\/api\/inquiries$/:/^https:\/\/(formsubmit\.co\/ajax\/[^/]+|[^/]+\/api\/inquiries)$/)
 await expect(page.locator('form button')).toHaveText('Send inquiry')
 await expect(page.locator('input:invalid')).toHaveCount(2)
 await expect(page.locator('textarea:invalid')).toHaveCount(1)
 await page.locator('#copy').click()
 await expect(page.locator('#copy span')).toHaveText(/Email copied|Email selected/)
})
test('Brief submission preserves unsent text and resets after receipt',async({page})=>{
 test.skip(!local,'Only the local preview posts to the local inbox')
 let count=0
 await page.route('**/api/inquiries',route=>{
   expect(route.request().postDataJSON()).toEqual({name:'Test',email:'test@example.com',message:'A sample store',type:'Shopify stores'})
   count++
   return route.fulfill({status:count===1?500:201,json:{ok:count===2}})
 })
 await page.goto(url('contact.html?service=shop'))
 await page.locator('[name=name]').fill('Test')
 await page.locator('[name=email]').fill('test@example.com')
 await page.locator('textarea').fill('A sample store')
 const submit=page.locator('form button')
 await submit.click()
 await expect(page.locator('.form-note')).toHaveAttribute('data-state','error')
 await expect(page.locator('textarea')).toHaveValue('A sample store')
 await submit.click()
 await expect(page.locator('.form-note')).toHaveAttribute('data-state','success')
 await expect(page.locator('textarea')).toHaveValue('')
 expect(count).toBe(2)
})
test('Public contact form stays on the page, preserves failures and sends once',async({page})=>{
 const origin='https://portfolio.test/'
 const target='https://formsubmit.co/ajax/scar3578@gmail.com'
 const payloads=[]
 // Serve the built page with a test origin. No requests reach the external service.
 await page.route('**/*',async route=>{
   const req=route.request()
   if(req.url()===target&&req.method()==='POST'){
     payloads.push(req.postDataJSON())
     const response=[
       {success:'false',message:'This form needs Activation.'},
       {success:'true',message:'Please confirm your email'},
       {success:'true',message:'The form was submitted successfully.'}
     ][payloads.length-1]
     return route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*'},json:response})
   }
   if(req.url().startsWith(origin)&&req.method()==='GET')
     return route.fulfill({path:path.join(root,new URL(req.url()).pathname)})
   return route.abort()
 })
 const contact=origin+'contact.html?service=wordpress'
 await page.goto(contact)
 test.skip(await page.locator('form').getAttribute('action')!==target,'Custom endpoint build')
 const note=page.locator('.form-note')
 const send=page.getByRole('button',{name:'Send inquiry'})
 const message=page.locator('textarea')
 await expect(note).toContainText('FormSubmit')
 await page.locator('[name=name]').fill('  Visitor  ')
 await page.locator('[name=email]').fill('test@example.com')
 await message.fill('    ')
 await send.click()
 await expect(note).toContainText('description')
 expect(payloads).toHaveLength(0)
 await message.fill('Please build a WordPress website.')
 for(let i=1;i<=3;i++){
   await send.click()
   await expect(note).toHaveAttribute('data-state',i===3?'success':'error')
   await expect(message).toHaveValue(i===3?'':'Please build a WordPress website.')
   await expect(send).toBeEnabled()
   await expect(page).toHaveURL(contact)
   expect(payloads).toHaveLength(i)
 }
 expect(payloads[2]).toEqual({name:'Visitor',email:'test@example.com',type:'WordPress websites',
   message:'Please build a WordPress website.',_subject:'Portfolio inquiry | WordPress websites',_template:'table',_honey:''})
 await expect(page.locator('select')).toHaveValue('WordPress websites')
})
test('Homepage order and demo dialogs',async({page})=>{
 await page.goto(url('index.html'))
 const order=await page.locator('main > *, footer').evaluateAll(items=>items.map(item=>item.id||[...item.classList].at(-1)||item.localName))
 expect(order).toEqual(['hero','work','introduction','offer','tools','process','home-faq','reach','footer'])
 await expect(page.locator('.hero .buttons a').first()).toHaveAttribute('href','#work')
 await expect(page.locator('.process li')).toHaveCount(4)
 await expect(page.locator('.pick')).toHaveCount(6)
 await expect(page.locator('#clients,.brand-wall,.stories,.client-list')).toHaveCount(0)
 await expect(page.locator('.figures strong')).toHaveText(['6+','16'])
 await expect(page.locator('.figures')).toContainText('years of experience')
 await expect(page.locator('#nav a')).toHaveCount(7)
 for(const slug of ['hyperspin','hyperhq','hypertheme']){
   await page.goto(url('work/'+slug+'.html'))
   const link=page.locator('.watch')
   await link.click()
   await expect(page.locator('.reel video')).toBeVisible()
   await expect(page.locator('.reel p')).not.toBeEmpty()
   await page.keyboard.press('Escape')
   await expect(page.locator('.reel')).toHaveCount(0)
   await expect(link).toBeFocused()
 }
})
test('Service rows open the right detail and preselect the project brief', async ({page})=>{

 for(const [platform,section,name,key] of [['angular','angular','Web applications','browser'],['react','react','Web applications','browser'],['shopify','service-4','Shopify stores','shop'],['wordpress','service-5','WordPress websites','wordpress']]){
   await page.goto(url('index.html#offer'))
   await expect(page.locator('.platform')).toHaveCount(4)
   await page.locator('.platform.'+platform+' .btn').click()
   await expect(page).toHaveURL(url('services.html#'+section))
   const item=page.locator('#'+section)
   await expect(item).toBeInViewport()
   const examples=websites.filter(p=>p.tags[0].toLowerCase()===platform)
   if(key!=='browser')for(const p of examples)await expect(item.locator('a[href="work/'+p.slug+'.html"]')).toHaveCount(1)
   await item.locator('a[href="contact.html?service='+key+'"]').click()
   await expect(page.locator('select')).toHaveValue(name)
 }
})
for(const width of [390,1024,1440])test('The header navigates between standalone pages at '+width,async({page})=>{
 await page.setViewportSize({width,height:740})
 await page.goto(url('index.html'))
 for(const id of routes.slice(0,7)){
   if(width<=960)await page.locator('.menu').click()
   await page.locator('#nav a[href="'+id+'.html"]').click()
   await expect(page).toHaveURL(url(id+'.html'))
   await expect(page.locator('#nav [aria-current=page]')).toHaveAttribute('href',id+'.html')
   if(width<=960)await expect(page.locator('#nav')).toBeHidden()
 }
 await page.goto(url('work/hyperhq.html'))
 if(width<=960)await page.locator('.menu').click()
 await page.locator('#nav a[href="../index.html"]').click()
 await expect(page).toHaveURL(url('index.html'))
})
test('Header links fit and the mobile keyboard menu closes on leaving',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url('index.html'))
 for(const width of [320,390,740,960,961,1024,1150,1231,1366]){
   await page.setViewportSize({width,height:700})
   const fit=await page.locator('.bar').evaluate(el=>{
     const parts=[...el.children].filter(c=>c.offsetHeight>0).map(c=>c.getBoundingClientRect())
     return parts.every((r,i)=>r.left>=0 && r.right<=innerWidth && (!i||parts[i-1].right<=r.left))
   })
   expect(fit,'Header at '+width).toBeTruthy()
 }
 await page.setViewportSize({width:375,height:420})
 await page.locator('.menu').press('Enter')
 await expect(page.locator('#nav a').first()).toBeFocused()
 await page.locator('#nav a').last().press('Tab')
 await expect(page.locator('#nav')).toBeHidden()
})
test('Each application and storefront has its own project card and a valid next project',async({page})=>{
 await page.goto(url('projects.html'))
 await expect(page.locator('article .card')).toHaveCount(16)
 for(const [idx,p] of projects.entries()){
  expect(readFileSync(path.join(root,'work',p.slug+'.html'),'utf8')).toContain('class="next" href="'+projects[(idx+1)%projects.length].slug+'.html"')
 }
})
test('Covers, labels and gallery counts match for HyperHQ and HyperSpin', async ({page})=>{
 for(const [slug,label,count] of [['hyperhq','Systems & ROMs',3],['hyperspin','System wheel',4]]){
   await page.goto(url('projects.html'))
   const card=page.locator('[data-slug="'+slug+'"]')
   await expect(card.locator('.count')).toHaveText(count+' screens')
   const src=await card.locator('img').evaluate(img=>img.src)
   await card.click()
   await expect(page.locator('.views a')).toHaveCount(count)
   await expect(page.locator('.views [aria-current="true"]')).toHaveText(label)
   await expect(page.locator('.enlarge img')).toHaveJSProperty('src',src)
   if(slug==='hyperspin')await expect(page.locator('.views a').nth(1)).toHaveText('Game wheel')
 }
})
test('Both themes share the terminal artwork and preserve navigation',async ({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url('index.html'))
 const terminal=page.locator('.hero .backdrop img')
 await expect(terminal).toHaveAttribute('src','assets/terminal.webp')
 await expect(terminal).toBeVisible()
 await page.locator('.theme').click()
 await expect(terminal).toBeVisible()
 await page.locator('.buttons [href="#offer"]').click()
 await expect(page.locator('header')).toHaveClass(/pinned/)
 await expect(page.locator('#offer h2')).toBeInViewport()
 await page.goto(url('about.html'))
 await expect(page.locator('.timeline')).toContainText('6+ years of experience')
})

test('Copper S docks on scroll and returns with a reduced motion fallback',async({page})=>{
 await page.setViewportSize({width:1280,height:810})
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html'))
 const seal=page.locator('.copper-seal')
 await expect(seal).toBeVisible()
 await page.locator('.spin-seal').click()
 const first=await seal.boundingBox()
 await page.evaluate(()=>scrollTo({top:380,behavior:'instant'}))
 await expect.poll(async()=>(await seal.boundingBox()).width).toBeLessThan(first.width*.6)
 await page.evaluate(()=>scrollTo({top:960,behavior:'instant'}))
 await expect(seal).toBeHidden()
 await expect(page.locator('header .brand img')).toHaveCSS('opacity','1')
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await expect(seal).toBeVisible()
 await page.locator('.hero a[href="#work"]').click()
 await expect(page.locator('#work h2')).toBeInViewport()
 await expect(seal).toBeHidden()
 await expect(page.locator('header .brand img')).toHaveCSS('opacity','1')
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(page.locator('.sculpture-space img')).toBeVisible()
 await expect(page.locator('.spin-seal')).toBeHidden()
})

test('Copper S remains usable without WebGL',async({page})=>{
 await page.addInitScript(()=>{
   const context=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,...args){
     return type==='webgl'?null:context.call(this,type,...args)
   }
 })
 await page.goto(url('index.html'))
 const image=page.locator('.copper-seal img')
 await expect(image).toBeVisible()
 await page.waitForTimeout(1200)
 const before=await image.evaluate(el=>el.style.transform)
 await page.locator('.spin-seal').click()
 await expect.poll(()=>image.evaluate(el=>el.style.transform)).not.toBe(before)
})

test('Terminal finds real projects from a nested page and returns focus',async({page})=>{
 await page.goto(url('work/fluuz.html'))
 const button=page.locator('.terminal-open')
 await button.focus()
 await page.keyboard.press('Control+k')
 const field=page.getByLabel('Portfolio command')
 await expect(field).toBeFocused()
 const links=page.locator('.term-out a')
 await field.fill('projects Angular')
 await field.press('Enter')
 await expect(links).toHaveCount(projects.filter(p=>p.stack.includes('Angular')).length)
 await expect(links.first()).toHaveJSProperty('href',url('work/hyperspin.html'))
 await field.fill('<img src=x>')
 await field.press('Enter')
 await expect(page.locator('.term-body img')).toHaveCount(0)
 await field.press('ArrowUp')
 await field.press('ArrowUp')
 await expect(field).toHaveValue('projects Angular')
 await page.locator('.term-choices').getByText('contact').click()
 await expect(page.locator('.term-out .whatsapp')).toHaveAttribute('href','https://wa.me/923167403642')
 await page.keyboard.press('Escape')
 await expect(button).toBeFocused()
 await button.click()
 await page.locator('.term-choices').getByText('projects').click()
 await expect(links).toHaveCount(projects.length)
 await links.first().click()
 await expect(page).toHaveURL(url('work/hyperspin.html'))
})

test('Orbit selects only case studies using that technology',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url('index.html#tools'))
 const orbit=page.locator('.orbits')
 for(const button of await orbit.getByRole('button').all()){
   const key=await button.getAttribute('aria-label')
   await button.click()
   await expect(button).toHaveAttribute('aria-pressed','true')
   const wanted=projects.filter(p=>p.stack.includes(key)).map(p=>url('work/'+p.slug+'.html'))
   expect(await page.locator('.tool-group:visible a').evaluateAll(nodes=>nodes.map(a=>a.href))).toEqual(wanted)
   const shown=page.locator('.tool-group:visible')
   await expect(shown.locator('h3')).toHaveText(key)
   await expect(shown.locator('.tool-name span')).toHaveText(wanted.length+(wanted.length===1?' project':' projects'))
   expect(await shown.locator('a').evaluateAll(nodes=>nodes.every(a=>{
     const slug=a.href.split('/').pop().replace('.html','')
     return a.querySelector('img').src.endsWith('/screens/'+slug+'.webp')
   }))).toBeTruthy()
 }
 await page.keyboard.press('ArrowRight')
 await expect(orbit.getByRole('button').first()).toBeFocused()
})

test('Toolkit navigation keeps its position, wraps and opens the selected work',async({page})=>{
 await page.setViewportSize({width:390,height:880})
 await page.goto(url('index.html#tools'))
 const next=page.getByRole('button',{name:'Next technology'})
 const prev=page.getByRole('button',{name:'Previous technology'})
 const name=page.locator('.tool-group:visible h3')
 await prev.click()
 await expect(name).toHaveText('WordPress')
 const rect=await next.boundingBox()
 await next.click()
 await expect(name).toHaveText('Angular')
 await next.click()
 await expect(name).toHaveText('React')
 await expect(page.locator('.orbits.turning')).toHaveCount(0)
 await expect(page.locator('.orbits [aria-pressed=true]')).toHaveAttribute('aria-label','React')
 expect((await next.boundingBox()).y).toBeCloseTo(rect.y,0)
 const shots=page.locator('.tool-group:visible img')
 await expect(shots).toHaveCount(4)
 await shots.evaluateAll(nodes=>Promise.all(nodes.map(el=>el.decode())))
 await page.locator('.tool-group:visible a').first().click()
 await expect(page).toHaveURL(url('work/spark-commerce.html'))
})

test('Toolkit names and controls fit the smallest phone and tablet layouts',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url('index.html#tools'))
 for(const width of [320,390,741,768,1024,1440]){
   await page.setViewportSize({width,height:850})
   const conflicts=await page.locator('#tools').evaluate(section=>{
     const bad=[]
     const controls=section.querySelector('.tool-controls')
     const top=controls.getBoundingClientRect().top-section.getBoundingClientRect().top
     const buttons=section.querySelectorAll('.orbits button')
     for(const button of buttons){
       button.click()
       const logo=button.querySelector('img').getBoundingClientRect()
       for(const other of buttons){
         if(other===button)continue
         const label=other.querySelector('span').getBoundingClientRect()
         if(label.left<0||label.right>innerWidth||(label.left<logo.right&&label.right>logo.left&&label.top<logo.bottom&&label.bottom>logo.top))
           bad.push(other.textContent)
       }
       if(Math.abs(controls.getBoundingClientRect().top-section.getBoundingClientRect().top-top)>1)bad.push('arrow moved')
     }
     return bad
   })
   expect(conflicts,'Toolkit layout at '+width).toEqual([])
 }
})

test('A pointer press during the deck entrance keeps the button under the mouse',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html#work'))
 await page.evaluate(()=>document.fonts.ready)
 const info=page.locator('.deck-info')
 await info.scrollIntoViewIfNeeded()
 // Freeze the entrance just after it starts so timing cannot mask a focus jump.
 await page.addStyleTag({content:'.deck-info[data-reveal=in]{animation-play-state:paused!important;animation-delay:-.04s!important}'})
 await info.evaluate(el=>{
   delete el.dataset.reveal
   void el.offsetWidth
   el.dataset.reveal='in'
 })
 const next=page.getByRole('button',{name:'Next project'})
 await expect(info).not.toHaveCSS('translate','none')
 await next.hover()
 const before=await next.boundingBox()
 await page.mouse.down()
 const during=await next.boundingBox()
 await page.mouse.up()
 expect(Math.abs(during.y-before.y)).toBeLessThan(1)
 await expect(page.locator('.sheet[data-layer="0"]')).toHaveAttribute('data-slug','spark-commerce')
})

test('Deck drag and arrow controls keep the active case study in sync',async({page})=>{
 await page.goto(url('index.html#work'))
 await expect(page.locator('.deck-info')).toHaveCSS('opacity','1')
 const active=page.locator('.sheet[data-layer="0"]')
 await page.locator('.deck-pager button').last().click()
 await expect(active).toHaveAttribute('data-slug','spark-commerce')
 await page.keyboard.press('ArrowLeft')
 await expect(active).toHaveAttribute('data-slug','same-day-trainers')
 await page.waitForTimeout(790)
 const rect=await active.boundingBox()
 await page.mouse.move(rect.x+rect.width*.65,rect.y+rect.height*.54)
 await page.mouse.down()
 await page.mouse.move(rect.x+rect.width*.31,rect.y+rect.height*.54,{steps:8})
 await page.mouse.up()
 await expect(active).toHaveAttribute('data-slug','spark-commerce')
 await expect(page.locator('.deck-copy:visible h3')).toHaveText('Spark Commerce')
 await active.evaluate(card=>Promise.all(card.getAnimations().map(animation=>animation.finished)))
 await active.click()
 await expect(page).toHaveURL(url('work/spark-commerce.html'))
})

test('All seven website comparisons use the paired screenshots and accept keyboard input',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:390,height:844})
 for(const p of websites){
   await page.goto(url('work/'+p.slug+'.html#compare'))
   const slider=page.getByRole('slider')
   await expect(slider).toBeVisible()
   await expect(page.locator('.split>img')).toHaveJSProperty('src',url('assets/screens/'+p.slug+'.webp'))
   await expect(page.locator('.split-phone img')).toHaveJSProperty('src',url('assets/screens/'+p.slug+'-2.webp'))
   await slider.press('ArrowLeft')
   await expect(slider).toHaveAttribute('aria-valuetext','59% desktop, 41% mobile')
   await slider.press('End')
   await expect(slider).toHaveValue('100')
   await page.locator('.views a').nth(1).click()
   await expect(slider).toBeHidden()
   await expect(page.locator('.enlarge.phone-view')).toBeVisible()
   await page.locator('.compare-open').click()
   await expect(slider).toBeVisible()
 }
})
