const $ = selector => document.querySelector(selector)
const root = document.documentElement
const motion = matchMedia('(prefers-reduced-motion:no-preference)')
const theme = $('.theme')
function setMode(mode) {
  root.dataset.mode = mode
  theme.setAttribute('aria-label', mode === 'light' ? 'Use dark mode' : 'Use light mode')
}
setMode(root.dataset.mode || 'dark')
theme.onclick = () => {
  setMode(root.dataset.mode === 'light' ? 'dark' : 'light')
  try { localStorage.setItem('usman-mode', root.dataset.mode) } catch {}
}

const menu = $('.menu')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  $('#nav').classList.toggle('shown',open)
}
menu.onclick = event => {
  const open=menu.getAttribute('aria-expanded')==='false'
  toggle(open)
  if(open && event.detail===0)$('#nav a').focus()
}
$('#nav').addEventListener('click',event=>{
  if(event.target.closest('a'))toggle(false)
})
$('#nav').addEventListener('focusout',event=>{
  if(event.relatedTarget && !$('#nav').contains(event.relatedTarget) && event.relatedTarget!==menu)toggle(false)
})
matchMedia('(max-width:960px)').addEventListener('change',()=>toggle(false))
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && $('#nav').classList.contains('shown')) {
    toggle(false)
    menu.focus()
  }
})
for(const eventName of ['click','focusin'])document.addEventListener(eventName,event=>{
  if(!event.target.closest('.bar'))toggle(false)
})
if($('.filters')){
  const buttons = [...document.querySelectorAll('[data-filter]')]
  function filter(){
    const type=buttons.find(b=>b.dataset.filter.toLowerCase()===location.hash.slice(1))?.dataset.filter||'All'
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)))
    let count=0
    for(const card of document.querySelectorAll('[data-categories]')){
      const wasHidden=card.hidden
      card.hidden=type!=='All'&&!card.dataset.categories.split(' ').includes(type)
      card.querySelector('.card').classList.toggle('appear',wasHidden&&!card.hidden)
      if(!card.hidden)count++
    }
    $('.filters span').textContent=count+' project'+(count===1?'':'s')
  }
  buttons.forEach(button=>button.onclick=()=>{
    // Keep the controls in place when the chosen filter is also a section ID.
    const hash='#'+button.dataset.filter.toLowerCase()
    if(location.hash!==hash)history.pushState(null,'',hash)
    filter()
  })
  addEventListener('hashchange',filter)
  filter()
}

