const fs = require('node:fs')
const path = require('node:path')

// Publish the same checked-in pages as GitHub Pages, without the source or tests.
const root = path.dirname(__dirname)
const dist = path.join(root, 'dist')
const origin = new URL(process.env.URL || 'https://syedusmanshah.netlify.app').origin

// Start with empty generated output so removed pages and assets stay removed.
fs.rmSync(dist, {recursive:true, force:true})
fs.mkdirSync(path.join(dist, 'work'), {recursive:true})
for (const name of ['assets', 'portfolio.js', 'style.css', 'Syed-Usman-Shah-CV.pdf']) {
  fs.cpSync(path.join(root, name), path.join(dist, name), {recursive:true})
}

for (const dir of ['', 'work']) {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    if (!name.endsWith('.html')) continue
    const html = fs.readFileSync(path.join(root, dir, name), 'utf8')
    const page = html.replaceAll('https://xkar3578.github.io/', origin + '/')
    fs.writeFileSync(path.join(dist, dir, name), page)
  }
}
