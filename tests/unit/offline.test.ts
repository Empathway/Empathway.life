import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { beforeEach, describe, expect, it } from 'vitest'
import { DAY_MS, OFFLINE_PAGES, REFRESH_AFTER_MS, SLOW_MS, STORED_AT, workerSource } from '../../lib/offline/worker'
import { registerScript } from '../../lib/offline/register'

/* The worker's rules, with a made-up network, store and clock. */

const origin = 'https://site.test'
const pathOf = (input: unknown) =>
  new URL(typeof input === 'string' ? input : (input as { url: string }).url, origin).pathname

class Store {
  entries = new Map<string, Response>()
  async match(input: unknown) {
    return this.entries.get(pathOf(input))?.clone()
  }
  async put(input: unknown, response: Response) {
    this.entries.set(pathOf(input), response)
  }
}

type Server = 'up' | 'down' | 'error' | 'slow' | 'portal'

function world() {
  const clock = { now: 1_000_000_000_000 }
  const net = { server: 'up' as Server, version: 'first', asked: [] as string[] }
  const stores = new Map<string, Store>()
  const listeners = new Map<string, (event: unknown) => void>()
  let release: (() => void) | null = null

  const caches = {
    open: async (name: string) => stores.get(name) ?? stores.set(name, new Store()).get(name)!,
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (input: unknown) => {
      for (const store of stores.values()) {
        const hit = await store.match(input)
        if (hit) return hit
      }
      return undefined
    },
  }
  const respond = async (input: unknown) => {
    const path = pathOf(input)
    net.asked.push(path)
    if (net.server === 'down') throw new TypeError('offline')
    if (net.server === 'slow') await new Promise<void>((done) => (release = done))
    if (net.server === 'error') return new Response('broken', { status: 503 })
    if (net.server === 'portal') return new Response('sign in to the wifi', { status: 200 })
    if (path.startsWith('/_next/') || path.startsWith('/fonts/')) {
      return new Response(path.endsWith('.css') ? "a{src:url('/fonts/a.woff2')}b{filter:url(%23f)}" : 'file')
    }
    return new Response(`<link href="/_next/static/chunks/a.css"><script src="/_next/static/chunks/a.js"></script>${path} ${net.version}`, {
      headers: { 'content-security-policy': "default-src 'self'", 'content-type': 'text/html' },
    })
  }
  const timers: (() => void)[] = []
  const self = {
    location: { origin },
    addEventListener: (type: string, listener: (event: unknown) => void) => listeners.set(type, listener),
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
    registration: {},
  }
  runInNewContext(workerSource('new'), {
    self,
    caches,
    fetch: respond,
    Response,
    Headers,
    URL,
    Promise,
    Set,
    Array,
    Date: { now: () => clock.now },
    setTimeout: (done: () => void, ms: number) => {
      expect(ms).toBe(SLOW_MS)
      return timers.push(done)
    },
    clearTimeout: () => {},
  })

  async function dispatch(type: string, extra: object) {
    const waits: Promise<unknown>[] = []
    let answer: Promise<Response> | undefined
    listeners.get(type)!({
      waitUntil: (promise: Promise<unknown>) => waits.push(promise),
      respondWith: (promise: Promise<Response>) => (answer = promise),
      ...extra,
    })
    return { answer: () => answer, done: async () => {
      // More can be added while the first ones are still running, as in a browser.
      for (let count = -1; count !== waits.length; ) await Promise.all(waits.slice(0, (count = waits.length)))
    } }
  }
  const navigation = (path: string) => ({
    request: { method: 'GET', mode: 'navigate', url: `${origin}${path}` },
    preloadResponse: Promise.resolve(undefined),
  })

  return {
    clock,
    net,
    stores,
    install: async () => (await dispatch('install', {})).done(),
    activate: async () => (await dispatch('activate', {})).done(),
    freshen: async () => (await dispatch('message', { data: 'freshen' })).done(),
    dispatch,
    async visit(path: string) {
      const event = await dispatch('fetch', navigation(path))
      const response = await event.answer()!
      const text = await response.text()
      await event.done()
      return { status: response.status, text }
    },
    navigation,
    timeOut: () => timers.splice(0).forEach((done) => done()),
    release: () => release?.(),
    stored: (path: string) => stores.get('empathway-new')!.entries.get(path)!.clone().text(),
  }
}

let site: ReturnType<typeof world>
beforeEach(async () => {
  site = world()
  await site.install()
})

const later = (ms: number) => (site.clock.now += ms)

