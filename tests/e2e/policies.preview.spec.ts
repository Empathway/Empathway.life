import { placeholders, policyIds } from '../../content/policies'
import { policyText } from '../../content/policy-text'
import { emergencyNumbers, telHref } from '../../content/helplines'
import { expect, test } from './fixtures'
import { everyStepPage, sideways } from './policies'

everyStepPage()

test('preview shows every bracket of CONTENT.md 7 to 10, marked as missing', async ({ page }) => {
  for (const id of policyIds) {
    await page.goto(`/${id}`)
    const main = page.getByRole('main')
    await expect(main.locator('mark.missing')).toHaveText(placeholders(policyText[id]))
  }
})

test('a page that breaks shows the server error page, with the numbers and Get help now', async ({ page }) => {
  // React reports a caught error on the console; keep it here, so the fixture can still catch anything else.
  await page.addInitScript(() => {
    const seen: string[] = []
    Object.assign(window, { seen })
    console.error = (...args: unknown[]) => void seen.push(args.map(String).join(' '))
  })
  const sent: string[] = []
  await page.goto('/dev/error', { waitUntil: 'networkidle' })
  page.on('request', (request) => sent.push(request.method()))
  await page.getByRole('button', { name: 'Break this page' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Something went wrong on our side.')
  await expect(page.getByRole('main')).not.toContainText('Made-up error')
  await expect(page.getByRole('main').locator(`a[href="${telHref(emergencyNumbers[1]!)}"]`)).toBeVisible()
  await expect(page.getByRole('banner').getByRole('link', { name: 'Get help now' })).toBeInViewport({ ratio: 1 })
  expect(sent.filter((method) => method !== 'GET')).toEqual([])
  expect(await sideways(page)).toBe(0)
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
})
