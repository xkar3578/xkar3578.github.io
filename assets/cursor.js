// Only take over after real mouse movement. Keep the tip and its trailing arc
// on separate layers so that the click point never lags behind the mouse.
(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
  const cursor = document.createElement('div')
  cursor.hidden = true
  cursor.className = 'copper-cursor'
  cursor.setAttribute('aria-hidden', 'true')
  cursor.innerHTML = `
    <div class="orbit">
      <svg viewBox="-24 -24 48 48" fill="currentColor">
        <path d="M-19 1a19 19 0 0 1 35-11C7-24-17-20-19 1Z"/>
        <path d="M19-1a19 19 0 0 1-35 11C-7 24 17 20 19-1Z"/>
        <path class="glint" d="M16-15q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z"/>
      </svg>
    </div>
    <div class="tip">
      <svg class="nib" width="27" height="28" viewBox="0 0 27 28">
        <defs>
          <linearGradient id="copper-edge" x1="0" y1="0" x2="1" y2="0.4">
            <stop stop-color="#fff1d4"/><stop offset=".4" stop-color="#ffad73"/>
            <stop offset=".76" stop-color="#ea743b"/><stop offset="1" stop-color="#ffc08d"/>
          </linearGradient>
          <linearGradient id="silver-fold" x1=".1" y1="0" x2=".8" y2="1">
            <stop stop-color="#fffaf4"/><stop offset=".5" stop-color="#ffe3c7"/>
            <stop offset=".8" stop-color="#96a5a8"/><stop offset="1" stop-color="#f7faf9"/>
          </linearGradient>
        </defs>
        <path d="M2 2 24 13.5 14 16 9 25Z" fill="url(#copper-edge)" stroke="#24180f" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>
        <path d="M2 2 14 16 9 25Z" fill="url(#silver-fold)"/>
        <path d="M2 2 14 16 24 13.5 14.7 14.2Z" fill="#96431d"/>
        <path d="M2 2 24 13.5 14 16 9 25Z" fill="none" stroke="#fff1d8" stroke-width=".85" stroke-linejoin="round"/>
      </svg>
      <div class="lens">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path class="open-project" d="M5 19 19 5M6 5h13v13"/>
          <path class="zoom-photo" d="M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM7 10.5h7M10.5 7v7"/>
        </svg>
      </div>
    </div>`

  const tip = cursor.querySelector('.tip')
  const orbit = cursor.querySelector('.orbit')
  const body = document.body
  const native = 'input, textarea, select, label, [contenteditable], :disabled, video, iframe, dialog'
  const previews = '.pick-image, .card .capture, .site-preview, .shot, .emblem, .outcome-image'
  let active = false
  let lastTarget

  function hide() {
    if (!active) return
    body.classList.remove('copper-active')
    cursor.classList.remove('pressed')
    active = false
    lastTarget = null
  }

  function update(event) {
    const target = event.target
    if (event.pointerType !== 'mouse' || !(target instanceof Element)) return hide()
    if (target !== lastTarget) {
      if (target.closest(native) || document.querySelector('dialog[open]')) return hide()
      const mode = target.closest('.enlarge') ? 'zoom' :
        target.closest(previews) ? 'project' :
        target.closest('a, button, summary') ? 'link' : 'default'
      if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode
      lastTarget = target
    }
    const location = 'translate3d('+event.clientX+'px,'+event.clientY+'px,0)'
    tip.style.transform = location
    orbit.style.transform = location
    if (!active) {
      active = true
      body.classList.add('copper-active')
    }
  }

  let listeners
  function configure() {
    hide()
    listeners?.abort()
    if (!enabled.matches) {
      cursor.remove()
      return
    }
    body.append(cursor)
    listeners = new AbortController()
    const options = {passive:true, signal:listeners.signal}
    addEventListener('pointermove',update,options)
    // Scrolling may move a new link under a stationary mouse.
    addEventListener('pointerover',event=>{if(active)update(event)},options)
    addEventListener('pointerout',event=>{if(!event.relatedTarget)hide()},options)
    addEventListener('pointerdown',event=>{
      if (event.pointerType !== 'mouse' || event.button !== 0) return hide()
      if (active) cursor.classList.add('pressed')
    },options)
    addEventListener('pointerup',()=>cursor.classList.remove('pressed'),options)
    addEventListener('keydown',event=>{if(event.key==='Tab')hide()},options)
    for (const type of ['pointercancel','blur','dragstart','pagehide']) addEventListener(type,hide,options)
    document.addEventListener('visibilitychange',hide,options)
  }
  enabled.addEventListener('change',configure)
  configure()
})()
