import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

/**
 * Step 10's decoration with movement allowed: the dotted hand, the leaving
 * sheet, the underline, and the rooms' landing, tilt and breaths.
 * If SHOW_HAND is turned off in components/home/DottedHand.tsx, the hand's
 * tests are skipped.
 */
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

const hand = (page: Page) => page.locator('.story-hand')
const frames = (page: Page) => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))))

async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
  await page.goto('/')
  await expect(page.locator('[data-home="story"]')).toHaveAttribute('data-story', /on|compact/)
  await page.evaluate(() => document.fonts.ready)
  await frames(page)
}

async function toPart(page: Page, part: number) {
  await page.evaluate((p) => {
    const story = document.querySelector<HTMLElement>('[data-home="story"]')!
    const stage = story.querySelector<HTMLElement>('.home-stage')!
    const top = story.getBoundingClientRect().top + scrollY - document.querySelector<HTMLElement>('.site-header')!.offsetHeight
    scrollTo(0, p === 0 ? 0 : top + (story.offsetHeight - stage.clientHeight) * p)
  }, part)
  await frames(page)
}

/** What of the hand and its polaroid is on screen, and what it is lying on. */
const handNow = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('.story-hand')!
    if (getComputedStyle(root).display === 'none' || Number(getComputedStyle(root).opacity) < 0.02) return { seen: false, over: [] as string[] }
    const clip = root.getBoundingClientRect()
    const over: string[] = []
    let seen = false
    for (const part of root.querySelectorAll('.hand-arm svg, .hand-memory .polaroid')) {
      const r = part.getBoundingClientRect()
      const box = { left: Math.max(r.left, clip.left, 0), right: Math.min(r.right, clip.right, innerWidth), top: Math.max(r.top, clip.top, 0), bottom: Math.min(r.bottom, clip.bottom, innerHeight) }
      if (box.left >= box.right || box.top >= box.bottom) continue
      seen = true
      for (const other of document.querySelectorAll('.site-header, #mood, .site-footer, [data-home-sheet] > .paper-wrap')) {
        const sheet = other.closest<HTMLElement>('[data-home-sheet]')
        if (sheet && Number(sheet.style.opacity) < 0.02) continue
        const o = other.getBoundingClientRect()
        if (box.left < o.right - 1 && box.right > o.left + 1 && box.top < o.bottom - 1 && box.bottom > o.top + 1) over.push(other.getAttribute('class') ?? other.id)
      }
    }
    return { seen, over }
  })

test.describe('the dotted hand', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    test.skip((await hand(page).count()) === 0, 'the hand is switched off')
  })

  for (const [width, height] of [[1101, 700], [1440, 900], [1920, 1080]] as const) {
    test(`at ${width} x ${height} never lies over a sheet, the header, the mood check or the footer`, async ({ page }) => {
      test.slow()
      await open(page, width, height)
      let shown = 0
      for (let part = 0; part <= 1.001; part += 0.02) {
        await toPart(page, Math.min(1, part))
        const { seen, over } = await handNow(page)
        expect(over, `at ${Math.round(part * 100)}%`).toEqual([])
        if (seen) shown++
      }
      expect(shown).toBeGreaterThan(10)
      for (const below of ['#mood', 'footer']) {
        await page.locator(below).first().scrollIntoViewIfNeeded()
        await frames(page)
        expect((await handNow(page)).seen, below).toBe(false)
      }
    })
  }

  test('reaches down, then lifts the polaroid away, turning it 12 degrees', async ({ page }) => {
    await open(page, 1440, 900)
    const turn = () => page.locator('.hand-memory').evaluate((el) => Number(/rotate\((-?[\d.]+)deg\)/.exec((el as HTMLElement).style.transform)![1]))
    const top = async () => (await page.locator('.hand-memory').boundingBox())!.y
    await toPart(page, 0.36)
    const armUp = (await page.locator('.hand-arm').boundingBox())!.y
    await toPart(page, 0.5)
    expect((await page.locator('.hand-arm').boundingBox())!.y).toBeGreaterThan(armUp + 300)
    const [from, atRest] = [await turn(), await top()]
    await toPart(page, 0.64)
    expect(await top()).toBeLessThan(atRest - 300)
    await toPart(page, 0.68)
    expect((await turn()) - from).toBeCloseTo(12, 0)
  })

  test('is decoration: hidden from screen readers, takes no focus and no pointer', async ({ page }) => {
    await open(page, 1440, 900)
    await toPart(page, 0.5)
    await expect(hand(page)).toHaveAttribute('aria-hidden', 'true')
    expect(await hand(page).locator('a, button, input, select, textarea, summary, [tabindex], [contenteditable]').count()).toBe(0)
    const events = await hand(page).evaluate((el) => [el, ...el.querySelectorAll('*')].map((node) => getComputedStyle(node).pointerEvents))
    expect(new Set(events)).toEqual(new Set(['none']))
  })

  test('is off below 1101 px, with reduced motion and with the Reduce movement switch', async ({ page }) => {
    await open(page, 1440, 900)
    await toPart(page, 0.5)
    await expect(hand(page)).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(hand(page)).toBeHidden()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(page.locator('[data-home="story"]')).toHaveAttribute('data-story', /on|compact/)
    await page.locator('[data-motion-switch]').click()
    await expect(hand(page)).toBeHidden()
    await page.locator('[data-motion-switch]').click()
    for (const width of [375, 900, 1100]) {
      await page.setViewportSize({ width, height: 900 })
      await frames(page)
      await expect(hand(page)).toBeHidden()
    }
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('is not shown', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto('/')
      await expect(hand(page)).toBeHidden()
    })
  })
})

