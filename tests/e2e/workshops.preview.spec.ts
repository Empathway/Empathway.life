import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { words } from '../../components/workshops/words'
import { shared } from '../../content/copy'
import { expect, test } from './fixtures'

/** Every state, on the preview-only demo board of made-up workshops. */
const demo = '/workshops/demo'
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const board = (page: Page) => page.getByRole('main').locator('.workshops-cork').first()
const card = (page: Page, letter: string) => board(page).getByRole('article', { name: `Test workshop ${letter}` })
const see = (page: Page, letter: string) => card(page, letter).getByRole('button', { name: `${words.see}: Test workshop ${letter}` })
const titles = (page: Page) => board(page).getByRole('heading', { level: 2 }).allTextContents()
const count = (page: Page) => page.locator('.workshops-count [role="status"]')
const tab = (page: Page, name: string) => page.getByRole('group', { name: words.filtersLabel }).getByRole('button', { name, exact: true })

const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations

test('shows each state: new, full, cancelled, past removed, empty, loading, error', async ({ page }) => {
  await page.goto(demo)
  await expect(count(page)).toHaveText('4 workshops')
  expect(await titles(page)).toEqual(['Test workshop A', 'Test workshop B', 'Test workshop C', 'Test workshop D'])
  await expect(card(page, 'B').locator('.workshops-stamp')).toHaveText(words.stamps.new)
  await expect(card(page, 'C').locator('.workshops-stamp')).toHaveText(words.stamps.full)
  await expect(card(page, 'C')).toContainText('Full, 12 places')
  await expect(card(page, 'D').locator('.workshops-stamp')).toHaveText(words.stamps.cancelled)
  await expect(card(page, 'D')).toContainText(words.cancelledNote)
  await expect(page.locator('[data-state="empty"]')).toContainText(words.none.heading)
  await expect(page.locator('[data-state="loading"] .sketch').first()).toBeVisible()
  await expect(page.locator('[data-state="error"]')).toContainText(words.error.text)
  await expect(page.locator('[data-state="error"]').getByRole('button', { name: words.error.action })).toBeVisible()
  expect(await axe(page)).toEqual([])
})

test('a card opens in place, the URL says which, and Back closes it', async ({ page }) => {
  await page.goto(demo)
  await expect(see(page, 'A')).toHaveAttribute('aria-expanded', 'false')
  await see(page, 'A').click()
  await expect(page).toHaveURL(`${demo}?open=test-workshop-a`)
  await expect(card(page, 'A').getByRole('heading')).toBeFocused()
  await expect(card(page, 'A')).toContainText('Test Host. A made-up person used in tests')
  await expect(card(page, 'A')).toContainText(words.leaveAnyTime)
  await expect(card(page, 'A').getByRole('link', { name: 'Book on Test Booking Site' })).toBeVisible()
  expect(await axe(page)).toEqual([])

  await page.goBack()
  await expect(page).toHaveURL(demo)
  await expect(see(page, 'A')).toHaveAttribute('aria-expanded', 'false')
  await expect(see(page, 'A')).toBeFocused()
  await expect(card(page, 'A').getByText('Test text about access.')).toBeHidden()

  // Forward opens it again.
  await page.goForward()
  await expect(card(page, 'A').getByRole('button', { name: /^Close/ })).toHaveAttribute('aria-expanded', 'true')
})

test('Close returns to See details, and one Back is enough after moving between cards', async ({ page }) => {
  await page.goto('/reset')
  await page.goto(demo)
  await see(page, 'A').press('Enter')
  await card(page, 'A').getByRole('button', { name: /^Close/ }).press('Enter')
  await expect(see(page, 'A')).toBeFocused()
  await expect(page).toHaveURL(demo)

  await see(page, 'A').click()
  await see(page, 'B').click()
  await expect(see(page, 'A')).toHaveAttribute('aria-expanded', 'false')
  await page.goBack()
  await expect(page).toHaveURL(demo)
  await page.goBack()
  await expect(page).toHaveURL('/reset')
})

