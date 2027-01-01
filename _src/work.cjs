const demos = {
  hyperhq:'Expanding groups and selecting an arcade system in Wheel Manager. Local build with sample collections.',
  hyperspin:'Moving between titles on the HyperSpin game wheel. Local renderer with a sample library.',
  hypertheme:'Adding motion and previewing a sample theme in the local editor.'
}
const cases = {
  hyperhq:{
    title:'One menu for games from different sources',
    challenge:'Players can organize games by genre or by console. A single collection can cross library boundaries, so a filter that assumes one source for the whole collection misses games.',
    result:'Players can filter Steam games and local files in one collection. Either save button keeps the full menu setup.'
  },
  hyperspin:{
    title:'Finding the right game in a large library',
    challenge:'Players rely on search, artwork and short gameplay previews to pick a game. Some real matches were disappearing from search, and a newly published theme could show the wrong cover.',
    result:'Search now includes games it previously missed because of low rankings. The gallery shows each theme with the cover its creator chose.'
  },
  hypertheme:{
    title:'Keeping a design intact through a disconnect',
    challenge:'An editor has to track both local work and the last version saved online. A simple retry could send changes in the wrong order or overwrite another edit.',
    result:'Creators can keep editing offline and recover drafts after a restart. When they reconnect, uploads resume in order and they can resolve conflicts.'
  },
  fluuz:{
    title:'Reviewing money in the right currency',
    challenge:'A single total across currencies is misleading. Reviewers also need to act on individual accounts from the dashboard where they check customer details.',
    result:'Reviewers can check totals by currency and approve or reject bank accounts without leaving the customer dashboard.'
  },
  'mercado-express':{
    title:'Connecting the store dashboard to the shopping app',
    challenge:'Store staff need to prepare their catalog while customers need to discover relevant items. Both experiences depend on the same product data.',
    result:'Staff can adapt preset baskets for a new store. Shoppers can find related products in the app without starting another search.'
  },
  poco:{
    title:'Comparing buildings on the same terms',
    challenge:'Property managers need charts, tables and downloaded reports to reflect the same building selection, from occupancy through to costs.',
    result:'Property managers can compare buildings in interactive charts, investigate costs in tables and export the same filtered figures to Excel.'
  },
  buggernaut:{
    title:'Capturing a bug that only shows up in motion',
    challenge:'A description can miss the sequence that triggers a bug. The person reporting it also needs to see when the team has responded.',
    result:'Reporters can show the steps behind a bug, replace the video on the same report and get notified when the team responds.'
  },
  hyperspeech:{
    title:'Narration that follows the player',
    challenge:'Reading every item while someone spins through a list leaves the audio several selections behind. A player needs to hear the game they stop on.',
    result:'Players hear the title they stop on without waiting for earlier announcements to finish. Narration pauses when the game starts.'
  },
  checkpup:{
    title:'Turning a wellness report into next steps',
    challenge:'Dog owners need to find the next checkup or recommendation without searching through the entire report.',
    result:'Dog owners can see a personalized action plan and upcoming checkups alongside test results, so they know what to do next.'
  }
}
module.exports = {cases, demos}
