import { expect, test } from './fixtures'

test('the materials page is not part of the public version', async ({ page }) => {
  const response = await page.goto('/dev/materials')
  expect(response!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Materials and controls' })).toHaveCount(0)
})
