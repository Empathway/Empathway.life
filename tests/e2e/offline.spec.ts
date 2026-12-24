import { createServer, request as forward, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { BrowserContext, Page } from '@playwright/test'
import { pages, shared } from '../../content/copy'
import { errorWords } from '../../content/errors'
import { emergencyNumbers, supportLines } from '../../content/helplines'
import bodyScan from '../../content/reset/body-scan.json' with { type: 'json' }
import breathe from '../../content/reset/breathe.json' with { type: 'json' }
import frame from '../../content/reset/frame.json' with { type: 'json' }
import ground from '../../content/reset/ground.json' with { type: 'json' }
import timer from '../../content/reset/timer.json' with { type: 'json' }
import write from '../../content/reset/write.json' with { type: 'json' }
import { CACHE_PREFIX, OFFLINE_PAGES } from '../../lib/offline/worker'
import { expect, test as base } from './fixtures'

/*
 * DESIGN.md 19.1. A small server in front of the site, so that the network can
 * really be cut (the worker's own requests too, which the browser's offline
 * switch may not reach) and a new version can be shipped. Chromium only; this is
 * not a phone in airplane mode.
 */
type Network = {
  url: string
  down: boolean
  /** Changes what the server sends, as a new release would. */
  change: ((path: string, body: string) => string) | null
}

const test = base.extend<{ network: Network }>({
  network: async ({}, use) => {
    const origin = new URL(`http://localhost:${process.env.PUBLIC_PORT ?? 4310}`)
    const network: Network = { url: '', down: false, change: null }
    const server: Server = createServer((incoming, outgoing) => {
      if (network.down) return void incoming.socket.destroy()
      const headers = { ...incoming.headers }
      delete headers['accept-encoding']
      // A validator for the unchanged body must not turn a new one into "304".
      if (network.change) delete headers['if-none-match']
      const onward = forward(
        { host: origin.hostname, port: origin.port, path: incoming.url, method: incoming.method, headers },
        (answer) => {
          if (!network.change) {
            outgoing.writeHead(answer.statusCode!, answer.headers)
            return void answer.pipe(outgoing)
          }
          const chunks: Buffer[] = []
          answer.on('data', (chunk) => chunks.push(chunk))
          answer.on('end', () => {
            let body = Buffer.concat(chunks)
            if (/html|javascript/.test(answer.headers['content-type'] ?? '')) {
              body = Buffer.from(network.change!(incoming.url!, body.toString('utf8')))
            }
            const sent = { ...answer.headers, 'content-length': String(body.length) }
            delete sent['transfer-encoding']
            delete sent.etag
            outgoing.writeHead(answer.statusCode!, sent)
            outgoing.end(body)
          })
        },
      )
      onward.on('error', () => outgoing.destroy())
      incoming.pipe(onward)
    })
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
    network.url = `http://localhost:${(server.address() as AddressInfo).port}`
    await use(network)
    server.closeAllConnections()
    server.close()
  },
  baseURL: async ({ network }, use) => use(network.url),
})

test.use({ serviceWorkers: 'allow' })

/** The worker is installed, has stored everything and controls the page. */
async function ready(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }))
    }
  })
}

async function cut(context: BrowserContext, network: Network) {
  network.down = true
  await context.setOffline(true)
}

const stored = (page: Page) =>
  page.evaluate(async () => {
    const out: Record<string, string[]> = {}
    for (const name of await caches.keys()) {
      out[name] = (await (await caches.open(name)).keys()).map((request) => new URL(request.url).pathname + new URL(request.url).search)
    }
    return out
  })

const main = (page: Page) => page.getByRole('main')
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true })

