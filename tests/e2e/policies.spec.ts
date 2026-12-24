import { pages } from '../../content/copy'
import { errorWords } from '../../content/errors'
import { notReady } from '../../content/policies'
import { expect, test } from './fixtures'
import { everyStepPage, numberPaths } from './policies'

everyStepPage()

test('public shows no unfinished policy and no bracket', async ({ page }) => {
  for (const path of ['/privacy', '/terms', '/accessibility'] as const) {
    await page.goto(path)
    await expect(page.getByRole('main')).toHaveText(`${pages[path].h1}${notReady}`)
  }
  await page.goto('/about')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(["What it isn't"])
  await expect(main.getByRole('link', { name: 'get help now' })).toHaveAttribute('href', '/help')
  await expect(main).not.toContainText(/[[\]]/)
})

test('the lost page offers Home, Reset and Get help now', async ({ page }) => {
  await page.goto('/no-such-page')
  const links = page.getByRole('main').getByRole('link')
  await expect(links).toHaveText([errorWords.home, errorWords.breathe, 'Get help now'])
  expect(await links.evaluateAll((list) => list.map((a) => a.getAttribute('href')))).toEqual(['/', '/reset', '/help'])
})

test('offline is one answer: no script and nothing else to fetch, even with the network then off', async ({ page, context }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith('data:')) requests.push(new URL(request.url()).pathname)
  })
  const response = await page.goto('/offline', { waitUntil: 'networkidle' })
  expect(response!.status()).toBe(200)
  expect(requests).toEqual(['/offline'])
  await expect(page.locator('script, img, link[rel="stylesheet"]')).toHaveCount(0)
  await context.setOffline(true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(errorWords.offlineHeading)
  await expect(page.getByRole('main').locator('a[href^="tel:"]').first()).toBeVisible()
})

test('the error pages load nothing from elsewhere without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  const outside: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith('data:')) outside.push(request.url())
  })
  for (const path of [...numberPaths, '/404']) await page.goto(path, { waitUntil: 'networkidle' })
  expect(outside).toEqual([])
  await context.close()
})
