// Home page enhancements. The generated links remain available without scripting.
;(()=>{
  const prefers=matchMedia('(prefers-reduced-motion: reduce)')
  const orbit=document.querySelector('.orbits')
  const tools=[...orbit.querySelectorAll('button')]
  const groups=[...document.querySelectorAll('.tool-group')]
  const controls=document.querySelector('.tool-controls')
  const count=tools.length
  const tau=2*Math.PI
  const step=tau/(count-1)
  let active=0,frame=0
  // Keep the selected logo in the middle. The outer icons travel along
  // the ellipse, even when someone reverses direction during a switch.
  const states=tools.map(()=>({angle:0,radius:0}))
  function draw(){
    states.forEach(({angle,radius},i)=>{
      const style=tools[i].style
      const depth=(1+Math.cos(angle))/2
      style.setProperty('--ox',50+radius*Math.sin(angle)*244/6+'%')
      style.setProperty('--oy',(216+radius*(28+Math.cos(angle)*205))/5.12+'%')
      style.setProperty('--size',1.57*(1-radius)+radius*(.91+.11*depth))
      // Move the upper labels away from the logo on narrow displays.
      style.setProperty('--outset',Math.sin(angle)*Math.max(0,-Math.cos(angle))*2.3)
      style.zIndex=Math.round(20*(1-radius)+depth*8)
    })
  }
  function selectTool(index,instant=false){
    cancelAnimationFrame(frame)
    const direction=(index-active+count)%count>count/2?1:-1
    active=(index+count)%count
    // Start receiving screenshots before the next panel fades in, even
    // in browsers that delay lazy loading on previously invisible nodes.
    if(!instant)for(const image of groups[active].querySelectorAll('img'))image.loading='eager'
    const paths=tools.map((tool,i)=>{
      const slot=(i-active+count)%count
      tool.setAttribute('aria-pressed',String(!slot))
      groups[i].inert=!!slot
      const {angle,radius}=states[i]
      const to=slot?(slot-.5)*step:angle
      const turn=Math.atan2(Math.sin(to-angle),Math.cos(to-angle))
      const arc=Math.abs(turn)>Math.PI-.001?direction*Math.PI:turn
      return {start:radius?angle:to,arc:radius?arc:0,radius,change:(slot?1:0)-radius}
    })
    const begin=performance.now()
    function rotate(now){
      const progress=instant||prefers.matches?1:Math.min(1,Math.max(0,(now-begin)/640))
      const t=(1-Math.cos(Math.PI*progress))/2
      paths.forEach(({start,arc,radius,change},i)=>{
        states[i].angle=start+arc*t
        states[i].radius=radius+change*t
      })
      draw()
      orbit.classList.toggle('turning',progress<.76)
      if(progress<1)frame=requestAnimationFrame(rotate)
    }
    rotate(begin)
  }
  tools.forEach((button,i)=>{
    button.addEventListener('click',()=>{if(active!==i)selectTool(i)})
    button.addEventListener('keydown',e=>{
      const dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
      if(!dir)return
      e.preventDefault()
      selectTool(i+dir)
      tools[active].focus({preventScroll:true})
    })
  })
  controls.firstElementChild.onclick=()=>selectTool(active-1)
  controls.lastElementChild.onclick=()=>selectTool(active+1)
  controls.hidden=false
  orbit.classList.add('interactive')
  selectTool(0,true)

  // Pointer light only moves the central artwork. All hit areas stay put.
  const map=orbit.querySelector('.tool-map')
  function rest(){
    map.style.removeProperty('--light-x')
    map.style.removeProperty('--light-y')
  }
  map.addEventListener('pointermove',event=>{
    if(prefers.matches||event.pointerType==='touch')return
    const bounds=map.getBoundingClientRect()
    map.style.setProperty('--light-x',((event.clientX-bounds.left)/bounds.width-.5).toFixed(3))
    map.style.setProperty('--light-y',((event.clientY-bounds.top)/bounds.height-.5).toFixed(3))
  },{passive:true})
  map.addEventListener('pointerleave',rest)
  prefers.addEventListener('change',rest)

  const region=document.querySelector('.showcase')
  const deck=region.querySelector('.project-deck')
  const pile=deck.querySelector('.sheets')
  const cards=[...pile.children]
  const details=[...region.querySelectorAll('.deck-copy')]
  const pager=region.querySelector('.deck-pager')
  let index=0
  function show(step){
    index=(index+step+cards.length)%cards.length
    cards.forEach((card,i)=>{
      const layer=(i-index+cards.length)%cards.length
      card.dataset.layer=layer
      card.inert=layer!==0
      card.setAttribute('aria-hidden',String(layer!==0))
      details[i].hidden=layer!==0
    })
    pager.querySelector('b').textContent=String(index+1).padStart(2,'0')
  }
  region.classList.add('interactive')
  pager.hidden=false
  show(0)
  pager.firstElementChild.onclick=()=>show(-1)
  pager.lastElementChild.onclick=()=>show(1)
  region.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    show(e.key==='ArrowLeft'?-1:1)
    if(!pager.contains(e.target))cards[index].focus({preventScroll:true})
  })

  let gesture=null,swiped=false
  deck.addEventListener('dragstart',e=>e.preventDefault())
  deck.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    swiped=false
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  function resetTilt(){
    pile.style.removeProperty('--pitch')
    pile.style.removeProperty('--yaw')
    pile.style.removeProperty('--swipe')
  }
  deck.addEventListener('pointermove',e=>{
    const bounds=deck.getBoundingClientRect()
    if(gesture?.id===e.pointerId){
      const dx=e.clientX-gesture.x
      if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-gesture.y)*1.3){
        swiped=true
        deck.setPointerCapture(e.pointerId)
        if(!prefers.matches)pile.style.setProperty('--swipe',Math.max(-52,Math.min(52,dx*.28))+'px')
      }
    }
    if(e.pointerType==='touch'||prefers.matches)return
    pile.style.setProperty('--pitch',(.5-(e.clientY-bounds.top)/bounds.height)*18+'deg')
    pile.style.setProperty('--yaw',((e.clientX-bounds.left)/bounds.width-.5)*24+'deg')
  },{passive:true})
  deck.addEventListener('pointerup',e=>{
    if(gesture?.id!==e.pointerId)return
    const dx=e.clientX-gesture.x
    if(swiped&&Math.abs(dx)>34)show(dx>0?-1:1)
    gesture=null
    resetTilt()
  })
  deck.addEventListener('pointerleave',e=>{
    if(!deck.hasPointerCapture(e.pointerId)){gesture=null;resetTilt()}
  })
  deck.addEventListener('pointercancel',()=>{gesture=null;resetTilt()})
  deck.addEventListener('click',e=>{if(e.detail&&swiped)e.preventDefault()})
  prefers.addEventListener('change',resetTilt)
})()
