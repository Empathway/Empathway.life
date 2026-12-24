import AxeBuilder from '@axe-core/playwright'
import { devices, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import words from '../../content/chat-page.json' with { type: 'json' }
import how from '../../content/chat/how-this-works.json' with { type: 'json' }
import { shared } from '../../content/copy'
import { expect, test } from './fixtures'

/*
 * Chat in preview. /chat always shows the card (there are no approved lists);
 * /chat/made-up is chat as it will be, with made-up words only.
 */

const box = (page: Page) => page.getByRole('textbox', { name: words.boxLabel })
const sendButton = (page: Page) => page.getByRole('main').getByRole('button', { name: words.send, exact: true })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const log = (page: Page) => page.getByRole('log')
const said = (page: Page) => log(page).locator('.chat-helper [data-reply]')
const mine = (page: Page) => log(page).locator('.chat-you p')
const region = (page: Page) => page.locator('.crisis-card-region')
const alert = (page: Page) => region(page).getByRole('alert')
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function open(page: Page, path = '/chat/made-up') {
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
}

/** Sends with the keyboard and waits for the helper to finish writing. */
async function send(page: Page, text: string) {
  await box(page).fill(text)
  await box(page).press('Control+Enter')
  await expect(box(page)).toHaveValue('')
  await expect(page.locator('.chat-scribble')).toHaveCount(0)
}

const onDevice = (page: Page) =>
  page.evaluate(async () => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
    cookies: document.cookie,
  }))

test('says what it is, opens with the written words, and has no name or face for the helper', async ({ page }) => {
  await open(page, '/chat')
  await expect(page.getByText(words.intro)).toBeVisible()
  await expect(said(page)).toHaveText([words.opening])
  await expect(page.locator('.chat-slips button')).toHaveText(words.openingSlips)
  await expect(page.getByText(words.memory)).toBeVisible()
  await expect(page.getByRole('main').locator('img')).toHaveCount(0)
  await expect(page.getByText(how.replies[0]!.text)).toBeHidden()
  await page.getByText(words.howLink, { exact: true }).click()
  for (const part of how.replies) await expect(page.getByText(part.text)).toBeVisible()
  expect(new URL(page.url()).hash).toBe('')
})

test('in preview the card shows from the start and stays', async ({ page }) => {
  await open(page, '/chat')
  await expect(region(page)).toContainText(shared.crisis.card)
  await expect(sendButton(page)).toHaveClass(/btn-secondary/)
  await send(page, 'I am anxious')
  await expect(region(page)).toContainText(shared.crisis.needPerson)
  await expect(said(page).last()).toHaveText('Anxious can be so loud.')
})

for (const path of ['/chat', '/chat/made-up']) {
  test(`a whole conversation on ${path} makes no request, stores nothing and logs nothing`, async ({ page, context }) => {
    await page.clock.install()
    const console_: string[] = []
    page.on('console', (message) => {
      // Chrome's own note that Next.js preloaded a stylesheet this page did not use. It holds no words of anyone's.
      if (!message.text().includes('was preloaded using link preload but not used')) console_.push(message.text())
    })
    await open(page, path)
    const before = page.url()
    const requests: string[] = []
    context.on('request', (request) => {
      if (!/^(blob|data):/.test(request.url())) requests.push(request.url())
    })

    const say = async (text: string) => {
      await box(page).fill(text)
      await box(page).press('Control+Enter')
      await page.clock.runFor(2000)
      await expect(box(page)).toHaveValue('')
    }
    await page.getByText(words.howLink, { exact: true }).click()
    await page.locator('.chat-slips button').nth(1).click()
    await page.clock.runFor(2000)
    for (const text of ['I am anxious', 'the exams', 'sad and cannot sleep', 'qq', 'zz', 'are you real?', 'x'.repeat(2100), '']) {
      await box(page).fill(text)
      await box(page).press('Control+Enter')
      await page.clock.runFor(2000)
    }
    for (const text of ['test-level-1-alpha', 'test-level-2', 'hello', 'bye']) await say(text)
    await page.getByRole('button', { name: words.clear }).click()
    await page.getByRole('button', { name: words.clearIt }).click()
    await say('test-level-2')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: words.save }).click()
    await download
    await page.clock.runFor(5000)

    expect(requests).toEqual([])
    expect(console_).toEqual([])
    expect(await context.cookies()).toEqual([])
    expect(await onDevice(page)).toEqual({ local: {}, session: {}, databases: 0, caches: 0, cookies: '' })
    expect(page.url()).toBe(before)
  })
}

