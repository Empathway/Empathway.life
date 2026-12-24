import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import sound from '../../content/reset/sound.json' with { type: 'json' }
import words from '../../content/reset/timer.json' with { type: 'json' }
import { expect, test } from './fixtures'

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true })
const slider = (page: Page) => main(page).getByRole('slider', { name: words.question })
const face = (page: Page) => main(page).locator('.timer-time')
const stop = (page: Page) => main(page).getByRole('link', { name: frame.stop, exact: true })
const question = (page: Page) => main(page).getByRole('heading', { name: frame.question })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const title = pages['/reset/timer'].title

async function open(page: Page) {
  await page.clock.install({ time: 0 })
  await page.goto('/reset/timer')
  await page.clock.pauseAt(1000)
}

test('quick choices and the slider, with arrow keys, in whole minutes', async ({ page }) => {
  await page.goto('/reset/timer')
  await expect(slider(page)).toHaveValue('5')
  for (const minutes of [10, 15, 25, 5]) {
    await button(page, `${minutes} ${words.unit}`).click()
    await expect(slider(page)).toHaveValue(String(minutes))
    await expect(button(page, `${minutes} ${words.unit}`)).toHaveAttribute('aria-pressed', 'true')
  }
  await slider(page).press('ArrowRight')
  await expect(slider(page)).toHaveValue('6')
  await expect(slider(page)).toHaveAttribute('aria-valuetext', `6\u00a0${words.unit}`)
  await slider(page).press('ArrowDown')
  await slider(page).press('ArrowLeft')
  await expect(slider(page)).toHaveValue('4')
  await slider(page).press('Home')
  await expect(slider(page)).toHaveValue('1')
  await slider(page).press('End')
  await expect(slider(page)).toHaveValue('60')
})

test('counts down, shows the time in the title, pauses, adds 5 minutes and ends', async ({ page }) => {
  await open(page)
  await slider(page).press('Home')
  await button(page, words.start).click()
  await expect(face(page)).toBeFocused()
  await expect(face(page)).toHaveText('1:00')
  await expect(page).toHaveTitle(`1:00 · ${title}`)
  await page.clock.runFor(20_500)
  await expect(face(page)).toHaveText('0:40')
  await expect(page).toHaveTitle(`0:40 · ${title}`)

  await button(page, words.pause).click()
  await page.clock.runFor(600_000)
  await expect(face(page)).toHaveText('0:40')
  await button(page, words.add).click()
  await expect(face(page)).toHaveText('5:40')
  await button(page, words.carryOn).click()
  await page.clock.runFor(339_000)
  await expect(face(page)).toHaveText('0:01')
  await page.clock.runFor(2000)
  await expect(question(page)).toBeFocused()
  await expect(main(page).getByText(words.end)).toBeVisible()
  await expect(page).toHaveTitle(title)

  await button(page, frame.again).click()
  await expect(slider(page)).toHaveValue('1')
})

test('a long time with the tab hidden comes back finished', async ({ page }) => {
  await open(page)
  await button(page, words.start).click()
  await page.clock.fastForward(3_600_000)
  await expect(question(page)).toBeVisible()
})

test('the line round the time shortens, and stays whole with reduced motion', async ({ page }) => {
  const length = () => main(page).locator('.timer-line').evaluate((el) => parseFloat(el.getAttribute('stroke-dasharray')!))
  await open(page)
  await button(page, words.start).click()
  const whole = await length()
  await page.clock.runFor(150_500)
  expect(await length()).toBeLessThan(whole * 0.55)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(length).toBeCloseTo(whole)
  await expect(face(page)).toHaveText('2:30')
})

test('Stop leaves at once, and there is no sound control without recordings', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/reset/timer')
  await button(page, words.start).click()
  await expect(main(page).getByRole('button', { name: sound.off })).toHaveCount(0)
  await expect(main(page).getByRole('button', { name: sound.on })).toHaveCount(0)
  expect(requests.filter((url) => /audio|\.(mp3|ogg|wav|m4a|opus)/.test(url))).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.querySelectorAll('audio').length])).toEqual([0, 0, 0])
  await stop(page).press('Enter')
  await expect(page).toHaveURL(/\/reset#timer$/)
})

for (const [width, scale] of [[320, 1], [375, 1], [1440, 1], [320, 2]] as const) {
  test(`at ${width} px, ${scale * 100}% text: no sideways scroll, help in view, axe clean`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/timer')
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${s * 100}%`), scale)
    const check = async () => {
      expect(await overflow(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations).toEqual([])
    }
    await check()
    await button(page, words.start).click()
    await check()
  })
}
