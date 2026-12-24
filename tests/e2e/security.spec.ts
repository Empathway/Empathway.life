/** Step 17 security review: the headers of what is not a page, and what is not there. */
import { expect, test } from './fixtures'

test('an address that runs no script of its own allows none but our files', async ({ request }) => {
  for (const path of ['/offline', '/sw.js', '/api/health', '/api/waitlist', '/robots.txt']) {
    const headers = (await request.get(path)).headers()
    expect(headers['content-security-policy'], path).toContain("script-src 'self';")
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'")
    expect(headers['x-content-type-options'], path).toBe('nosniff')
    expect(headers['access-control-allow-origin'], path).toBeUndefined()
  }
})

test('there is no picture resizer and there are no source maps', async ({ page, request }) => {
  expect((await request.get('/_next/image?url=%2Flogo%2Fmark-cream.webp&w=256&q=75')).status()).toBe(404)
  await page.goto('/reset/write')
  const files = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map((script) => script.getAttribute('src')!))
  expect(files.length).toBeGreaterThan(0)
  for (const file of files) {
    expect(await (await request.get(file)).text(), file).not.toMatch(/sourceMappingURL|SUPABASE|service_role/)
    expect((await request.get(`${file.split('?')[0]}.map`)).status(), file).toBe(404)
  }
})

test('another site cannot post to the waitlist, and a wrong method does nothing', async ({ request }) => {
  const data = { email: 'a@example.invalid', adult: true, consent: true }
  expect((await request.post('/api/waitlist', { data, headers: { origin: 'https://other.example.invalid' } })).status()).toBe(403)
  expect((await request.post('/api/waitlist', { form: { email: 'a@example.invalid' }, headers: { origin: 'https://other.example.invalid' } })).status()).toBe(403)
  expect((await request.post('/api/waitlist', { data })).status()).toBe(403)
  expect((await request.get('/api/waitlist?email=a%40example.invalid')).status()).toBe(405)
})
