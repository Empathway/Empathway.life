import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import { emergencyNumbers, supportLines, telHref } from '../../content/helplines'
import { expect, test } from './fixtures'

/** Checks shared by the public and preview runs of the step 15 pages. */
export const stepPaths = ['/about', '/privacy', '/terms', '/accessibility', '/404', '/500', '/offline']
export const numberPaths = ['/500', '/offline']

export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const helpNow = (page: Page) => page.locator('header').getByRole('link', { name: shared.header.helpNow })

/** Heading levels never skip on the way down, and there is one h1. */
async function headingsInOrder(page: Page) {
  const levels = await page.locator('h1, h2, h3').evaluateAll((list) => list.filter((h) => h.checkVisibility()).map((h) => Number(h.tagName[1])))
  const main = await page.locator('main h1, main h2, main h3').first().evaluate((h) => h.tagName)
  expect(main).toBe('H1')
  expect(levels.filter((level) => level === 1)).toHaveLength(1)
  levels.reduce((previous, level) => {
    expect(level).toBeLessThanOrEqual(previous + 1)
    return level
  }, 0)
}

export function everyStepPage() {
  for (const javaScriptEnabled of [true, false]) {
    test.describe(javaScriptEnabled ? 'with JavaScript' : 'without JavaScript', () => {
      test.use({ javaScriptEnabled })

      for (const width of [320, 375, 1440]) {
        test(`layout, headings, Tab order and storage at ${width} px`, async ({ page, context }) => {
          test.slow()
          await page.setViewportSize({ width, height: 700 })
          for (const path of stepPaths) {
            await test.step(path, async () => {
              await page.goto(path, { waitUntil: 'networkidle' })
              expect(await sideways(page)).toBe(0)
              await headingsInOrder(page)
              await page.keyboard.press('Tab')
              await expect(page.getByRole('link', { name: shared.header.skip })).toBeFocused()
              await page.keyboard.press('Tab')
              await expect(helpNow(page)).toBeFocused()
              await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
              await expect(helpNow(page)).toHaveAttribute('href', '/help')

              await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
              expect(await sideways(page), 'text at 200%').toBe(0)
              await expect(helpNow(page)).toBeInViewport({ ratio: 1 })

              expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
              expect(await context.cookies()).toEqual([])
            })
          }
        })
      }
    })
  }

  test('no axe violations at 320 and 1440 px', async ({ page }, info) => {
    test.slow()
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      for (const path of stepPaths) {
        await page.goto(path)
        const axe = new AxeBuilder({ page })
        // Known since step 11: the preview line sits outside a landmark (app/layout.tsx).
        if (info.project.name === 'preview') axe.exclude('.preview-banner')
        const results = await axe
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
        expect(results.violations, `${path} at ${width}`).toEqual([])
      }
    }
  })

  test('500 and offline write out every number', async ({ page }) => {
    for (const path of numberPaths) {
      await page.goto(path)
      const main = page.getByRole('main')
      for (const call of emergencyNumbers) await expect(main.locator(`a[href="${telHref(call)}"]`)).toHaveText(call.display)
      for (const line of supportLines) {
        await expect(main.getByText(line.name, { exact: true })).toBeVisible()
        if (line.call) await expect(main.locator(`a[href="${telHref(line.call)}"]`)).toContainText(line.call.display)
      }
    }
  })
}
