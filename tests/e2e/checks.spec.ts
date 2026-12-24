import type { Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import { checkStates, layout, publicStates } from './checks'
import { expect, test } from './fixtures'

// DESIGN.md 22, on the public version.
checkStates(publicStates)

test('the covering check notices a piece laid over words', async ({ page }) => {
  await page.goto('/about')
  expect(await layout(page)).toEqual([])
  await page.evaluate(() => {
    const h1 = document.querySelector('h1')!
    const r = h1.getBoundingClientRect()
    const piece = document.createElement('div')
    piece.setAttribute('aria-hidden', 'true')
    piece.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;background:#888;pointer-events:none`
    document.body.append(piece)
  })
  expect((await layout(page)).join()).toContain('is under div')
})

const paths = [...Object.keys(pages).filter((p) => p !== '/404'), '/no-such-page', '/offline']

/** AUTOBUILD.md quality bar 4: a visitor who follows every link, on a phone and on a wide screen. */
for (const size of [{ width: 375, height: 667 }, { width: 1440, height: 900 }]) {
  test(`every link leads somewhere, and nothing looks switched off, at ${size.width} px`, async ({ page }) => {
    test.slow()
    test.info().annotations.push({ type: 'quality bar', description: '4' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(size)
    const queue = [...paths]
    const seen = new Set(queue)
    const problems: string[] = []
    const outside = new Set<string>()

    const collect = async (from: string) => {
      const hrefs = await page.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''))
      for (const href of hrefs) {
        if (/^(tel|sms|mailto):./.test(href)) continue
        if (href === '' || href === '#' || href.startsWith('javascript:')) problems.push(`${from}: a link to nowhere "${href}"`)
        else if (href.startsWith('#')) {
          if (!(await page.locator(href).count())) problems.push(`${from}: nothing at ${href}`)
        } else if (href.startsWith('/')) {
          const [path, hash] = href.split('#')
          if (hash) {
            const html = await (await page.request.get(path!)).text()
            if (!html.includes(`id="${hash}"`)) problems.push(`${from}: nothing at ${href}`)
          }
          const clean = path!.split('?')[0]!
          if (!seen.has(clean)) {
            seen.add(clean)
            queue.push(clean)
          }
        } else outside.add(href)
      }
    }

    for (let i = 0; i < queue.length; i++) {
      const path = queue[i]!
      const response = await page.goto(path, { waitUntil: 'networkidle' })
      const expected = path === '/no-such-page' ? 404 : path === '/500' ? 500 : 200
      if (response!.status() !== expected) problems.push(`${path} answers ${response!.status()}`)
      await collect(path)

      // Links that only appear once something is chosen.
      if (path === '/') {
        for (const slip of await page.locator('[data-home="mood"]').getByRole('button').all()) {
          await slip.click()
          await collect(`/ after "${await slip.innerText()}"`)
        }
      }
      // The phone menu.
      const menu = page.getByRole('banner').getByRole('button', { name: shared.header.menu })
      if (await menu.isVisible().catch(() => false)) {
        await menu.click()
        await collect(`${path} menu`)
        await page.keyboard.press('Escape')
      }
      // A section with nothing in it, a picture that did not come, a link to chat.
      problems.push(...(await page.evaluate(() => {
        const out: string[] = []
        for (const el of document.querySelectorAll('main section, main ul, main ol, header ul, footer ul, footer p')) {
          if (el.checkVisibility() && !el.textContent!.trim() && !el.querySelector('img, svg, input, button'))
            out.push(`empty ${el.tagName.toLowerCase()}.${el.className}`)
        }
        for (const img of document.images) if (img.checkVisibility() && img.complete && !img.naturalWidth) out.push(`missing picture ${img.getAttribute('src')}`)
        if (document.querySelector('a[href^="/chat"]')) out.push('a link to chat, which is off')
        return out
      })).map((p) => `${path}: ${p}`))
    }
    // Every outside link is one we mean to have: helplines and the directory.
    const allowed = /^https:\/\/(findahelpline\.com)(\/|$)/
    for (const href of outside) if (!allowed.test(href)) problems.push(`link off the site: ${href}`)
    test.info().annotations.push({ type: 'pages walked', description: [...seen].join(' ') })
    console.log(`links at ${size.width}: ${seen.size} addresses walked; outside: ${[...outside].join(' ')}`)
    expect([...new Set(problems)]).toEqual([])
  })
}

/** AUTOBUILD.md quality bar 5 and DESIGN.md 22 "Safety": a helpline with no script, by keyboard and by pointer. */
test.describe('without JavaScript, a helpline from every page', () => {
  test.use({ javaScriptEnabled: false })

  const tabsUntil = async (page: Page, wanted: (el: { text: string; href: string }) => boolean) => {
    for (let presses = 1; presses <= 60; presses++) {
      await page.keyboard.press('Tab')
      const el = await page.locator(':focus').evaluate((a) => ({ text: a.textContent!.trim(), href: a.getAttribute('href') ?? '' }))
      if (wanted(el)) return presses
    }
    return Infinity
  }

  test('two Tabs and Enter reach Help, then a number is a few Tabs on', async ({ page }) => {
    test.slow()
    test.skip(test.info().project.name !== 'desktop', 'keyboard')
    const lines: string[] = []
    for (const path of paths) {
      await page.goto(path)
      const toHelpNow = await tabsUntil(page, (el) => el.text === shared.header.helpNow)
      expect(toHelpNow, path).toBeLessThanOrEqual(2)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/help$/)
      const toNumber = await tabsUntil(page, (el) => el.href.startsWith('tel:'))
      expect(toNumber, path).toBeLessThanOrEqual(8)
      lines.push(`${path}: ${toHelpNow} Tab + Enter, then ${toNumber} Tab`)
    }
    console.log(lines.join('\n'))
  })

  test('one tap on Get help now, one more on a number', async ({ page }) => {
    test.slow()
    for (const path of paths) {
      await page.goto(path)
      await page.getByRole('banner').getByRole('link', { name: shared.header.helpNow }).click()
      await expect(page).toHaveURL(/\/help$/)
      await expect(page.getByRole('main').locator('a[href^="tel:"]').first()).toBeInViewport()
    }
  })
})
