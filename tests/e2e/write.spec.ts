import AxeBuilder from '@axe-core/playwright'
import type { BrowserContext, Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { shared } from '../../content/copy'
import frame from '../../content/reset/frame.json' with { type: 'json' }
import words from '../../content/reset/write.json' with { type: 'json' }
import { expect, test } from './fixtures'

const SECRET = 'zebra-umbrella-41 my own words'

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true })
const box = (page: Page) => main(page).getByRole('textbox', { name: words.label })
const status = (page: Page) => main(page).locator('.write-status')
const stop = (page: Page) => main(page).getByRole('link', { name: frame.stop, exact: true })
const helpNow = (page: Page) => page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Everything this site has on the device. */
const onDevice = async (page: Page, context: BrowserContext) => ({
  ...(await page.evaluate(async () => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
  }))),
  cookies: await context.cookies(),
})
const nothing = { local: {}, session: {}, databases: 0, caches: 0, cookies: [] }

/** Reloads, and says whether the browser asked first. The answer is always "leave". */
async function reloadAsks(page: Page) {
  let asked = false
  const answer = (dialog: import('@playwright/test').Dialog) => {
    asked = dialog.type() === 'beforeunload'
    void dialog.accept()
  }
  page.on('dialog', answer)
  await page.reload()
  page.off('dialog', answer)
  return asked
}

test('storage is empty until Keep is pressed, and empty again after Delete', async ({ page, context }) => {
  await page.goto('/reset/write')
  await expect(status(page)).toHaveText(words.notSaved)
  await expect(button(page, words.delete)).toHaveCount(0)
  await box(page).fill(SECRET)
  await page.waitForTimeout(500)
  expect(await onDevice(page, context)).toEqual(nothing)

  await button(page, words.keep).click()
  await expect(status(page)).toHaveText(words.kept)
  expect(await onDevice(page, context)).toEqual({ ...nothing, local: { writing: JSON.stringify({ v: 1, text: SECRET }) } })

  // Typing more saves nothing more.
  await box(page).press('End')
  await box(page).pressSequentially(' and more')
  await expect(status(page)).toHaveText(words.notSaved)
  expect((await onDevice(page, context)).local).toEqual({ writing: JSON.stringify({ v: 1, text: SECRET }) })

  expect(await reloadAsks(page)).toBe(true)
  await expect(box(page)).toHaveValue(SECRET)
  await expect(status(page)).toHaveText(words.returning)

  await button(page, words.delete).press('Enter')
  await expect(status(page)).toHaveText(words.deleted)
  await expect(button(page, words.keep)).toBeFocused()
  await expect(button(page, words.delete)).toHaveCount(0)
  expect(await onDevice(page, context)).toEqual(nothing)
  // The words are still in the box, so nothing was lost by mistake.
  await expect(box(page)).toHaveValue(SECRET)
})

test('no request carries the words', async ({ page, context }) => {
  await page.goto('/reset/write', { waitUntil: 'networkidle' })
  const requests: string[] = []
  context.on('request', (request) => requests.push(`${request.url()} ${request.postData() ?? ''} ${JSON.stringify(request.headers())}`))
  await box(page).pressSequentially(SECRET)
  await button(page, words.keep).click()
  await button(page, words.delete).click()
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  // And none on the way out.
  await stop(page).click()
  await expect(page).toHaveURL(/\/reset#write$/)
  expect(requests.filter((request) => request.includes('zebra'))).toEqual([])
  expect(page.url()).not.toContain('zebra')
})

test('the browser asks before leaving only when words would be lost', async ({ page }) => {
  await page.goto('/reset/write')
  await box(page).click()
  expect(await reloadAsks(page)).toBe(false)
  await box(page).pressSequentially('a')
  expect(await reloadAsks(page)).toBe(true)
  await box(page).pressSequentially('a')
  await button(page, words.keep).click()
  expect(await reloadAsks(page)).toBe(false)
})

for (const [name, leave, url] of [
  ['Stop', stop, /\/reset#write$/],
  ['Get help now', helpNow, /\/help$/],
] as const) {
  test(`${name} never asks "Are you sure?"`, async ({ page }) => {
    let dialogs = 0
    page.on('dialog', (dialog) => {
      dialogs++
      void dialog.accept()
    })
    await page.goto('/reset/write')
    await box(page).pressSequentially(SECRET)
    await leave(page).click()
    await expect(page).toHaveURL(url)
    expect(dialogs).toBe(0)
  })
}

for (const raw of ['not json', '{"v":1,"text":', 'null', '{"v":1,"text":{"a":1}}', '[1,2]']) {
  test(`damaged saved data ${raw} does not break the page and can be deleted`, async ({ page, context }) => {
    await page.goto('/reset/write')
    await page.evaluate((value) => localStorage.setItem('writing', value), raw)
    await page.reload()
    await expect(box(page)).toHaveValue('')
    await expect(status(page)).toHaveText(words.notSaved)
    await button(page, words.delete).click()
    await expect(status(page)).toHaveText(words.deleted)
    await expect(box(page)).toBeFocused()
    expect(await onDevice(page, context)).toEqual(nothing)
  })
}

test('with storage blocked the page works and says it cannot keep', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
  })
  await page.goto('/reset/write')
  await box(page).fill(SECRET)
  await button(page, words.keep).click()
  await expect(status(page)).toHaveText(words.failed)
  await expect(box(page)).toHaveValue(SECRET)
  await expect(button(page, words.delete)).toHaveCount(0)
})

