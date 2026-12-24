import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { moodsFor, words } from '../../components/home/content'
import { pages, shared } from '../../content/copy'
import { expect, test } from './fixtures'

/** Home in the public version: chat and the waitlist are off. */
const moods = moodsFor(false)
const widths = [320, 375, 768, 1024, 1101, 1440]
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const main = (page: Page) => page.getByRole('main')
const moodSection = (page: Page) => page.locator('[data-home="mood"]')
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const slip = (page: Page, word: string) => moodSection(page).getByRole('button', { name: word, exact: true })

// These are the checks of the still page. With movement allowed the intro and
// story of step 9 lie over it: tests/e2e/story.spec.ts checks those.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Pieces of decoration that come within `clear` px of a word, link or heading. */
const covered = (page: Page, clear: number) =>
  page.evaluate((gap) => {
    const boxes = (root: Element) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      const found: { text: string; rect: DOMRect }[] = []
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent!.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const rect of range.getClientRects()) found.push({ text: node.textContent!, rect })
      }
      for (const button of root.querySelectorAll('a.btn')) found.push({ text: button.textContent!, rect: button.getBoundingClientRect() })
      return found
    }
    const words = [...document.querySelectorAll('[data-home-sheet] > .paper-wrap, .rooms a')].flatMap(boxes)
    const problems: string[] = []
    for (const piece of document.querySelectorAll('.home-piece > *, .rooms-deco > *')) {
      const a = piece.getBoundingClientRect()
      if (a.width === 0) continue
      for (const { text, rect } of words) {
        if (a.left < rect.right + gap && a.right > rect.left - gap && a.top < rect.bottom + gap && a.bottom > rect.top - gap) {
          problems.push(`${piece.closest('.home-piece')?.className ?? piece.getAttribute('class')} is near "${text}"`)
        }
      }
    }
    return problems
  }, clear)

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the page is complete: three sheets, nine mood links and three rooms', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/'].h1)
    await expect(page.locator('[data-home-sheet]')).toHaveCount(3)
    for (const sheet of await page.locator('[data-home-sheet]').all()) await expect(sheet).toBeVisible()
    await expect(main(page).getByRole('button')).toHaveCount(0)
    const slips = moodSection(page).getByRole('list').getByRole('link')
    await expect(slips).toHaveText(moods.map((mood) => mood.word))
    for (const [i, mood] of moods.entries()) await expect(slips.nth(i)).toHaveAttribute('href', mood.link.href)
    await expect(moodSection(page).getByRole('link', { name: shared.header.helpNow })).toHaveAttribute('href', '/help')
    await expect(page.locator('.rooms a')).toHaveCount(3)
    await expect(page.locator('a[href="/chat"]')).toHaveCount(0)
    await expect(main(page)).not.toContainText(/talk it through/i)
    await expect(main(page).getByRole('link', { name: words.sheets.one.takeBreath, exact: true })).toHaveAttribute('href', '/reset/breathe')
    // The stories section is left out entirely until real stories exist.
    await expect(main(page)).not.toContainText('Notes left behind')
  })

  test('every mood link opens its tool', async ({ page }) => {
    test.slow()
    for (const mood of moods) {
      await page.goto('/')
      await moodSection(page).getByRole('link', { name: mood.word, exact: true }).click()
      await expect(page).toHaveURL(new URL(mood.link.href, page.url()).href)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    }
  })

  test('the two links on the last sheet go to the mood check and the rooms', async ({ page }) => {
    await page.goto('/')
    await main(page).getByRole('link', { name: words.sheets.three.checkIn }).click()
    await expect(page.locator('#mood-title')).toBeInViewport()
    await page.goto('/')
    await main(page).getByRole('link', { name: words.sheets.three.inside }).click()
    await expect(page.locator('#rooms-title')).toBeInViewport()
  })

  test('the sheets are straight', async ({ page }) => {
    await page.goto('/')
    for (const sheet of await page.locator('[data-home-sheet] > .paper-wrap').all()) {
      await expect(sheet).toHaveCSS('rotate', 'none')
      await expect(sheet).toHaveCSS('transform', 'none')
    }
  })

  test('on a small phone the first heading and main button need no scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
    await expect(main(page).getByRole('link', { name: words.sheets.one.takeBreath, exact: true })).toBeInViewport({ ratio: 1 })
  })
})

