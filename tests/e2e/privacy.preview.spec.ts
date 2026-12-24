/**
 * Step 17 security review, preview only: chat and the waitlist form, with the
 * service worker on. Only made-up words and the made-up test tokens.
 */
import words from '../../content/chat-page.json' with { type: 'json' }
import sessions from '../../content/sessions.json' with { type: 'json' }
import { expect, test } from './fixtures'
import { onDevice, record, workerReady } from './traces'

test.use({ serviceWorkers: 'allow', reducedMotion: 'reduce' })

const MARK = 'zorblat-quince-7731'

for (const path of ['/chat', '/chat/made-up']) {
  test(`what is written on ${path} is not sent, stored or logged, with the worker in charge`, async ({ page, context }) => {
    const seen = record(context)
    // The worker is never turned on from Talk, so turn it on elsewhere first.
    await page.goto('/reset')
    await workerReady(page)
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    const before = seen.requests.length

    const box = page.getByRole('textbox', { name: words.boxLabel })
    for (const text of [`I am anxious ${MARK}`, `test-level-1-alpha ${MARK}`, `${MARK} is all`]) {
      await box.fill(text)
      await box.press('Control+Enter')
      await expect(box).toHaveValue('')
      await expect(page.locator('.chat-scribble')).toHaveCount(0)
    }
    await box.pressSequentially(`${MARK} not sent yet`)
    await page.waitForTimeout(500)

    const left = await onDevice(page, context)
    expect(seen.requests.slice(before)).toEqual([])
    expect(JSON.stringify(left)).not.toContain(MARK)
    expect([left.local, left.session, left.databases, left.cookies]).toEqual([{}, {}, [], []])
    expect(left.stored.map((entry) => entry.path).filter((stored) => stored.startsWith('/chat'))).toEqual([])
    expect(seen.console.join('\n')).not.toContain(MARK)
    expect(seen.requests.join('\n')).not.toContain(MARK)
  })
}

test('what is typed in the waitlist form and not sent goes nowhere', async ({ page, context }) => {
  const seen = record(context)
  await page.goto('/sessions/demo')
  await workerReady(page)
  await page.waitForLoadState('networkidle')
  const before = seen.requests.length

  const main = page.getByRole('main')
  await main.getByRole('textbox', { name: sessions.name }).pressSequentially(`${MARK} name`)
  await main.getByRole('textbox', { name: sessions.email }).pressSequentially(`${MARK}@example.invalid`)
  await main.getByRole('textbox', { name: sessions.heardFrom }).pressSequentially(`${MARK} a friend`)
  await page.waitForTimeout(500)

  const left = await onDevice(page, context)
  expect(seen.requests.slice(before)).toEqual([])
  expect(JSON.stringify(left)).not.toContain(MARK)
  expect(seen.console.join('\n')).not.toContain(MARK)
})
