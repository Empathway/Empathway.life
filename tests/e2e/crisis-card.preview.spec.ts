import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { shared } from '../../content/copy'
import { mainLines, smsHref, telHref } from '../../content/helplines'
import { expect, test } from './fixtures'

const words = shared.crisis
const box = (page: Page) => page.getByRole('textbox', { name: "What's on your mind?" })
const region = (page: Page) => page.locator('.crisis-card-region')
// Next.js has its own empty role="alert" for route changes.
const alert = (page: Page) => region(page).getByRole('alert')
const card = (page: Page) => region(page).locator('.crisis-note')

async function open(page: Page) {
  await page.goto('/crisis-card-demo', { waitUntil: 'networkidle' })
}

/** Types in the box and sends with the keyboard. */
async function send(page: Page, text: string) {
  await box(page).fill(text)
  await box(page).press('Control+Enter')
}

test('the alert region is there, empty, before anything is sent', async ({ page }) => {
  await open(page)
  await expect(alert(page)).toHaveCount(1)
  await expect(alert(page)).toBeEmpty()
  await send(page, 'an ordinary message')
  await expect(alert(page)).toBeEmpty()
})

test('the card is announced, with its buttons, and focus stays in the box', async ({ page }) => {
  await open(page)
  await send(page, 'test-level-2')
  await expect(alert(page)).toContainText(words.card)
  await expect(box(page)).toBeFocused()
  for (const line of mainLines) {
    const href = line.call ? telHref(line.call) : smsHref(line.text!)
    await expect(alert(page).locator(`a[href="${href}"]`)).toBeVisible()
  }
  await expect(alert(page).getByRole('link', { name: words.moreWays })).toHaveAttribute('href', '/help')
  await expect(page.getByText(words.reply)).toBeVisible()
})

test('the card comes without moving focus when sent with the button', async ({ page }) => {
  await open(page)
  await box(page).fill('test-level-2')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(alert(page)).toContainText(words.card)
  await expect(box(page)).toBeFocused()
})

test('it cannot be closed: no button, Escape does nothing, later messages shrink it to one line', async ({ page }) => {
  await open(page)
  await send(page, 'test-level-2')
  await expect(region(page).getByRole('button')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(card(page)).toBeVisible()

  for (const text of ['hello', 'test-level-1', 'goodbye']) {
    await send(page, text)
    await expect(alert(page)).toBeEmpty()
    await expect(card(page)).toContainText(words.needPerson)
    for (const line of mainLines) {
      await expect(card(page).locator(`a[href="${line.call ? telHref(line.call) : smsHref(line.text!)}"]`)).toBeVisible()
    }
    await expect(card(page).getByRole('link', { name: words.moreWays })).toHaveAttribute('href', '/help')
  }

  await send(page, 'test-level-2')
  await expect(alert(page)).toContainText(words.card)
})

test('someone else gets the other wording, and "not" still shows the card', async ({ page }) => {
  await open(page)
  await send(page, 'test-someone-else')
  await expect(alert(page)).toContainText(shared.help.worried)
  await expect(alert(page)).toContainText(shared.help.worriedDanger)
  await send(page, 'not test-level-2')
  await expect(alert(page)).toContainText(words.card)
  await expect(page.getByText('[to be written by the reviewer]')).toBeVisible()
  await expect(card(page)).not.toContainText('[')
})

test('it is straight, solid and still', async ({ page }) => {
  await open(page)
  await send(page, 'test-level-2')
  await expect(card(page)).toHaveCSS('border-top', /2px solid/)
  for (const [property, value] of [['transform', 'none'], ['rotate', 'none'], ['animation-name', 'none'], ['box-shadow', 'none'], ['background-image', 'none']] as const) {
    await expect(card(page)).toHaveCSS(property, value)
  }
})

test('no request is made and nothing is stored', async ({ page, context }) => {
  await open(page)
  const requests: string[] = []
  context.on('request', (request) => requests.push(request.url()))
  for (const text of ['test-level-2', 'hello', 'not test-level-2', 'test-someone-else']) await send(page, text)
  await expect(card(page)).toBeVisible()
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  expect(await context.cookies()).toEqual([])
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
  }))
  expect(stored).toEqual({ local: 0, session: 0, databases: 0, caches: 0 })
  expect(page.url()).not.toContain('test-')
})

for (const [width, height] of [[320, 568], [375, 667], [1440, 900]] as const) {
  test(`fits at ${width} px and passes axe, full and as one line`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    for (const text of ['test-level-2', 'hello', 'test-someone-else']) {
      await send(page, text)
      // The preview line (step 1) sits outside a landmark on every preview page.
      expect((await new AxeBuilder({ page }).exclude('.preview-banner').analyze()).violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
      for (const link of await card(page).getByRole('link').all()) {
        const size = (await link.boundingBox())!
        expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(24)
      }
    }
  })
}

// PAGE-LAYOUTS.md 4: on phones the full card may take up to 45% of the screen.
for (const [width, height] of [[375, 667], [390, 844]] as const) {
  test(`the full card takes at most 45% of a ${width} x ${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    await send(page, 'test-level-2')
    expect((await card(page).boundingBox())!.height).toBeLessThanOrEqual(height * 0.45)
  })
}

test.describe('pictures', () => {
  test.skip(!process.env.SCREENS, 'set SCREENS to a folder to save screenshots')
  for (const [width, height] of [[375, 667], [1440, 900]] as const) {
    test(`at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await open(page)
      for (const [name, text] of [['full', 'test-level-2'], ['line', 'hello'], ['someone-else', 'test-someone-else']] as const) {
        if (name === 'someone-else') await open(page)
        await send(page, text)
        await card(page).scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${process.env.SCREENS}/step11-card-${name}-${width}.png` })
      }
    })
  }
})
