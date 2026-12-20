const projects = require('./projects.json')
const categories = {
  hyperspin: ['Arcade software', 'Desktop', 'APIs'],
  hyperhq: ['Game library management', 'Desktop'],
  fluuz: ['Payments', 'Web', 'Mobile', 'APIs'],
  'mercado-express': ['E-commerce', 'Web', 'Mobile', 'APIs'],
  hypertheme: ['Creative tools', 'Web'],
  hyperlist: ['Collaboration', 'Web', 'APIs'],
  poco: ['Property analytics', 'Web', 'APIs'],
  buggernaut: ['Issue tracking', 'Web', 'APIs'],
  hyperspeech: ['Accessibility', 'Desktop'],
  checkpup: ['Pet wellness', 'Web']
}
const extras = {
  hyperspin:['TypeScript'],
  fluuz:['React', 'TypeScript', 'Expo', 'EF Core', 'SQL Server'],
  'mercado-express':['Expo modules','Redux','Vite','PostgreSQL'],
  hyperlist:['SQL Server','Playwright'],
  poco:['Vite'],
  hyperspeech:['Windows','Linux']
}
const screens = {
  hyperhq:['HyperHQ Systems with Sega Genesis selected and ROMs displayed as game boxes','HyperHQ running locally. The Systems view shows my library. The other views use sample collections.'],
  hyperspin:['HyperSpin’s system selection wheel over an arcade theme','My local HyperSpin system wheel, followed by the game wheel and search views with sample selections.'],
  hypertheme:['HyperTheme Designer with a selected layer and two animation tracks','HyperTheme Designer running locally with sample artwork and animation tracks'],
  buggernaut:['Buggernaut reports with votes and issue status','Local Buggernaut build with sample reports'],
  checkpup:['CheckPup’s public website and wellness kit','Public CheckPup pages shown for product context. Personal wellness reports are private.'],
  hyperlist:['ROM catalog with five games in the review tray','Local HyperList build with sample catalog entries'],
  hyperspeech:['Speech controls for title announcements, voice and description delay','HyperHQ’s configuration panel loaded locally with the HyperSpeech plugin settings'],
  fluuz:['Fluuz account dashboard and transaction charts','Local Fluuz dashboard with sample data'],
  'mercado-express':['Store inventory with sample products in the Mercado Express admin panel','Local Mercado Express admin panel with sample products'],
  poco:['POCO building dashboard with property and floor area reports','Local POCO dashboard with sample building data']
}
for (const p of projects) {
  const [sector,...types] = categories[p.slug]
  Object.assign(p,{sector,types,stack:p.tags.concat(extras[p.slug]||[]),screen:screens[p.slug]})
}
const services = [
  ['Web applications','browser','I build dashboards, customer portals and editing tools. I connect the interface to your data and make tasks like reviewing a payment or publishing a collection easy to follow.','Angular · React · Next.js',['hyperlist','poco']],
  ['Shopify stores','shop','I build storefronts with custom product pages, collection filters and reusable theme sections. You can change products and promotions in the Shopify editor.','Liquid · Theme development',[]],
  ['WordPress websites','wordpress','I build business websites with custom themes, flexible page layouts and contact forms. I set up reusable blocks so your team can publish updates independently.','Custom themes · Block editor',[]],
  ['Mobile apps','mobile','I build cross-platform apps and connect them to the same services your team uses on the web. I work on flows like onboarding, product discovery and checkout.','React Native · Expo · Redux',['mercado-express','fluuz']],
  ['Backend & APIs','server','I design endpoints, model how records relate and test what happens when access changes or two people update the same record. I also work on existing APIs and integrations.','ASP.NET Core · SQL Server · PostgreSQL',['hyperlist','buggernaut']],
  ['Desktop software','desktop','I build desktop interfaces and plugins for Windows and Linux. My work includes launching games, managing artwork and announcing titles as players browse.','Electron · TypeScript · C#',['hyperhq','hyperspin','hyperspeech']]
]
const faqs = [
  ['Can you work on an existing app?','Yes. I can start with a specific bug, a slow workflow or a feature your team wants to ship. I’ll review the relevant code, agree on the expected behavior with you and add tests for the change.'],
  ['Should I choose Shopify or WordPress?','If selling products is the priority, I’d start with Shopify. For a site built around articles, services or enquiries, I’d usually start with WordPress. We can compare the editing workflow and running costs before choosing.'],
  ['Can you build the frontend and backend together?','Yes. For example, on Mercado Express I worked on the product API, the store dashboard and the mobile shopping app. I can also focus on just one part of your product.'],
  ['How do you estimate cost and timeline?','Send me the main goal, who will use the product and any deadline or budget you have in mind. I’ll ask about the unknowns and propose a scope and milestones before we start.'],
  ['Do you work remotely?','Yes. I’m based in Faisalabad, Pakistan (UTC+5). We can agree on an overlap for calls and use written updates and demos between meetings.'],
  ['How do you use Codex and Claude Code?','I use them to explore code, compare approaches and draft tests. I review changes and run the relevant checks. If your team restricts AI tools, we can agree on a workflow that follows those rules.'],
  ['Can I see work that isn’t publicly accessible?','Several project pages include screenshots from local builds with sample data. I can explain my contributions and the engineering decisions behind them without sharing private repositories or customer data.']
]
module.exports={projects,services,faqs}
