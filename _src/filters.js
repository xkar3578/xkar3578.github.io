// Run before the first button is parsed, without waiting for deferred scripts.
{
  const archive=document.currentScript.parentElement
  const filter=()=>{
    const buttons=[...archive.querySelectorAll('[data-filter]')]
    const active=buttons.find(b=>b.dataset.filter.toLowerCase()===location.hash.slice(1))||buttons[0]
    if(!active)return
    const {filter:type,count}=active.dataset
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===active)))
    for(const card of archive.querySelectorAll('[data-categories]')){
      const wasHidden=card.hidden
      card.hidden=type!=='All'&&!card.dataset.categories.split(' ').includes(type)
      card.querySelector('.card')?.classList.toggle('appear',wasHidden&&!card.hidden)
    }
    const status=archive.querySelector('[role="status"]')
    if(status)status.textContent=count+' project'+(count==='1'?'':'s')
  }
  archive.addEventListener('click',event=>{
    const button=event.target.closest('[data-filter]')
    if(!button)return
    // Keep the controls in place when the chosen filter is also a section ID.
    const hash='#'+button.dataset.filter.toLowerCase()
    if(location.hash!==hash)history.pushState(null,'',hash)
    filter()
  })
  addEventListener('hashchange',filter)
  // Apply deep links and early taps to any cards that arrived after the tap.
  document.addEventListener('readystatechange',filter,{once:true})
}
