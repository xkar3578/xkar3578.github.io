// Standalone trail. The browser controls the pointer, including hover and text selection.
(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
  const native = 'input, textarea, select, label, [contenteditable], :disabled, video, iframe, dialog'
  const canvas = document.createElement('canvas')
  canvas.className = 'silk-trail'
  canvas.setAttribute('aria-hidden','true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const lifetime = 370
  const reach = 275
  const thread = []
  let frame, listeners

  function resize() {
    // Bound the backing store on large or high-density screens.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(8300000/(innerWidth*innerHeight)))
    canvas.width = Math.ceil(innerWidth*ratio)
    canvas.height = Math.ceil(innerHeight*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }

  function trail(x,y) {
    const time = performance.now()
    const last = thread.at(-1)
    if (last) {
      const dx=x-last.x, dy=y-last.y
      const distance=Math.hypot(dx,dy)
      if (distance < 1) return
      // Keep a short, even curve on both high-polling mice and fast swipes.
      const count = Math.min(64,Math.ceil(distance/5))
      for (let i=1;i<=count;i++) {
        const u=i/count
        thread.push({
          x:last.x+dx*u, y:last.y+dy*u,
          time:time-(1-u)*Math.min(40,time-last.time),
          length:last.length+distance*u
        })
      }
      while (thread[0].length < last.length+distance-reach) thread.shift()
      if (!frame) frame = requestAnimationFrame(draw)
    } else {
      thread.push({x,y,time,length:0})
    }
  }

  function stroke(x,y,endX,endY,color,width,alpha) {
    ctx.globalAlpha = alpha
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(endX,endY)
    ctx.stroke()
  }

  function draw(time) {
    frame = 0
    ctx.clearRect(0,0,innerWidth,innerHeight)
    const day = document.documentElement.dataset.mode === 'light'
    const copper = day ? '#a23c12' : '#ff915a'
    const gold = day ? '#713519' : '#ffdb9d'
    ctx.lineCap = 'round'
    while (thread.length>1 && time-thread[0].time>=lifetime) thread.shift()
    const head = thread.at(-1)
    if (thread.length>1) {
      const length = head.length-thread[0].length
      const strength = Math.min(1,length/55)
      let leftX=head.x, leftY=head.y, rightX=head.x, rightY=head.y
      for (let i=thread.length-2;i>=0;i--) {
        const p=thread[i], next=thread[i+1], prev=thread[i-1] || p
        const u=(head.length-p.length)/length
        const fade=strength*(1-u)*(1-Math.max(0,time-p.time)/lifetime)
        // Offset both threads across the local direction of travel, like a folded ribbon.
        const angle=Math.atan2(next.y-prev.y,next.x-prev.x)
        const spread=strength*6.8*Math.sin(Math.PI*u)*Math.cos(5.8*u)
        const dx=spread*Math.sin(angle), dy=-spread*Math.cos(angle)
        const width=.55+1.9*fade
        stroke(leftX,leftY,p.x+dx,p.y+dy,copper,3.5*width,.16*fade)
        stroke(leftX,leftY,p.x+dx,p.y+dy,copper,width,fade)
        stroke(rightX,rightY,p.x-dx,p.y-dy,gold,.72*width,.94*fade)
        leftX=p.x+dx
        leftY=p.y+dy
        rightX=p.x-dx
        rightY=p.y-dy
      }
    }
    if (thread.length>1) frame = requestAnimationFrame(draw)
  }

  function clear() {
    if (!thread.length) return
    cancelAnimationFrame(frame)
    frame = 0
    thread.length = 0
    ctx.clearRect(0,0,innerWidth,innerHeight)
  }

  function update(event) {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element) ||
        event.target.closest(native) || document.querySelector('dialog[open]')) return clear()
    trail(event.clientX,event.clientY)
  }

  function configure() {
    clear()
    listeners?.abort()
    if (!enabled.matches) {
      canvas.remove()
      canvas.width = canvas.height = 0
      return
    }
    document.body.append(canvas)
    resize()
    listeners = new AbortController()
    const options = {passive:true, signal:listeners.signal}
    addEventListener('resize',resize,options)
    addEventListener('pointermove',update,options)
    addEventListener('pointerout',event=>{if(!event.relatedTarget)clear()},options)
    for (const type of ['pointercancel','blur','dragstart','pagehide','keydown']) addEventListener(type,clear,options)
    document.addEventListener('visibilitychange',clear,options)
  }
  enabled.addEventListener('change',configure)
  configure()
})()
