const fs = require('node:fs')
const path = require('node:path')
const {projects, websites, services, faqs} = require('./content.cjs')
const {cases, demos} = require('./work.cjs')
const root = path.dirname(__dirname)
const github = 'https://github.com/xkar3578'
const linkedin = 'https://www.linkedin.com/in/syed-usman-shah-4826a3286/'
const email = 'scar3578@gmail.com'
const whatsappNumber = '+92 316 7403642'
const base = 'https://xkar3578.github.io/'
const inbox = process.env.INQUIRY_ENDPOINT || 'https://formsubmit.co/ajax/'+email
if(process.env.INQUIRY_ENDPOINT&&!/^https:\/\/[a-z0-9.-]+(:\d+)?\/api\/inquiries$/i.test(inbox))throw Error('Invalid INQUIRY_ENDPOINT')
const sections = {index:'Home',about:'About',services:'Services',projects:'Projects',process:'Process',clients:'Clients',faq:'FAQ',contact:'Contact'}
const paths = {
  whatsapp:'M4 17a9.6 9.6 0 1 1 3.6 3.5L2 22zM8 7c-1.8 1.3-1.1 3.8.6 6.1 1.9 2.4 5.5 4.5 7.6 3.1l.9-1.6-3-1.5-1.1 1.1a8 8 0 0 1-3.4-3.5l1-1.2L9.3 7z',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15 15l6 6',
  code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  check:'m5 12 4 4 10-10',
  test:'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM8 12l3 3 5-6',
  launch:'M15 4h5v5c0 4-5 8-10 9l-4-4c1-5 5-10 9-10ZM7 10l-3 1-2 4 4-1m8 3-1 3-4 2 1-4m-5 0-2 3m13-12a1 1 0 1 0-2 0 1 1 0 1 0 2 0Z',
  layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  chat:'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4v-4a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2Zm3 6h10M7 13h6',
  book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15',
  bolt:'m14 2-11 12h8l-1 8L21 9h-8z',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  play:'M6 4l13 8-13 8z',
  up:'M5 19 19 5M5 5h14v14', right:'M3 12h18m-7-7 7 7-7 7',left:'M21 12H3m7 7-7-7 7-7',
  mail:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu:'M2 8h20M2 16h20',x:'M5 5l14 14M5 19 19 5', expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  plus:'M4 12h16M12 4v16', copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  browser:'M2 4h20v16H2ZM2 9h20M6 6.5h.1M9 6.5h.1M10 12l-3 2.5 3 2.5m4-5 3 2.5-3 2.5',
  shop:'M3 7.5h18L22 21H2L3 7.5ZM8 10V6a4 4 0 0 1 8 0v4',
  wordpress:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM5 8l4.3 10 2.7-7 2.7 7L19 8m-9 0h4M4 8h3m9 0h3',
  mobile:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 5h4M11 19h2',
  server:'M3 4h18v6H3zM3 14h18v6H3zM6 7h.1M6 17h.1',
  desktop:'M2 4h20v13H2zM12 17v4m-5 0h10',top:'M12 21V3M4 11l8-8 8 8',
  sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z'
}
let prefix
const icon = name => `<svg class="i i-${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const external = (href,txt,attr='') => `<a href="${href}" target="_blank" rel="noopener noreferrer" ${attr}>${txt}</a>`
const whatsappLink = (compact=false) => external(
  'https://wa.me/'+whatsappNumber.replace(/\D/g,''),
  icon('whatsapp')+(compact ? whatsappNumber : `<span><small>Chat on WhatsApp</small>${whatsappNumber}</span>${icon('up')}`),
  `class="whatsapp" aria-label="Chat on WhatsApp at ${whatsappNumber}"`
)
const brand = () => `<a class="brand" href="${prefix}index.html" aria-label="Syed Usman Shah, home"><img src="${prefix}assets/mark.svg" width="45" height="42" alt=""><span>Usman Shah</span></a>`
const social = () => `<div class="social">
  ${external(github,`<img src="${prefix}assets/icons/github.svg" alt="" width="22" height="22">`,'aria-label="GitHub" title="GitHub"')}
  ${external(linkedin,'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 2h18a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm2 7v10h3V9zm1.5-4.8a1.78 1.78 0 1 0 0 3.56 1.78 1.78 0 0 0 0-3.56ZM10 9v10h3v-5.1c0-2.9 3.5-3.1 3.5 0V19h3v-6.3c0-4.5-4.9-4.9-6.5-2.4V9Z" fill-rule="evenodd"/></svg>','aria-label="LinkedIn" title="LinkedIn"')}
  <a href="mailto:${email}" aria-label="Email Usman" title="Email">${icon('mail')}</a></div>`
const link = (url,text,dir='up',cl='') => `<a class="btn ${cl}" href="${prefix}${url}">${text}${icon(dir)}</a>`
const nav = active => `<a class="skip" href="#main">Skip to content</a><header>
 <div class="wrap bar">${brand()}
 <nav id="nav" aria-label="Main">${Object.entries(sections).map(([k,label])=>`<a ${active===k?'aria-current="page"':''} href="${prefix}${k}.html">${label}</a>`).join('')}</nav>
 <div class="actions"><button class="theme" aria-label="Use light mode" title="Change color theme">${icon('sun')}${icon('moon')}</button>
 <a class="btn small" href="${prefix}contact.html">Let’s talk ${icon('up')}</a>
 <button class="menu" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">${icon('menu')}${icon('x')}</button></div></div><div class="progress" aria-hidden="true"></div></header>`