const expand=$('.enlarge')
if(expand){
  const viewer=document.createElement('dialog')
  viewer.setAttribute('aria-label','Project screenshot')
  const close=document.createElement('button')
  close.type='button'
  close.setAttribute('aria-label','Close screenshot')
  close.append($('.i-x').cloneNode(true))
  const img=expand.querySelector('img').cloneNode()
  const views=[...document.querySelectorAll('.views a')]
  const compare=$('.compare-open')
  if(compare){
    const split=$('.comparison')
    const slider=split.querySelector('input')
    const setSplit=()=>{
      split.style.setProperty('--split',slider.value+'%')
      slider.setAttribute('aria-valuetext',slider.value+'% desktop, '+(100-slider.value)+'% mobile')
    }
    slider.addEventListener('input',setSplit)
    setSplit()
    compare.hidden=false
    compare.onclick=()=>{
      if(!split.hidden){
        views[0].click()
        return
      }
      compare.setAttribute('aria-pressed','true')
      for(const view of views)view.setAttribute('aria-current','false')
      split.hidden=false
      expand.closest('figure').hidden=true
      slider.focus({preventScroll:true})
    }
  }
  const controls=document.createElement('div')
  controls.className='gallery-controls'
  const status=document.createElement('span')
  status.setAttribute('aria-live','polite')
  const caption=view=>(views.indexOf(view)+1)+' / '+views.length+' · '+view.textContent
  status.textContent=caption(views[0])
  function control(direction){
    const button=document.createElement('button')
    button.type='button'
    button.setAttribute('aria-label',direction===1?'Next screenshot':'Previous screenshot')
    button.append($('.next .i-right').cloneNode(true))
    button.onclick=()=>step(direction)
    return button
  }
  controls.append(control(-1),status,control(1))
  for(const view of views){
    view.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey)return
      event.preventDefault()
      if(compare){
        if(location.hash==='#compare')history.replaceState(null,'',location.pathname+location.search)
        compare.setAttribute('aria-pressed','false')
        $('.comparison').hidden=true
        expand.closest('figure').hidden=false
      }
      for(const tab of views)tab.setAttribute('aria-current',String(tab===view))
      expand.href=view.href
      status.textContent=caption(view)
      $('.position').textContent=(views.indexOf(view)+1)+' / '+views.length
      if($('.site-gallery')){
        expand.classList.toggle('phone-view',view.textContent==='Mobile')
        $('.shot-caption').textContent=view.dataset.alt
      }
      const visibleShot=expand.querySelector('img')
      visibleShot.classList.remove('swapping')
      void visibleShot.offsetWidth
      visibleShot.classList.add('swapping')
      for(const target of [img,expand.querySelector('img')]){
        target.src=view.href
        target.alt=view.dataset.alt
      }
      expand.setAttribute('aria-label','Enlarge '+view.textContent+' screenshot')
    }
  }
  if(compare){
    const openComparison=()=>{
      if(location.hash==='#compare'&&$('.comparison').hidden)compare.click()
    }
    openComparison()
    addEventListener('hashchange',openComparison)
  }
  let startX, startY
  function startGesture(event){
    if(event.touches.length===1)[startX,startY]=[event.touches[0].clientX,event.touches[0].clientY]
    else startX=undefined
  }
  function step(direction){
    const here=views.findIndex(a=>a.getAttribute('aria-current')==='true')
    img.classList.remove('zoom')
    views[(here+direction+views.length)%views.length].click()
    viewer.scrollTo(0,0)
  }
  function endGesture(event){
    if(startX===undefined||img.classList.contains('zoom'))return
    const dx=event.changedTouches[0].clientX-startX
    const dy=event.changedTouches[0].clientY-startY
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.8)step(dx<0?1:-1)
    startX=undefined
  }
  for(const el of [expand,img]){
    el.addEventListener('touchstart',startGesture,{passive:true})
    el.addEventListener('touchend',endGesture,{passive:true})
  }
  viewer.addEventListener('keydown',event=>{
    if(img.classList.contains('zoom'))return
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault()
      step(event.key==='ArrowRight'?1:-1)
    }
  })
  viewer.append(close,img,controls)
  document.body.append(viewer)
  expand.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    viewer.showModal()
  }
  close.onclick=()=>viewer.close()
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
  img.onclick=()=>img.classList.toggle('zoom')
  viewer.onclose=()=>{img.classList.remove('zoom');expand.focus({preventScroll:true})}
}
// Load a clip only when a visitor requests one. The link remains usable without JS.
for(const link of document.querySelectorAll('.watch')){
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!window.HTMLDialogElement)return
    event.preventDefault()
    const modal=document.createElement('dialog')
    modal.className='reel'
    modal.setAttribute('aria-label',link.dataset.demo+' demo')
    const heading=document.createElement('div')
    heading.className='film-title'
    heading.textContent=link.dataset.demo
    const close=document.createElement('button')
    close.type='button'
    close.setAttribute('aria-label','Close video')
    close.append($('.i-x').cloneNode(true))
    heading.append(close)
    const clip=document.createElement('video')
    clip.controls=true
    clip.playsInline=true
    clip.muted=true
    clip.src=link.href
    clip.setAttribute('aria-describedby','demo-description')
    const description=document.createElement('p')
    description.id='demo-description'
    description.textContent=link.dataset.description
    clip.onerror=()=>{
      const file=document.createElement('a')
      file.href=link.href
      file.textContent='Open video file'
      description.append(' ',file)
    }
    modal.append(heading,clip,description)
    document.body.append(modal)
    modal.onclose=()=>{
      clip.pause()
      modal.remove()
      link.focus({preventScroll:true})
    }
    close.onclick=()=>modal.close()
    modal.onclick=e=>{if(e.target===modal)modal.close()}
    modal.showModal()
    clip.play().catch(()=>{})
  })
}
if($('#copy')){
  const requested = new URLSearchParams(location.search).get('service')
  const selection = [...document.querySelectorAll('option[data-service]')].find(option=>option.dataset.service===requested)
  if(selection)selection.selected=true
  const copy=$('#copy')
  let timer
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(copy.dataset.email)
      $('#copy span').textContent='Email copied'
    }catch{
      const range=document.createRange()
      range.selectNodeContents($('.address'))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      $('#copy span').textContent='Email selected · Copy to clipboard'
    }
    clearTimeout(timer)
    timer=setTimeout(()=>$('#copy span').textContent='Copy email',3000)
  }
  const form=$('form')
  const action=form.querySelector('[type="submit"]')
  const notice=form.querySelector('.form-note')
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname)
  const online=location.protocol==='https:'
  const relay=!local&&online&&new URL(form.action).origin==='https://formsubmit.co'
  if(local)form.action='/api/inquiries'
  const note=local ? 'Local preview. Test inquiries are saved on this computer only.'
    : !online ? 'Open the live contact page to send your inquiry.'
    : relay ? 'FormSubmit emails your brief to me and keeps a copy for 30 days.' : ''
  notice.textContent=note
  action.disabled=!local&&!online
  form.addEventListener('input',()=>{
    if(!action.disabled&&notice.dataset.state){
      delete notice.dataset.state
      notice.textContent=note
    }
  })
  form.onsubmit=async event=>{
    event.preventDefault()
    if(action.disabled||form.elements._honey?.value)return
    const fields={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),
      type:form.elements.type.value,message:form.elements.message.value.trim()}
    if(!fields.message){
      notice.dataset.state='error'
      notice.textContent='Please add a short project description.'
      form.elements.message.focus()
      return
    }
    if(relay)Object.assign(fields,{_subject:'Portfolio inquiry | '+fields.type,_template:'table',_honey:''})
    action.disabled=true
    const inputs=[...form.querySelectorAll('input,select,textarea')]
    for(const field of inputs)field.disabled=true
    form.setAttribute('aria-busy','true')
    notice.dataset.state='sending'
    action.firstChild.textContent=local?'Saving… ':'Sending… '
    notice.textContent=local?'Saving your test inquiry…':'Sending your inquiry…'
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),local?12000:45000)
    try{
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify(fields),credentials:'omit',redirect:'error',signal:controller.signal})
      if(!response.ok)throw Error()
      const result=await response.json()
      const accepted=relay ? (result.success===true||result.success==='true')&&!/activat|confirm your email/i.test(result.message) : result.ok===true
      if(!accepted)throw Error()
      form.reset()
      if(selection)selection.selected=true
      notice.dataset.state='success'
      notice.textContent=local?'Test inquiry saved on this computer. No email was sent.':'Thanks! Your inquiry was sent. I’ll reply by email.'
    }catch{
      notice.dataset.state='error'
      notice.textContent='I couldn’t confirm receipt. Your brief is still here. Try again or use the direct email link.'
    }finally{
      clearTimeout(timeout)
      for(const field of inputs)field.disabled=false
      action.disabled=false
      action.firstChild.textContent='Send inquiry '
      form.removeAttribute('aria-busy')
    }
  }
}

