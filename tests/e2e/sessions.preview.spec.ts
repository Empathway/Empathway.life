/**
 * The form, on the preview-only demo page. Where an entry has to arrive, the
 * browser's request is answered by the real server code over a fake database.
 */
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { words } from '../../components/sessions/words'
import { shared } from '../../content/copy'
import { createWaitlistHandler } from '../../lib/waitlist/handler'
import { createLimiter } from '../../lib/waitlist/limit'
import { memoryStore, type WaitlistStore } from '../../lib/waitlist/store'
import { expect, test } from './fixtures'

const demo = '/sessions/demo'
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const email = (page: Page) => page.getByRole('textbox', { name: 'Email' })
const name = (page: Page) => page.getByRole('textbox', { name: words.name })
const adult = (page: Page) => page.getByRole('checkbox', { name: words.adult })
const consent = (page: Page) => page.getByRole('checkbox', { name: words.consent })
const join = (page: Page) => page.getByRole('button', { name: words.join })
const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations

async function fill(page: Page) {
  await name(page).fill('Test Person')
  await email(page).fill('person@example.invalid')
  await adult(page).check()
  await consent(page).check()
}

/** Puts the real handler, with `store`, behind the address the page posts to. */
async function server(page: Page, store: WaitlistStore) {
  const handle = createWaitlistHandler({ store, limiter: createLimiter() })
  const bodies: string[] = []
  await page.route('**/api/waitlist', async (route) => {
    const sent = route.request()
    bodies.push(sent.postData()!)
    const response = await handle(new Request(sent.url(), { method: 'POST', headers: await sent.allHeaders(), body: sent.postData()! }))
    await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() })
  })
  return bodies
}

test('a real entry arrives, the stub tears off, and focus moves to the message', async ({ page, context }) => {
  const store = memoryStore()
  await server(page, store)
  await page.goto(demo)
  await fill(page)
  await join(page).click()
  const heading = page.getByRole('heading', { name: words.done.heading })
  await expect(heading).toBeFocused()
  await expect(page.getByRole('main')).toContainText(`${words.done.before} person@example.invalid ${words.done.after}`)
  await expect(page.locator('form')).toHaveCount(0)
  expect(store.all().map((e) => [e.email, e.name])).toEqual([['person@example.invalid', 'Test Person']])
  // Nothing typed is in the address or kept in the browser.
  expect(page.url()).not.toContain('example.invalid')
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
  expect(await context.cookies()).toEqual([])
  expect(await axe(page)).toEqual([])
})

test('works by keyboard alone', async ({ page }) => {
  const store = memoryStore()
  await server(page, store)
  await page.goto(demo)
  await expect(join(page)).toBeEnabled()
  await name(page).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.type('person@example.invalid')
  await page.keyboard.press('Tab') // how did you hear
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: words.done.heading })).toBeFocused()
  expect(store.all()).toHaveLength(1)
})

test('wrong fields are named beside them, the first is focused, and nothing is sent', async ({ page }) => {
  const bodies = await server(page, memoryStore())
  await page.goto(demo)
  await join(page).click()
  await expect(email(page)).toBeFocused()
  await expect(email(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(email(page)).toHaveAccessibleDescription(words.errors.emailRequired)
  await expect(adult(page)).toHaveAccessibleDescription(words.errors.adult)
  await expect(consent(page)).toHaveAccessibleDescription(words.errors.consent)
  await expect(consent(page)).not.toBeChecked()
  expect(await axe(page)).toEqual([])
  await email(page).fill('person.example.invalid')
  await join(page).click()
  await expect(email(page)).toHaveAccessibleDescription(words.errors.emailFormat)
  expect(bodies).toEqual([])
})

test('database down: says so, keeps what was typed, and Try again sends again', async ({ page }) => {
  // A 503 would print a console error, which every browser test refuses. The page
  // must treat any answer but `ok` as not saved, so an odd one stands in for it;
  // the real 503 is checked in sessions.spec.ts and the unit tests.
  await page.route('**/api/waitlist', (route) => route.fulfill({ status: 202, contentType: 'application/json', body: '{"error":"unavailable"}' }))
  await page.goto(demo)
  await fill(page)
  await join(page).click()
  await expect(page.getByRole('main').getByRole('status').filter({ hasText: words.errors.failed })).toBeVisible()
  await expect(page.getByRole('heading', { name: words.done.heading })).toHaveCount(0)
  await expect(email(page)).toHaveValue('person@example.invalid')
  await expect(name(page)).toHaveValue('Test Person')
  await expect(page.getByRole('main')).toContainText('[contact email]')
  expect(await axe(page)).toEqual([])
  const store = memoryStore()
  await page.unroute('**/api/waitlist')
  await server(page, store)
  await page.getByRole('button', { name: words.errors.tryAgain }).click()
  await expect(page.getByRole('heading', { name: words.done.heading })).toBeFocused()
  expect(store.all()).toHaveLength(1)
})

test('slow reply: says it is still working after 4 seconds, gives up after 60, and loses nothing', async ({ page }) => {
  await page.clock.install()
  await page.route('**/api/waitlist', () => {})
  await page.goto(demo)
  await fill(page)
  await page.clock.runFor(3000)
  await join(page).click()
  await page.clock.runFor(300)
  await expect(page.getByRole('button', { name: words.joining })).toHaveAttribute('aria-busy', 'true')
  await expect(page.getByText(words.slow)).toHaveCount(0)
  await page.clock.runFor(4000)
  await expect(page.getByText(words.slow)).toBeVisible()
  await page.clock.runFor(56_000)
  await expect(page.getByText(words.errors.failed)).toBeVisible()
  await expect(page.getByText(words.slow)).toHaveCount(0)
  await expect(email(page)).toHaveValue('person@example.invalid')
  await page.unrouteAll({ behavior: 'ignoreErrors' })
})

test('pressed at once, it waits its 2 seconds and sends once', async ({ page }) => {
  const store = memoryStore()
  const bodies = await server(page, store)
  await page.goto(demo)
  await fill(page)
  await join(page).dblclick()
  await expect(page.getByRole('heading', { name: words.done.heading })).toBeFocused()
  expect(bodies).toHaveLength(1)
  expect(JSON.parse(bodies[0]!).elapsedMs).toBeGreaterThanOrEqual(2000)
})

test('the trap field cannot be reached or heard', async ({ page }) => {
  await page.goto(demo)
  const trap = page.locator('input[name="website"]')
  await expect(trap).toHaveAttribute('tabindex', '-1')
  await expect(page.getByRole('textbox', { name: 'Website' })).toHaveCount(0)
})

for (const width of [320, 375, 1440]) {
  test(`the form fits at ${width} px, with errors and at 200% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(demo)
    await join(page).click()
    expect(await sideways(page)).toBe(0)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await sideways(page)).toBe(0)
    await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeVisible()
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('there is no form to send, and it says why', async ({ page }) => {
    await page.goto(demo)
    await expect(page.locator('.sessions-noscript')).toHaveText(words.noScript)
    await expect(page.locator('.sessions-noscript')).toBeVisible()
    await expect(email(page)).toBeHidden()
  })
})
