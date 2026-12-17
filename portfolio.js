'use strict'

const root = document.documentElement
const header = document.querySelector('.topbar')
const navigation = document.querySelector('#navigation')
const menuButton = document.querySelector('.nav-toggle')
const themeButton = document.querySelector('.theme-toggle')
const sections = [...navigation.querySelectorAll('a')].map(link => ({
  link, section: document.querySelector(link.hash)
}))

function updateThemeLabel() {
  const label = root.dataset.theme === 'night' ? 'Switch to light mode' : 'Switch to dark mode'
  themeButton.title = label
  themeButton.setAttribute('aria-label', label)
  document.querySelector('[name="theme-color"]').content = root.dataset.theme === 'night' ? '#010d2a' : '#e9fbfa'
}

themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night'
  try { localStorage.setItem('usman-theme', root.dataset.theme) } catch {}
  updateThemeLabel()
})
updateThemeLabel()

function menu(open) {
  header.classList.toggle('menu-open', open)
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  menuButton.querySelector('use').setAttribute('href', open ? '#close' : '#menu')
}

menuButton.addEventListener('click', event => {
  const opening = !header.classList.contains('menu-open')
  menu(opening)
  if (opening && event.detail === 0) sections[0].link.focus()
})
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target) && event.target.closest('button') !== themeButton) menu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    menu(false)
    menuButton.focus()
  }
})
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false)
})
window.matchMedia('(max-width: 820px)').addEventListener('change', () => menu(false))

let activeLink
function syncNavigation() {
  header.classList.toggle('solid', window.scrollY > 20)
  const reference = header.offsetHeight + 75
  const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2
  const current = atEnd ? sections.at(-1) : sections.filter(({section}) => section.getBoundingClientRect().top <= reference).pop()
  const link = current?.link || sections[0].link
  if (activeLink === link) return
  for (const item of sections) item.link.removeAttribute('aria-current')
  link.setAttribute('aria-current', 'location')
  activeLink = link
}
window.addEventListener('scroll', syncNavigation, { passive: true })
window.addEventListener('resize', syncNavigation)
syncNavigation()

// Keep the original order for the detail views while rotating the visible row.
const cards = document.querySelector('#cards')
const projects = [...cards.children]
const statusText = document.querySelector('#project-status')
const viewAll = document.querySelector('#all-projects')
const totalLabel = 'View all ' + projects.length
viewAll.textContent = totalLabel
viewAll.addEventListener('click', () => {
  const expanded = cards.classList.toggle('expanded')
  viewAll.setAttribute('aria-expanded', String(expanded))
  viewAll.textContent = expanded ? 'Show fewer' : totalLabel
  if (expanded) cards.replaceChildren(...projects)
  statusText.textContent = expanded ? 'All ' + projects.length + ' projects are visible.' : 'Showing featured projects.'
})
const dialog = document.querySelector('#case')
const closeButton = document.querySelector('.case-close')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function rotate(direction) {
  if (cards.classList.contains('expanded')) return
  if (direction > 0) cards.append(cards.firstElementChild)
  else cards.prepend(cards.lastElementChild)
  const visible = [...cards.children].filter(card => card.offsetWidth)
  statusText.textContent = 'Showing ' + visible.map(card => card.querySelector('h3').textContent.trim()).join(', ')
  if (!reducedMotion.matches) {
    cards.animate([
      {opacity: .55, transform: 'translateX(' + direction * 12 + 'px)'},
      {opacity: 1, transform: 'translateX(0)'}
    ], {duration: 210, easing: 'ease-out'})
  }
}
document.querySelector('.next').addEventListener('click', () => rotate(1))
document.querySelector('.prev').addEventListener('click', () => rotate(-1))
let startTouch
cards.addEventListener('touchstart', event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null
}, {passive: true})
cards.addEventListener('touchend', event => {
  if (!startTouch) return
  const dx = startTouch.clientX - event.changedTouches[0].clientX
  const dy = startTouch.clientY - event.changedTouches[0].clientY
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) rotate(Math.sign(dx))
  startTouch = null
}, {passive: true})

let currentProject
function showProject(project) {
  currentProject = project
  const copy = document.createElement('div')
  copy.className = 'case-copy'
  const heading = document.createElement('h2')
  heading.id = 'case-title'
  heading.textContent = project.querySelector('h3').textContent.trim()
  const website = document.querySelector('#case-link')
  website.hidden = !project.dataset.url
  if (project.dataset.url) website.href = project.dataset.url
  else website.removeAttribute('href')
  copy.append(heading, project.querySelector('p').cloneNode(true),
    project.querySelector('.tags').cloneNode(true), project.querySelector('template').content.cloneNode(true))
  document.querySelector('#case-content').replaceChildren(project.querySelector('img').cloneNode(), copy)
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  closeButton.focus({preventScroll: true})
}

// Each project has a URL fragment so readers can bookmark or share it.
function syncProject() {
  const project = projects.find(card => location.hash === '#' + card.dataset.slug)
  if (project) {
    if (!dialog.open || project !== currentProject) showProject(project)
  } else if (dialog.open) dialog.close()
}
projects.forEach(project => {
  project.querySelector('button').addEventListener('click', () => {
    history.pushState({fromGallery: true}, '', '#' + project.dataset.slug)
    showProject(project)
  })
})
function exitProject() {
  if (history.state?.fromGallery) history.back()
  else {
    history.replaceState(null, '', '#projects')
    dialog.close()
    document.querySelector('#projects').scrollIntoView()
  }
}
closeButton.addEventListener('click', exitProject)
dialog.addEventListener('cancel', event => {
  event.preventDefault()
  exitProject()
})
dialog.addEventListener('click', event => {
  if (event.target === dialog) exitProject()
})
document.querySelector('#case-next').addEventListener('click', () => {
  const next = projects[(projects.indexOf(currentProject) + 1) % projects.length]
  history.replaceState(history.state, '', '#' + next.dataset.slug)
  showProject(next)
})
window.addEventListener('popstate', syncProject)
window.addEventListener('hashchange', syncProject)
syncProject()

const copyButton = document.querySelector('#copy-email')
const feedback = document.querySelector('#copy-status')
const email = document.querySelector('.email-row a')
let resetFeedback
copyButton.addEventListener('click', async () => {
  let copied = false
  try {
    await navigator.clipboard.writeText(email.textContent.trim())
    copied = true
  } catch {
    // File URLs and some browsers restrict Clipboard API access.
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    try { copied = document.execCommand('copy') } catch {}
    if (copied) selection.removeAllRanges()
  }
  feedback.textContent = copied ? 'Email copied' : 'Select and copy the address above.'
  const icon = copyButton.querySelector('use')
  if (copied) icon.setAttribute('href', '#check')
  clearTimeout(resetFeedback)
  resetFeedback = setTimeout(() => {
    icon.setAttribute('href', '#copy')
    feedback.textContent = ''
  }, 2800)
})
document.querySelector('#year').textContent = new Date().getFullYear()