test('with storage full it says it cannot keep', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await page.goto('/reset/write')
  await box(page).fill(SECRET)
  await button(page, words.keep).click()
  await expect(status(page)).toHaveText(words.failed)
})

test('a starter adds its words at the cursor and replaces nothing', async ({ page }) => {
  await page.goto('/reset/write')
  await button(page, words.starters[0]!).click()
  await expect(box(page)).toHaveValue('Right now I feel ')
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('tired.')
  await box(page).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, 5))
  await button(page, words.starters[2]!).press('Enter')
  await expect(box(page)).toHaveValue('Right One thing that helped today  now I feel tired.')
})

test('Clear takes two steps and leaves the kept copy to Delete', async ({ page }) => {
  await page.goto('/reset/write')
  await box(page).fill(SECRET)
  await button(page, words.clear).press('Enter')
  await expect(main(page).getByText(words.clearQuestion)).toBeVisible()
  await expect(button(page, words.keepIt)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(page, words.clear)).toBeFocused()
  await button(page, words.clear).click()
  await button(page, words.keepIt).click()
  await expect(box(page)).toHaveValue(SECRET)
  await button(page, words.clear).click()
  await button(page, words.clearIt).click()
  await expect(box(page)).toHaveValue('')
  await expect(box(page)).toBeFocused()
})

test('Save as a text file gives exactly the words and keeps nothing', async ({ page, context }) => {
  await page.goto('/reset/write')
  await box(page).fill(`${SECRET}\nsecond line, “quoted” é`)
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, words.saveFile).click()])
  expect(download.suggestedFilename()).toBe('note.txt')
  expect(await readFile(await download.path(), 'utf8')).toBe(`${SECRET}\nsecond line, “quoted” é`)
  expect(await onDevice(page, context)).toEqual(nothing)
})

test('Next asks how that was and Again still has the words', async ({ page }) => {
  await page.goto('/reset/write')
  await box(page).fill(SECRET)
  await button(page, words.next).click()
  await expect(main(page).getByRole('heading', { name: frame.question })).toBeFocused()
  await button(page, frame.answers.better.label).click()
  await button(page, frame.again).click()
  await expect(box(page)).toHaveValue(SECRET)
})

test('the box asks spell checkers and form helpers to stay away', async ({ page }) => {
  await page.goto('/reset/write')
  await expect(box(page)).toHaveAttribute('spellcheck', 'false')
  await expect(box(page)).toHaveAttribute('autocomplete', 'off')
})

for (const [width, scale] of [[320, 1], [375, 1], [1440, 1], [320, 2]] as const) {
  test(`at ${width} px, ${scale * 100}% text: no sideways scroll, help in view, axe clean`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/reset/write')
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${s * 100}%`), scale)
    const check = async () => {
      expect(await overflow(page)).toBe(0)
      await expect(helpNow(page)).toBeInViewport({ ratio: 1 })
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations).toEqual([])
    }
    await check()
    await box(page).fill(SECRET.repeat(20))
    await button(page, words.keep).click()
    await button(page, words.clear).click()
    await check()
  })
}
