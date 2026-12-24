import type { Page } from '@playwright/test'
import { words } from '../../components/home/content'
import { shared } from '../../content/copy'
import { expect, test } from './fixtures'

/** Home with movement allowed: the intro and the scroll story (DESIGN.md 12.1). */
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

const story = (page: Page) => page.locator('[data-home="story"]')
const intro = (page: Page) => page.locator('[data-home="intro"]')
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const skipStory = (page: Page) => page.getByRole('link', { name: words.story.skip })
const sheetLink = (page: Page, name: string) => page.locator('[data-home-sheet]').getByRole('link', { name })

/** 320 to 1440 wide, at heights real screens have. The story must be running at each. */
const sizes = [
  { width: 320, height: 568 },
  { width: 320, height: 700 },
  { width: 375, height: 667 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]
const fives = Array.from({ length: 21 }, (_, i) => i / 20)

const seen = (page: Page) => page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
const frames = (page: Page) => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))))

async function openStory(page: Page) {
  await seen(page)
  await page.goto('/')
  await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
  await page.evaluate(() => document.fonts.ready)
  await frames(page)
}

/** The page position for a part of the story, worked out as the visitor's scrollbar would. */
const storyY = (page: Page, part: number) =>
  page.evaluate((p) => {
    const section = document.querySelector<HTMLElement>('[data-home="story"]')!
    const stage = section.querySelector<HTMLElement>('.home-stage')!
    if (p === 0) return 0
    const top = section.getBoundingClientRect().top + scrollY - document.querySelector<HTMLElement>('.site-header')!.offsetHeight
    return Math.round(top + (section.offsetHeight - stage.clientHeight) * p)
  }, part)

async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top), y)
  await frames(page)
}

/**
 * What is on screen now that should not be: any piece of decoration over, or too
 * near, any words; two sheets at once; anything over "Get help now".
 *
 * The header is painted above the page, so what has scrolled under it is cut off
 * before comparing, and "Get help now" is checked to be the topmost thing.
 */
const problems = (page: Page, clear: number) =>
  page.evaluate((gap) => {
    const DECORATION = '.home-piece > *, .story-hint, .story-dots, .tape, .home-bigmark, .rooms-deco > *, .mood-heart, .mood-polaroid, .pin, .clip, .room-breath, .footer-note, .hand-arm svg, .hand-memory > .polaroid'
    /** The free pieces, which must also keep their distance from a sheet's words. */
    const LOOSE = '.home-piece > *, .story-hint, .story-dots, .hand-arm svg, .hand-memory > .polaroid'
    type Box = { left: number; top: number; right: number; bottom: number }
    const header = document.querySelector('.site-header')!
    const under = header.getBoundingClientRect().bottom

    const opacity = (el: Element) => {
      let value = 1
      for (let at: Element | null = el; at; at = at.parentElement) value *= Number(getComputedStyle(at).opacity)
      return value
    }
    /** The part of a box that can be seen, or nothing. */
    const seenPart = (el: Element, rect: DOMRect): Box | null => {
      const style = getComputedStyle(el)
      if (style.visibility === 'hidden' || !rect.width || !rect.height || opacity(el) < 0.02) return null
      const box = { left: Math.max(rect.left, 0), top: Math.max(rect.top, header.contains(el) ? 0 : under), right: Math.min(rect.right, innerWidth), bottom: Math.min(rect.bottom, innerHeight) }
      const stage = el.closest('.home-stage')
      if (stage && getComputedStyle(stage).display !== 'contents') {
        const clip = stage.getBoundingClientRect()
        box.left = Math.max(box.left, clip.left)
        box.right = Math.min(box.right, clip.right)
        box.top = Math.max(box.top, clip.top)
        box.bottom = Math.min(box.bottom, clip.bottom)
      }
      return box.left < box.right && box.top < box.bottom ? box : null
    }

    /** A sheet further off is smaller, and so is the space around its words. */
    const size = (sheet: HTMLElement) => Math.min(1, sheet.getBoundingClientRect().width / sheet.offsetWidth)
    const words: { text: string; box: Box; space: number }[] = []
    const add = (el: Element, rect: DOMRect, text: string) => {
      const box = seenPart(el, rect)
      const sheet = el.closest<HTMLElement>('[data-home-sheet]')
      if (box) words.push({ text: text.trim(), box, space: sheet ? gap * size(sheet) : 0 })
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!
      // A piece's own words are part of the piece. The skip link waits off screen.
      if (!node.textContent!.trim() || parent.closest(`${DECORATION}, .intro, script, style, dialog, .skip-link`)) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) add(parent, rect, node.textContent!)
    }
    for (const button of document.querySelectorAll('main a.btn, main button, header a')) add(button, button.getBoundingClientRect(), button.textContent!)

    const found: string[] = []
    for (const piece of document.querySelectorAll(DECORATION)) {
      const a = seenPart(piece, piece.getBoundingClientRect())
      if (!a) continue
      const name = piece.closest('.home-piece')?.className ?? String(piece.getAttribute('class'))
      for (const { text, box, space: around } of words) {
        const space = piece.matches(LOOSE) ? around : 0
        if (a.left < box.right + space && a.right > box.left - space && a.top < box.bottom + space && a.bottom > box.top - space) found.push(`${name} is near "${text}"`)
      }
    }

    const sheets = [...document.querySelectorAll('[data-home-sheet]')].filter((sheet) => opacity(sheet) > 0.01)
    if (document.querySelector('.home-story[data-story]') && sheets.length > 1) found.push('two sheets are showing at once')

    const link = header.querySelector('.help-now')!
    const at = link.getBoundingClientRect()
    const top = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)
    if (at.top < 0 || at.bottom > innerHeight || top !== link) found.push('Get help now is not on top')
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) found.push('the page scrolls sideways')
    return found
  }, clear)

