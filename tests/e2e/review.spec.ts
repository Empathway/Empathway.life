import type { Page } from '@playwright/test'
import { words } from '../../components/home/content'
import { expect, test } from './fixtures'

/**
 * The rows of DESIGN.md section 20 (the prototype review) that no other test
 * covers. The table in docs/BUILD-PROGRESS.md, step 10, names the test for each.
 */
test.use({ contextOptions: { reducedMotion: 'reduce' } })

const slips = (page: Page) => page.locator('[data-home="mood"]').getByRole('button')

test('review 7: a mood answer is set in the body font, not handwriting', async ({ page }) => {
  await page.goto('/')
  await slips(page).first().click()
  const fonts = await page.locator('.mood-answer').locator('p, a').evaluateAll((all) => all.map((el) => getComputedStyle(el).fontFamily))
  const body = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(new Set(fonts)).toEqual(new Set([body]))
  await expect(page.locator('.mood-answer .handwritten')).toHaveCount(0)
})

test('review 8: the note says to pick one, and only one can be picked', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.mood-hand')).toHaveText('pick one')
  await slips(page).nth(0).click()
  await slips(page).nth(1).click()
  await expect(page.locator('[data-home="mood"] [aria-pressed="true"]')).toHaveCount(1)
})

test('review 10: no invented quotes or club', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).not.toContainText(/sleep club|I came here at 2am|try to fix me|grounding cards live|Still steps/i)
  await expect(page.locator('main blockquote, main q')).toHaveCount(0)
})

test('review 11: fonts and scripts come from this site', async ({ page, baseURL }) => {
  const asked: string[] = []
  page.on('request', (request) => asked.push(request.url()))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(asked.some((url) => url.endsWith('.woff2'))).toBe(true)
  expect(asked.filter((url) => !url.startsWith('data:') && new URL(url).origin !== new URL(baseURL!).origin)).toEqual([])
  expect(await page.content()).not.toMatch(/unpkg\.com|fonts\.googleapis|fonts\.gstatic|fontshare\.com/)
})

test('review 12: every link on Home goes somewhere', async ({ page }) => {
  await page.goto('/')
  await expect(slips(page).first()).toBeVisible()
  // Every answer's links too.
  const hrefs = new Set<string>()
  const collect = async () => {
    for (const href of await page.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''))) hrefs.add(href)
  }
  await collect()
  for (const slip of await slips(page).all()) {
    await slip.click()
    await collect()
  }
  for (const href of hrefs) {
    expect(href, 'a link with nowhere to go').not.toMatch(/^(#?|javascript:.*)$/)
    if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1)
    else if (href.startsWith('/')) expect((await page.request.get(href)).status(), href).toBe(200)
  }
  expect(hrefs.size).toBeGreaterThan(8)
})

test('review 13: the desk has no join where its texture tile repeats', async ({ browser, baseURL }) => {
  // One picture dot per CSS pixel, whatever the project: the tile is 600 CSS px, and on the
  // phone project (2.6 dots per pixel) lines 600 and 1200 of the picture were not its joins.
  // The page's own script is off. With it on, a slow machine started it after the body was
  // emptied below, it drew the whole page again, and the picture was of the page, not the desk.
  const context = await browser.newContext({ baseURL, viewport: { width: 1800, height: 1400 }, deviceScaleFactor: 1, serviceWorkers: 'block', javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  // The desk alone: nothing lying on it.
  await page.evaluate(() => {
    document.body.replaceChildren()
    document.body.style.height = '1400px'
  })
  expect(await page.evaluate(() => document.body.childElementCount)).toBe(0)
  const shot = (await page.screenshot()).toString('base64')
  expect(await page.evaluate(() => document.body.childElementCount), 'still empty when the picture was taken').toBe(0)
  const reader = await context.newPage()
  const { joins, typical } = await reader.evaluate(async (png) => {
    const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0))
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = new OffscreenCanvas(image.width, image.height)
    const draw = canvas.getContext('2d')!
    draw.drawImage(image, 0, 0)
    const { data, width, height } = draw.getImageData(0, 0, image.width, image.height)
    const at = (x: number, y: number) => data[(y * width + x) * 4]!
    const column = (x: number) => Array.from({ length: height }, (_, y) => Math.abs(at(x, y) - at(x - 1, y))).reduce((a, b) => a + b) / height
    const row = (y: number) => Array.from({ length: width }, (_, x) => Math.abs(at(x, y) - at(x, y - 1))).reduce((a, b) => a + b) / width
    const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]!
    return {
      joins: [column(600), column(1200), row(600), row(1200)],
      typical: median(Array.from({ length: 200 }, (_, i) => column(301 + i))),
    }
  }, shot)
  // A visible join would be a line that differs far more than its neighbours do.
  // The texture is really in the picture: a blank one would pass the next line by saying nothing.
  expect(typical).toBeGreaterThan(1)
  for (const join of joins) expect(join).toBeLessThan(typical * 2 + 1)
  await context.close()
})

test('review 16: nothing smaller than 13 px is there to be read', async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const small = await page.evaluate(() => {
      const found: string[] = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement!
        if (!node.textContent!.trim() || parent.closest('[aria-hidden="true"], script, style, dialog:not([open])')) continue
        if (parent.getClientRects().length && parseFloat(getComputedStyle(parent).fontSize) < 13) found.push(node.textContent!.trim())
      }
      return found
    })
    expect(small).toEqual([])
  }
  await expect(page.getByRole('main')).toContainText(words.mood.heading)
})

test('review 17: the card’s circle takes two breaths and is then still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
  await page.goto('/')
  await page.locator('.rooms-area').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const circle = page.locator('.room-breath > span')
  await expect(circle).toHaveCSS('animation-name', 'card-breath')
  await expect(circle).toHaveCSS('animation-iteration-count', '2')
  // Nothing on the page repeats for ever, and when the two breaths end nothing is left moving.
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect!.getTiming().iterations === Infinity).length)).toBe(0)
  await circle.evaluate((el) => el.getAnimations().forEach((a) => a.finish()))
  expect(await circle.evaluate((el) => el.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0)
  await expect(circle).toHaveCSS('transform', 'none')
})

test('review 18: the mark is a cream file of its own, not recoloured with a filter', async ({ page }) => {
  await page.goto('/')
  const marks = page.locator('img[src*="/logo/"]')
  expect(await marks.count()).toBeGreaterThan(2)
  for (const mark of await marks.all()) {
    expect(await mark.getAttribute('src')).toMatch(/mark-cream/)
    expect(await mark.evaluate((img) => {
      const filters: string[] = []
      for (let at: Element | null = img; at; at = at.parentElement) filters.push(getComputedStyle(at).filter)
      // A paper shadow is not a recolouring.
      return filters.filter((f) => f !== 'none' && !/^(drop-shadow\([^)]*\([^)]*\)[^)]*\)\s*)+$/.test(f))
    })).toEqual([])
  }
})
