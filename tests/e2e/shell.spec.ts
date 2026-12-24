import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import { emergencyNumbers, smsHref, supportLines, telHref } from '../../content/helplines'
import { expect, test } from './fixtures'

const paths = Object.keys(pages)
const sizes = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 1440, height: 900 },
]
const banner = (page: Page) => page.getByRole('banner')
const helpNow = (page: Page) => banner(page).getByRole('link', { name: shared.header.helpNow })
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** "Get help now": visible without scrolling, second Tab stop, an ordinary link to /help. */
async function checkHelpNow(page: Page) {
  const link = helpNow(page)
  await expect(link).toBeInViewport({ ratio: 1 })
  await expect(link).toHaveAttribute('href', '/help')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: shared.header.skip })).toBeFocused()
  await expect(page.getByRole('link', { name: shared.header.skip })).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  expect(await sideways(page)).toBe(0)
}

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'with JavaScript' : 'without JavaScript', () => {
    test.use({ javaScriptEnabled })

    for (const size of sizes) {
      test(`Get help now on every page at ${size.width} px`, async ({ page }) => {
        test.slow()
        await page.setViewportSize(size)
        for (const path of paths) {
          await test.step(path, async () => {
            await page.goto(path)
            await checkHelpNow(page)
          })
        }
      })
    }
  })
}

test.describe('a phone without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 667 }, hasTouch: true })

  test('every page has one-tap helpline links, and one tap reaches /help', async ({ page }) => {
    test.slow()
    for (const path of paths) {
      await page.goto(path)
      const footer = page.getByRole('contentinfo')
      await expect(footer.locator(`a[href="${telHref(supportLines[0]!.call!)}"]`)).toBeVisible()
      for (const call of emergencyNumbers) await expect(footer.locator(`a[href="${telHref(call)}"]`)).toBeVisible()
      await helpNow(page).click()
      await expect(page).toHaveURL(/\/help$/)
    }
  })

  test('the help page works: every number is a link and readable text', async ({ page }) => {
    await page.goto('/help')
    const main = page.getByRole('main')
    for (const call of emergencyNumbers) await expect(main.locator(`a[href="${telHref(call)}"]`)).toHaveText(`Call ${call.display}`)
    for (const line of supportLines) {
      const card = main.getByRole('article', { name: line.name })
      if (line.call) await expect(card.locator(`a[href="${telHref(line.call)}"]`)).toContainText(line.call.display)
      if (line.text) await expect(card.locator(`a[href="${smsHref(line.text)}"]`)).toContainText(line.text.display)
      await expect(card.locator('time')).toHaveAttribute('datetime', line.lastChecked)
    }
  })

  test('the emergency box and the first helpline fit without scrolling', async ({ page }) => {
    await page.goto('/help')
    await expect(page.getByRole('main').getByRole('article').first()).toBeInViewport({ ratio: 1 })
  })

  test('controls that need a script are not shown', async ({ page }) => {
    await page.goto('/help')
    await expect(page.locator('[data-motion-switch]')).toBeHidden()
  })

  test('the header does not cover the page: it scrolls away', async ({ page }) => {
    await page.goto('/help')
    await page.mouse.wheel(0, 900)
    await expect(helpNow(page)).not.toBeInViewport()
  })
})

test('on a wide screen the footer links sit in one row', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/help')
  for (const name of ['Footer', 'Policies']) {
    const tops = await page.getByRole('navigation', { name }).getByRole('link').evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().top)))
    expect(tops.length).toBeGreaterThan(1)
    expect(new Set(tops).size, `${name} links`).toBe(1)
  }
})

test('no page preloads a file it then does not use', async ({ page }) => {
  // Chromium warns a few seconds after load. The error boundary once caused this on every page.
  const warnings: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('preloaded using link preload but not used')) warnings.push(message.text())
  })
  for (const path of ['/', '/help', '/reset']) {
    await page.goto(path, { waitUntil: 'load' })
    await page.waitForTimeout(4000)
  }
  expect(warnings).toEqual([])
})