const footer = active => `<footer>
 ${panorama()}
 ${active==='contact'||active==='index'?'':`<div class="end wrap"><div><p class="over">Get in touch</p><h2>Let’s work together<span>.</span></h2></div>${link('contact.html','Start a conversation')}</div>`}
 <div class="wrap directory">
  <div>${brand()}<p>Full-stack development for online stores, business tools and apps.</p>${social()}</div>
  <div><h3>Quick links</h3>${Object.entries(sections).filter(([id])=>id!=='services').map(([id,label])=>`<a href="${prefix}${id}.html">${label}</a>`).join('')}</div>
  <div><h3><a href="${prefix}services.html">Services</a></h3>${services.map(([name,key])=>`<a href="${prefix}services.html#service-${serviceId[key]}">${name}</a>`).join('')}</div>
  <div><h3>Get in touch</h3><p>${icon('pin')}Faisalabad, Pakistan</p>${whatsappLink(true)}<a href="mailto:${email}">${icon('mail')}${email}</a>${external(linkedin,icon('chat')+'LinkedIn')}</div>
 </div>
 <div class="wrap foot"><span>© 2026 Syed Usman Shah</span><a class="toTop" aria-label="Back to top" href="#top">${icon('top')}</a></div></footer>`
const redirects = {...Object.fromEntries(['fluuz','hyperhq','hyperspin','hypertheme','mercado-express'].map(id=>['featured-'+id,'clients.html#featured-'+id])),...Object.fromEntries(projects.map(p=>[p.slug,'work/'+p.slug+'.html'])),projects:'projects.html',toolkit:'about.html#toolkit',about:'about.html',contact:'contact.html',services:'services.html',faq:'faq.html'}
function write(file,title,desc,body,active=file){
  prefix=file.includes('/')?'../':''
  const pageTitle = (file==='index'?'Syed Usman Shah · Senior Full-Stack Developer':title+' · Syed Usman Shah')
  const html = `<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${base}${file==='index'?'':file+'.html'}">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${base}assets/portfolio-preview.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${prefix}assets/mark.svg">
<script>try{if(localStorage.getItem('usman-mode')==='light')document.documentElement.dataset.mode='light'}catch{}${file==='index'?`
const routes=${JSON.stringify(redirects)}
function followLink(){const key=location.hash.slice(1);if(Object.hasOwn(routes,key))location.replace(routes[key])}
followLink();addEventListener('hashchange',followLink)`:''}</script>
<link rel="preload" href="${prefix}assets/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}style.css?v=home2">
<link rel="stylesheet" href="${prefix}assets/sections.css?v=home3">
<link rel="stylesheet" href="${prefix}assets/cursor.css?v=fireflies">
<script defer src="${prefix}portfolio.js?v=home2"></script>
<script defer src="${prefix}assets/cursor.js?v=fireflies"></script>
${file==='index'?'<script defer src="assets/monogram.js"></script>':''}
</head>
<body class="${active==='index'?'home':'page-'+active}">
${nav(active)}
<main id="main">${body()}</main>
${footer(active)}
</body>
</html>`
  fs.writeFileSync(path.join(root,file+'.html'),html+'\n')
}

