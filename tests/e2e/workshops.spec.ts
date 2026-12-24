import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { words } from '../../components/workshops/words'
import { shared } from '../../content/copy'
import { expect, test } from './fixtures'

/** The public version: the published file is empty, so the empty board shows. */
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function emptyBoard(page: Page) {
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(words.none.heading)
  await expect(main).toContainText(words.none.text)
  await expect(main.getByRole('link', { name: words.none.action })).toHaveAttribute('href', '/reset')
  await expect(main.getByRole('link', { name: words.footer.action })).toHaveAttribute('href', '/help')
  await expect(main.getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeVisible()
}

test('shows the empty board, with no filters and no made-up workshop', async ({ page }) => {
  await page.goto('/workshops?topic=sleep&open=test-workshop-a')
  await emptyBoard(page)
  await expect(page.getByRole('main')).not.toContainText('Test workshop')
})

test('the demo and unknown workshops are not there', async ({ page }) => {
  for (const path of ['/workshops/demo', '/workshops/test-workshop-a']) {
    expect((await page.goto(path))!.status()).toBe(404)
  }
})

for (const width of [320, 375, 1440]) {
  test(`fits at ${width} px, with text at 200% too`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/workshops')
    expect(await sideways(page)).toBe(0)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await sideways(page)).toBe(0)
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('shows the empty board', async ({ page }) => {
    await page.goto('/workshops')
    await emptyBoard(page)
  })
})

test('is axe clean on the empty board', async ({ page }) => {
  await page.goto('/workshops')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  expect(results.violations).toEqual([])
})