/** Styled, in our fonts, with "Get help now" in place. */
async function looksRight(page: Page) {
  await expect(page.getByRole('banner').getByRole('link', { name: shared.header.helpNow })).toBeVisible()
  const look = await page.evaluate(async () => {
    await document.fonts.ready
    return {
      desk: getComputedStyle(document.documentElement).getPropertyValue('--color-desk').trim(),
      fonts: [...document.fonts].filter((font) => font.status === 'error').map((font) => font.family),
      heading: document.fonts.check('500 1rem Newsreader'),
      body: document.fonts.check('400 1rem "Atkinson Hyperlegible Next"'),
      sheets: document.styleSheets.length,
    }
  })
  expect(look).toMatchObject({ desk: '#141216', fonts: [], heading: true, body: true })
  expect(look.sheets).toBeGreaterThan(0)
}

async function open(page: Page, path: '/reset/breathe' | '/reset/ground' | '/reset/timer' | '/reset/body-scan' | '/reset/write') {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages[path].h1)
  await looksRight(page)
}

/** The question every tool ends on, and an answer to it. */
async function answer(page: Page) {
  await expect(main(page).getByRole('heading', { name: frame.question })).toBeVisible()
  await button(page, frame.answers.better.label).click()
  await expect(main(page).getByText(frame.answers.better.reply)).toBeVisible()
}

async function everyToolToTheEnd(page: Page) {
  await page.clock.install()

  await open(page, '/reset/breathe')
  await main(page).getByRole('radio', { name: `1 ${breathe.lengthUnit}` }).check()
  await button(page, breathe.start).click()
  await page.clock.runFor(90_000)
  await expect(main(page).getByText(breathe.end)).toBeVisible()
  await answer(page)

  await open(page, '/reset/timer')
  await button(page, timer.start).click()
  await page.clock.runFor(301_000)
  await expect(main(page).getByText(timer.end)).toBeVisible()
  await answer(page)

  await open(page, '/reset/ground')
  for (let card = 0; card < ground.cards.length; card++) await button(page, ground.next).click()
  await expect(main(page).getByText(ground.end)).toBeVisible()
  await answer(page)

  await open(page, '/reset/body-scan')
  await button(page, bodyScan.start).click()
  for (let part = 0; part < bodyScan.parts.length; part++) await button(page, bodyScan.next).click()
  await expect(main(page).getByText(bodyScan.end)).toBeVisible()
  await answer(page)

  await open(page, '/reset/write')
  await main(page).getByRole('textbox').fill('made-up words that must not be stored')
  await button(page, write.next).click()
  await answer(page)
}

async function helpWithNumbers(page: Page) {
  await page.goto('/help')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/help'].h1)
  for (const call of emergencyNumbers) await expect(main(page)).toContainText(call.display)
  for (const line of supportLines) {
    await expect(main(page)).toContainText(line.name)
    if (line.call) await expect(main(page)).toContainText(line.call.display)
  }
  await looksRight(page)
}

test('a first visit, then no network: Help with its numbers, and every Reset tool to the end', async ({ page, context, network }) => {
  await page.goto('/')
  await ready(page)
  await cut(context, network)

  await helpWithNumbers(page)
  await page.goto('/reset')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/reset'].h1)
  await looksRight(page)
  await everyToolToTheEnd(page)
  // Options in the address work from the same stored page.
  await page.goto('/reset/timer?minutes=10')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/reset/timer'].h1)
})

test('a return visit with no network works, and a page that was not stored shows the offline page', async ({ context, network }) => {
  const first = await context.newPage()
  await first.goto('/help')
  await ready(first)
  await first.close()
  await cut(context, network)

  const page = await context.newPage()
  await page.goto('/reset')
  await page.getByRole('main').getByRole('link', { name: new RegExp(`^${pages['/reset/ground'].h1}`) }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['/reset/ground'].h1)
  await helpWithNumbers(page)

  await page.goto('/workshops')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(errorWords.offlineHeading)
  await expect(page.getByText(errorWords.offlineLead)).toBeVisible()
  for (const line of supportLines) await expect(page.getByRole('main')).toContainText(line.name)
})