test.describe('text at 200%', () => {
  for (const path of ['/', '/help', '/reset']) {
    test(`${path} does not scroll sideways at 320 px, and Get help now stays in view`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 })
      await page.goto(path)
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      expect(await sideways(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    })
  }
})

test.describe('/help', () => {
  for (const width of [320, 375, 1440]) {
    test(`has no sideways scroll and no axe violations at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/help')
      expect(await sideways(page)).toBe(0)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze()
      expect(results.violations).toEqual([])
    })
  }

  test('works by keyboard: every helpline link is reached in order and shows focus', async ({ page }) => {
    await page.goto('/help')
    const wanted = await page.getByRole('main').locator('a').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    await page.getByRole('link', { name: shared.header.skip }).focus()
    await page.keyboard.press('Enter')
    const reached: (string | null)[] = []
    for (let i = 0; i < wanted.length; i++) {
      await page.keyboard.press('Tab')
      const focused = page.locator(':focus')
      await expect(focused).toBeInViewport()
      expect(await focused.evaluate((a) => getComputedStyle(a).outlineStyle)).toBe('solid')
      reached.push(await focused.getAttribute('href'))
    }
    expect(reached).toEqual(wanted)
  })

  test('has no decoration note in its footer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/help')
    await expect(page.locator('.footer-note')).toBeHidden()
    await page.goto('/about')
    await expect(page.locator('.footer-note')).toBeVisible()
  })
})

test.describe('public header, menu and footer while chat is off', () => {
  test('leave Talk out, and leave out the missing contact email', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/about')
    await expect(banner(page).getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(['Reset', 'Workshops', 'Sessions'])
    await expect(page.getByRole('navigation', { name: 'Footer' }).getByRole('link')).toHaveText(['Reset', 'Workshops', 'Sessions', 'About'])
    await expect(page.locator('a[href="/chat"]')).toHaveCount(0)
    await expect(page.locator('.footer-contact')).toHaveCount(0)
  })

  test('marks the current page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/workshops')
    await expect(banner(page).getByRole('link', { name: 'Workshops' })).toHaveAttribute('aria-current', 'page')
    await page.goto('/reset/breathe')
    await expect(banner(page).getByRole('link', { name: 'Reset' })).toHaveAttribute('aria-current', 'true')
  })
})

test.describe('header on scroll', () => {
  test.use({ viewport: { width: 375, height: 667 } })
  const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y)

  test('scrolls away going down and returns going up or on focus', async ({ page }) => {
    await page.goto('/help')
    await scrollTo(page, 600)
    await expect(helpNow(page)).not.toBeInViewport()
    await scrollTo(page, 500)
    await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    await scrollTo(page, 800)
    await expect(helpNow(page)).not.toBeInViewport()
    await helpNow(page).focus()
    await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
  })

  test('stays on Reset and its tools', async ({ page }) => {
    for (const path of ['/reset', '/reset/breathe']) {
      await page.goto(path)
      await page.evaluate(() => (document.body.style.minHeight = '3000px'))
      await scrollTo(page, 900)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
    }
  })
})

test.describe('phone menu', () => {
  test.use({ viewport: { width: 375, height: 667 } })
  const menuButton = (page: Page) => banner(page).getByRole('button', { name: shared.header.menu })
  const dialog = (page: Page) => page.getByRole('dialog', { name: shared.header.menu })

  test('opens by keyboard, closes by Escape, Close and tapping outside, and gives focus back', async ({ page }) => {
    await page.goto('/workshops')
    await menuButton(page).press('Enter')
    await expect(dialog(page)).toBeVisible()
    await expect(dialog(page).getByRole('navigation').getByRole('link')).toHaveText(['Home', 'Reset', 'Workshops', 'Sessions'])
    await expect(dialog(page).getByRole('link', { name: 'Workshops' })).toHaveAttribute('aria-current', 'page')
    await expect(dialog(page).getByRole('link', { name: shared.header.helpNow })).toBeInViewport({ ratio: 1 })
    for (const row of await dialog(page).getByRole('navigation').getByRole('link').all()) {
      // offsetHeight: the drawer may still be growing.
      expect(await row.evaluate((el) => (el as HTMLElement).offsetHeight)).toBeGreaterThanOrEqual(56)
    }
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeHidden()
    await expect(menuButton(page)).toBeFocused()

    await menuButton(page).click()
    await dialog(page).getByRole('button', { name: shared.header.close }).click()
    await expect(dialog(page)).toBeHidden()
    await expect(menuButton(page)).toBeFocused()

    await menuButton(page).click()
    await page.mouse.click(10, 640)
    await expect(dialog(page)).toBeHidden()
  })

  test('has no axe violations when open', async ({ page }) => {
    await page.goto('/help')
    await menuButton(page).click()
    await expect(dialog(page)).toBeVisible()
    await page.waitForTimeout(300)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })

  test('works in a browser without the command and closedby attributes', async ({ page }) => {
    await page.addInitScript(() => {
      delete (HTMLButtonElement.prototype as { commandForElement?: unknown }).commandForElement
      delete (HTMLDialogElement.prototype as { closedBy?: unknown }).closedBy
      // Stop the built-in behaviour too, so only the fallback can act.
      addEventListener('DOMContentLoaded', () => {
        for (const b of document.querySelectorAll('[commandfor]')) b.addEventListener('command', (e) => e.preventDefault())
        document.getElementById('site-menu')!.addEventListener('command', (e) => e.preventDefault())
      })
    })
    await page.goto('/help')
    await menuButton(page).click()
    await expect(dialog(page)).toBeVisible()
    await dialog(page).getByRole('button', { name: shared.header.close }).click()
    await expect(dialog(page)).toBeHidden()
  })
})

test.describe('Reduce movement', () => {
  const motion = (page: Page) => page.locator('html')
  const toggle = (page: Page) => page.getByRole('button', { name: /^Reduce movement/ })
  const stored = (page: Page) => page.evaluate(() => localStorage.getItem('reduce-motion'))

  test('follows the device, stores only a changed choice, and applies it before paint', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/about')
    await expect(toggle(page)).toHaveText('Reduce movement: off', { useInnerText: true })
    expect(await page.evaluate(() => localStorage.length)).toBe(0)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(toggle(page)).toHaveText('Reduce movement: on', { useInnerText: true })
    await expect(motion(page)).toHaveAttribute('data-motion', 'reduce')
    expect(await stored(page)).toBeNull()

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await toggle(page).click()
    await expect(motion(page)).toHaveAttribute('data-motion', 'reduce')
    expect(await stored(page)).toBe('on')

    // Set by the script in <head>, so it is there before the body is painted.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return
        ;(window as { atFirstBody?: string }).atFirstBody = document.documentElement.dataset.motion
        observer.disconnect()
      }).observe(document, { childList: true, subtree: true })
    })
    await page.reload()
    expect(await page.evaluate(() => (window as { atFirstBody?: string }).atFirstBody)).toBe('reduce')
    await expect(toggle(page)).toHaveText('Reduce movement: on', { useInnerText: true })

    // Back to what the device says: nothing is kept.
    await toggle(page).click()
    await expect(toggle(page)).toHaveText('Reduce movement: off', { useInnerText: true })
    expect(await stored(page)).toBeNull()
  })

  test('a visitor can turn it off on a device that asks for less movement', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about')
    await toggle(page).click()
    await expect(motion(page)).toHaveAttribute('data-motion', 'full')
    await page.reload()
    await expect(toggle(page)).toHaveText('Reduce movement: off', { useInnerText: true })
  })
})
