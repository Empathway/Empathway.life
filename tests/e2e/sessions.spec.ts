import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { words } from '../../components/sessions/words'
import { pages, shared } from '../../content/copy'
import { expect, test } from './fixtures'

/** The public version has no database settings here, so the waitlist is closed. */
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function closed(page: Page) {
  const main = page.getByRole('main')
  await expect(main).toContainText(words.closed)
  await expect(main.locator('form, input')).toHaveCount(0)
  await expect(main).not.toContainText(words.lead.invite)
  await expect(main).toContainText(words.crisis.text)
  await expect(main.getByRole('link', { name: words.crisis.link })).toHaveAttribute('href', '/help')
  await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeVisible()
  await expect(main.getByRole('listitem')).toHaveText(words.roadmap.stops)
}

test('without a database there is no form, only that the waitlist is not open', async ({ page }) => {
  await page.goto('/sessions')
  await closed(page)
  // Nothing invites anyone to leave an email while the waitlist is closed.
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', words.closed)
})

test('is axe clean', async ({ page }) => {
  await page.goto('/sessions')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  expect(results.violations).toEqual([])
})

for (const width of [320, 375, 1440]) {
  test(`fits at ${width} px, with text at 200% too`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/sessions')
    expect(await sideways(page)).toBe(0)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await sideways(page)).toBe(0)
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('says the waitlist is not open', async ({ page }) => {
    await page.goto('/sessions')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/sessions'].h1)
    await closed(page)
  })
})

test('the demo is not in the public version, and the address takes nothing', async ({ page, request, baseURL }) => {
  expect((await page.goto('/sessions/demo'))!.status()).toBe(404)
  const data = { email: 'a@example.invalid', adult: true, consent: true, consentVersion: 'waitlist-v1', website: '', elapsedMs: 5000 }
  const headers = { origin: new URL(baseURL!).origin, 'x-forwarded-for': `192.0.2.${test.info().workerIndex + 1}` }
  const refused = await request.post('/api/waitlist', { data, headers })
  expect([refused.status(), await refused.json()]).toEqual([503, { error: 'unavailable' }])
  const elsewhere = await request.post('/api/waitlist', { data, headers: { ...headers, origin: 'https://other.example.invalid' } })
  expect(elsewhere.status()).toBe(403)
  expect((await request.get('/api/waitlist')).status()).toBe(405)
  const health = await request.get('/api/health')
  expect([health.status(), await health.json()]).toEqual([200, { ok: true }])
})