test('a shared link arrives with the card open, takes no focus, and Close stays on the page', async ({ page }) => {
  await page.goto(`${demo}?open=test-workshop-c`)
  await expect(card(page, 'C').getByRole('link', { name: words.waitingList })).toBeVisible()
  await expect(card(page, 'C').getByRole('link', { name: /^Book on/ })).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  await card(page, 'C').getByRole('button', { name: /^Close/ }).click()
  await expect(page).toHaveURL(demo)
})

test('a filter fades the others, takes them out of the keyboard order, moves matches first and is in the URL', async ({ page }) => {
  await page.goto(demo)
  await tab(page, 'Stress').click()
  await expect(page).toHaveURL(`${demo}?topic=stress`)
  await expect(count(page)).toHaveText('2 workshops')
  await expect(tab(page, 'Stress')).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => titles(page)).toEqual(['Test workshop B', 'Test workshop D', 'Test workshop A', 'Test workshop C'])
  const faded = board(page).locator('.workshops-place.is-faded')
  await expect(faded).toHaveCount(2)
  await expect(faded.first()).toHaveAttribute('inert', '')
  await expect(faded.first()).toHaveCSS('opacity', '0.3')
  // Tab from the last matching card leaves the board: the faded ones are skipped.
  await see(page, 'D').focus()
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.is-faded')))).toBe(false)
  await page.goBack()
  await expect(count(page)).toHaveText('4 workshops')
})

test('none in this filter', async ({ page }) => {
  await page.goto(`${demo}?topic=starting-again`)
  await expect(count(page)).toHaveText('Nothing here for starting again right now.')
  await page.getByRole('button', { name: words.noneInTopic.action }).click()
  await expect(page).toHaveURL(demo)
  await expect(count(page)).toHaveText('4 workshops')
})

test('a past workshop goes by the visitor’s clock, without a rebuild', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2090-02-02T00:00:00Z'))
  await page.goto(demo)
  await expect(count(page)).toHaveText('2 workshops')
  await expect(card(page, 'A')).toHaveCount(0)
})

for (const timezoneId of ['America/Los_Angeles', 'Asia/Kolkata']) {
  test.describe(`a visitor in ${timezoneId}`, () => {
    test.use({ timezoneId })
    test('sees the venue’s time, and which zone it is', async ({ page }) => {
      await page.goto(demo)
      await expect(card(page, 'A')).toContainText('Wednesday 1 February 2090, 19:00 Greenwich Mean Time')
      await expect(card(page, 'C')).toContainText('19:00 Irish Standard Time')
    })
  })
}

test('each workshop has its own page', async ({ page }) => {
  await page.goto(`${demo}?open=test-workshop-a`)
  await card(page, 'A').getByRole('link', { name: words.link }).click()
  await expect(page).toHaveURL(`${demo}/test-workshop-a`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Test workshop A')
  await expect(page.getByRole('main')).toContainText('Test text about leaving early.')
  await expect(page.getByRole('main')).toContainText(words.footer.text)
  expect(await axe(page)).toEqual([])
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the list shows every workshop, with no filters, and See details leads to its page', async ({ page }) => {
    await page.goto(demo)
    await expect(board(page).getByRole('article')).toHaveCount(4)
    await expect(page.getByRole('group', { name: words.filtersLabel })).toBeHidden()
    await card(page, 'A').getByRole('link', { name: `${words.see}: Test workshop A` }).click()
    await expect(page).toHaveURL(`${demo}/test-workshop-a`)
    await expect(page.getByRole('main')).toContainText('Test text about access.')
  })
})

for (const width of [320, 375, 1440]) {
  test(`the board fits at ${width} px, open and at 200% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(`${demo}?open=test-workshop-b`)
    expect(await sideways(page)).toBe(0)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await sideways(page)).toBe(0)
    await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeVisible()
  })
}