const logos = [['angular','Angular'],['react','React'],['typescript','TypeScript'],['dotnet','ASP.NET Core'],['postgresql','PostgreSQL'],['shopify','Shopify'],['wordpress','WordPress'],['codex-color','Codex'],['claude-color','Claude Code']]
const stack = () => `<div class="stack"><div class="wrap">${logos.map(([file,label])=>`<span><img src="assets/icons/${file}.svg" height="31" width="31" alt="">${label}</span>`).join('')}</div></div>`
const intro = (name,title,lead) => `<section class="intro">${panorama()}<div class="wrap"><p class="over">${name}</p><h1>${title}<span>.</span></h1><p class="lead">${lead}</p></div></section>`
const tags = items => `<ul class="tags">${items.map(t=>`<li>${t}</li>`).join('')}</ul>`
const demo = p => demos[p.slug] ? `<a class="watch" href="${prefix}assets/demos/${p.slug}.mp4" data-demo="${p.title}" data-description="${demos[p.slug]}" aria-label="Watch ${p.title} demo">${icon('play')}Watch demo</a>` : ''
const pic = p => `assets/screens/${p.slug}.webp`
const views = {
 hyperhq:['Systems &amp; ROMs','Collection rules','HyperHQ collection rules and game preview','Wheel Manager','HyperHQ’s Wheel Manager with the system tree expanded'],
 hyperspin:['System wheel','Game wheel','HyperSpin’s game wheel with Solaris selected','Library search','HyperSpin search with sample games and the on-screen keyboard','All games','HyperSpin’s expanded library with sample game artwork'],
 hypertheme:['Animation timeline','Playback','HyperTheme’s live playback preview for a sample arcade theme','Layer editor','Editing an arcade layer and opacity settings in HyperTheme Designer'],
 buggernaut:['Reports','Submission form','Creating a report with steps to reproduce an issue'],
 checkpup:['Homepage','Test kit','The public CheckPup dog wellness test kit page'],
 hyperlist:['ROM review','Collection defaults','Choosing default themes for game collections'],
 hyperspeech:['Announcements','Voice controls','HyperSpeech controls for voice depth, effects, speed and volume'],
 fluuz:['Dashboard','Account review','Fluuz bank account review with sample account statuses'],
 'mercado-express':['Inventory','Product editor','Editing an inventory item in Mercado Express'],
 poco:['Dashboard','Stack plan','POCO floor occupancy chart with vacant and occupied areas']
}
for(const p of websites){
  views[p.slug]=['Desktop','Mobile',...p.shots.slice(1)]
  cases[p.slug]={title:p.headline,challenge:p.challenge,result:p.result}
}
const devices = (p,priority=false) => `<span class="devices">
 <img class="wide-shot" src="${pic(p)}" alt="${p.screen[0]}" ${priority?'':'loading="lazy"'} decoding="async">
 <img class="phone-shot" src="${pic(p).replace('.webp','-2.webp')}" alt="${p.shots[1]}" loading="lazy" decoding="async">
</span>`
const card = (p,priority=false) => `<article data-categories="${p.types.join(' ')}">
<a class="card" href="work/${p.slug}.html">
<div class="cover capture" data-slug="${p.slug}">${p.website?devices(p,priority):`<img src="${pic(p)}" ${priority?'':'loading="lazy"'} alt="${p.screen[0]}">`}<span class="count">${(views[p.slug].length+1)/2} screens</span></div>
<div class="card-title"><h3>${p.title}</h3>${icon('up')}</div>
<p>${p.summary}</p>${tags(p.tags)}</a></article>`
function panorama() {
  return `<div class="landscape" aria-hidden="true">
   <img class="sky night" src="${prefix}assets/twilight.webp" alt="" width="1923" height="818" fetchpriority="high">
   <img class="sky day" src="${prefix}assets/dawn.webp" alt="" width="1923" height="818" fetchpriority="low">
   <div class="starlight"><i></i><i></i><i></i></div>
  </div>`
}
const artwork = `<div class="art" aria-hidden="true">
  <div class="slabs"><div class="float"><canvas class="sculpture" width="640" height="640"></canvas><img src="assets/monogram.webp" fetchpriority="high" alt="" width="850" height="850"></div></div>
</div>`
const serviceId = {browser:0,mobile:1,server:2,desktop:3,shop:4,wordpress:5}
const serviceList = () => `<div class="services">${services.map(([name,symbol,text,tools,examples])=>{
  const id = 'service-'+serviceId[symbol]
  const links = examples.map(slug=>`<a href="work/${slug}.html">${projects.find(p=>p.slug===slug).title}${icon('up')}</a>`).join('')
  const inquiry = `<a href="contact.html?service=${symbol}">Discuss ${symbol==='shop'?'a Shopify project':symbol==='wordpress'?'a WordPress project':'this service'}${icon('up')}</a>`
  return `<article class="service" data-offer="${symbol}" id="${id}"><div class="svc-icon">${icon(symbol)}</div><div class="svc-name"><h3>${name}</h3><small>${tools}</small></div><div><p>${text}</p><div class="examples">${links}</div><div class="examples brief">${inquiry}</div></div></article>${symbol==='browser'?home.webDetails():''}`
}).join('')}</div>`
const clients = () => `<section class="clients wrap block" id="clients">
 <div class="client-intro"><h2>Working with founders<span>.</span></h2>
 <p class="lead">I work directly with founders in the U.S. We use written updates and working demos to make decisions across time zones.</p>
 <a class="textlink" href="contact.html">Discuss a project ${icon('right')}</a></div>
 <div class="client-list"><h3>Clients I’ve worked with</h3>
 <ul><li><span aria-hidden="true">CJ</span>Chris Jackson</li><li><span aria-hidden="true">Y</span>Yassar</li></ul></div>
</section>`
const timeline = () => `<div class="timeline">
 <div><small>2022 — Present</small><h3>Senior Full-Stack Developer</h3><p>Web, mobile and desktop software for clients in the U.S.</p></div>
 <div><small>March 2021 — January 2025</small><h3>BS in Computer Science</h3><p>Riphah International University, Faisalabad</p></div>
</div>`
const portrait = () => fs.existsSync(path.join(root,'assets/usman.jpg'))
 ? '<img class="portrait" src="assets/usman.jpg" alt="Syed Usman Shah" loading="lazy">'
 : '<img class="signature" src="assets/mark.svg" width="56" height="52" alt="">'