test('a level 2 token as the very first message: card, crisis reply, no question, no offer', async ({ page }) => {
  await open(page)
  await expect(alert(page)).toHaveCount(1)
  await expect(alert(page)).toBeEmpty()
  await box(page).fill('test-level-2')
  await box(page).press('Control+Enter')
  // At once: the card and the reply do not wait like other replies.
  expect(await alert(page).innerText()).toContain(shared.crisis.card)
  expect(await said(page).allInnerTexts()).toEqual([words.opening, shared.crisis.reply])
  expect(await page.locator('.chat-scribble').count()).toBe(0)
  await expect(box(page)).toBeFocused()
  await expect(alert(page).locator('a[href^="tel:"]').first()).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.chat-slips')).toHaveCount(0)
  await expect(sendButton(page)).toHaveClass(/btn-secondary/)

  for (const text of ['hello', 'I am so sad', 'thanks']) await send(page, text)
  await expect(alert(page)).toBeEmpty()
  await expect(region(page)).toContainText(shared.crisis.needPerson)
  const later = (await said(page).allInnerTexts()).slice(2)
  expect(later.length).toBeGreaterThan(0)
  for (const line of later) expect(line).not.toContain('?')
  await expect(log(page).locator('a[href="/reset/breathe"]')).toHaveCount(0)
  await expect(log(page).locator('a[href="/help"]').last()).toBeVisible()
})

test('replies are announced politely, without taking focus', async ({ page }) => {
  await open(page)
  await expect(log(page)).toHaveAttribute('aria-live', 'polite')
  await box(page).fill('I am anxious')
  await box(page).press('Control+Enter')
  await expect(page.locator('.chat-scribble')).toHaveAttribute('aria-hidden', 'true')
  await expect(said(page)).toHaveCount(2)
  await expect(box(page)).toBeFocused()
  await expect(log(page).locator('.sr-only').nth(1)).toHaveText(`${words.youWrote}:`)
  await expect(log(page).locator('.sr-only').nth(2)).toHaveText(`${words.replied}:`)
  await sendButton(page).click()
  await expect(box(page)).toBeFocused()
})

test('the second message does not have to wait for the first reply, and the order holds', async ({ page }) => {
  await page.clock.install()
  await open(page)
  for (const text of ['I am anxious', 'the exams']) {
    await box(page).fill(text)
    await box(page).press('Control+Enter')
  }
  await page.clock.runFor(2000)
  await expect(log(page).locator('.chat-message')).toHaveCount(5)
  await expect(log(page).locator('.chat-message').nth(2)).toContainText('Anxious can be so loud.')
})

test('the keyboard alone can write, send, choose a slip, save and clear', async ({ page }) => {
  await open(page)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(helpNow(page)).toBeFocused()
  for (let i = 0; i < 40 && !(await box(page).evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab')
  }
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('first line')
  await page.keyboard.press('Enter')
  await page.keyboard.type('second line')
  await expect(box(page)).toHaveValue('first line\nsecond line')
  await page.keyboard.press('Meta+Enter')
  await expect(mine(page)).toHaveText(['first line\nsecond line'], { useInnerText: true })
  await page.keyboard.type('again')
  await page.keyboard.press('Tab')
  await expect(sendButton(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(mine(page)).toHaveCount(2)

  await page.locator('.chat-slips button').first().focus()
  await page.keyboard.press('Enter')
  await expect(mine(page)).toHaveCount(3)
  await expect(page.locator('body')).not.toBeFocused()

  await page.getByRole('button', { name: words.clear }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: words.keepIt })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: words.clear })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(mine(page)).toHaveCount(0)
  await expect(page.getByText(words.cleared)).toBeVisible()
  await expect(said(page)).toHaveText([words.opening])
  await expect(page.getByRole('button', { name: words.clear })).toBeFocused()
})

