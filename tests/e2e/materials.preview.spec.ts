import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'

// The shared fixtures also fail any of these on a request to another origin or a console error.
const open = (page: Page) => page.goto('/dev/materials', { waitUntil: 'networkidle' })
const hold = (page: Page) => page.getByTestId('live-hold').getByRole('button', { name: 'Hold to clear' })
const cleared = (page: Page) => page.getByTestId('cleared')
const style = (locator: Locator, name: string) => locator.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), name)

test('has no accessibility violations', async ({ page }) => {
  await open(page)
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations).toEqual([])
})

test('Tab reaches every control, each with a visible ring', async ({ page }) => {
  await open(page)
  const total = await page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>('main :is(a[href], button, input, textarea, [tabindex])')]
    const wanted = all.filter((el) => !el.matches(':disabled'))
    wanted.forEach((el, i) => (el.dataset.tab = String(i)))
    return wanted.length
  })
  expect(total).toBeGreaterThan(30)
  const seen = new Set<string>()
  const unringed: string[] = []
  // The header's own controls come first, so allow for them.
  for (let i = 0; i < total + 40 && seen.size < total; i++) {
    await page.keyboard.press('Tab')
    const found = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      // A tick box draws its ring on the box, not on the 44 px target.
      const ring = el.matches('input[type=checkbox]') ? getComputedStyle(el, '::before') : getComputedStyle(el)
      return { tab: el.dataset.tab, name: el.outerHTML.slice(0, 90), ringed: ring.outlineStyle === 'solid' && parseFloat(ring.outlineWidth) >= 2 }
    })
    if (found.tab === undefined) continue
    seen.add(found.tab)
    if (!found.ringed) unringed.push(found.name)
  }
  expect(unringed).toEqual([])
  expect(seen.size).toBe(total)
})

test('the keyboard operates every kind of control', async ({ page }) => {
  await open(page)

  const join = page.getByTestId('live-buttons').getByRole('button').first()
  const width = (await join.boundingBox())!.width
  await join.press('Enter')
  await expect(join).toHaveAccessibleName('Joining…')
  await expect(join).toHaveAttribute('aria-busy', 'true')
  await expect(join).toBeFocused()
  expect((await join.boundingBox())!.width).toBeCloseTo(width, 0)
  await expect(join).toHaveAccessibleName('Joined')

  const slip = page.getByTestId('live-slips').getByRole('button', { name: 'tired' })
  await slip.press('Space')
  await expect(slip).toHaveAttribute('aria-pressed', 'true')
  await slip.press('Enter')
  await expect(slip).toHaveAttribute('aria-pressed', 'false')

  const details = page.getByRole('button', { name: 'See details' })
  await details.press('Enter')
  await expect(page.getByText('[What it is about, in two or three sentences.]')).toBeVisible()
  const close = page.getByRole('button', { name: 'Close' })
  await expect(close).toHaveAttribute('aria-expanded', 'true')
  await close.press('Enter')
  await expect(details).toHaveAttribute('aria-expanded', 'false')

  await page.getByRole('button', { name: 'Tear the stub off' }).press('Enter')
  await expect(page.locator('.ticket-note', { hasText: 'You’re on the list.' })).toBeVisible()

  await page.getByRole('button', { name: 'Load the list' }).press('Enter')
  await expect(page.getByTestId('live-list').getByRole('status')).toHaveText('Loading…')
  await expect(page.getByTestId('live-list').getByRole('heading', { name: 'Breathe' })).toBeVisible()
})

test('the form lets you send, then moves to the first problem', async ({ page }) => {
  await open(page)
  const form = page.locator('form')
  const send = form.getByRole('button', { name: 'Join the waitlist' })
  const email = form.getByRole('textbox', { name: 'Email' })
  const agree = form.getByRole('checkbox')

  await expect(send).toBeEnabled()
  await send.press('Enter')
  await expect(email).toBeFocused()
  await expect(email).toHaveAccessibleDescription('We need an email address to write to you.')
  await expect(email).toHaveAttribute('aria-invalid', 'true')

  // Checked on leaving, not while typing; gone as soon as it is fixed.
  await email.pressSequentially('  name.mail.com  ')
  await email.press('Tab')
  await expect(email).toHaveValue('name.mail.com')
  await expect(email).toHaveAccessibleDescription('Email needs an @, like name@mail.com.')
  await email.fill('name@mail.com')
  await expect(email).not.toHaveAttribute('aria-invalid', 'true')

  // Enter sends a single-line form.
  await email.press('Enter')
  await expect(agree).toBeFocused()
  await expect(agree).toHaveAccessibleDescription('Tick this box so we can keep your email.')
  await agree.press('Space')
  await expect(agree).toBeChecked()
  await send.press('Enter')
  await expect(form.getByRole('status')).toHaveText('You’re on the list.')
})

for (const key of ['Enter', 'Space'] as const) {
  test(`hold to confirm with ${key}: early release does nothing, holding confirms once`, async ({ page }) => {
    await open(page)
    await hold(page).focus()
    await page.keyboard.down(key)
    await expect(hold(page)).toHaveAttribute('data-hold', 'holding')
    await page.waitForTimeout(400)
    await page.keyboard.up(key)
    await expect(hold(page)).toHaveAttribute('data-hold', 'idle')
    await page.waitForTimeout(1200)
    await expect(cleared(page)).toHaveText('Cleared 0 times')

    await page.keyboard.down(key)
    await expect(cleared(page)).toHaveText('Cleared 1 times')
    await page.keyboard.down(key) // repeats
    await page.waitForTimeout(1400)
    await page.keyboard.up(key)
    await expect(cleared(page)).toHaveText('Cleared 1 times')
  })
}