test.describe('no piece covers words', () => {
  for (const size of sizes) {
    test(`at ${size.width} x ${size.height}, at every 5% of the story and of the page`, async ({ page }) => {
      test.slow()
      await page.setViewportSize(size)
      await openStory(page)
      const clear = size.width <= 520 ? 16 : 24
      for (const part of fives) {
        await scrollToY(page, await storyY(page, part))
        expect(await problems(page, clear), `story at ${part * 100}%`).toEqual([])
      }
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      for (const part of fives) {
        await scrollToY(page, Math.round(end * part))
        expect(await problems(page, clear), `page at ${part * 100}%`).toEqual([])
      }
    })
  }

  test('also while the mouse turns the pieces', async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width: 1440, height: 900 })
    await openStory(page)
    for (const [x, y] of [[0, 100], [1439, 100], [0, 899], [1439, 899]] as const) {
      for (const part of [0, 0.15, 0.5, 0.7, 1]) {
        await scrollToY(page, await storyY(page, part))
        await page.mouse.move(x, y)
        // The turn eases in over a second or so.
        await page.waitForTimeout(900)
        expect(await problems(page, 24), `mouse ${x},${y} at ${part * 100}%`).toEqual([])
      }
    }
  })
})

/** Describes the focused element if it cannot be seen. */
const unseen = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement
    const name = `${el.tagName} "${el.textContent!.trim().slice(0, 40)}"`
    const rect = el.getClientRects()[0]
    // On the story's sheets the whole control must be on screen. Further down,
    // the browser itself may scroll a tall card only most of the way into view.
    const seenHeight = rect ? Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0) : 0
    const needed = rect ? rect.height * (el.closest('.home-story') ? 0.99 : 0.5) : 1
    if (!rect || seenHeight < needed || rect.left < 0 || rect.right > innerWidth + 1) return `${name} is off screen`
    for (let at: Element | null = el; at; at = at.parentElement) {
      const style = getComputedStyle(at)
      if (Number(style.opacity) < 0.99 || style.visibility === 'hidden') return `${name} is faded`
    }
    const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    return top && (el === top || el.contains(top)) ? null : `${name} is under ${top?.outerHTML.slice(0, 80)}`
  })

const where = (page: Page) => page.evaluate(() => (document.activeElement?.closest('header') ? 'header' : document.activeElement?.closest('.home-story') ? 'story' : 'after'))

