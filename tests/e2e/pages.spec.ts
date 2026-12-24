import AxeBuilder from '@axe-core/playwright'
import { pages } from '../../content/copy'
import { expect, test } from './fixtures'

for (const [path, copy] of Object.entries(pages)) {
  test.describe(path, () => {
    test('opens with its heading, the security headers and only our own requests', async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'networkidle' })
      // The two error pages answer with their own status.
      expect(response!.status()).toBe(path === '/404' ? 404 : path === '/500' ? 500 : 200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.h1)
      await expect(page).toHaveTitle(copy.title)
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-IE')

      const headers = response!.headers()
      const csp = headers['content-security-policy']!
      const scripts = csp.split('; ').find((part) => part.startsWith('script-src'))!
      expect(scripts).toContain("'sha256-")
      expect(scripts).not.toContain('unsafe')
      expect(csp).toContain("default-src 'self'")
      expect(csp).toContain("frame-ancestors 'none'")
      expect(headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains')
      expect(headers['x-content-type-options']).toBe('nosniff')
      expect(headers['referrer-policy']).toBe('no-referrer')
      expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=(), payment=()')
      expect(headers['cross-origin-opener-policy']).toBe('same-origin')
      expect(headers['x-powered-by']).toBeUndefined()

      // Hydration ran under the policy, so the inline scripts were allowed.
      await expect.poll(() => page.evaluate(() => 'next' in window)).toBe(true)
      await expect(page.getByText('Preview, not open to the public')).toHaveCount(0)
    })

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(path)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze()
      expect(results.violations).toEqual([])
    })
  })
}

test('an unknown address gets the lost page, with a strict policy that still works', async ({ page }) => {
  const response = await page.goto('/no-such-page', { waitUntil: 'networkidle' })
  expect(response!.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/404'].h1)
  expect(response!.headers()['content-security-policy']).toContain("'sha256-")
})

test('every font loads from our own site, and only two are preloaded', async ({ page }) => {
  await page.goto('/help', { waitUntil: 'networkidle' })
  const faces = ['500 1rem Newsreader', '400 1rem "Atkinson Hyperlegible Next"', '600 1rem "Atkinson Hyperlegible Next"', '400 1rem "Reenie Beanie"']
  const loaded = await page.evaluate((list) => Promise.all(list.map(async (face) => (await document.fonts.load(face)).length)), faces)
  expect(loaded).toEqual([1, 1, 1, 1])
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(2)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the help page still shows its heading', async ({ page }) => {
    await page.goto('/help')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/help'].h1)
  })
})
