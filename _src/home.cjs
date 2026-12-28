const {projects} = require('./content.cjs')
const find = slug => projects.find(p=>p.slug===slug)
const steps = [
  ['search','Discover','We pick a task your users need to finish and agree on what success looks like.',
   'Show me the current workflow, even if it’s a spreadsheet or a rough sketch. We’ll identify who uses it, what gets in the way and which constraints matter.',
   'A written scope, a first milestone and a way to check the result.'],
  ['code','Build','I connect the interface to real data and share a working version for feedback.',
   'I start with one complete workflow. For a shop, that could mean moving from a collection to a product and adding it to the cart on a phone. You can try it while changes are still small.',
   'A working demo and a short list of decisions for the next iteration.'],
  ['test','Test','I check the details that can break a release, from a failed upload to two people saving at once.',
   'We review the same task with different screen sizes and permissions. I also check how the product responds to missing data, a network interruption or a conflicting change.',
   'A tested build and a record of the checks that matter for future releases.'],
  ['launch','Launch','We review the release together. I document what changed and how to run it.',
   'I walk you through the finished work, check the key paths after release and show you how to manage the parts you’ll update yourself.',
   'Release notes and a handover guide for the people maintaining the product.']
]
const platforms = [
  {id:'angular', title:'Angular applications', key:'browser', focus:'Web applications', example:'hypertheme',
    description:'I build editing tools that keep working when the connection drops. In HyperTheme Designer, I helped creators recover drafts and resume uploads after a restart.',
    features:['Offline drafts','Drag and drop','API integration','Browser testing']},
  {id:'react', title:'React applications', key:'browser', focus:'Interactive dashboards', example:'poco',
    description:'I turn complex reports into dashboards people can explore. In POCO, property managers can filter buildings and export the figures they’re looking at.',
    features:['Reusable components','Data visualization','Search and filters','Report exports']},
  {id:'shopify', title:'Shopify stores', key:'shop', focus:'Online stores', example:'shine-in',
    description:'I build storefronts around how people shop. A visitor to Shine In can go straight from a campaign photo to a collection and refine the selection.',
    features:['Liquid themes','Collection filters','Product pages','Reusable sections']},
  {id:'wordpress', title:'WordPress websites', key:'wordpress', focus:'Content & commerce', example:'same-day-trainers',
    description:'I build sites your team can update. On Same Day Trainers, shoppers can start with a brand, browse by department or search for a particular style.',
    features:['WooCommerce','Mobile navigation','Product catalogs','Divi and Elementor']}
]
const work = [
  ['hyperspin','Desktop game launcher'],['shine-in','Fashion storefront'],['hypertheme','Visual theme editor'],
  ['mercado-express','Grocery shopping app'],['hyperhq','Game library manager'],['poco','Property analytics']
]
module.exports = ({icon,link,external,email,linkedin,whatsappLink,portrait,pic,logos,serviceId,tags})=>{
  const textLink=(href,title)=>`<a class="textlink" href="${href}">${title} ${icon('right')}</a>`
  const heading=(label,title)=>`<div class="section-title"><p class="over">${label}</p><h2>${title}${title.endsWith('?')?'':'<span>.</span>'}</h2></div>`
  const expertise=[['dotnet','ASP.NET Core'],['angular','Angular'],['react','React'],['wordpress','WordPress'],['shopify','Shopify']]
    .map(([logo,name])=>({logo,name,count:projects.filter(p=>p.stack.includes(name)).length}))
  const most=Math.max(...expertise.map(p=>p.count))
  const about=()=>`<section class="wrap block profile" id="introduction">
    ${heading('About me','The developer behind the work')}
    <div class="profile-grid">
      <article class="profile-card">
        <div class="identity">${portrait()}<div><h3>Syed Usman Shah</h3><p>Senior Full-Stack Developer</p></div></div>
        <p>I’m based in Faisalabad, Pakistan. I work directly with founders and product teams, from the first sketch to the code running in production.</p>
        ${textLink('about.html','More about me')}
      </article>
      <div class="figures">
        <div>${icon('code')}<strong>6+</strong><p>years of experience</p></div>
        <a href="projects.html">${icon('layers')}<strong>${projects.length}</strong><p>Projects in my portfolio ${icon('up')}</p></a>
      </div>
      <article class="expertise">
        <div><h3>Core expertise</h3><small>Projects by technology</small></div>
        <ul>${expertise.map(({logo,name,count})=>`<li><img src="assets/icons/${logo}.svg" width="20" height="20" alt="">${name}<b>${count} projects</b><span aria-hidden="true" style="--size:${count/most*100}%"></span></li>`).join('')}</ul>
      </article>
      <article class="principles"><h3>Working with me</h3>
        ${[['chat','Direct communication','You speak with the person writing the code.'],['browser','Working demos','You can try each feature and flag changes early.'],['book','A clear handover','Your team gets setup steps and release notes.']].map(([symbol,name,copy])=>`<div>${icon(symbol)}<p><strong>${name}</strong>${copy}</p></div>`).join('')}
      </article>
    </div>
    <div class="brief-banner"><div><h3>Have a project in mind?</h3><p>Tell me what you want people to be able to do.</p></div>
      <div>${link('services.html','Explore services','right','outline')}${link('contact.html','Start a project')}</div>
    </div>
  </section>
  ${toolkit()}`

  const toolkit=()=>{
    const tech=logos.filter(([,name])=>projects.some(p=>p.stack.includes(name)))
    const tools=logos.filter(logo=>!tech.includes(logo))
    const notes={
      angular:'I built features for browsing game libraries and keeping theme edits safe when a connection drops.',
      react:'I build React dashboards for reviewing payments, managing inventory and comparing building costs.',
      typescript:'I use TypeScript to keep data consistent across APIs, desktop apps and dashboards.',
      dotnet:'I build APIs for tasks like calculating totals by currency and filtering reports across buildings.',
      postgresql:'Mercado Express uses PostgreSQL behind its shopping app and store dashboard.',
      shopify:'I built stores where shoppers can browse clothing by collection and books by subject.',
      wordpress:'I use WordPress and WooCommerce to build searchable stores with mobile navigation and product filters.'
    }
    const toolPanel=([file,name])=>{
      const matches=projects.filter(p=>p.stack.includes(name))
      return `<div class="tool-group" id="tool-${file}">
        <div class="tool-name"><h3>${name}</h3><span>${matches.length} ${matches.length===1?'project':'projects'}</span></div>
        <p>${notes[file]}</p>
        <div class="tool-examples ${matches.length>3?'compact':matches.length===1?'single':''}">
          ${matches.map(p=>`<a href="work/${p.slug}.html" aria-label="${p.title} case study">
            <span class="tool-shot"><img loading="lazy" decoding="async" width="160" height="100" src="${pic(p)}" alt=""></span>
            <span class="tool-link">${p.title}${icon('up')}</span>
          </a>`).join('')}
        </div>
      </div>`
    }
    return `<section class="home-stack" id="tools" aria-label="Technology and tools">
      <div class="wrap system">
        ${heading('My toolkit','Tools I work with')}
        <div class="orbits" role="group" aria-label="Choose a technology">
          <div class="tool-map">
            <svg class="orbit-path" viewBox="0 0 600 512" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="orbit-gold" x1="0" y1="0" x2=".3" y2="1">
                  <stop stop-color="currentColor" stop-opacity=".28"/>
                  <stop offset=".4" stop-color="currentColor" stop-opacity=".55"/>
                  <stop offset=".74" stop-color="currentColor" stop-opacity=".28"/>
                  <stop offset="1" stop-color="currentColor" stop-opacity=".87"/>
                </linearGradient>
                <radialGradient id="orbit-light">
                  <stop stop-color="currentColor" stop-opacity=".68"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
                </radialGradient>
              </defs>
              <g transform="translate(300 244)">
                <ellipse rx="268" ry="226" stroke="currentColor" stroke-opacity=".26" stroke-dasharray="1 8"/>
                <ellipse rx="244" ry="205" stroke="url(#orbit-gold)" stroke-width="1.2"/>
                <ellipse rx="202" ry="168" stroke="currentColor" stroke-opacity=".36" stroke-dasharray="2 7"/>
                <g stroke="currentColor" stroke-opacity=".4" stroke-dasharray=".08 .92">
                  <ellipse rx="215" ry="181" pathLength="96" stroke-width="3"/>
                  <ellipse rx="219" ry="185" pathLength="24" stroke-width="7" stroke-dasharray=".018 .982"/>
                </g>
                <path d="M-244 0a244 205 0 1 1 488 0a244 205 0 1 1-488 0" pathLength="100" class="orbit-light" stroke="currentColor" stroke-linecap="round" stroke-dasharray=".2 32 1 16 .2 50.6" stroke-width="3"/>
              </g>
              <g transform="translate(300 310)">
                <ellipse rx="144" ry="35" fill="url(#orbit-light)" opacity=".47"/>
                <ellipse rx="111" ry="24" stroke="url(#orbit-gold)" stroke-opacity=".62"/>
                <ellipse rx="91" ry="19" stroke="currentColor" stroke-width="1.4"/>
                <ellipse rx="77" ry="14" stroke="currentColor" stroke-opacity=".45"/>
                <ellipse rx="52" ry="8" fill="url(#orbit-light)"/>
              </g>
            </svg>
            <div class="orbit-glow" aria-hidden="true"></div>
            ${tech.map(([file,name],i)=>`<button type="button" aria-label="${name}" aria-pressed="${!i}" aria-controls="tool-${file}">
              <img src="assets/icons/${file}.svg" width="48" height="48" alt=""><span>${name}</span>
            </button>`).join('')}
          </div>
          <p class="tool-hint"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l13 5-5.7 2.3L13 21zM4 4l1.5 1.5M10 2v2M2 10h2M4 16l1.5-1.5M14.5 5.5 16 4"/></svg>Select a technology to see related projects</p>
        </div>
        <div class="tool-info">
          <div class="tool-controls" hidden><button type="button" aria-label="Previous technology">${icon('left')}</button><button type="button" aria-label="Next technology">${icon('right')}</button></div>
          <div aria-live="polite" aria-atomic="true">${tech.map(toolPanel).join('')}</div>
          <a href="about.html#toolkit" class="tool-footer"><span>AI coding tools</span>${tools.map(([file,name])=>`<strong><img alt="" width="21" height="21" src="assets/icons/${file}.svg">${name}</strong>`).join('')}${icon('up')}</a>
        </div>
      </div>
    </section>`
  }

  const approach=()=>`<section class="wrap block process flow" id="process">
    ${heading('How I work','From first call to launch')}
    <ol>${steps.map(([symbol,title,copy],i)=>`<li><span>0${i+1}</span>${icon(symbol)}<h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
    ${textLink('process.html','See the full process')}
  </section>`
  const processDetails=()=>`<div class="wrap milestones">${steps.map(([symbol,title,,detail,result],i)=>`<section>
    <div>${icon(symbol)}<p>Step 0${i+1}</p><h2>${title}<span>.</span></h2></div>
    <div><p>${detail}</p><p><strong>What you get</strong> ${result}</p></div>
  </section>`).join('')}</div>`

  const features=['same-day-trainers','spark-commerce','fluuz'].map(find)
  const deck=()=>`<div class="showcase" role="region" aria-label="Featured projects" aria-roledescription="carousel">
    <div class="project-deck">
      <div class="sheets">${features.map((p,i)=>`<a href="work/${p.slug}.html" class="sheet" data-layer="${i}" data-slug="${p.slug}" style="--case-image:case-${p.slug}" aria-label="View ${p.title} case study">
        <img loading="lazy" draggable="false" alt="${p.screen[0]}" src="${pic(p)}">
      </a>`).join('')}</div>
    </div>
    <div class="deck-info"><div aria-live="polite" aria-atomic="true">${features.map(p=>`<article class="deck-copy">
        <h3>${p.title}</h3><p>${p.summary}</p>${tags(p.tags)}
        ${textLink('work/'+p.slug+'.html','View case study')}
      </article>`).join('')}</div>
      <div class="deck-pager" hidden><button aria-label="Previous project">${icon('left')}</button><span><b>01</b> / 0${features.length}</span><button aria-label="Next project">${icon('right')}</button></div>
    </div>
  </div>`
  const selected=()=>`<section class="wrap block picks" id="work">
    <div class="row">${heading('Selected work','Apps and storefronts')}${textLink('projects.html','All '+projects.length+' projects')}</div>
    ${deck()}
    <div class="pick-grid">${work.map(([slug,label])=>{
      const p=find(slug)
      return `<a class="pick" data-slug="${slug}" style="--case-image:case-${slug}" href="work/${slug}.html">
        <div class="pick-image"><img src="${pic(p)}" alt="${p.screen[0]}" loading="lazy" decoding="async"><span>${p.tags[0]}</span></div>
        <div><div><h3>${p.title}</h3><p>${label}</p></div>${icon('up')}</div>
      </a>`
    }).join('')}</div>
  </section>`
  const serviceTarget=({key,id})=>key==='browser'?id:'service-'+serviceId[key]
  const offers=()=>`<section class="wrap block offers" id="offer">
    ${heading('What I offer','Web apps and online stores')}
    <p class="lead">Choose a platform to see what I build with it, or tell me about the problem you’re trying to solve.</p>
    <div class="platform-list">${platforms.map(p=>`<article class="platform ${p.id}">
      <a class="emblem" href="work/${p.example}.html" aria-label="View the ${find(p.example).title} case study">
        <span>${icon('bolt')}${p.focus}</span>
        <img src="assets/icons/${p.id}.svg" alt="" width="160" height="160" loading="lazy">
        <strong>${find(p.example).title}${icon('up')}</strong>
      </a>
      <div><h3>${p.title}</h3><p>${p.description}</p>
        <ul>${p.features.map(s=>`<li>${icon('check')}${s}</li>`).join('')}</ul>
        ${link('services.html#'+serviceTarget(p),'Explore '+(p.title.split(' ')[0])+' services','up','outline')}
      </div>
    </article>`).join('')}</div>
    <div class="other-offers"><p>I also build <a href="services.html#service-${serviceId.mobile}">mobile apps</a>, <a href="services.html#service-${serviceId.server}">backend APIs</a> and <a href="services.html#service-${serviceId.desktop}">desktop software</a>.</p>
      ${link('services.html','All services','right','outline')}</div>
  </section>`
  const webDetails=()=>`<div class="web-specialties">${platforms.filter(p=>p.key==='browser').map(p=>`
    <section id="${p.id}"><img src="assets/icons/${p.id}.svg" width="40" height="40" alt="">
    <h3>${p.title}</h3><p>${p.description}</p>
    ${textLink('work/'+p.example+'.html','See '+find(p.example).title)}<a href="contact.html?service=browser">Discuss a project ${icon('up')}</a></section>`).join('')}</div>`

  const getInTouch=()=>`<section class="wrap reach">
    <div>${heading('Get in touch','What are you building?')}
    <p>Send me a few details about your project, the people it’s for and where you need help.</p>
    <p class="place">${icon('clock')} Faisalabad, Pakistan · UTC+5</p></div>
    <div class="ways">
      ${whatsappLink()}
      ${external(linkedin,icon('chat')+'<span><small>Connect on LinkedIn</small>Syed Usman Shah</span>'+icon('up'))}
      <a href="mailto:${email}">${icon('mail')}<span><small>Send an email</small>${email}</span>${icon('up')}</a>
      ${link('contact.html','Start a project','right')}
    </div>
  </section>`
  return {about,approach,processDetails,selected,offers,webDetails,getInTouch}
}
