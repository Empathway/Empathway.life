import { pages } from '../../content/copy'
import { expect, test } from './fixtures'

for (const path of Object.keys(pages)) {
  test(`${path} says it is a preview and asks not to be indexed`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'networkidle' })
    await expect(page.getByText('Preview, not open to the public')).toBeVisible()
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
    expect(response!.headers()['x-robots-tag']).toContain('noindex')
    expect(response!.headers()['content-security-policy']).toContain("'sha256-")
  })
}

test('preview shows Talk in header and footer, and marks the missing contact email', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/about')
  const four = ['Talk', 'Reset', 'Workshops', 'Sessions']
  await expect(page.getByRole('banner').getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(four)
  await expect(page.getByRole('navigation', { name: 'Footer' }).getByRole('link')).toHaveText([...four, 'About'])
  await expect(page.locator('.footer-contact')).toHaveText('[contact email] missing')
})

for (const width of [320, 375, 901, 1440]) {
  test(`preview header with four items fits at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 667 })
    await page.goto('/chat')
    await expect(page.getByRole('banner').getByRole('link', { name: 'Get help now' })).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    await expect(page.locator('.site-header')).toHaveCSS('position', 'sticky')
  })
}
