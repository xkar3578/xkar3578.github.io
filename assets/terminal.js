// Command palette for the public portfolio. All results come from the current build.
;(()=>{
  const trigger=document.querySelector('.terminal-open')
  if(!trigger||!window.HTMLDialogElement)return
  const projects=JSON.parse(document.getElementById('catalog').textContent)
  const base=new URL('.',document.querySelector('header .brand').href)
  const names=projects.map(p=>p.title)
  const commands=['about','skills','projects','services','contact','help']
  const history=[]
  let dialog,output,input,backTo,line,historyIndex=0
  trigger.hidden=false
  if(/Mac|iPhone|iPad/.test(navigator.platform))trigger.querySelector('kbd').textContent='⌘ K'
  trigger.onclick=openTerminal
  document.addEventListener('keydown',event=>{
    if(!(event.ctrlKey||event.metaKey)||event.altKey||event.shiftKey||event.key.toLowerCase()!=='k')return
    if(document.querySelector('dialog[open]')&&!dialog?.open)return
    event.preventDefault()
    if(event.repeat)return
    if(dialog?.open)dialog.close()
    else openTerminal()
  })

  function create(){
    dialog=document.createElement('dialog')
    dialog.className='command-window'
    dialog.setAttribute('aria-label','Portfolio terminal')
    dialog.innerHTML=`<div class="term-bar">
      <span class="term-dots" aria-hidden="true"></span><strong>usman@portfolio</strong>
      <button class="term-exit" aria-label="Close terminal">Esc</button>
    </div>
    <div class="term-body">
      <div class="term-line"><b>~/usman</b> <span>❯</span> <samp></samp></div>
      <div class="term-out" aria-live="polite" aria-atomic="true"></div>
      <div class="term-field"><span aria-hidden="true">❯</span>
        <input type="text" placeholder="Type a command or project name" aria-label="Portfolio command" maxlength="72" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button aria-label="Run command">↵</button>
      </div>
      <div class="term-choices"></div>
    </div>`
    document.body.append(dialog)
    line=dialog.querySelector('samp')
    input=dialog.querySelector('input')
    output=dialog.querySelector('.term-out')
    for(const name of commands){
      const button=document.createElement('button')
      button.textContent=name
      button.onclick=()=>run(name)
      dialog.querySelector('.term-choices').append(button)
    }
    dialog.querySelector('.term-field button').onclick=()=>run(input.value)
    dialog.querySelector('.term-exit').onclick=()=>dialog.close()
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
    dialog.onclose=()=>{
      dialog.remove()
      dialog=null
      backTo?.focus({preventScroll:true})
    }
    input.onkeydown=event=>{
      if(event.isComposing)return
      if(event.key==='Enter'){
        event.preventDefault()
        run(input.value)
      }else if(['ArrowUp','ArrowDown'].includes(event.key)){
        event.preventDefault()
        historyIndex=Math.max(0,Math.min(history.length,historyIndex+(event.key==='ArrowUp'?-1:1)))
        input.value=history[historyIndex]||''
      }
    }
  }
  function openTerminal(){
    if(dialog)return
    backTo=document.activeElement===document.body?trigger:document.activeElement
    create()
    run('about',false)
    dialog.showModal()
    if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
  }
  function text(value){
    const p=document.createElement('p')
    p.textContent=value
    output.append(p)
  }
  function result(label,path,note){
    const link=document.createElement('a')
    link.href=new URL(path,base)
    link.textContent=label
    if(note){
      const small=document.createElement('small')
      small.textContent=note
      link.append(small)
    }
    output.append(link)
  }
  function run(value,save=true){
    const query=value.trim()||'help'
    const cmd=query.toLowerCase()
    if(save){
      if(history.at(-1)!==query)history.push(query)
      if(history.length>30)history.shift()
      historyIndex=history.length
    }
    line.textContent=cmd==='clear'?'':query
    input.value=''
    output.replaceChildren()
    dialog.querySelectorAll('.term-choices button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===cmd)))
    if(cmd==='about'||cmd==='whoami'){
      text('Syed Usman Shah')
      text('Senior Full-Stack Developer · 6+ years')
      text('Faisalabad, Pakistan')
      result('More about me','about.html')
    }else if(cmd==='skills'||cmd==='stack'){
      text('Angular · React · TypeScript · React Native')
      text('ASP.NET Core · C# · SQL Server · PostgreSQL')
      text('Shopify · WordPress · WooCommerce')
      text('AI tools · Codex and Claude Code')
      result('Explore my toolkit','index.html#tools')
    }else if(cmd==='services'){
      text('Web, mobile and desktop apps, APIs and online stores.')
      result('Explore services','services.html')
      result('Start a project','contact.html')
    }else if(cmd==='contact'){
      result('Send a project brief','contact.html')
      for(const a of document.querySelectorAll('footer .directory > div:last-child a'))output.append(a.cloneNode(true))
    }else if(cmd==='help'){
      text('Choose a command below or search by name or technology.')
      text('Try “projects Angular”, “open HyperHQ” or “Shopify”.')
      text('↑ ↓ History · clear · Esc Close')
    }else if(cmd!=='clear'){
      const term=cmd.replace(/^(projects?|open|find)(\s+|$)/,'')
      const matches=projects.filter(p=>[p.slug,p.title,...p.stack].some(s=>s.toLowerCase().includes(term)))
      if(matches.length){
        for(const p of matches)result(p.title,'work/'+p.slug+'.html',p.stack.slice(0,2).join(' · '))
      }else{
        text('No matching project. Try “Angular”, “Fluuz” or “help”.')
        result('Browse all '+names.length+' projects','projects.html')
      }
    }
    output.scrollTop=0
    if(save&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
  }
})()
