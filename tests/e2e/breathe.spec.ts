import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import words from '../../content/reset/breathe.json' with { type: 'json' }
import frame from '../../content/reset/frame.json' with { type: 'json' }
import { expect, test } from './fixtures'

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string | RegExp) => main(page).getByRole('button', { name, exact: typeof name === 'string' })
const word = (page: Page) => main(page).locator('.breathe-word')
const count = (page: Page) => main(page).locator('.breathe-count')
const scale = (page: Page) => main(page).locator('.breathe-fill').evaluate((el) => Number(el.style.scale || 0.55))
const stop = (page: Page) => main(page).getByRole('link', { name: frame.stop, exact: true })
const radio = (page: Page, name: string) => main(page).getByRole('radio', { name, exact: true })
const question = (page: Page) => main(page).getByRole('heading', { name: frame.question })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })

/** A clock the test moves by hand, so that two minutes take no time. */
async function open(page: Page, path = '/reset/breathe') {
  await page.clock.install({ time: 0 })
  await page.goto(path)
  await page.clock.pauseAt(1000)
}
async function start(page: Page) {
  await button(page, words.start).click()
  await expect(main(page).getByRole('heading', { level: 2 })).toBeFocused()
}
/** Moves the clock, one drawn frame at the end. */
const wait = (page: Page, ms: number) => page.clock.runFor(ms)

test('nothing moves until Start, then "Get comfortable" for 3 seconds', async ({ page }) => {
  await open(page)
  await expect(main(page).getByText(words.intro)).toBeVisible()
  await expect(main(page).getByText(words.caution)).toBeVisible()
  await expect(radio(page, words.patterns.gentle.label)).toBeChecked()
  await expect(radio(page, `2 ${words.lengthUnit}`)).toBeChecked()
  await expect(word(page)).toHaveCount(0)

  await start(page)
  await expect(main(page).getByText(words.ready)).toBeVisible()
  await expect(word(page)).toBeEmpty()
  await wait(page, 2900)
  await expect(word(page)).toBeEmpty()
  await wait(page, 200)
  await expect(word(page)).toHaveText(words.words.in)
  await expect(count(page)).toHaveText('1')
  await expect(main(page).getByText(words.ready)).toHaveCount(0)
})

test('word, count, circle and screen reader words follow the time', async ({ page }) => {
  await open(page)
  await start(page)
  await wait(page, 3000 + 500)
  const small = await scale(page)
  const announced = main(page).locator('[data-announce]')
  await expect(announced).toHaveText(words.words.in)
  await expect(announced).toHaveAttribute('aria-live', 'polite')
  await wait(page, 4000)
  await expect(word(page)).toHaveText(words.words.hold)
  await expect(count(page)).toHaveText('1')
  expect(await scale(page)).toBe(1)
  await expect(announced).toHaveText(words.words.hold)
  await wait(page, 9000)
  await expect(word(page)).toHaveText(words.words.out)
  await expect(count(page)).toHaveText('6')
  expect(await scale(page)).toBeLessThan(0.6)
  expect(small).toBeLessThan(0.6)

  // Turned off, nothing is announced and the circle can still be read.
  await button(page, `${words.screenReaderWords}: ${words.on}`).click()
  await expect(announced).toBeEmpty()
  await expect(main(page).locator('.breathe-circle')).not.toHaveAttribute('aria-hidden')
})

test('it ends after the last out-breath, asks how that was, and keeps the choices for Again', async ({ page }) => {
  await open(page, '/reset/breathe?minutes=1')
  await expect(radio(page, `1 ${words.lengthUnit}`)).toBeChecked()
  await radio(page, words.patterns.box.label).check()
  await start(page)
  // Box, 1 minute: the out-breath after 60 s ends at 60 s exactly (12 + 16 x 3).
  await wait(page, 3000 + 59_500)
  await expect(word(page)).toHaveText(words.words.out)
  await wait(page, 700)
  await expect(question(page)).toBeFocused()
  await expect(main(page).getByText(words.end)).toBeVisible()
  await button(page, frame.again).click()
  await expect(radio(page, words.patterns.box.label)).toBeChecked()
  await expect(radio(page, `1 ${words.lengthUnit}`)).toBeChecked()
})

test('bad values of ?minutes= are ignored', async ({ page }) => {
  for (const value of ['4', '-1', 'abc', '2.5', '']) {
    await page.goto(`/reset/breathe?minutes=${value}`)
    await expect(radio(page, `2 ${words.lengthUnit}`)).toBeChecked()
  }
  await page.goto('/reset/breathe?minutes=5')
  await expect(radio(page, `5 ${words.lengthUnit}`)).toBeChecked()
})

test('Pause holds still, Space pauses and carries on', async ({ page }) => {
  await open(page)
  await start(page)
  await wait(page, 3000 + 5500)
  await page.keyboard.press('Space')
  await expect(button(page, words.carryOn)).toBeVisible()
  const held = [await word(page).textContent(), await count(page).textContent(), await scale(page)]
  await wait(page, 60_000)
  expect([await word(page).textContent(), await count(page).textContent(), await scale(page)]).toEqual(held)
  await page.keyboard.press('Space')
  await expect(button(page, words.pause)).toBeVisible()
  // On the button itself, Space presses it once, not twice.
  await button(page, words.pause).press('Space')
  await expect(button(page, words.carryOn)).toBeVisible()
  await button(page, words.carryOn).press('Enter')
  await wait(page, 4000)
  await expect(word(page)).toHaveText(words.words.out)
})