test.describe('the mood check with JavaScript', () => {
  test('picking pins one slip and shows its answer; picking it again clears it', async ({ page }) => {
    await page.goto('/')
    const reply = page.locator('[data-home="mood-reply"]')
    await expect(reply).toHaveAttribute('role', 'status')
    await expect(reply).toBeEmpty()
    for (const mood of moods) {
      await slip(page, mood.word).click()
      await expect(slip(page, mood.word)).toBeFocused()
      await expect(moodSection(page).locator('[aria-pressed="true"]')).toHaveText([mood.word])
      await expect(reply).toContainText(mood.answer)
      await expect(reply.getByRole('link', { name: mood.link.label })).toHaveAttribute('href', mood.link.href)
      await expect(reply).toContainText(words.mood.unsafe)
      await expect(reply.getByRole('link', { name: shared.header.helpNow })).toHaveAttribute('href', '/help')
      if (mood.also) await expect(reply.getByRole('link', { name: mood.also.label })).toHaveAttribute('href', mood.also.href)
    }
    await slip(page, moods.at(-1)!.word).click()
    await expect(reply).toBeEmpty()
    await expect(moodSection(page).locator('[aria-pressed="true"]')).toHaveCount(0)
  })

  test('a mood is never sent, stored, logged or put in the address', async ({ page, context }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const before = await page.evaluate(() => ({ url: location.href, history: history.length }))
    const requests: string[] = []
    const logs: string[] = []
    context.on('request', (request) => requests.push(request.url()))
    context.on('console', (message) => logs.push(message.text()))
    for (const mood of moods) await slip(page, mood.word).click()
    await slip(page, 'lonely').click()
    await page.waitForTimeout(1500)
    expect(requests, 'nothing is requested or prefetched by choosing').toEqual([])
    expect(logs).toEqual([])
    expect(await page.evaluate(() => ({ url: location.href, history: history.length }))).toEqual(before)
    expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, document.cookie, (await indexedDB.databases()).length, (await caches.keys()).length])).toEqual([0, 0, '', 0, 0])
    expect(await context.cookies()).toEqual([])
  })

  test('following an answer sends the tool only: no body, no mood, no referrer', async ({ page, context }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await slip(page, 'restless').click()
    const sent: { url: string; body: string | null; referer: string | undefined }[] = []
    context.on('request', (request) => sent.push({ url: request.url(), body: request.postData(), referer: request.headers().referer }))
    await page.locator('[data-home="mood-reply"]').getByRole('link', { name: 'Open the timer' }).click()
    await expect(page).toHaveURL(/\/reset\/timer\?minutes=10$/)
    await page.waitForLoadState('networkidle')
    expect(sent.length).toBeGreaterThan(0)
    expect(sent.filter((request) => request.body !== null)).toEqual([])
    expect(sent.filter((request) => /restless|mood/i.test(request.url))).toEqual([])
    expect(sent[0]!.referer).toBeUndefined()
  })

  test('works by keyboard, in the order of the page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(slip(page, 'anxious')).toBeVisible()
    await page.getByRole('link', { name: shared.header.skip }).focus()
    await page.keyboard.press('Enter')
    const name = () => page.evaluate(() => document.activeElement!.getAttribute('data-room') ?? document.activeElement!.textContent!.replace('→', '').trim())
    const expected = [words.sheets.one.takeBreath, words.sheets.three.checkIn, words.sheets.three.inside, ...moods.map((mood) => mood.word), 'reset', 'workshops', 'sessions']
    const reached: string[] = []
    for (let i = 0; i < expected.length; i++) {
      await page.keyboard.press('Tab')
      await expect(page.locator(':focus')).toBeInViewport()
      reached.push(await name())
    }
    expect(reached).toEqual(expected)

    await slip(page, 'numb').focus()
    await page.keyboard.press('Space')
    await expect(slip(page, 'numb')).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Enter')
    await expect(slip(page, 'numb')).toHaveAttribute('aria-pressed', 'false')
  })
})

test.describe('the page', () => {
  test('rooms are one link each, with a clear name', async ({ page }) => {
    await page.goto('/')
    const rooms = page.locator('.rooms')
    await expect(rooms.getByRole('link', { name: /^Reset .*Take a breath$/ })).toHaveAttribute('href', '/reset')
    await expect(rooms.getByRole('link', { name: /^Workshops .*See what’s on$/ })).toHaveAttribute('href', '/workshops')
    await expect(rooms.getByRole('link', { name: /^Sessions / })).toHaveAttribute('href', '/sessions')
    // No invitation to join a list that is not open.
    await expect(rooms).toContainText(words.rooms.sessions.closed)
    await expect(rooms).not.toContainText(words.rooms.sessions.go)
  })

  test('headings are in order with one h1', async ({ page }) => {
    await page.goto('/')
    const levels = await main(page).locator('h1, h2, h3, h4').evaluateAll((all) => all.map((h) => Number(h.tagName[1])))
    expect(levels.filter((level) => level === 1)).toHaveLength(1)
    expect(levels[0]).toBe(1)
    for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1)
  })

  for (const width of widths) {
    test(`at ${width} px nothing scrolls sideways or covers words, also with text at 200%`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready)
      expect(await sideways(page)).toBe(0)
      expect(await covered(page, width <= 520 ? 8 : 16)).toEqual([])
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      expect(await sideways(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      expect(await covered(page, 0)).toEqual([])
      // No line of text is taller than the space it is given.
      const squashed = await main(page).locator('h1, h2, h3, p').evaluateAll((all) => all.filter((el) => parseFloat(getComputedStyle(el).lineHeight) < parseFloat(getComputedStyle(el).fontSize)).map((el) => el.textContent))
      expect(squashed).toEqual([])
    })
  }

  for (const width of [320, 375, 1440]) {
    test(`has no axe violations at ${width} px, before and after picking a mood`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      const check = async () =>
        expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations).toEqual([])
      await check()
      await slip(page, 'lonely').click()
      await expect(page.locator('.mood-answer')).toBeVisible()
      await check()
    })
  }

  test('nothing on it moves by itself', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  })
})
