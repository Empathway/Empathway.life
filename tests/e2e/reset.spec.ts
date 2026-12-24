import type { Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import list from '../../content/reset/tools.json' with { type: 'json' }
import { expect, test } from './fixtures'

const name = (id: string) => pages[`/reset/${id}` as keyof typeof pages].h1
const row = (page: Page, id: string) => page.locator(`.tool-list a#${id}`)
const stop = (page: Page) => page.getByRole('main').getByRole('link', { name: frame.stop, exact: true })

/** Tabs from the top of the page until the element has focus. */
async function tabTo(page: Page, target: ReturnType<typeof row>) {
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((el) => el === document.activeElement)) return
  }
  throw new Error('not reachable with Tab')
}

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'Reset with JavaScript' : 'Reset without JavaScript', () => {
    test.use({ javaScriptEnabled })

    test('every tool is entered and left with the keyboard, and focus returns to its row', async ({ page }) => {
      await page.goto('/reset')
      await expect(page.locator('.tool-list a')).toHaveCount(list.length)
      await tabTo(page, row(page, list[0]!.id))
      for (const [index, tool] of list.entries()) {
        await expect(row(page, tool.id)).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(new RegExp(`/reset/${tool.id}$`))
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name(tool.id))
        await tabTo(page, stop(page))
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(new RegExp(`/reset#${tool.id}$`))
        await expect(row(page, tool.id)).toBeFocused()
        await expect(row(page, tool.id)).toBeInViewport({ ratio: 1 })
        if (index < list.length - 1) await page.keyboard.press('Tab')
      }
    })

    test('a row shows its name, sentence and time, and is at least 96 px tall', async ({ page }) => {
      await page.goto('/reset')
      await expect(page.getByText(frame.lead)).toBeVisible()
      for (const tool of list) {
        await expect(row(page, tool.id)).toContainText(name(tool.id))
        await expect(row(page, tool.id)).toContainText(tool.sentence)
        await expect(row(page, tool.id)).toContainText(tool.time)
        expect((await row(page, tool.id).boundingBox())!.height).toBeGreaterThanOrEqual(96)
      }
    })
  })
}

test('going in and out of the tools keeps nothing', async ({ page, context }) => {
  for (const tool of list) {
    await page.goto(`/reset/${tool.id}`)
    await stop(page).click()
    await expect(row(page, tool.id)).toBeFocused()
  }
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length])).toEqual([0, 0, 0])
  expect(await context.cookies()).toEqual([])
})

test('under 360 px the time sits under the sentence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/reset')
  const sentence = (await row(page, 'breathe').locator('p').boundingBox())!
  const time = (await row(page, 'breathe').locator('.tool-time').boundingBox())!
  expect(time.y).toBeGreaterThanOrEqual(sentence.y + sentence.height - 1)
})

test.describe('Reset with text at 200%', () => {
  for (const path of ['/reset', ...list.map((tool) => `/reset/${tool.id}`)]) {
    test(`${path} does not scroll sideways at 320 px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 })
      await page.goto(path)
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
      await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeInViewport({ ratio: 1 })
    })
  }
})