describe('what is stored', () => {
  it('stores the fixed pages, their files and the fonts their styles name, and stamps each page', async () => {
    const paths = [...site.stores.get('empathway-new')!.entries.keys()]
    expect(paths.sort()).toEqual([...OFFLINE_PAGES, '/_next/static/chunks/a.css', '/_next/static/chunks/a.js', '/fonts/a.woff2'].sort())
    for (const page of OFFLINE_PAGES) {
      expect(site.stores.get('empathway-new')!.entries.get(page)!.headers.get(STORED_AT)).toBe(String(site.clock.now))
    }
  })

  it('leaves no half store behind when an install fails', async () => {
    const broken = world()
    broken.net.server = 'error'
    await expect(broken.install()).rejects.toThrow()
    expect(broken.stores.size).toBe(0)
  })

  it('keeps one older cache for pages still open', async () => {
    const two = world()
    two.stores.set('empathway-a', new Store())
    two.stores.set('empathway-b', new Store())
    two.stores.set('someone-else', new Store())
    await two.install()
    await two.activate()
    expect([...two.stores.keys()]).toEqual(['empathway-b', 'someone-else', 'empathway-new'])
  })

  it('leaves writing requests, the API and other origins alone', async () => {
    for (const request of [
      { method: 'POST', mode: 'cors', url: `${origin}/api/waitlist` },
      { method: 'GET', mode: 'cors', url: `${origin}/api/health` },
      { method: 'GET', mode: 'navigate', url: `${origin}/api/health` },
      { method: 'GET', mode: 'cors', url: 'https://other.test/fonts/a.woff2' },
      { method: 'GET', mode: 'cors', url: `${origin}/reset?_rsc=1` },
    ]) {
      expect((await site.dispatch('fetch', { request })).answer(), request.url).toBeUndefined()
    }
  })

  it('never stores a page outside the list', async () => {
    await site.visit('/sessions')
    expect(site.stores.get('empathway-new')!.entries.has('/sessions')).toBe(false)
  })
})

describe('helpline numbers are never more than a day old when online', () => {
  it('gives the server’s page whenever the server answers, however new the stored one is', async () => {
    site.net.version = 'second'
    expect((await site.visit('/help')).text).toContain('/help second')
    expect(await site.stored('/help')).toContain('second')
  })

  it('renews /help and /offline after an hour, when any page is opened or brought back', async () => {
    site.net.version = 'second'
    later(REFRESH_AFTER_MS - 1)
    await site.freshen()
    expect(await site.stored('/offline')).toContain('first')
    later(1)
    await site.visit('/sessions')
    expect(await site.stored('/help')).toContain('second')
    expect(await site.stored('/offline')).toContain('second')
  })

  it('does not renew anything on the way to Talk', async () => {
    later(DAY_MS)
    site.net.asked.length = 0
    await site.visit('/chat')
    expect(site.net.asked).toEqual(['/chat'])
  })

  it('a slow server: a copy under a day old after the wait, never an older one', async () => {
    later(DAY_MS - 1)
    site.net.server = 'slow'
    site.net.version = 'second'
    const event = await site.dispatch('fetch', site.navigation('/help'))
    await new Promise((done) => setImmediate(done))
    site.timeOut()
    expect(await (await event.answer()!).text()).toContain('/help first')
    site.release()
    await event.done()
    expect(await site.stored('/help')).toContain('second')

    later(DAY_MS)
    const old = await site.dispatch('fetch', site.navigation('/help'))
    let answered = false
    void old.answer()!.then(() => (answered = true))
    await new Promise((done) => setImmediate(done))
    site.timeOut()
    await new Promise((done) => setImmediate(done))
    expect(answered).toBe(false)
    site.release()
    expect(await (await old.answer()!).text()).toContain('second')
  })

  it('a failing server: a copy under a day old, otherwise what the server says', async () => {
    site.net.server = 'error'
    expect(await site.visit('/help')).toMatchObject({ status: 200 })
    later(DAY_MS)
    expect(await site.visit('/help')).toMatchObject({ status: 503 })
  })

  it('a public network’s sign-in page does not replace the stored page', async () => {
    site.net.server = 'portal'
    await site.visit('/help')
    expect(await site.stored('/help')).toContain('/help first')
  })

  it('no network: the stored page whatever its age, and the offline page for the rest', async () => {
    site.net.server = 'down'
    later(30 * DAY_MS)
    expect((await site.visit('/help')).text).toContain('/help first')
    expect((await site.visit('/reset/timer')).text).toContain('/reset/timer first')
    expect((await site.visit('/about')).text).toContain('/offline first')
  })
})

it('is registered after load, never on Talk, and names no other origin', () => {
  expect(registerScript).toContain("location.pathname.indexOf('/chat') === 0) return")
  expect(registerScript).toContain("addEventListener('load'")
  expect(registerScript + workerSource('x')).not.toMatch(/https?:\/\//)
  const shell = readFileSync('app/layout.tsx', 'utf8')
  expect(shell).toContain('registerScript')
})
