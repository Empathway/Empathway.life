import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import { emergencyNumbers, mainLines, smsHref, telHref } from '../../content/helplines'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import list from '../../content/reset/tools.json' with { type: 'json' }
import { expect, test } from './fixtures'

// /reset/frame-demo/… is the frame around an empty tool. It stays after the tools are built.
const trial = '/reset/frame-demo/breathe'
const main = (page: Page) => page.getByRole('main')
const next = (page: Page) => main(page).getByRole('button', { name: frame.next })
const question = (page: Page) => main(page).getByRole('heading', { name: frame.question })
const answer = (page: Page, label: string) => main(page).getByRole('button', { name: label, exact: true })
const reply = (page: Page) => main(page).getByRole('status')
const link = (page: Page, label: string) => main(page).getByRole('link', { name: label, exact: true })

async function finish(page: Page, path = trial) {
  await page.goto(path)
  await next(page).press('Enter')
  await expect(question(page)).toBeFocused()
}

test('every unbuilt tool can be tried in preview, and left again', async ({ page }) => {
  for (const tool of list) {
    await page.goto(`/reset/${tool.id}`)
    // A built tool has its own buttons; this is only for the empty ones.
    if ((await main(page).locator('[data-empty-tool]').count()) === 0) continue
    await finish(page, `/reset/${tool.id}`)
    await expect(answer(page, frame.answers.worse.label)).toBeVisible()
  }
})

test('the three answers work by keyboard, one at a time', async ({ page }) => {
  await finish(page)
  await expect(reply(page)).toBeEmpty()
  const { better, same, worse } = frame.answers

  await page.keyboard.press('Tab')
  await expect(answer(page, better.label)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(reply(page)).toHaveText(better.reply)
  await expect(answer(page, better.label)).toHaveAttribute('aria-pressed', 'true')
  await expect(link(page, frame.somethingElse)).toHaveAttribute('href', '/reset')

  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(reply(page)).toContainText(same.reply)
  await expect(reply(page).getByRole('link', { name: frame.somethingElse })).toHaveAttribute('href', '/reset')
  await expect(link(page, frame.somethingElse)).toHaveCount(1)
  await expect(answer(page, better.label)).toHaveAttribute('aria-pressed', 'false')

  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(answer(page, worse.label)).toBeFocused()
  await expect(reply(page)).toContainText(worse.reply)
  await expect(main(page).getByRole('button', { name: frame.again })).toHaveCount(0)

  // The next Tab stop is help.
  await page.keyboard.press('Tab')
  await expect(link(page, shared.header.helpNow)).toBeFocused()
})

test('Worse shows help: /help, another exercise and the numbers from helplines.json', async ({ page }) => {
  await finish(page)
  await answer(page, frame.answers.worse.label).click()
  await expect(link(page, shared.header.helpNow)).toHaveAttribute('href', '/help')
  await expect(link(page, pages['/reset/ground'].h1)).toHaveAttribute('href', '/reset/ground')
  for (const line of mainLines) {
    const href = line.call ? telHref(line.call) : smsHref(line.text!)
    await expect(reply(page).locator(`a[href="${href}"]`)).toBeVisible()
  }
  expect(emergencyNumbers.length).toBeGreaterThan(0)
  await expect(page.getByRole('contentinfo').locator(`a[href="${telHref(emergencyNumbers[0]!)}"]`)).toBeAttached()

  // Plain and still: nothing on the way up to the page tilts, moves or animates.
  const moving = await reply(page).locator('.crisis-note').evaluate((note) => {
    const found: string[] = []
    for (let el: Element | null = note; el; el = el.parentElement) {
      const style = getComputedStyle(el)
      if (style.animationName !== 'none' || style.rotate !== 'none' || style.transform !== 'none') found.push(el.className)
    }
    return found
  })
  expect(moving).toEqual([])
})

test('on a small phone, choosing Worse brings the help and the numbers into view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await finish(page)
  await answer(page, frame.answers.worse.label).click()
  await expect(reply(page)).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeInViewport({ ratio: 1 })
})

test('on Ground, Worse offers something else, not Ground again', async ({ page }) => {
  await finish(page, '/reset/frame-demo/ground')
  await answer(page, frame.answers.worse.label).click()
  await expect(link(page, pages['/reset/ground'].h1)).toHaveCount(0)
  await expect(reply(page).getByRole('link', { name: frame.somethingElse })).toHaveAttribute('href', '/reset')
})

test('Again starts afresh, forgets the answer and focuses the title', async ({ page }) => {
  await finish(page)
  await answer(page, frame.answers.better.label).click()
  await main(page).getByRole('button', { name: frame.again }).press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await next(page).press('Enter')
  await expect(reply(page)).toBeEmpty()
})

test('Stop goes back to the chooser', async ({ page }) => {
  await page.goto(trial)
  await link(page, frame.stop).press('Enter')
  await expect(page).toHaveURL(/\/reset#breathe$/)
  await expect(page.locator('a#breathe')).toBeFocused()
})

test('answering stores and sends nothing', async ({ page, context }) => {
  await page.goto(trial, { waitUntil: 'networkidle' })
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await next(page).click()
  for (const { label } of Object.values(frame.answers)) await answer(page, label).click()
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  expect(page.url()).toMatch(/\/reset\/frame-demo\/breathe$/)
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length])).toEqual([0, 0, 0])
  expect(await context.cookies()).toEqual([])
  // Reloading forgets the answer.
  await page.reload()
  await expect(question(page)).toHaveCount(0)
})

for (const width of [320, 375, 1440]) {
  test(`every state at ${width} px: help in view, no sideways scroll, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    const helpNow = page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
    const check = async () => {
      await expect(helpNow).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
      // Let a fade finish before contrast is measured.
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .exclude('.preview-banner')
        .analyze()
      expect(results.violations).toEqual([])
    }
    await page.goto(trial)
    await check()
    await next(page).click()
    await check()
    for (const { label } of Object.values(frame.answers)) {
      await answer(page, label).click()
      await check()
    }
  })
}

test('with text at 200% the answers and the help do not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await finish(page)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  await answer(page, frame.answers.worse.label).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeInViewport({ ratio: 1 })
})

test('the change of screen fades, except with reduced motion', async ({ page }) => {
  const seconds = () => main(page).locator('.after .tool-screen').evaluate((el) => parseFloat(getComputedStyle(el).animationDuration))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await finish(page)
  expect(await seconds()).toBeCloseTo(0.2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce')
  expect(await seconds()).toBeLessThanOrEqual(0.001)
})