test('the two-step way does the same without holding', async ({ page }) => {
  await open(page)
  const ask = page.getByTestId('live-hold').getByRole('button', { name: 'Clear…' })
  const keep = page.getByRole('button', { name: 'Keep it' })

  await ask.press('Enter')
  await expect(page.getByText('Clear everything you wrote? This can’t be undone.')).toBeVisible()
  await expect(keep).toBeFocused()
  await keep.press('Enter')
  await expect(ask).toBeFocused()
  await ask.press('Enter')
  await page.keyboard.press('Escape')
  await expect(ask).toBeFocused()
  await expect(cleared(page)).toHaveText('Cleared 0 times')

  await ask.press('Enter')
  await page.getByRole('button', { name: 'Clear it' }).press('Enter')
  await expect(cleared(page)).toHaveText('Cleared 1 times')
  await expect(ask).toBeFocused()
})

test('the mouse hovers, presses and holds', async ({ page }) => {
  await open(page)
  const button = page.getByTestId('live-buttons').getByRole('button', { name: 'Join the waitlist' })
  await button.hover()
  await expect.poll(() => style(button, 'translate')).toBe('0px -2px')
  await page.mouse.down()
  await expect.poll(() => style(button, 'translate')).toBe('0px 1px')
  await page.mouse.up()

  await hold(page).hover()
  await page.mouse.down()
  await page.mouse.move(0, 0) // sliding off lets go
  await page.waitForTimeout(1400)
  await page.mouse.up()
  await expect(cleared(page)).toHaveText('Cleared 0 times')
  await hold(page).hover()
  await page.mouse.down()
  await expect(cleared(page)).toHaveText('Cleared 1 times')
  await page.mouse.up()
})

test.describe('by touch', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test('targets are at least 44 px, and tap and hold work', async ({ page, context }) => {
    await open(page)
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main :is(a[href], button, input, textarea)')]
        .map((el) => ({ name: el.outerHTML.slice(0, 80), box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.width < 43.5 || box.height < 43.5))
        .map(({ name, box }) => `${name} ${box.width}x${box.height}`),
    )
    expect(small).toEqual([])

    const slip = page.getByTestId('live-slips').getByRole('button', { name: 'anxious' })
    await slip.tap()
    await expect(slip).toHaveAttribute('aria-pressed', 'true')

    await hold(page).scrollIntoViewIfNeeded()
    const box = (await hold(page).boundingBox())!
    const cdp = await context.newCDPSession(page)
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const touch = (type: 'touchStart' | 'touchEnd') => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [point] })
    await touch('touchStart')
    await page.waitForTimeout(300)
    await touch('touchEnd')
    await page.waitForTimeout(1200)
    await expect(cleared(page)).toHaveText('Cleared 0 times')
    await touch('touchStart')
    await expect(cleared(page)).toHaveText('Cleared 1 times')
    await touch('touchEnd')
  })
})

test('reacts when the reduced-motion setting changes while open', async ({ page }) => {
  await open(page)
  const readout = page.getByTestId('motion')
  const button = page.getByTestId('live-buttons').getByRole('button').first()
  await expect(readout).toHaveText('Motion: full')
  expect(await style(button, 'transition-duration')).toContain('0.2s')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(readout).toHaveText('Motion: reduced')
  // Instant: 0s here, or the 1ms of a site-wide rule.
  const longest = async () => Math.max(...(await style(button, 'transition-duration')).split(',').map(parseFloat))
  expect(await longest()).toBeLessThanOrEqual(0.001)

  // No gliding ring now: the real focus ring simply appears.
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.locator('.focus-glide')).toHaveCount(0)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(readout).toHaveText('Motion: full')

  // The "Reduce movement" switch wins over the device, both ways. This presses the real switch
  // in the footer: writing the attribute by hand raced with the page's own answer to a device
  // change, and lost about 1 time in 12.
  const motionSwitch = page.locator('[data-motion-switch]')
  await motionSwitch.click()
  await expect(readout).toHaveText('Motion: reduced')
  // The hold line still takes the whole hold to fill.
  await hold(page).focus()
  await page.keyboard.down('Space')
  expect(await style(hold(page).locator('.hold-line'), 'transition-duration')).toBe('1.2s')
  await page.keyboard.up('Space')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  await motionSwitch.click()
  await expect(readout).toHaveText('Motion: full')
  expect(await longest()).toBe(0.2)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(readout).toHaveText('Motion: full')
  await page.evaluate(() => {
    const seen = window as unknown as { glided: boolean }
    new MutationObserver((changes) => {
      if (changes.some((c) => [...c.addedNodes].some((n) => (n as Element).className === 'focus-glide'))) seen.glided = true
    }).observe(document.body, { childList: true })
  })
  // Back from the footer switch to the middle of the page, then two Tabs: the ring glides
  // from one keyboard-focused thing to the next.
  await hold(page).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect.poll(() => page.evaluate(() => (window as unknown as { glided?: boolean }).glided)).toBe(true)
})

test('no sideways scrolling at 320 px, and nothing is stored', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await open(page)
  // Measures this page's own content. The shared header and footer have their own tests.
  await page.addStyleTag({ content: '.site-header, .site-footer { display: none }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  // And with text at twice the size.
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ''])
})