test('only the fixed pages and our own files are stored: no address, words or request of the visitor', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.goto('/reset/timer?minutes=10&note=private')
  await page.goto('/sessions')
  await page.goto('/reset/write')
  await page.getByRole('main').getByRole('textbox').fill('made-up words that must not be stored')
  await page.evaluate(() => fetch('/api/health').then((response) => response.json()))

  const saved = await stored(page)
  const [name, ...rest] = Object.keys(saved)
  expect(rest).toEqual([])
  expect(name).toContain(CACHE_PREFIX)
  const paths = saved[name!]!
  expect(paths.filter((path) => !/^\/(_next\/static|fonts|logo|icons)\//.test(path)).sort()).toEqual([...OFFLINE_PAGES].sort())
  expect(paths.filter((path) => path.includes('?') || path.startsWith('/api'))).toEqual([])
  const bodies = await page.evaluate(async (cacheName) => {
    const cache = await caches.open(cacheName)
    return Promise.all((await cache.keys()).filter((r) => !/\.(woff2|webp|png)$/.test(r.url)).map(async (r) => (await cache.match(r))!.text()))
  }, name!)
  expect(bodies.join('')).not.toContain('made-up words')
})

test('with the network there, Help is always the server’s page, and a new version replaces the old one', async ({ page, context, network }) => {
  await page.goto('/help')
  await ready(page)
  const before = Object.keys(await stored(page))

  // The page changes on the server: the very next visit shows it.
  // An extra tag in the head, which React leaves alone.
  const mark = (version: string) => (path: string, body: string) =>
    path === '/help' ? body.replace('</head>', `<meta name="x-release" content="${version}"></head>`) : body
  const release = page.locator('meta[name="x-release"]')
  network.change = mark('changed')
  await page.reload()
  await expect(release).toHaveAttribute('content', 'changed')

  // A new release: a new worker stores everything, takes over and keeps one older cache.
  for (const version of ['two', 'three']) {
    network.change = (path, body) =>
      path === '/sw.js'
        ? body.replace(/var CACHE = "[^"]+"/, `var CACHE = "${CACHE_PREFIX}${version}"`)
        : mark(version)(path, body)
    await page.evaluate(async () => {
      const changed = new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }))
      await (await navigator.serviceWorker.ready).update()
      await changed
    })
    await expect.poll(async () => Object.keys(await stored(page))).toContain(`${CACHE_PREFIX}${version}`)
    await expect.poll(async () => Object.keys(await stored(page)).length).toBe(2)
  }
  expect(Object.keys(await stored(page))).not.toContain(before[0])

  await cut(context, network)
  await page.goto('/help')
  await expect(release).toHaveAttribute('content', 'three')
  await looksRight(page)
})

test('a release that cannot be stored whole is not taken up', async ({ page, context, network }) => {
  await page.goto('/help')
  await ready(page)
  const before = await stored(page)

  network.change = (path, body) =>
    path === '/sw.js'
      ? body.replace(/var CACHE = "[^"]+"/, `var CACHE = "${CACHE_PREFIX}broken"`).replace('"/reset/write"', '"/reset/no-such-page"')
      : body
  const state = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    await registration.update()
    const next = registration.installing
    if (!next) return 'no new worker'
    await new Promise((done) => {
      const check = () => next.state === 'redundant' && done(null)
      next.addEventListener('statechange', check)
      check()
    })
    return next.state
  })
  expect(state).toBe('redundant')
  expect(await stored(page)).toEqual(before)

  await cut(context, network)
  await helpWithNumbers(page)
})

test('Talk asks for nothing once it has opened, and does not turn the worker on', async ({ page }) => {
  await page.goto('/chat', { waitUntil: 'networkidle' })
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('Help is unchanged', async ({ page }) => {
    await page.goto('/help')
    for (const call of emergencyNumbers) await expect(page.getByRole('main')).toContainText(call.display)
  })
})
