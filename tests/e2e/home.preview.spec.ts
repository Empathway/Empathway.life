import { moodsFor, words } from '../../components/home/content'
import { expect, test } from './fixtures'

test('with chat on: the Talk button, Just breathe, four rooms and lonely to chat', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: words.sheets.one.talk, exact: true })).toHaveAttribute('href', '/chat')
  await expect(main.getByRole('link', { name: words.sheets.one.justBreathe })).toHaveAttribute('href', '/reset/breathe')
  await expect(main).toContainText(words.sheets.one.lead)
  await expect(main).toContainText(words.rooms.lead)
  // The HTML order is the phone order: Talk, Reset, Workshops, Sessions.
  expect(await page.locator('.rooms a').evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(['/chat', '/reset', '/workshops', '/sessions'])
  const lonely = moodsFor(true).find((mood) => mood.id === 'lonely')!
  await page.getByRole('button', { name: 'lonely' }).click()
  const reply = page.locator('[data-home="mood-reply"]')
  await expect(reply.getByRole('link', { name: lonely.link.label })).toHaveAttribute('href', '/chat')
  await expect(reply.getByRole('link', { name: lonely.also!.label })).toHaveAttribute('href', '/help')
})

test('phone order on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  const tops = await page.locator('.rooms a').evaluateAll((all) => all.map((a) => a.getBoundingClientRect().top))
  expect(tops).toEqual([...tops].sort((a, b) => a - b))
})
