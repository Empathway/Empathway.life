import AxeBuilder from '@axe-core/playwright'
import words from '../../content/chat-page.json' with { type: 'json' }
import feelings from '../../content/chat/feelings.json' with { type: 'json' }
import { shared } from '../../content/copy'
import { expect, test } from './fixtures'

/* The public version while chat is not approved. */

test('/chat says it is not ready, in the written words, with links to Reset and Help', async ({ page }) => {
  await page.goto('/chat', { waitUntil: 'networkidle' })
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Talk it through')
  await expect(main.locator('p')).toHaveText(words.notReady)
  await expect(main.getByRole('link', { name: shared.names.reset })).toHaveAttribute('href', '/reset')
  await expect(main.getByRole('link', { name: shared.header.helpNow })).toHaveAttribute('href', '/help')
  await expect(page.getByRole('textbox')).toHaveCount(0)
  // The sentence on the page: no description may promise chat while it is off.
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', words.notReady)
})

test('no Talk entry appears anywhere', async ({ page }) => {
  for (const path of ['/', '/chat', '/reset', '/about', '/help']) {
    await page.goto(path)
    await expect(page.locator('a[href="/chat"]')).toHaveCount(0)
  }
})

test('no unapproved reply is in anything the public version sends', async ({ page }) => {
  const bodies: Promise<string>[] = []
  page.on('response', (response) => bodies.push(response.text().catch(() => '')))
  await page.goto('/chat', { waitUntil: 'networkidle' })
  const all = (await Promise.all(bodies)).join('\n')
  for (const reply of feelings.replies.slice(0, 5)) expect(all).not.toContain(reply.text)
})

test('the made-up words page is not part of the public version', async ({ page }) => {
  expect((await page.goto('/chat/made-up'))!.status()).toBe(404)
})

for (const width of [320, 375, 1440]) {
  test(`fits at ${width} px with text at 200%, and passes axe`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/chat')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeInViewport({ ratio: 1 })
  })
}
