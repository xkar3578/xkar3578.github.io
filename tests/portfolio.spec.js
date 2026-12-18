const { test, expect } = require('@playwright/test')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.resolve(__dirname, '..')
const site = process.env.PORTFOLIO_URL || pathToFileURL(path.join(root, 'index.html')).href
const cv = 'Syed-Usman-Shah-CV.pdf'

// These URLs also appear in the CV. Keep them stable when the gallery changes.
const projects = {
  hyperspin: 'HyperSpin',
  fluuz: 'Fluuz',
  'mercado-express': 'Mercado Express',
  hypertheme: 'HyperTheme Designer',
  hyperlist: 'HyperList',
  poco: 'POCO Dashboard',
  buggernaut: 'Buggernaut',
  hyperspeech: 'HyperSpeech',
  checkpup: 'CheckPup',
  pengwyn: 'Pengwyn BINC',
  'yeti-strong-club': 'Yeti Strong Club'
}

test.use({
  reducedMotion: 'reduce',
  launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
})

for (const [device, width, height] of [['mobile', 390, 844], ['desktop', 1440, 900]]) {
  test.describe(device, () => {
    test.use({ viewport: { width, height } })

    test('the gallery fits the screen and restores keyboard focus', async ({ page }) => {
      await page.goto(site)
      const gallery = page.getByRole('button', { name: 'View all ' + Object.keys(projects).length })
      await gallery.click()
      await expect(page.locator('.project:visible')).toHaveCount(Object.keys(projects).length)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const opener = page.getByRole('button', { name: 'HyperSpin', exact: true })
      await opener.press('Enter')
      const dialog = page.getByRole('dialog')
      await expect(dialog).toHaveAccessibleName('HyperSpin')
      await expect(dialog).toContainText('Angular')
      await expect(dialog).toContainText('ASP.NET Core')
      await page.getByRole('button', { name: 'Next project' }).click()
      await expect(dialog).toHaveAccessibleName('Fluuz')
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
    })

    test('each shared URL opens its case study', async ({ page }) => {
      for (const [slug, name] of Object.entries(projects)) {
        await page.goto(site + '#' + slug)
        const dialog = page.getByRole('dialog', { name, exact: true })
        await expect(dialog).toBeVisible()
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
        await expect(dialog.getByRole('img')).toHaveJSProperty('complete', true)
        expect(await dialog.getByRole('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
      }
    })

    test('the selected theme survives a reload', async ({ page }) => {
      await page.goto(site)
      await page.getByRole('button', { name: 'Switch to dark mode' }).click()
      await page.reload()
      await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
    })

    test('both download buttons serve the published CV', async ({ page }) => {
      await page.goto(site)
      const links = page.getByRole('link', { name: 'Download CV', exact: true })
      await expect(links).toHaveCount(2)
      const expected = await readFile(path.join(root, cv))
      for (const link of await links.all()) {
        const pending = page.waitForEvent('download')
        await link.click()
        const download = await pending
        expect(download.suggestedFilename()).toBe(cv)
        const received = await readFile(await download.path())
        expect(received.equals(expected)).toBe(true)
      }
    })
  })
}
