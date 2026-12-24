import { pages } from '../../content/copy'
import { expect, test } from './fixtures'

/* DESIGN.md 19, the parts a test can hold still. Timings are measured by hand (docs/BUILD-PROGRESS.md). */

test('search files: descriptions, icons, robots, and a sitemap with no made-up address', async ({ page, request }) => {
  for (const path of ['/about', '/privacy', '/reset/breathe', '/sessions', '/chat']) {
    await page.goto(path)
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute('content', /\w/)
    await expect(page).toHaveTitle(pages[path as keyof typeof pages].title)
  }
  await page.goto('/help')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Empathway')
  // No domain yet (content/site.json): nothing that needs a whole address.
  await expect(page.locator('link[rel="canonical"], meta[property="og:image"], script[type="application/ld+json"]')).toHaveCount(0)

  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /api/')
  expect(robots).not.toContain('Sitemap:')
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>')

  for (const file of ['/favicon.ico', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/share.jpg']) {
    const response = await request.get(file)
    expect(response.status(), file).toBe(200)
    expect((await response.body()).length, file).toBeLessThan(120_000)
  }
  expect((await (await request.get('/manifest.webmanifest')).json()).icons).toHaveLength(2)
})

test('the server never lets a page or the worker be reused without asking', async ({ request }) => {
  for (const path of ['/help', '/offline', '/sw.js']) {
    const headers = (await request.get(path)).headers()
    expect(headers['cache-control'], path).not.toMatch(/(^|[ ,])max-age=[1-9]/)
    expect(headers['last-modified'], path).toBeUndefined()
  }
  expect((await request.get('/sw.js')).headers()['cache-control']).toBe('no-cache')
})

test('compressed size: fonts, the first screen of Home, and one copy of the error page', async ({ page }) => {
  const scripts: Promise<string>[] = []
  let total = 0
  let fonts = 0
  page.on('requestfinished', async (request) => {
    const size = (await request.sizes()).responseBodySize
    total += size
    if (request.resourceType() === 'font') fonts += size
  })
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) scripts.push(response.text())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(fonts).toBeLessThan(150_000)
  expect(total).toBeLessThan(700_000)
  // error.tsx and global-error.tsx load with every page: their words are sent once.
  const withNumbers = (await Promise.all(scripts)).filter((script) => script.includes('numbers-links'))
  expect(withNumbers).toHaveLength(1)
})

test('nothing moves as Help loads (layout shift under 0.1)', async ({ page }) => {
  await page.addInitScript(() => {
    const own = window as unknown as { shift: number }
    own.shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) own.shift += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  // The fonts arrive late, so that any jump when they swap is seen.
  await page.route('**/fonts/*', async (route) => {
    await new Promise((done) => setTimeout(done, 800))
    await route.continue()
  })
  await page.goto('/help', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1)
})
