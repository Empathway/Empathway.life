import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import words from '../../content/reset/body-scan.json' with { type: 'json' }
import frame from '../../content/reset/frame.json' with { type: 'json' }
import { expect, test } from './fixtures'

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true })
const stop = (page: Page) => main(page).getByRole('link', { name: frame.stop, exact: true })
const question = (page: Page) => main(page).getByRole('heading', { name: frame.question })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const passage = (page: Page, i: number) => main(page).getByRole('heading', { level: 2, name: words.parts[i]!.text })
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
/** Where each control is on the page, scrolled or not. The pointer is moved off first: a button under it lifts. */
const boxes = async (page: Page) => {
  await page.mouse.move(0, 0)
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)))
  return main(page)
    .locator('.tool-controls > *')
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map((r) => [r.x + scrollX, r.y + scrollY, r.width, r.height]))
}

/** A clock the test moves by hand. */
async function open(page: Page) {
  await page.clock.install({ time: 0 })
  await page.goto('/reset/body-scan')
  await page.clock.pauseAt(1000)
}

test('the words before, ten passages with focus on each, then the end', async ({ page }) => {
  await page.goto('/reset/body-scan')
  await expect(main(page).getByText(words.before)).toBeVisible()
  await expect(main(page).getByRole('button', { name: words.skip })).toHaveCount(0)
  await button(page, words.start).click()
  for (const [i, part] of words.parts.entries()) {
    await expect(passage(page, i)).toBeFocused()
    await expect(main(page).getByText(`Body scan · ${part.name} · ${i + 1} ${words.of} 10`)).toBeVisible()
    await button(page, words.next).click()
  }
  await expect(question(page)).toBeFocused()
  await expect(main(page).getByText(words.end)).toBeVisible()
  await button(page, frame.again).click()
  await expect(main(page).getByText(words.before)).toBeVisible()
})

test('Skip this part goes past a passage, and past the last one ends', async ({ page }) => {
  await page.goto('/reset/body-scan')
  await button(page, words.start).press('Enter')
  await button(page, words.skip).press('Enter')
  await expect(passage(page, 1)).toBeFocused()
  for (let i = 0; i < 9; i++) await button(page, words.skip).click()
  await expect(question(page)).toBeVisible()
})

test('nothing moves on by itself unless a slow pace is chosen', async ({ page }) => {
  await open(page)
  await button(page, words.start).click()
  await page.clock.runFor(120_000)
  await expect(passage(page, 0)).toBeVisible()
})

test('at a slow pace each passage stays 30 seconds, the last one stays, and it can be turned off', async ({ page }) => {
  await open(page)
  await button(page, words.slow).click()
  await page.clock.runFor(60_000)
  await expect(main(page).getByText(words.before)).toBeVisible()
  await button(page, words.start).click()
  await page.clock.runFor(29_000)
  await expect(passage(page, 0)).toBeVisible()
  await page.clock.runFor(1500)
  await expect(passage(page, 1)).toBeFocused()

  // Focus outside the tool is left alone.
  await helpNow(page).focus()
  await page.clock.runFor(30_000)
  await expect(passage(page, 2)).toBeVisible()
  await expect(helpNow(page)).toBeFocused()

  await button(page, words.slow).click()
  await page.clock.runFor(90_000)
  await expect(passage(page, 2)).toBeVisible()
  await button(page, words.slow).click()
  for (let i = 3; i < 10; i++) {
    await page.clock.runFor(30_100)
    await expect(passage(page, i)).toBeVisible()
  }
  await page.clock.runFor(300_000)
  await expect(passage(page, 9)).toBeVisible()
  await expect(question(page)).toHaveCount(0)
})

test('a slow pace does not run while the page is out of sight', async ({ page }) => {
  await open(page)
  await button(page, words.slow).click()
  await button(page, words.start).click()
  const visibility = (state: string) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'visibilityState', { value, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, state)
  await visibility('hidden')
  await page.clock.runFor(120_000)
  await expect(passage(page, 0)).toBeVisible()
  await visibility('visible')
  await page.clock.runFor(30_100)
  await expect(passage(page, 1)).toBeVisible()
})

for (const [width, height, scale] of [[320, 640, 1], [375, 667, 1], [1440, 900, 1], [320, 800, 2]] as const) {
  test(`at ${width} px, ${scale * 100}% text: the buttons never move, nothing scrolls sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/body-scan')
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${s * 100}%`), scale)
    // Start stands where Next will be.
    const first = await boxes(page)
    expect(first).toHaveLength(4)
    await button(page, words.start).click()
    for (const i of words.parts.keys()) {
      expect(await boxes(page), `passage ${i + 1}`).toEqual(first)
      expect(await overflow(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      if (i < 9) await button(page, words.next).click()
    }
  })
}

test('on a small phone one place on the screen takes you through', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/reset/body-scan')
  await expect(button(page, words.start)).toBeInViewport({ ratio: 1 })
  const box = (await button(page, words.start).boundingBox())!
  for (let i = 0; i < 11; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(question(page)).toBeVisible()
})

test('Stop leaves from any passage', async ({ page }) => {
  await page.goto('/reset/body-scan')
  await button(page, words.start).click()
  await stop(page).press('Enter')
  await expect(page).toHaveURL(/\/reset#body-scan$/)
})

test('nothing is stored or sent', async ({ page, context }) => {
  await page.goto('/reset/body-scan', { waitUntil: 'networkidle' })
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await button(page, words.slow).click()
  await button(page, words.start).click()
  await button(page, words.next).click()
  await page.waitForTimeout(300)
  expect(requests).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
  expect(await context.cookies()).toEqual([])
})

for (const width of [320, 375, 1440]) {
  test(`axe is clean before and during at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/body-scan')
    const check = async () => {
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations).toEqual([])
    }
    await check()
    await button(page, words.start).click()
    await check()
  })
}