test.describe('Tab never lands on something that cannot be seen', () => {
  for (const size of sizes) {
    test(`at ${size.width} x ${size.height}, from every 5% of the story, both ways`, async ({ page }) => {
      test.slow()
      await page.setViewportSize(size)
      await openStory(page)
      const expected = [words.sheets.one.takeBreath, words.story.skip, words.sheets.three.checkIn, words.sheets.three.inside]
      for (const part of fives) {
        const y = await storyY(page, part)
        for (const key of ['Tab', 'Shift+Tab']) {
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
          await scrollToY(page, y)
          // Start just outside the story, without moving the page.
          await page.evaluate((forward) => {
            const from = forward ? [...document.querySelectorAll<HTMLElement>('header a[href], header button')].filter((el) => el.offsetParent).at(-1)! : document.querySelector<HTMLElement>('#mood button')!
            from.focus({ preventScroll: true })
          }, key === 'Tab')
          await scrollToY(page, y)
          const reached: string[] = []
          for (let i = 0; i < 12; i++) {
            await page.keyboard.press(key)
            await frames(page)
            if ((await where(page)) !== 'story') break
            expect(await unseen(page), `${key} from ${part * 100}%`).toBeNull()
            reached.push(await page.evaluate(() => document.activeElement!.textContent!.replace('→', '').trim()))
          }
          expect(reached, `${key} from ${part * 100}%`).toEqual(key === 'Tab' ? expected : [...expected].reverse())
        }
      }
    })

    test(`at ${size.width} x ${size.height}, through the whole page`, async ({ page }) => {
      test.slow()
      await page.setViewportSize(size)
      await openStory(page)
      let count = 0
      for (; count < 60; count++) {
        await page.keyboard.press('Tab')
        await frames(page)
        if (await page.evaluate(() => document.activeElement === document.body)) break
        // Wait for the focus ring's glide to finish.
        await expect(page.locator('.focus-glide')).toHaveCount(0)
        expect(await unseen(page), `stop ${count + 1}`).toBeNull()
      }
      expect(count).toBeGreaterThan(20)
    })
  }

  test('a link on a sheet that is out of sight brings the page to it', async ({ page }) => {
    await openStory(page)
    const third = sheetLink(page, words.sheets.three.checkIn)
    await third.focus()
    await frames(page)
    expect(await page.evaluate(() => scrollY)).toBe(await storyY(page, 1))
    // The sheet leans, so a sliver of the box's corner can be counted out.
    await expect(third).toBeInViewport({ ratio: 0.99 })
    await sheetLink(page, words.sheets.one.takeBreath).focus()
    await frames(page)
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })
})

test.describe('the story', () => {
  test('scrolls as the page scrolls: nothing snaps, locks or adds distance', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openStory(page)
    expect(await story(page).evaluate((el) => (el as HTMLElement).offsetHeight)).toBe(Math.round(900 * 3.4))
    await page.mouse.move(700, 500)
    await page.mouse.wheel(0, 437)
    await page.waitForTimeout(600)
    expect(await page.evaluate(() => scrollY)).toBe(437)
  })

  test('the three dots and the scroll hint are decoration, and the hint goes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openStory(page)
    const hint = page.locator('.story-hint')
    await expect(hint).toHaveCSS('opacity', '1')
    await expect(hint).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('.story-dots i[data-on]')).toHaveCount(1)
    await scrollToY(page, await storyY(page, 0.06))
    await expect(hint).toHaveCSS('opacity', '0')
  })

  test('Skip the story sits after the first buttons and goes to the mood check', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await openStory(page)
    await expect(skipStory(page)).toHaveAttribute('href', '#mood')
    await skipStory(page).click()
    await expect(page.locator('#mood-title')).toBeInViewport()
    await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'anxious' })).toBeFocused()
  })

  test('the sheets lean by 1 to 1.5 degrees, and the footer crisis panel does not move at all', async ({ page }) => {
    await openStory(page)
    const leans = await page.locator('[data-home-sheet] > .paper-wrap').evaluateAll((all) => all.map((el) => getComputedStyle(el).rotate))
    expect(leans).toEqual(['-1deg', '1.5deg', '-1.5deg'])
    const moved = await page.getByRole('contentinfo').locator('a[href^="tel:"]').first().evaluate((el) => {
      const changed: string[] = []
      for (let at: Element | null = el; at; at = at.parentElement) {
        const s = getComputedStyle(at)
        if (s.transform !== 'none' || s.rotate !== 'none' || s.scale !== 'none' || s.opacity !== '1' || s.animationName !== 'none') changed.push(at.tagName)
      }
      return changed
    })
    expect(moved).toEqual([])
  })

  test('turning reduced motion on part way leaves the still page, at the same sheet', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await openStory(page)
    await scrollToY(page, await storyY(page, 0.5))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(story(page)).not.toHaveAttribute('data-story')
    await expect(page.locator('html')).not.toHaveAttribute('data-home-story')
    await expect(page.locator('#sheet-2-title')).toBeInViewport()
    await expect(skipStory(page)).toHaveCount(0)
    for (const sheet of await page.locator('[data-home-sheet]').all()) {
      await expect(sheet).toHaveCSS('opacity', '1')
      await expect(sheet).toHaveCSS('transform', 'none')
      await expect(sheet.locator('.paper-wrap').first()).toHaveCSS('rotate', 'none')
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
  })

  test('the Reduce movement switch turns it off, and stays under the finger', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await openStory(page)
    const button = page.locator('[data-motion-switch]')
    await button.scrollIntoViewIfNeeded()
    const before = (await button.boundingBox())!.y
    await button.click()
    await expect(story(page)).not.toHaveAttribute('data-story')
    expect(Math.abs((await button.boundingBox())!.y - before)).toBeLessThanOrEqual(2)
    await button.click()
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
    expect(Math.abs((await button.boundingBox())!.y - before)).toBeLessThanOrEqual(2)
  })

  test('where a sheet cannot fit, such as very large text, the page stays still', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await openStory(page)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    await expect(story(page)).not.toHaveAttribute('data-story')
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
    await page.setViewportSize({ width: 667, height: 375 })
    await expect(story(page)).not.toHaveAttribute('data-story')
  })

  test('an address with a place in it still arrives there', async ({ page }) => {
    await page.goto('/#rooms')
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
    await expect(page.locator('#rooms-title')).toBeInViewport()
    await expect(intro(page)).toBeHidden()
  })
})

