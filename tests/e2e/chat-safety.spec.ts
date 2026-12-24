import { expect, test } from './fixtures'

test('the crisis card demo is not in the public version', async ({ page }) => {
  const response = await page.goto('/crisis-card-demo')
  expect(response!.status()).toBe(404)
})