const home = require('./home.cjs')({icon,link,external,email,linkedin,whatsappLink,portrait,pic,stack,serviceId})
const questions = (list,open=false)=>list.map(([q,a],i)=>`<details name="faq" ${open&&!i?'open':''}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')
const quickFaqs=()=>`<section class="wrap block home-faq"><div><h2>Before we start<span>.</span></h2>
 <a class="textlink" href="faq.html">All questions ${icon('right')}</a></div>
 <div>${questions([faqs[0],faqs[2],faqs[3],faqs[4]])}</div></section>`
const featured = [
 ['fluuz','I connected bank account approvals to the payments API and grouped transactions by currency so reviewers can see each balance separately.'],
 ['hyperhq','I helped players organize games from Steam and local files in one collection, with controls for their menus and artwork.'],
 ['hyperspin','I fixed missing search results and improved how players browse previews and launch games on Windows and Linux.'],
 ['hypertheme','I helped creators keep editing offline. When the connection returns, the editor resumes uploads in order and flags conflicting edits.'],
 ['mercado-express','I built inventory and basket tools for store managers, then connected product recommendations to the mobile shopping app.']
].map(([slug,copy])=>({ ...projects.find(p=>p.slug===slug),copy }))
const webPicks = websites.slice(0,4)
const webShowcase = () => `<section class="wrap block sites" id="websites">
 <div class="row"><h2>Websites &amp; stores<span>.</span></h2>
 <a class="textlink" href="projects.html#websites">All ${websites.length} websites ${icon('right')}</a></div>
 <div class="site-tour">
  <div class="site-stage">
   ${webPicks.map((p,i)=>`<a class="site-preview" data-slug="${p.slug}" href="work/${p.slug}.html" aria-label="View ${p.title} case study" ${i?'hidden':''}>${devices(p)}</a>`).join('')}
  </div>
  <div class="site-list">${webPicks.map((p,i)=>`<div class="site-item">
   <button type="button" aria-pressed="${!i}" aria-label="Preview ${p.title}"><span>${p.title}</span><small>${p.tags[0]==='WordPress'?'WooCommerce':p.tags[0]}</small></button>
   <a href="work/${p.slug}.html" aria-label="Open ${p.title} case study">${icon('up')}</a>
  </div>`).join('')}</div>
 </div>
</section>`
const showcase = () => `<div class="showcase">
 <div class="display" data-slug="${featured[0].slug}">
  <div class="frames">${featured.map((p,i)=>`<div class="frame ${!i?'current':''}" data-slug="${p.slug}"><a class="shot" href="work/${p.slug}.html" aria-label="View ${p.title}"><img src="${pic(p)}" alt="" loading="lazy" decoding="async"></a></div>`).join('')}</div>
  <div class="sequence" role="group" aria-label="Featured projects">${featured.map((p,i)=>`<button class="${i?'':'current'}" type="button" aria-label="Show ${p.title}" aria-current="${i===0}" data-slug="${p.slug}"></button>`).join('')}</div>
 </div>
 <div class="chapters">
 ${featured.map((p,i)=>`<article class="chapter" data-slug="${p.slug}" id="featured-${p.slug}">
 <div class="still" data-slug="${p.slug}"><img src="${pic(p)}" loading="lazy" alt="${p.screen[0]}"></div>
 <div class="pitch"><p class="kind">${p.sector}</p>
 <h3>${p.title}</h3><p class="desc">${p.copy}</p>
 ${tags(p.tags)}<div class="project-actions">${link('work/'+p.slug+'.html','Case study','up','outline')}${demo(p)}</div></div></article>`).join('')}
 </div>
</div>`
write('index','','Syed Usman Shah, senior full-stack developer in Faisalabad. Explore web, mobile and desktop projects. Services include Shopify and WordPress development.',()=>`
<section class="hero">
 ${panorama()}
 <div class="wrap stage">
 <div class="greeting">
 <p class="hello"><span></span>Senior Full-Stack Developer</p>
 <h1 aria-label="Syed Usman Shah"><span class="line"><b>Syed Usman</b></span> <span class="line"><b>Shah<span>.</span></b></span></h1>
 <p class="lead">I build online stores, customer apps and the dashboards your team runs every day.</p>
 <div class="buttons">${link('#work','View projects','right')}${link('#offer','What I offer','right','outline')}</div>
 <div class="meta">${social()}<span class="place">${icon('pin')}Faisalabad, Pakistan</span></div></div>
 ${artwork}</div>
 <a href="#introduction" class="descend" aria-label="Scroll to about me">${icon('top')}</a>
</section>
${home.about()}
${home.approach()}
${home.selected()}
${home.offers()}
${home.stories()}
${home.brands()}
${quickFaqs()}
${home.getInTouch()}`)

write('process','Process','How I plan, build, test and deliver websites and software, and what you receive at each step.',()=>`
${intro('Process','How we’ll work together','You’ll see a working version early and know what to expect at each stage. Here’s how I take a project from an idea to a release.')}
${home.processDetails()}
<div class="wrap more"><a class="textlink" href="faq.html">Read the FAQ ${icon('right')}</a></div>`)

write('clients','Clients','Explore my work with founders, including storefronts, web apps and desktop software.',()=>`
${intro('Clients','Client work','I work with founders and product teams on everything from a first storefront to a new feature in an established app.')}
${clients()}
${webShowcase()}
<section class="wrap block featured" id="work"><div class="row"><h2>Inside the apps<span>.</span></h2>
<a class="textlink" href="projects.html">All ${projects.length} projects ${icon('right')}</a></div>
${showcase()}</section>`)

write('projects','Projects','Explore Shopify stores, WordPress websites, React projects and web, mobile and desktop applications by Syed Usman Shah.',()=>`
${intro('Portfolio','My projects','Explore the seven websites I built independently, from fashion storefronts to an e-commerce academy, alongside my work on web, mobile and desktop apps.')}
<div class="wrap archive" id="websites"><div class="filters" role="group" aria-label="Filter projects">${['All','Websites','Shopify','WordPress','E-commerce','Web','Mobile','Desktop','APIs'].map((t,i)=>`<button type="button" aria-pressed="${!i}" data-filter="${t}"${t!=='Websites'?' id="'+t.toLowerCase()+'"':''}>${t}</button>`).join('')}<span role="status">${projects.length} projects</span></div>
<div class="cards">${projects.map((p,i)=>card(p,i<2)).join('')}</div></div>`)

write('services','Services','Custom apps, Shopify storefronts, WordPress websites and backend development by Syed Usman Shah.',()=>`
${intro('Services','What I offer','I can launch your store, build a business website or join your team to ship the next feature in an existing app.')}
<section class="wrap detail-services">${serviceList()}</section>
<div class="wrap more"><a class="textlink" href="faq.html">Questions about working together? ${icon('right')}</a></div>`)

write('about','About','My background, engineering work since 2022 and toolkit, including Codex and Claude Code.',()=>`
${intro('About me','Syed Usman Shah','I’m a senior full-stack developer based in Faisalabad, Pakistan. I’ve been building software professionally since 2022.')}
<div class="wrap bio" id="approach">
  <div>${portrait()}<h2>What I look for<span>.</span></h2>
  <p>I like projects where the hard part is easy to miss. What happens to an unsaved theme if the internet drops? What if two people edit the same game collection at once?</p>
  <p>Those questions shaped my work on <a href="work/hypertheme.html">HyperTheme Designer</a> and <a href="work/hyperlist.html">HyperList</a>. I also developed <a href="projects.html#websites">seven websites independently</a>, including two Shopify stores, four WooCommerce stores and a React site for an e-commerce academy.</p>
  ${link('projects.html','See my work','right','outline')}</div>
  ${timeline()}
</div>${home.approach()}
<div class="wrap block" id="toolkit"><p class="over">Tools & technologies</p><h2>My toolkit<span>.</span></h2>
<div class="skills">${[['Web & mobile','Angular, React, Next.js, TypeScript, React Native, Expo'],['Commerce & content','Shopify, Liquid, WordPress, custom themes and reusable blocks'],['Backend & data','C#, ASP.NET Core, EF Core, SQL Server, PostgreSQL, Redis'],['Desktop & testing','Electron, PixiJS, Playwright, Git, GitHub'],['Development workflow','Git branches, code review and browser testing with Playwright'],['AI coding tools','OpenAI Codex and Claude Code for exploring code, drafting tests and reviewing changes.']].map(([key,value])=>`<div><h3>${key}</h3><p>${value}</p></div>`).join('')}</div></div>${stack()}`)
write('faq','Frequently asked questions','How I approach new projects, remote collaboration, estimates and AI-assisted development.',()=>`
${intro('FAQ','Common questions','A few things you might want to know before starting a project with me.')}
<div class="wrap faqs">${questions(faqs,true)}</div>`)
write('contact','Contact','Get in touch with Syed Usman Shah about a web, mobile or desktop project.',()=>`
${intro('Contact','Let’s talk','Tell me what you’re building, where you need help and when you’d like to get started.')}
<div class="wrap contact">
 <div><p class="over">Direct email</p><a class="address" href="mailto:${email}">${email}${icon('up')}</a>
 <button id="copy" data-email="${email}">${icon('copy')}<span aria-live="polite">Copy email</span></button>
 <div class="channels">${whatsappLink()}${external(linkedin,'LinkedIn '+icon('up'))}${external(github,'GitHub '+icon('up'))}</div>
 <p class="place">${icon('pin')} Faisalabad, Pakistan · UTC+5</p></div>
 <form action="${inbox}" method="post">
 <h2>Project brief<span>.</span></h2>
 <div hidden><label>Leave blank<input name="_honey" type="text" tabindex="-1" autocomplete="off"></label></div>
 <label>Your name<input name="name" autocomplete="name" required maxlength="80" pattern=".*\\S.*"></label>
 <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
 <label>Project type<select name="type">${services.map(([name,key])=>`<option data-service="${key}">${name}</option>`).join('')}<option>Something else</option></select></label>
 <label>What do you need?<textarea name="message" rows="4" placeholder="A short description of your project…" required maxlength="1200"></textarea></label>
 <button class="btn" type="submit" disabled>Send inquiry ${icon('up')}</button>
 <small class="form-note" role="status" aria-live="polite"></small>
 <noscript><small>Use the direct email link to send your brief.</small></noscript>
 </form></div>`)
fs.mkdirSync(path.join(root,'work'),{recursive:true})
function screenshot(p){
 const [first,...more]=views[p.slug]
 const labels=[first,...more.filter((_,i)=>i%2===0)]
 const alts=[p.screen[0],...more.filter((_,i)=>i%2===1)]
 const full='../'+pic(p)
 return `<div class="gallery${p.website?' site-gallery':''}"><div class="views" role="group" aria-label="Screenshots">
 ${labels.map((name,index)=>`<a href="${index?full.replace('.webp','-'+(index+1)+'.webp'):full}" data-alt="${alts[index]}" aria-current="${!index}">${name}</a>`).join('')}</div>
 <figure><a href="${full}" class="enlarge" aria-label="Enlarge ${p.title} screenshot"><img src="${full}" alt="${p.screen[0]}" fetchpriority="high"><span>${icon('expand')}</span></a>
 <figcaption><span class="shot-caption">${p.screen[1]}</span><span class="position" aria-live="polite">1 / ${labels.length}</span></figcaption></figure></div>`
}
projects.forEach((p,i)=>write('work/'+p.slug,p.title,p.summary,()=>{
 const next=projects[(i+1)%projects.length]

 return `<div class="wrap story">
 <div class="case-scene" aria-hidden="true">${panorama()}</div>
 <a class="back" href="../projects.html">${icon('left')} All projects</a>
 <div class="casehead"><div><p class="over">${p.sector}</p><h1>${p.title}<span>.</span></h1><p class="lead">${p.summary}</p></div>
 <div class="project-actions">${demo(p)}${p.url?external(p.url,(p.slug==='hypertheme'?'View documentation':'Visit website')+icon('up'),'class="btn outline"'):''}</div></div>
 ${screenshot(p)}
 <section class="casecopy"><div><p class="over">${p.website?'Solo developer':'My contribution'}</p>
 <h2>${cases[p.slug].title}</h2><p>${cases[p.slug].challenge}</p>
 ${p.content.map(([title,copy])=>`<h3>${title}</h3><p>${copy}</p>`).join('')}
 </div><aside><h3>What changed</h3><p>${cases[p.slug].result}</p><h3>${p.slug==='checkpup'?'Focus areas':'Technology'}</h3>${tags(p.stack)}</aside></section>
 <a class="next" href="${next.slug}.html"><span>Next project</span><strong>${next.title} ${icon('right')}</strong></a>
 </div>`
},'projects'))
