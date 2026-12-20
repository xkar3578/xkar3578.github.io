const { test, expect } = require('@playwright/test')
const path = require('node:path')
const { existsSync, readFileSync } = require('node:fs')
const { pathToFileURL, fileURLToPath } = require('node:url')
const {projects,websites} = require('../_src/content.cjs')
const root = path.resolve(__dirname,'..')
const base = new URL(process.env.PORTFOLIO_URL || pathToFileURL(path.join(root,'index.html')))
const url = file => new URL(file,base).href
const local=['localhost','127.0.0.1','[::1]'].includes(base.hostname)
const routes = ['index','about','services','projects','process','clients','faq','contact',...projects.map(p=>'work/'+p.slug)]
test.use({launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}})
test('All pages have valid local links and no visible résumé links',()=>{
 expect(projects).toHaveLength(17)
 expect(new Set(projects.map(p=>p.slug)).size).toBe(projects.length)
 expect(websites).toHaveLength(7)
 for(const name of routes){
   const file = path.join(root,name+'.html')
   const html = readFileSync(file,'utf8')
   expect(html).not.toMatch(/\.pdf|download cv|résumé/i)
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
   await expect(page.locator('.cards article:visible')).toHaveCount(projects.filter(p=>type==='All'||p.types.includes(type)).length)
 }
 await page.goBack()
 await expect(page.locator('[data-filter="APIs"]')).toHaveAttribute('aria-pressed','true')
 await page.goForward()
 await expect(page.locator('[data-filter="All"]')).toHaveAttribute('aria-pressed','true')
})
test('Website previews, filters and links stay in sync',async({page})=>{
 await page.goto(url('clients.html#websites'))
 await page.evaluate(()=>document.fonts.ready)
 await expect.poll(()=>page.locator('.sites').evaluate(el=>Math.abs(el.getBoundingClientRect().top-106))).toBeLessThan(45)
 await expect(page.locator('.site-list button')).toHaveCount(4)
 for(const p of websites.slice(0,4)){
   await page.getByRole('button',{name:'Preview '+p.title,exact:true}).click()
   await expect(page.locator('.site-preview:visible')).toHaveAttribute('href','work/'+p.slug+'.html')
   await expect(page.locator('.site-preview:visible img')).toHaveCount(2)
 }
 await page.keyboard.press('ArrowDown')
 await expect(page.locator('.site-preview:visible')).toHaveAttribute('data-slug',websites[0].slug)
 await page.locator('.sites .textlink').click()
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
test('Fireflies trail the mouse, burst on click and fade completely at rest',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.setViewportSize({width:1024,height:750})
 await page.goto(url('index.html'))
 const layer=page.locator('.copper-cursor canvas.fireflies')
 const lit=(x,y,w,h)=>layer.evaluate((canvas,box)=>{
   const pixels=canvas.getContext('2d').getImageData(...box).data
   return pixels.some((v,i)=>i%4===3 && v>10)
 },[x,y,w,h])
 await page.mouse.move(100,130)
 await expect(layer).toBeVisible()
 await page.mouse.move(270,130,{steps:6})
 await expect.poll(()=>lit(108,93,135,75)).toBe(true)
 await expect.poll(()=>lit(0,0,1024,750)).toBe(false)
 await page.mouse.down()
 await expect.poll(()=>lit(214,74,112,112)).toBe(true)
 await page.mouse.up()
 await expect.poll(()=>lit(0,0,1024,750)).toBe(false)
 await page.setViewportSize({width:960,height:650})
 await expect(layer).toHaveJSProperty('width',960)
 await expect(layer).toHaveJSProperty('height',650)
})
test('Fireflies pointer follows the mouse and leaves system controls usable',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url('index.html'))
 const cursor=page.locator('.copper-cursor')
 await page.mouse.move(84,143)
 await expect(cursor).toBeVisible()
 await expect(cursor).toHaveAttribute('data-mode','default')
 await expect(cursor).toHaveCSS('pointer-events','none')
 await expect(page.locator('body')).toHaveCSS('cursor','none')
 await expect(cursor.locator('.tip')).toHaveCSS('transform','matrix(1, 0, 0, 1, 84, 143)')
 await page.locator('.theme').hover()
 await expect(cursor).toHaveAttribute('data-mode','link')
 await page.mouse.down()
 await expect(cursor).toHaveClass(/pressed/)
 await page.mouse.up()
 await expect(cursor).not.toHaveClass(/pressed/)
 await expect(page.locator('html')).toHaveAttribute('data-mode','light')
 await page.locator('.pick-image').first().hover()
 await expect(cursor).toHaveAttribute('data-mode','project')
 await page.locator('.pick-image').first().click()
 await expect(page).toHaveURL(url('work/hyperspin.html'))
 await page.locator('.enlarge').hover()
 await expect(cursor).toHaveAttribute('data-mode','zoom')
 await page.locator('.enlarge').click()
 await expect(cursor).toBeHidden()
 await expect(page.locator('dialog img')).toHaveCSS('cursor','zoom-in')
 await page.keyboard.press('Escape')
 await page.goto(url('contact.html'))
 await page.locator('.address').hover()
 await expect(cursor).toBeVisible()
 await page.locator('input[name=name]').hover()
 await expect(cursor).toBeHidden()
 await expect(page.locator('input[name=name]')).toHaveCSS('cursor','text')
 await page.locator('.theme').hover()
 await page.keyboard.press('Tab')
 await expect(cursor).toBeHidden()
 await page.mouse.move(80,200)
 await expect(cursor).toBeVisible()
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(cursor).toHaveCount(0)
 await expect(page.locator('.theme')).toHaveCSS('cursor','pointer')
 await page.emulateMedia({reducedMotion:'no-preference',forcedColors:'active'})
 await expect(cursor).toHaveCount(0)
})
test('Touch devices keep native links without a mouse overlay',async({browser})=>{
 const mobile=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
 try{
   await mobile.goto(url('index.html'))
   await mobile.locator('.menu').tap()
   await expect(mobile.locator('#nav')).toBeVisible()
   await expect(mobile.locator('.copper-cursor')).toHaveCount(0)
 }finally{await mobile.close()}
})
test('Intro, scroll showcase and reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.setViewportSize({width:1366,height:850})
 await page.goto(url('index.html'))
 await expect(page.locator('.float')).toHaveCSS('animation-name','assemble')
 await page.goto(url('clients.html'))
 await expect(page.locator('.display')).toBeVisible()
 await expect(page.locator('.chapter')).toHaveCount(5)
 for(let i=0;i<5;i++){
   const chapter=page.locator('.chapter').nth(i)
   const slug=(await chapter.getAttribute('id')).slice('featured-'.length)
   await chapter.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await expect(page.locator('.frame.current')).toHaveAttribute('data-slug',slug)
   await expect(chapter.locator('.pitch')).toHaveClass(/shown/)
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(page.locator('.frame').first()).toBeHidden()
 await expect(page.locator('.display')).toBeHidden()
 await expect(page.locator('.still').first()).toBeVisible()
 await expect(page.locator('.pitch').first()).toHaveCSS('opacity','1')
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
 const order=await page.locator('main > *').evaluateAll(items=>items.map(item=>item.id||item.className))
 expect(order.indexOf('work')).toBeLessThan(order.indexOf('offer'))
 await expect(page.locator('.process li')).toHaveCount(4)
 await expect(page.locator('.pick')).toHaveCount(6)
 await expect(page.locator('.brand-wall a')).toHaveCount(7)
 await page.locator('.brand-work .textlink').click()
 await expect(page).toHaveURL(url('clients.html'))
 await expect(page.locator('.watch')).toHaveCount(3)
 for (const link of await page.locator('.watch').all()){
   await link.click()
   await expect(page.locator('.reel video')).toBeVisible()
   await expect(page.locator('.reel p')).not.toBeEmpty()
   await page.keyboard.press('Escape')
   await expect(page.locator('.reel')).toHaveCount(0)
   await expect(link).toBeFocused()
 }
})
test('Service rows open the right detail and preselect the project brief', async ({page})=>{
 await page.goto(url('clients.html'))
 await expect(page.locator('.client-list')).toContainText('Chris Jackson')
 await expect(page.locator('.client-list')).toContainText('Yassar')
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
 for(const id of routes.slice(0,8)){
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
test('The brand counts link to the right work',async({page})=>{
 for(const [i,slug,count] of [[0,'shopify',2],[1,'wordpress',4],[2,'spark-commerce',1]]){
   await page.goto(url('index.html#websites'))
   const link=page.locator('.brand-stats a').nth(i)
   await expect(link.locator('strong')).toHaveText(String(count))
   await link.click()
   if(count===1)await expect(page).toHaveURL(url('work/'+slug+'.html'))
   else {
     await expect(page).toHaveURL(url('projects.html#'+slug))
     await expect(page.locator('.cards article:visible')).toHaveCount(count)
   }
 }
})
for(const width of [390,1280])test('Project outcomes and controls stay aligned at '+width,async({page})=>{
 await page.setViewportSize({width,height:844})
 await page.goto(url('index.html#clients'))
 const current=page.locator('.outcome:visible')
 const next=page.getByRole('button',{name:'Next project'})
 const prev=page.getByRole('button',{name:'Previous project'})
 await page.evaluate(()=>document.fonts.ready)
 const track=page.locator('.outcomes')
 const height=await track.evaluate(el=>el.offsetHeight)
 for(const slug of ['hypertheme','brightshelf-books','mercado-express','hyperlist']){
   await expect(current).toHaveCount(1)
   expect(await track.evaluate(el=>el.offsetHeight)).toBe(height)
   for(const a of await current.locator('a').all())await expect(a).toHaveAttribute('href','work/'+slug+'.html')
   await next.click()
 }
 await expect(current).toContainText('HyperTheme Designer')
 await prev.click()
 await expect(current).toContainText('HyperList')
 await page.keyboard.press('ArrowRight')
 await expect(current).toContainText('HyperTheme Designer')
 await page.keyboard.press('ArrowLeft')
 await current.locator('.textlink').click()
 await expect(page).toHaveURL(url('work/hyperlist.html'))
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
test('Landscape themes and static fallback keep the hero readable without motion',async ({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url('index.html'))
 const hero=page.locator('.hero')
 await expect(hero.locator('.sky.night')).toHaveCSS('opacity','1')
 await expect(hero.locator('.sculpture')).not.toHaveClass(/ready/)
 await expect(hero.locator('.float img')).toBeVisible()
 await expect(hero.locator('.starlight i').first()).toHaveCSS('animation-name','none')
 await page.locator('.theme').click()
 await expect(hero.locator('.sky.day')).toHaveCSS('opacity','1')
 await expect(hero.locator('.sky.night')).toHaveCSS('opacity','0')
 await page.locator('.buttons [href="#offer"]').click()
 await expect(page.locator('header')).toHaveClass(/pinned/)
 await expect(page.locator('#offer h2')).toBeInViewport()
 await expect(page.locator('.float')).toHaveCSS('animation-name','none')
 await expect(page.locator('.pick').first()).toBeVisible()
})
test('Scrolling and selecting a preview keep its link and controls in sync',async ({page})=>{
 test.setTimeout(60000)
 await page.setViewportSize({width:1320,height:850})
 await page.goto(url('clients.html'))
 await page.locator('#featured-hyperhq').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await page.emulateMedia({reducedMotion:'no-preference'})
 await expect(page.locator('.display')).toBeVisible()
 await page.getByRole('button',{name:'Show HyperSpin',exact:true}).click()
 const selected=page.locator('.frame.current a')
 await expect(selected).toHaveAttribute('href','work/hyperspin.html',{timeout:12000})
 await expect(page.locator('.sequence [aria-current=true]')).toHaveAttribute('data-slug','hyperspin')
 await expect(page.locator('.frame:not([inert])')).toHaveCount(1)
 await selected.click()
 await expect(page).toHaveURL(url('work/hyperspin.html'))
 await expect(page.locator('.views [aria-current=true]')).toHaveText('System wheel')
})