for (const [width, height] of [[375, 812], [1440, 900]] as const) {
  test(`at ${width} px a sheet leaves before it looms, arrives already large, and its buttons go first`, async ({ page }) => {
    test.slow()
    await open(page, width, height)
    for (let part = 0; part <= 1.001; part += 0.01) {
      await toPart(page, Math.min(1, part))
      const sheets = await page.locator('[data-home-sheet]').evaluateAll((all) =>
        all.map((el) => {
          const sheet = el as HTMLElement
          const opacity = Number(sheet.style.opacity)
          const buttons = [...sheet.querySelectorAll<HTMLElement>('.home-actions, .home-skip')].map((row) => opacity * Number(getComputedStyle(row).opacity))
          return { opacity, size: sheet.getBoundingClientRect().width / sheet.offsetWidth, buttons: Math.max(0, ...buttons) }
        }),
      )
      for (const sheet of sheets.filter((s) => s.opacity > 0.02)) {
        const at = `at ${Math.round(part * 100)}%`
        expect(sheet.size, at).toBeLessThan(1.2)
        expect(sheet.size, at).toBeGreaterThan(0.78)
        // Buttons are only seen on a sheet that is clearly there, and not grown much.
        if (sheet.buttons > 0.02) {
          expect(sheet.opacity, at).toBeGreaterThan(0.7)
          expect(sheet.size, at).toBeLessThan(1.14)
        }
      }
    }
  })
}

test.describe('the underline on "loud"', () => {
  const mark = (page: Page) => page.locator('.home-loud svg')

  test('draws once, after the intro, without changing the heading', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A quiet place to land when everything feels loud.')
    await expect(mark(page)).toHaveCSS('animation-name', 'none')
    await expect(mark(page)).toHaveCSS('animation-name', 'loud-draw')
    await expect(mark(page)).toHaveCSS('animation-duration', '0.9s')
    await expect(mark(page)).toHaveCSS('animation-delay', '1.6s')
    await expect(mark(page)).toHaveCSS('animation-iteration-count', '1')
  })

  test('is simply there with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(mark(page)).toBeVisible()
    await expect(mark(page)).toHaveCSS('animation-name', 'none')
    await expect(mark(page)).toHaveCSS('clip-path', 'none')
  })
})

test.describe('the rooms', () => {
  const area = (page: Page) => page.locator('.rooms-area')

  test('land once, when they come into view', async ({ page }) => {
    await open(page, 1440, 900)
    await expect(area(page)).toHaveAttribute('data-land', 'wait')
    await area(page).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(area(page)).toHaveAttribute('data-land', 'land')
    await expect(page.locator('.room-place').first()).toHaveCSS('animation-name', 'card-land')
    await expect(page.locator('.room-place').first()).toHaveCSS('animation-duration', '0.8s')
    await expect(page.locator('.room-place').first()).toHaveCSS('animation-iteration-count', '1')
  })

  test('a card given focus is there at once', async ({ page }) => {
    await open(page, 1440, 900)
    await page.locator('.room-reset').focus()
    await expect(area(page)).toHaveAttribute('data-land', 'done')
    await expect(page.locator('.room-place-reset')).toHaveCSS('opacity', '1')
    await expect(page.locator('.room-place-reset')).toHaveCSS('animation-name', 'none')
  })

  test('tilt towards the mouse by 5 degrees at most, and not with reduced motion', async ({ page }) => {
    await open(page, 1440, 900)
    const room = page.locator('.room-reset')
    await room.focus()
    await room.blur()
    await room.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    const box = (await page.locator('.room-place-reset').boundingBox())!
    const angles = () => room.evaluate((el) => [...(el as HTMLElement).style.transform.matchAll(/rotate[XY]\((-?[\d.]+)deg\)/g)].map((m) => Math.abs(Number(m[1]))))
    await page.mouse.move(box.x + 8, box.y + 8)
    await page.mouse.move(box.x + box.width - 8, box.y + box.height - 8)
    const found = await angles()
    expect(found).toHaveLength(2)
    expect(Math.max(...found)).toBeGreaterThan(3)
    expect(Math.max(...found)).toBeLessThanOrEqual(5)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(angles).toEqual([])
    await page.mouse.move(box.x + 12, box.y + 12)
    expect(await angles()).toEqual([])
    await expect(area(page)).not.toHaveAttribute('data-land', 'wait')
  })
})
