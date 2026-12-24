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
