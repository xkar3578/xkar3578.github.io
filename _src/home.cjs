const {projects,websites} = require('./content.cjs')
const {cases,testimonials} = require('./work.cjs')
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
  {id:'angular', title:'Angular applications', key:'browser', focus:'Web applications', example:'hyperlist',
    description:'I build tools for teams working with shared data. In HyperList, I made sure an old draft couldn’t overwrite a teammate’s newer changes.',
    features:['Typed forms','Shared editing','API integration','Browser testing']},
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
  ['hyperspin','Desktop game launcher'],['shine-in','Fashion storefront'],['fluuz','Payments dashboard'],
  ['spark-commerce','E-commerce academy'],['hyperhq','Game library manager'],['same-day-trainers','Footwear store']
]
// Reserve each screenshot's aspect ratio so lazy loading can't move the controls under the mouse.
const outcomes = [
  ['hypertheme',1680,988],['brightshelf-books',1584,990],
  ['mercado-express',1633,837],['hyperlist',1725,1070]
]
const wordmarks = {
  'shine-in':'Shine In', 'brightshelf-books':'BrightShelf <small>Books</small>', 'spark-commerce':'Spark <small>Commerce</small>',
  'same-day-trainers':'Same Day <small>Trainers</small>', 'next-day-needles':'Next Day <small>Needles</small>',
  'sila-pharma':'Sila <small>Pharma</small>', 'tested-peptides':'Tested <small>Peptides</small>'
}

module.exports = ({icon,link,external,email,linkedin,whatsappLink,portrait,pic,stack,serviceId})=>{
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
        <div>${icon('code')}<strong>2022</strong><p>First year as a professional developer</p></div>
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
  <section class="home-stack" aria-label="Technology and tools"><h2>Tools I work with</h2>${stack()}</section>`

  const approach=()=>`<section class="wrap block process flow" id="process">
    ${heading('How I work','From first call to launch')}
    <ol>${steps.map(([symbol,title,copy],i)=>`<li><span>0${i+1}</span>${icon(symbol)}<h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
    ${textLink('process.html','See the full process')}
  </section>`
  const processDetails=()=>`<div class="wrap milestones">${steps.map(([symbol,title,,detail,result],i)=>`<section>
    <div>${icon(symbol)}<p>Step 0${i+1}</p><h2>${title}<span>.</span></h2></div>
    <div><p>${detail}</p><p><strong>What you get</strong> ${result}</p></div>
  </section>`).join('')}</div>`

  const selected=()=>`<section class="wrap block picks" id="work">
    <div class="row">${heading('Selected work','Apps and storefronts')}${textLink('projects.html','All '+projects.length+' projects')}</div>
    <div class="pick-grid">${work.map(([slug,label])=>{
      const p=find(slug)
      return `<a class="pick" data-slug="${slug}" href="work/${slug}.html">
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

  // Publish only credited client feedback. Until then the slides describe the
  // outcome of each case study in the developer's voice.
  const stories=()=>`<section class="block stories" id="clients" aria-label="Client projects">
    <div class="wrap">
      ${heading('Client projects','What changed for users')}
      <div class="outcomes" role="region" aria-roledescription="carousel" aria-label="Project outcomes">
        <div aria-live="polite" aria-atomic="true">${outcomes.map(([slug,width,height],i)=>{
          const p=find(slug)
          return `<article class="outcome" role="group" aria-label="${i+1} of ${outcomes.length}">
            <a class="outcome-image" data-slug="${slug}" href="work/${slug}.html"><img src="${pic(p)}" alt="${p.screen[0]}" loading="lazy" style="width:100%;aspect-ratio:auto ${width}/${height}"></a>
            <div><p>${p.title}</p><h3>${cases[slug].title}</h3><p>${cases[slug].result}</p>
              ${textLink('work/'+slug+'.html','Read case study')}</div>
          </article>`
        }).join('')}</div>
        <div class="slide-controls" hidden><button type="button" aria-label="Previous project">${icon('left')}</button>
          <span>01</span><i aria-hidden="true"></i><span>${String(outcomes.length).padStart(2,'0')}</span>
          <button type="button" aria-label="Next project">${icon('right')}</button>
        </div>
      </div>
      ${testimonials.length?`<div class="quotes"><h2>Words from founders<span>.</span></h2>${testimonials.map(({text,credit})=>`<figure><blockquote>“${text}”</blockquote><figcaption>${credit}</figcaption></figure>`).join('')}</div>`:''}
    </div>
  </section>`
  const brands=()=>`<section class="wrap block brand-work" id="websites">
    <div>${heading('Client work','Brands I’ve built for')}
      <p>From a fashion label to an online bookstore, I built each of these seven websites independently.</p>
      <div class="brand-stats">${[['Shopify','Shopify stores'],['WordPress','WordPress sites'],['React','React site']].map(([key,label])=>`<a href="${key==='React'?'work/spark-commerce.html':'projects.html#'+key.toLowerCase()}"><strong>${websites.filter(p=>p.tags[0]===key).length}</strong>${label}</a>`).join('')}</div>
      ${textLink('clients.html','Explore client work')}
    </div>
    <div class="brand-wall">${websites.map(p=>`<a href="work/${p.slug}.html" data-slug="${p.slug}" aria-label="View ${p.title} case study"><span>${p.slug==='brightshelf-books'?icon('book'):p.slug==='spark-commerce'?icon('bolt'):''}${wordmarks[p.slug]}</span></a>`).join('')}</div>
  </section>`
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
  return {about,approach,processDetails,selected,offers,webDetails,stories,brands,getInTouch}
}