const pointer=matchMedia('(hover:hover) and (pointer:fine)')
for(const button of document.querySelectorAll('.btn')){
  const reset=()=>{
    button.style.removeProperty('--dx')
    button.style.removeProperty('--dy')
  }
  button.addEventListener('pointermove',event=>{
    if(!motion.matches||!pointer.matches||event.pointerType==='touch')return
    const bounds=button.getBoundingClientRect()
    const x=(event.clientX-bounds.left)/bounds.width-.5
    const y=(event.clientY-bounds.top)/bounds.height-.5
    button.style.setProperty('--dx',x*Math.min(17,bounds.width*.1)+'px')
    button.style.setProperty('--dy',y*10+'px')
  },{passive:true})
  button.addEventListener('pointerleave',reset)
  button.addEventListener('pointercancel',reset)
  button.addEventListener('blur',reset)
  motion.addEventListener('change',reset)
}

const stills=[...document.querySelectorAll('.cards .capture')]
const inView=new Set()
const footer=$('footer')

if ('IntersectionObserver' in window) {
  const watchImages=new IntersectionObserver(changes=>{
    for(const e of changes) {
      if(e.isIntersecting)inView.add(e.target)
      else inView.delete(e.target)
    }
    scheduleScroll()
  },{rootMargin:'80px'})
  stills.forEach(el=>watchImages.observe(el))
}
// The artwork moves separately from the text so the reading position stays steady.
for (const surface of document.querySelectorAll('.cards .capture,.emblem')){
  function neutral(){
    surface.style.removeProperty('--rx')
    surface.style.removeProperty('--ry')
    surface.style.removeProperty('--shine')
  }
  surface.addEventListener('pointermove',e=>{
    if(!motion.matches||e.pointerType==='touch')return
    const box=surface.getBoundingClientRect()
    const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
    surface.style.setProperty('--ry',((x-.5)*13).toFixed(2)+'deg')
    surface.style.setProperty('--rx',((.5-y)*10).toFixed(2)+'deg')
    surface.style.setProperty('--shine',(x*130-15).toFixed(1)+'%')
  },{passive:true})
  surface.addEventListener('pointerleave',neutral)
  motion.addEventListener('change',neutral)
}
const hero=$('.hero')
const clamp=n=>Math.min(1,Math.max(0,n))
let scheduled=false
const header=$('header')
const progress=$('.progress')
const intro=$('.intro,.case-scene')
function syncScroll(){
  scheduled=false
  header.classList.toggle('pinned',scrollY>24)
  if(!motion.matches)return
  const extent=root.scrollHeight-innerHeight
  progress.style.setProperty('--read',extent?clamp(scrollY/extent):0)
  if(intro)intro.style.setProperty('--intro-pan',clamp(scrollY/intro.offsetHeight))
  if(footer){
    const foot=footer.getBoundingClientRect()
    if(foot.top<innerHeight)footer.style.setProperty('--distance',1-clamp((innerHeight-foot.top)/foot.height))
  }
  for(const still of inView){
    const rect=still.getBoundingClientRect()
    const offset=(rect.top+rect.height/2-innerHeight/2)/(innerHeight+rect.height)
    still.style.setProperty('--skew',(offset*15).toFixed(2)+'deg')
    still.style.setProperty('--travel',(offset*32).toFixed(2)+'px')
  }
  if(hero){
    const bounds=hero.getBoundingClientRect()
    hero.classList.toggle('past',bounds.bottom<0)
    if(bounds.bottom>0)hero.style.setProperty('--drift',clamp(-bounds.top/bounds.height).toFixed(4))
  }
}
function scheduleScroll(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(syncScroll)
}
// Keep the hero's load sequence separate. Each entry below is a single
// reading unit, so a long section never finishes before its last row appears.
const revealTargets = document.querySelectorAll([
  '.section-title', '.profile-grid article', '.figures > *', '.brief-banner',
  '.orbits', '.tool-info', '.project-deck', '.deck-info', '.stack span', '.flow li', '.flow > .textlink',
  '.picks .row > .textlink', '.pick', '.offers > .lead', '.platform > *',
  '.other-offers', '.home-faq > div:first-child', 'details',
  '.reach > div:first-child > p', '.ways > a', '.directory > div', '.end',
  '.bio > div:first-child', '.timeline > div', '#toolkit > h2', '#toolkit > .over',
  '.skills > div', '.milestones section', '.service', '.web-specialties section',
  '.more', '.cards > article', '.contact > *', '.story figure',
  '.casecopy > div', '.casecopy aside', '.next'
].join(','))
const entrances = []
function revealRows(entries){
  // Use the actual row positions, including after filtering and on narrow screens.
  const rows = new Map()
  for(const {target, isIntersecting, boundingClientRect:box} of entries){
    if(!isIntersecting || target.dataset.reveal !== 'waiting') continue
    if(box.top < innerHeight * .25 || target.matches(':focus-within, :target')){
      // Page jumps and keyboard navigation should show their destination immediately.
      delete target.dataset.reveal
      continue
    }
    const parent = target.parentElement
    const last = rows.get(parent)
    const index = last && Math.abs(last.top - box.top) < 8 ? last.index + 1 : 0
    rows.set(parent,{top:box.top,index})
    const stagger = target.matches('.stack span') ? 38 : 105
    target.style.setProperty('--lag',Math.min(index * stagger, 315)+'ms')
    target.dataset.reveal = 'in'
  }
}
function initializeMotion(){
  for(const observer of entrances.splice(0)) observer.disconnect()
  for(const el of revealTargets){
    delete el.dataset.reveal
    el.style.removeProperty('--lag')
  }
  syncScroll()
  if(!motion.matches){
    hero?.style.removeProperty('--drift')
    intro?.style.removeProperty('--intro-pan')
    return
  }
  if(!('IntersectionObserver' in window))return
  // A small inset makes the entrance visible. A wider reset zone prevents
  // flicker when a touch scroll bounces or pauses near the bottom edge.
  const enter = new IntersectionObserver(revealRows,{rootMargin:'0px 0px -60px'})
  const reset = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting,boundingClientRect:box} of entries){
      if(isIntersecting || target.matches(':focus-within')) continue
      if(box.top >= innerHeight || !box.height) target.dataset.reveal = 'waiting'
      else delete target.dataset.reveal
    }
  },{rootMargin:'0px 0px 100px'})
  entrances.push(enter,reset)
  const pending = [...revealTargets].filter(el=>el.getBoundingClientRect().top >= innerHeight - 60)
  for(const el of pending) el.dataset.reveal = 'waiting'
  for(const el of revealTargets){
    enter.observe(el)
    reset.observe(el)
  }
}
document.addEventListener('focusin',event=>{
  const item=event.target.closest('[data-reveal]')
  // Keyboard focus must be visible immediately. Canceling a moving button's
  // animation on mouse focus can shift it out from under the pending click.
  if(item && (item.dataset.reveal==='waiting' || event.target.matches(':focus-visible')))delete item.dataset.reveal
})
initializeMotion()
addEventListener('scroll',scheduleScroll,{passive:true})
addEventListener('resize',scheduleScroll)
addEventListener('pageshow',scheduleScroll)
document.fonts?.ready.then(scheduleScroll)
motion.addEventListener('change',initializeMotion)