test.describe('the intro', () => {
  const covering = async (page: Page) => {
    await page.goto('/')
    await expect(intro(page)).toBeVisible()
    await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
  }
  /** "Get help now" is the topmost thing where it is drawn. */
  const onTop = (page: Page) =>
    helpNow(page).evaluate((el) => {
      const box = el.getBoundingClientRect()
      return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) === el
    })

  test('is decoration, keeps Get help now on top the whole time, and ends by itself', async ({ page }) => {
    await covering(page)
    await expect(intro(page)).toHaveAttribute('aria-hidden', 'true')
    await expect(intro(page)).toContainText('Tap or press any key to skip')
    const from = Date.now()
    while (await intro(page).isVisible()) {
      expect(await onTop(page)).toBe(true)
      await page.waitForTimeout(150)
    }
    expect(Date.now() - from).toBeLessThan(4500)
    await expect(page.locator('html')).not.toHaveAttribute('data-intro')
  })

  test('shows once per visit and keeps only that it was seen', async ({ page }) => {
    await covering(page)
    expect(await page.evaluate(() => [{ ...sessionStorage }, localStorage.length, document.cookie])).toEqual([{ 'intro-seen': '1' }, 0, ''])
    await page.reload()
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
    await expect(intro(page)).toBeHidden()
    await page.goto('/help')
    await page.goto('/')
    await expect(intro(page)).toBeHidden()
  })

  test('never shows with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(intro(page)).toBeHidden()
    await expect(story(page)).not.toHaveAttribute('data-story')
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
  })

  test('is not shown if the visit cannot be remembered', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get: () => { throw new Error('blocked') } }))
    await page.goto('/')
    await expect(story(page)).toHaveAttribute('data-story', /on|compact/)
    await expect(intro(page)).toBeHidden()
  })

  test('ends on its own even if the site’s scripts never arrive', async ({ page }) => {
    await page.route('**/*.js', (route) => route.fulfill({ body: '', contentType: 'text/javascript' }))
    await covering(page)
    await expect(intro(page)).toBeHidden({ timeout: 4500 })
  })

  for (const [name, act] of [
    ['a key', (page: Page) => page.keyboard.press('a')],
    ['a click', (page: Page) => page.mouse.click(200, 400)],
    ['the wheel', (page: Page) => page.mouse.wheel(0, 40)],
  ] as const) {
    test(`is skipped at once by ${name}`, async ({ page }) => {
      await covering(page)
      await act(page)
      await expect(intro(page)).toBeHidden({ timeout: 800 })
      await expect(page).toHaveURL(/\/$/)
    })
  }

  test('a tap or swipe skips it, and the tap presses nothing under it', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 667 }, hasTouch: true })
    const page = await context.newPage()
    await covering(page)
    // Where the main button is, behind the paper.
    const box = (await sheetLink(page, words.sheets.one.takeBreath).boundingBox())!
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await expect(intro(page)).toBeHidden({ timeout: 800 })
    await page.waitForTimeout(300)
    await expect(page).toHaveURL(/\/$/)
    await context.close()
  })

  for (const way of ['mouse', 'touch', 'keyboard'] as const) {
    test(`Get help now works during the intro by ${way}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 667 }, hasTouch: way === 'touch' })
      const page = await context.newPage()
      await covering(page)
      expect(await onTop(page)).toBe(true)
      const box = (await helpNow(page).boundingBox())!
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      if (way === 'mouse') await page.mouse.click(x, y)
      else if (way === 'touch') await page.touchscreen.tap(x, y)
      else {
        await page.keyboard.press('Tab')
        await page.keyboard.press('Tab')
        await expect(helpNow(page)).toBeFocused()
        await page.keyboard.press('Enter')
      }
      await expect(page).toHaveURL(/\/help$/)
      await context.close()
    })
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('there is no intro, no story and nothing extra to Tab to', async ({ page }) => {
    await page.goto('/')
    await expect(intro(page)).toBeHidden()
    await expect(story(page)).not.toHaveAttribute('data-story')
    for (const extra of ['.home-skip', '.story-hint', '.story-dots']) await expect(page.locator(extra)).toBeHidden()
  })
})