test('tabbing never lands on something hidden behind the pinned box', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 640 })
  await open(page)
  for (const text of ['qq', 'zz', 'vv', 'xx', 'ww']) await send(page, text)
  await page.evaluate(() => window.scrollTo(0, 0))
  await helpNow(page).focus()
  let checked = 0
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const state = await page.evaluate(() => {
      const el = document.activeElement!
      if (!el.closest('.chat-log, .chat-slips')) return el.id === 'chat-box' ? 'box' : 'other'
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) ? 'seen' : `hidden: ${el.textContent}`
    })
    if (state === 'box') break
    if (state === 'other') continue
    expect(state).toBe('seen')
    checked += 1
  }
  expect(checked).toBeGreaterThan(3)
})

test('saving gives a plain text file of the conversation, only when asked', async ({ page }) => {
  await open(page)
  await send(page, 'I am anxious')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: words.save }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('note.txt')
  expect(await readFile(await file.path(), 'utf8')).toBe(
    `${words.replied}:\n${words.opening}\n\n${words.youWrote}:\nI am anxious\n\n${words.replied}:\nAnxious can be so loud.\n`,
  )
})

test('reloading clears the conversation', async ({ page }) => {
  await open(page)
  await send(page, 'test-level-2')
  await page.reload()
  await expect(mine(page)).toHaveCount(0)
  await expect(box(page)).toHaveValue('')
  await expect(region(page).locator('.crisis-note')).toHaveCount(0)
})

test('an empty send says so, and 2,000 characters is the most', async ({ page }) => {
  await open(page)
  await sendButton(page).click()
  await expect(page.getByText(words.empty)).toBeVisible()
  await expect(sendButton(page)).toBeEnabled()
  await expect(mine(page)).toHaveCount(0)

  await box(page).fill('a'.repeat(1799))
  await expect(page.locator('#chat-count')).toBeEmpty()
  await box(page).fill('a'.repeat(1800))
  await expect(page.locator('#chat-count')).toHaveText('1,800 / 2,000')
  await box(page).fill('a'.repeat(2001))
  await box(page).press('Control+Enter')
  await expect(page.getByText(words.tooLong)).toBeVisible()
  // Nothing is cut.
  await expect(box(page)).toHaveValue('a'.repeat(2001))
  await expect(mine(page)).toHaveCount(0)

  await send(page, 'word '.repeat(400))
  await expect(mine(page)).toHaveCount(1)
  expect(await overflow(page)).toBe(0)
})

test('a long message about risk is never turned away', async ({ page }) => {
  await open(page)
  await send(page, `${'word '.repeat(600)}test-level-2`)
  await expect(alert(page)).toContainText(shared.crisis.card)
  await expect(mine(page)).toHaveCount(1)
})

test('right-to-left text and emoji can be pasted in', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 320, height: 640 })
  await open(page)
  const text = 'مرحبا بالعالم 😶‍🌫️ שלום עולם 🫠 ' + '🙂'.repeat(120)
  await page.evaluate((value) => navigator.clipboard.writeText(value), text)
  await box(page).focus()
  await page.keyboard.press('Control+V')
  await expect(box(page)).toHaveValue(text)
  await box(page).press('Control+Enter')
  await expect(mine(page)).toHaveText(text)
  await expect(mine(page)).toHaveAttribute('dir', 'auto')
  await expect(mine(page)).toHaveCSS('direction', 'rtl')
  expect(await overflow(page)).toBe(0)
})

