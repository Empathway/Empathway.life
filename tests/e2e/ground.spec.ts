import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import words from '../../content/reset/ground.json' with { type: 'json' }
import { expect, test } from './fixtures'

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true })
const stop = (page: Page) => main(page).getByRole('link', { name: frame.stop, exact: true })
const question = (page: Page) => main(page).getByRole('heading', { name: frame.question })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const title = (i: number) => `${words.cards[i]!.count} ${words.cards[i]!.thing}`
const heading = (page: Page, name: string) => main(page).getByRole('heading', { level: 2, name, exact: true })
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Where each control is on the page, scrolled or not. The pointer is moved off first: a button under it lifts. */
const boxes = async (page: Page) => {
  await page.mouse.move(0, 0)
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)))
  return main(page)
    .locator('.tool-controls > *')
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map((r) => [r.x + scrollX, r.y + scrollY, r.width, r.height]))
}

test('five cards in order, then the end and the question, with focus on each new heading', async ({ page }) => {
  await page.goto('/reset/ground')
  // Nothing takes focus on arrival.
  await expect(heading(page, title(0))).not.toBeFocused()
  await expect(main(page).getByRole('button', { name: words.back })).toHaveCount(0)
  for (const [i, card] of words.cards.entries()) {
    await expect(main(page).getByText(`Ground · ${i + 1} ${words.of} 5`)).toBeVisible()
    await expect(main(page).getByText(card.line)).toBeVisible()
    await expect(main(page).locator('.ground-taps button')).toHaveCount(card.count)
    await button(page, words.next).click()
    if (i < 4) await expect(heading(page, title(i + 1))).toBeFocused()
  }
  await expect(question(page)).toBeFocused()
  await expect(main(page).getByText(words.end)).toBeVisible()
  await button(page, frame.again).click()
  await expect(main(page).getByText(`Ground · 1 ${words.of} 5`)).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('Back, the circles and Swap it, all from the keyboard', async ({ page }) => {
  await page.goto('/reset/ground')
  const tap = button(page, `1 ${words.found}`)
  await tap.press('Space')
  await expect(tap).toHaveAttribute('aria-pressed', 'true')
  await button(page, words.next).press('Enter')
  await expect(tap).toHaveAttribute('aria-pressed', 'false')

  await button(page, words.swap).press('Enter')
  await expect(heading(page, words.cards[1]!.swap)).toBeVisible()
  await expect(heading(page, title(1))).toHaveCount(0)
  // Focus stays on the button, and the new words are read out.
  await expect(button(page, words.swap)).toBeFocused()
  await expect(main(page).getByRole('status')).toHaveText(words.cards[1]!.swap)

  await button(page, words.back).press('Enter')
  await expect(heading(page, title(0))).toBeFocused()
  await expect(tap).toHaveAttribute('aria-pressed', 'true')
  await button(page, words.next).press('Enter')
  await expect(heading(page, words.cards[1]!.swap)).toBeFocused()
  await button(page, words.swap).press('Enter')
  await expect(heading(page, title(1))).toBeVisible()
})

test('every sense can be swapped', async ({ page }) => {
  await page.goto('/reset/ground')
  for (const card of words.cards) {
    await button(page, words.swap).click()
    await expect(heading(page, card.swap)).toBeVisible()
    await button(page, words.next).click()
  }
  await expect(question(page)).toBeVisible()
})

for (const [width, height, scale] of [[320, 640, 1], [375, 667, 1], [1440, 900, 1], [320, 800, 2]] as const) {
  test(`at ${width} px, ${scale * 100}% text: the buttons never move, nothing scrolls sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/ground')
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${s * 100}%`), scale)
    const first = await boxes(page)
    expect(first).toHaveLength(4)
    for (const i of words.cards.keys()) {
      expect(await boxes(page), `card ${i + 1}`).toEqual(first)
      await button(page, words.swap).click()
      expect(await boxes(page), `card ${i + 1} swapped`).toEqual(first)
      expect(await overflow(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      if (i < 4) await button(page, words.next).click()
    }
  })
}

test('on a small phone Next is on the screen and stays under the finger', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/reset/ground')
  await expect(button(page, words.next)).toBeInViewport({ ratio: 1 })
  const box = (await button(page, words.next).boundingBox())!
  // One place on the glass, five times.
  for (let i = 0; i < 5; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(question(page)).toBeVisible()
})

test('Stop leaves from any card', async ({ page }) => {
  await page.goto('/reset/ground')
  await button(page, words.next).click()
  await stop(page).press('Enter')
  await expect(page).toHaveURL(/\/reset#ground$/)
})

test('after Ground, "Worse" offers something else, not Ground again', async ({ page }) => {
  await page.goto('/reset/ground')
  for (let i = 0; i < 5; i++) await button(page, words.next).click()
  await button(page, frame.answers.worse.label).click()
  await expect(main(page).getByRole('link', { name: 'Ground', exact: true })).toHaveCount(0)
  await expect(main(page).getByRole('link', { name: frame.somethingElse })).toHaveAttribute('href', '/reset')
})

test('nothing is stored or sent', async ({ page, context }) => {
  await page.goto('/reset/ground', { waitUntil: 'networkidle' })
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await button(page, `1 ${words.found}`).click()
  await button(page, words.swap).click()
  for (let i = 0; i < 5; i++) await button(page, words.next).click()
  await page.waitForTimeout(300)
  expect(requests).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
  expect(await context.cookies()).toEqual([])
})

for (const width of [320, 375, 1440]) {
  test(`axe is clean on the cards at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/ground')
    const check = async () => {
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations).toEqual([])
    }
    await check()
    await button(page, words.next).click()
    await button(page, words.swap).click()
    await button(page, `1 ${words.found}`).click()
    await check()
  })
}
