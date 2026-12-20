// Fireflies. Move the star at pointer speed and animate only the light it leaves behind.
(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
  const native = 'input, textarea, select, label, [contenteditable], :disabled, video, iframe, dialog'
  const previews = '.pick-image, .card .capture, .site-preview, .shot, .emblem, .outcome-image'
  const star = 'M0-1.25C.12-.29 .2-.14 1 0C.2.14 .12.29 0 1.25C-.12.29-.2.14-1 0C-.2-.14-.12-.29 0-1.25Z'
  const cursor = document.createElement('div')
  cursor.hidden = true
  cursor.className = 'copper-cursor'
  cursor.setAttribute('aria-hidden','true')
  cursor.innerHTML = `
    <canvas class="fireflies"></canvas>
    <div class="tip">
      <svg viewBox="-18 -18 36 36" width="36" height="36">
        <path d="${star}" transform="scale(13)" fill="#1c130e"/>
        <path d="${star}" transform="scale(11)" fill="var(--spark)"/>
        <path d="${star}" transform="scale(7)" fill="#fff9e6"/>
        <path d="${star}" transform="translate(10 -9) rotate(17) scale(3.7)" fill="var(--glint)"/>
        <path d="${star}" transform="translate(-11 8) scale(4)" fill="var(--spark)" class="hover-star"/>
      </svg>
    </div>`
  const tip = cursor.querySelector('.tip')
  const canvas = cursor.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !window.Path2D) return
  const sparkle = new Path2D(star)
  const lifetime = 660
  const sparks = []
  let previous, burst, frame, listeners, active = false
  let serial = 0

  function resize() {
    // Bound the backing store on large or high-density screens.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(8300000/(innerWidth*innerHeight)))
    canvas.width = Math.ceil(innerWidth*ratio)
    canvas.height = Math.ceil(innerHeight*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }

  function glint(x,y,radius,angle,color,opacity) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(radius,radius)
    ctx.fillStyle = color
    ctx.globalAlpha = opacity
    ctx.fill(sparkle)
    ctx.restore()
  }

  function draw(time) {
    frame = 0
    ctx.clearRect(0,0,innerWidth,innerHeight)
    const day = document.documentElement.dataset.mode === 'light'
    const hot = day ? '#ae4617' : '#ff9559'
    const soft = day ? '#603320' : '#ffcf99'
    const glow = day ? '#a13e14' : '#ff7842'
    while (sparks.length && time-sparks[0].born >= lifetime) sparks.shift()
    for (const spark of sparks) {
      const age = Math.max(0,(time-spark.born)/lifetime)
      const opacity = 1-age
      const x = spark.x + spark.dx*age
      const y = spark.y + spark.dy*age - 18*age*age
      const r = .6 + 2*opacity
      const color = spark.id%4 === 0 ? soft : hot
      const halo = ctx.createRadialGradient(x,y,0,x,y,r*3.8)
      halo.addColorStop(0,glow)
      halo.addColorStop(1,glow+'00')
      ctx.globalAlpha = .42*opacity
      ctx.fillStyle = halo
      ctx.fillRect(x-r*4,y-r*4,r*8,r*8)
      if (spark.id%4 === 1) {
        glint(x,y,r*2.5,.3*Math.sin(spark.id),color,opacity)
      } else {
        ctx.globalAlpha = opacity
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x,y,r*.72,0,Math.PI*2)
        ctx.fill()
      }
    }
    if (burst) {
      const t = Math.max(0,(time-burst.born)/440)
      if (t >= 1) burst = null
      else {
        const radius = 9+32*(1-(1-t)**3)
        for (const scale of [1,.75]) {
          ctx.globalAlpha = (1-t)*scale
          ctx.strokeStyle = scale === 1 ? hot : soft
          ctx.lineWidth = scale === 1 ? 1.8 : 1
          ctx.beginPath()
          ctx.arc(burst.x,burst.y,radius*scale,0,Math.PI*2)
          ctx.stroke()
        }
        for (let i=0;i<9;i++) {
          const a = Math.PI*2*i/9+.3
          const d = radius*(1+(i%3)*.25)
          glint(burst.x+d*Math.cos(a),burst.y+d*Math.sin(a),4,a,hot,1-t)
        }
      }
    }
    if (sparks.length || burst) frame = requestAnimationFrame(draw)
  }

  function trail(x,y) {
    const now = performance.now()
    if (previous) {
      const dx = x-previous.x, dy = y-previous.y
      const distance = Math.hypot(dx,dy)
      if (distance < 2) return
      // Interpolate rapid movements and limit emission on high-polling mice.
      const elapsed = now-previous.time
      if (elapsed < 15 && distance < 10) return
      const count = Math.min(8,Math.ceil(distance/13))
      for (let i=1;i<=count;i++) {
        const u = i/count
        const id = serial++
        sparks.push({
          id, x:previous.x+dx*u, y:previous.y+dy*u,
          dx:21*Math.cos(id*1.31), dy:24*Math.sin(id*3.47),
          born:now-(1-u)*Math.min(32,elapsed)
        })
      }
      if (sparks.length > 42) sparks.splice(0,sparks.length-42)
      if (!frame) frame = requestAnimationFrame(draw)
    }
    previous = {x,y,time:now}
  }

  function hide() {
    if (!active) return
    active = false
    document.body.classList.remove('copper-active')
    cursor.classList.remove('pressed')
    cancelAnimationFrame(frame)
    frame = 0
    previous = burst = null
    sparks.length = 0
    ctx.clearRect(0,0,innerWidth,innerHeight)
  }

  function update(event) {
    const {target,clientX:x,clientY:y} = event
    if (event.pointerType !== 'mouse' || !(target instanceof Element) ||
        target.closest(native) || document.querySelector('dialog[open]')) return hide()
    const mode = target.closest('.enlarge') ? 'zoom' :
      target.closest(previews) ? 'project' :
      target.closest('a, button, summary') ? 'link' : 'default'
    if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode
    tip.style.transform = 'translate3d('+x+'px,'+y+'px,0)'
    if (!active) {
      active = true
      document.body.classList.add('copper-active')
    }
    trail(x,y)
  }

  function configure() {
    hide()
    listeners?.abort()
    if (!enabled.matches) {
      cursor.remove()
      canvas.width = canvas.height = 0
      return
    }
    document.body.append(cursor)
    resize()
    listeners = new AbortController()
    const options = {passive:true, signal:listeners.signal}
    addEventListener('resize',resize,options)
    addEventListener('pointermove',update,options)
    // Scrolling may move a new link under a stationary mouse.
    addEventListener('pointerover',event=>{if(active)update(event)},options)
    addEventListener('pointerout',event=>{if(!event.relatedTarget)hide()},options)
    addEventListener('pointerdown',event=>{
      if (event.pointerType !== 'mouse' || event.button !== 0) return hide()
      if (!active) return
      cursor.classList.add('pressed')
      burst = {x:event.clientX,y:event.clientY,born:performance.now()}
      if (!frame) frame = requestAnimationFrame(draw)
    },options)
    addEventListener('pointerup',()=>cursor.classList.remove('pressed'),options)
    addEventListener('keydown',event=>{if(event.key==='Tab')hide()},options)
    for (const type of ['pointercancel','blur','dragstart','pagehide']) addEventListener(type,hide,options)
    document.addEventListener('visibilitychange',hide,options)
  }
  enabled.addEventListener('change',configure)
  configure()
})()
