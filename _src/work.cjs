// Add client feedback only with the speaker's approved wording and credit.
const testimonials = []
const demos = {
  hyperhq:'Expanding groups and selecting an arcade system in Wheel Manager. Local build with sample collections.',
  hyperspin:'Moving between titles on the HyperSpin game wheel. Local renderer with a sample library.',
  hypertheme:'Adding motion and previewing a sample theme in the local editor.'
}
const cases = {
  hyperhq:{
    title:'One menu for games from different sources',
    challenge:'Players can organize games by genre or by console. A single collection can cross library boundaries, so a filter that assumes one source for the whole collection misses games.',
    result:'Players can filter a mixed collection game by game and save their menu configuration from either save control.'
  },
  hyperspin:{
    title:'Finding the right game in a large library',
    challenge:'Players rely on search, artwork and short gameplay previews to pick a game. Some real matches were disappearing from search, and a newly published theme could show the wrong cover.',
    result:'Valid matches stay visible even when their ranking score is negative. Published themes show the cover the creator chose.'
  },
  hypertheme:{
    title:'Keeping a design intact through a disconnect',
    challenge:'An editor has to track both local work and the last version saved online. A simple retry could send changes in the wrong order or overwrite another edit.',
    result:'Creators can keep working offline, restart the editor and resolve a conflicting edit when they reconnect.'
  },
  fluuz:{
    title:'Reviewing money in the right currency',
    challenge:'A single total across currencies is misleading. Reviewers also need to act on individual accounts from the dashboard where they check customer details.',
    result:'Reviewers see separate totals for each currency and can approve or reject bank accounts directly in the dashboard.'
  },
  'mercado-express':{
    title:'Connecting the store dashboard to the shopping app',
    challenge:'Store staff need to prepare their catalog while customers need to discover relevant items. Both experiences depend on the same product data.',
    result:'Staff manage products and baskets on the web. Shoppers see related products in the mobile app.'
  },
  hyperlist:{
    title:'Two editors, one collection',
    challenge:'A contributor can leave a draft open while a teammate publishes an update. Reopening old work should preserve the newer changes and respect who can edit.',
    result:'The API checks access and revision together, preventing an older draft from silently replacing a newer one.'
  },
  poco:{
    title:'Comparing buildings on the same terms',
    challenge:'Property managers need charts, tables and downloaded reports to reflect the same building selection, from occupancy through to costs.',
    result:'Managers can filter building figures, inspect the underlying costs and export the report to Excel.'
  },
  buggernaut:{
    title:'Capturing a bug that only shows up in motion',
    challenge:'A description can miss the sequence that triggers a bug. The person reporting it also needs to see when the team has responded.',
    result:'Reporters can attach a video, replace it when they have a clearer example and receive updates on the forum.'
  },
  hyperspeech:{
    title:'Narration that follows the player',
    challenge:'Reading every item while someone spins through a list leaves the audio several selections behind. A player needs to hear the game they stop on.',
    result:'The plugin interrupts outdated speech when the selection changes and stays quiet during gameplay.'
  },
  checkpup:{
    title:'Turning a wellness report into next steps',
    challenge:'Dog owners need to find the next checkup or recommendation without searching through the entire report.',
    result:'Owners can review results, recommendations and upcoming checkups in the same dashboard.'
  }
}
module.exports = {cases, demos, testimonials}