test('if something breaks, the words stay, help is offered and nothing is reported', async ({ page, context }) => {
  await page.addInitScript(() => {
    const real = String.prototype.normalize
    String.prototype.normalize = function (form) {
      if (this.includes('qq-break') && !(window as { mended?: boolean }).mended) throw new Error('broken on purpose')
      return real.call(this, form)
    }
  })
  const console_: string[] = []
  page.on('console', (message) => console_.push(message.text()))
  await open(page)
  const requests: string[] = []
  context.on('request', (request) => requests.push(request.url()))
  await box(page).fill('qq-break words')
  await box(page).press('Control+Enter')
  await expect(page.getByText(words.error)).toBeVisible()
  await expect(box(page)).toHaveValue('qq-break words')
  await expect(page.locator('#chat-notice a[href="/help"]')).toHaveText(shared.header.helpNow)
  await page.evaluate(() => ((window as { mended?: boolean }).mended = true))
  await page.getByRole('button', { name: words.tryAgain }).click()
  await expect(mine(page)).toHaveText(['qq-break words'])
  await expect(page.getByText(words.error)).toHaveCount(0)
  expect(requests).toEqual([])
  expect(console_).toEqual([])
})

test('leaving with unsent words warns, but never on the way to help', async ({ page }) => {
  await open(page)
  let asked = 0
  page.on('dialog', (dialog) => {
    asked += 1
    void dialog.accept()
  })
  await box(page).pressSequentially('not sent yet')
  await page.reload()
  expect(asked).toBe(1)
  await box(page).pressSequentially('not sent yet')
  await helpNow(page).click()
  await expect(page).toHaveURL(/\/help$/)
  expect(asked).toBe(1)
})

test('scrolled up, a new reply does not move the page: New reply brings it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 640 })
  await open(page)
  for (let i = 0; i < 6; i++) await send(page, 'I am anxious')
  await box(page).fill('so tired')
  await box(page).press('Control+Enter')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.chat-scribble')).toHaveCount(0)
  const button = page.getByRole('button', { name: words.newReply })
  await expect(button).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await button.click()
  await expect(said(page).last()).toBeInViewport()
  await expect(button).toHaveCount(0)
})

test('with reduced motion the reply comes at once, with nothing drawn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await box(page).fill('I am anxious')
  await box(page).press('Control+Enter')
  expect(await said(page).count()).toBe(2)
  expect(await page.locator('.chat-scribble').count()).toBe(0)
})

test('the box grows from one line to six, then scrolls', async ({ page }) => {
  await open(page)
  const height = () => box(page).evaluate((el) => el.clientHeight)
  const one = await height()
  await box(page).fill('a\nb\nc')
  expect(await height()).toBeGreaterThan(one)
  await box(page).fill('a\n'.repeat(5) + 'a')
  const six = await height()
  await box(page).fill('a\n'.repeat(30))
  expect(Math.abs((await height()) - six)).toBeLessThanOrEqual(1)
  expect(await box(page).evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
  expect(await box(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16)
})

/* ---------- a phone with its keyboard open ---------- */

/** Box, Send and Get help now are wholly inside the part of the screen that can be seen. */
async function expectReachable(page: Page) {
  await expect
    .poll(async () => {
      const view = await page.evaluate(() => ({ top: window.visualViewport!.offsetTop, height: window.visualViewport!.height }))
      const out: string[] = []
      for (const [name, locator] of [['box', box(page)], ['send', sendButton(page)], ['help', helpNow(page)]] as const) {
        const place = (await locator.boundingBox())!
        // And nothing lies on top of it.
        const clear = await locator.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        })
        if (place.y < view.top - 1 || place.y + place.height > view.top + view.height + 1 || !clear) out.push(name)
      }
      return out
    })
    .toEqual([])
}