test('a tab hidden for 5 minutes comes back to the end', async ({ page }) => {
  await open(page)
  await start(page)
  await wait(page, 10_000)
  // Time jumps with no frames drawn in between, as when a tab is hidden.
  await page.clock.fastForward(300_000)
  await expect(question(page)).toBeVisible()
})

test('No holding is there during the exercise and lets go of a hold', async ({ page }) => {
  await open(page)
  await start(page)
  await wait(page, 3000 + 5000)
  await expect(word(page)).toHaveText(words.words.hold)
  await button(page, words.patterns.noHolding.name).click()
  await expect(word(page)).toHaveText(words.words.out)
  await expect(button(page, words.patterns.noHolding.name)).toHaveAttribute('aria-pressed', 'true')
  await expect(main(page).getByRole('heading', { level: 2 })).toContainText(words.patterns.noHolding.name)
})

test('"Halfway" shows on a 3 minute length and the buttons stay put', async ({ page }) => {
  await open(page, '/reset/breathe?minutes=3')
  await start(page)
  const before = await button(page, words.pause).boundingBox()
  await wait(page, 3000 + 91_000)
  await expect(main(page).getByText(words.halfway)).toBeVisible()
  expect(await button(page, words.pause).boundingBox()).toEqual(before)
})

test('with reduced motion the circle stays at full size and only the words change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await start(page)
  for (const ms of [3500, 4000, 4000]) {
    await wait(page, ms)
    expect(await scale(page)).toBe(1)
  }
  await expect(word(page)).toHaveText(words.words.out)
})

test('Stop leaves at once, from the keyboard too', async ({ page }) => {
  await open(page)
  await start(page)
  await wait(page, 8000)
  await stop(page).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/reset#breathe$/)
})

test('the screen is kept awake only while breathing', async ({ page }) => {
  await page.addInitScript(() => {
    const log: string[] = []
    Object.assign(window, { wakeLog: log })
    Object.defineProperty(navigator, 'wakeLock', {
      value: {
        request: async () => {
          log.push('request')
          return { release: async () => void log.push('release') }
        },
      },
    })
  })
  const log = () => page.evaluate(() => (window as unknown as { wakeLog: string[] }).wakeLog.join(' '))
  await open(page)
  expect(await log()).toBe('')
  await start(page)
  await expect.poll(log).toBe('request')
  await button(page, words.pause).click()
  await expect.poll(log).toBe('request release')
  await button(page, words.carryOn).click()
  await expect.poll(log).toBe('request release request')

})

test('a refused wake lock is ignored', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'wakeLock', { value: { request: () => Promise.reject(new Error('no')) } })
  })
  await open(page)
  await start(page)
  await wait(page, 4000)
  await expect(word(page)).toHaveText(words.words.in)
})

test('a browser with no wake lock or vibration still works', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'wakeLock', { get: () => undefined })
    delete (Navigator.prototype as unknown as { vibrate?: unknown }).vibrate
  })
  await open(page)
  await start(page)
  await wait(page, 4000)
  await expect(word(page)).toHaveText(words.words.in)
  await expect(main(page).getByRole('button', { name: new RegExp(words.vibration) })).toHaveCount(0)
})

test('vibration is off until chosen, and only offered on phones', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    const log: number[] = []
    Object.assign(window, { buzzes: log })
    Object.defineProperty(navigator, 'vibrate', { value: (ms: number) => (log.push(ms), true) })
  })
  const buzzes = () => page.evaluate(() => (window as unknown as { buzzes: number[] }).buzzes.length)
  await open(page)
  await start(page)
  await wait(page, 8000)
  expect(await buzzes()).toBe(0)
  const off = button(page, `${words.vibration}: ${words.off}`)
  if (!isMobile) return expect(off).toHaveCount(0)
  await off.click()
  const first = await buzzes()
  await wait(page, 6000)
  expect(await buzzes()).toBeGreaterThan(first)
})

test('without JavaScript there is no dead Start button, and Stop works', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  await page.goto('/reset/breathe')
  await expect(page.getByRole('button', { name: words.start })).toBeHidden()
  await expect(stop(page)).toBeVisible()
  await expect(helpNow(page)).toBeVisible()
  await context.close()
})

test('on a small phone all the controls are on the screen while breathing', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await open(page)
  await start(page)
  await wait(page, 4000)
  for (const target of [word(page), button(page, words.pause), stop(page), button(page, words.patterns.noHolding.name), helpNow(page)]) {
    await expect(target).toBeInViewport({ ratio: 1 })
  }
})

for (const width of [320, 375, 1440]) {
  test(`every state at ${width} px: help in view, no sideways scroll, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    const check = async () => {
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations).toEqual([])
    }
    // Reduced motion, so that no fade is half way through when contrast is measured.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/breathe')
    await check()
    await button(page, words.start).click()
    await check()
    await expect(word(page)).toHaveText(words.words.in, { timeout: 6000 })
    await check()
  })
}

test('with text at 200% neither screen scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/reset/breathe')
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await overflow()).toBe(0)
  await button(page, words.start).click()
  await expect(word(page)).toHaveText(words.words.in, { timeout: 6000 })
  expect(await overflow()).toBe(0)
  await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
})