const PHONES = [
  ['375 x 667', 375, 667, 300],
  ['390 x 844', 390, 844, 340],
  ['320 x 568', 320, 568, 260],
] as const

for (const [name, width, height, keyboard] of PHONES) {
  for (const path of ['/chat', '/chat/made-up']) {
    // Android: the page itself gets shorter (interactive-widget=resizes-content).
    test(`${path} on ${name}: the page shrinks for the keyboard`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width, height }, baseURL })
      const page = await context.newPage()
      await open(page, path)
      await box(page).tap()
      await page.setViewportSize({ width, height: height - keyboard })
      await expectReachable(page)
      await box(page).fill('a long thought\n'.repeat(8))
      await expectReachable(page)
      await box(page).fill('test-level-2')
      await sendButton(page).tap()
      await expectReachable(page)
      // The card's first call button can be seen, or reached by scrolling up.
      const call = region(page).locator('a[href^="tel:"]').first()
      await call.scrollIntoViewIfNeeded()
      await expect(call).toBeInViewport()
      await context.close()
    })

    // iPhone: the page keeps its height and only the visible part shrinks and moves.
    test(`${path} on ${name}: only the visible part shrinks for the keyboard`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width, height }, baseURL })
      const page = await context.newPage()
      await page.addInitScript(() => {
        const view = Object.assign(new EventTarget(), { offsetTop: 0, offsetLeft: 0, scale: 1, width: innerWidth, height: 0, keyboard: 0 })
        Object.defineProperty(view, 'height', { get: () => document.documentElement.clientHeight - view.keyboard })
        Object.defineProperty(window, 'visualViewport', { get: () => view })
      })
      await open(page, path)
      await box(page).tap()
      await page.evaluate((size) => {
        const view = window.visualViewport as unknown as { keyboard: number } & EventTarget
        view.keyboard = size
        view.dispatchEvent(new Event('resize'))
      }, keyboard)
      await expectReachable(page)
      await box(page).fill('test-level-2')
      await sendButton(page).tap()
      await expectReachable(page)
      // The visible part pans down the page: the header follows it.
      await page.evaluate(() => {
        const view = window.visualViewport as unknown as { offsetTop: number; keyboard: number } & EventTarget
        view.offsetTop = 80
        view.keyboard = view.keyboard + 0
        view.dispatchEvent(new Event('scroll'))
      })
      await expect.poll(async () => (await helpNow(page).boundingBox())!.y).toBeGreaterThanOrEqual(80)
      await context.close()
    })
  }
}

/* ---------- sizes ---------- */

for (const [width, height] of [[320, 568], [375, 667], [1440, 900]] as const) {
  for (const path of ['/chat', '/chat/made-up']) {
    test(`${path} fits at ${width} px, at 200% text too, and passes axe`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await open(page, path)
      const check = async () => {
        // The preview line (step 1) sits outside a landmark on every preview page.
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .exclude('.preview-banner')
          .analyze()
        expect(results.violations).toEqual([])
        expect(await overflow(page)).toBe(0)
      }
      await check()
      for (const text of ['I am anxious', 'qq', 'zz', 'test-level-2', 'hello']) await send(page, text)
      await check()
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      await box(page).fill('more words here')
      await check()
      // Large text must not leave the box or Send out of reach.
      for (const locator of [box(page), sendButton(page)]) {
        await locator.scrollIntoViewIfNeeded()
        await expect(locator).toBeInViewport({ ratio: 1 })
      }
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    })
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the numbers and the ways out are there, and there is no box that does nothing', async ({ page }) => {
    await page.goto('/chat')
    await expect(region(page)).toContainText(shared.crisis.card)
    await expect(page.locator('.chat-noscript a[href="/help"]')).toBeVisible()
    await expect(page.locator('.chat-noscript a[href="/reset"]')).toBeVisible()
    await expect(page.getByRole('textbox')).toBeHidden()
    await expect(helpNow(page)).toBeVisible()
  })
})
