/**
 * The waitlist (DESIGN.md 16, 17.1, 18.4, 18.5), against a fake database.
 * Only @example.invalid addresses here: this repository is public.
 */
import { afterEach, describe, expect, test, vi } from 'vitest'
import { joinWaitlist } from '../../lib/waitlist/client'
import { createWaitlistHandler } from '../../lib/waitlist/handler'
import { addressKey, createLimiter } from '../../lib/waitlist/limit'
import { deleteAfter } from '../../lib/waitlist/retention'
import { memoryStore, type WaitlistStore } from '../../lib/waitlist/store'
import { supabaseStore } from '../../lib/waitlist/supabase'

const site = 'https://empathway.example.invalid'
const good = {
  email: 'Person.One@Example.Invalid',
  name: 'Test Person',
  heardFrom: null,
  adult: true,
  consent: true,
  consentVersion: 'waitlist-v1',
  website: '',
  elapsedMs: 5000,
}
const now = new Date('2027-01-10T12:00:00Z')

function setup(store: WaitlistStore | null = memoryStore(), timeoutMs?: number) {
  const handle = createWaitlistHandler({ store, limiter: createLimiter({ now: () => Date.now() }), now: () => now, timeoutMs })
  return { handle, store: store as ReturnType<typeof memoryStore> }
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${site}/api/waitlist`, {
    method: 'POST',
    headers: { origin: site, host: 'empathway.example.invalid', 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.1', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

const answer = async (response: Response) => ({ status: response.status, body: await response.json() })
const accepted = { status: 202, body: { ok: true } }

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('a valid entry is saved once, lower case, with its consent and delete date', async () => {
  const { handle, store } = setup()
  expect(await answer(await handle(post(good)))).toEqual(accepted)
  expect(store.all()).toEqual([
    {
      email: 'person.one@example.invalid',
      name: 'Test Person',
      heardFrom: null,
      consentVersion: 'waitlist-v1',
      consentedAt: '2027-01-10T12:00:00.000Z',
      deleteAfter: '2028-01-10',
    },
  ])
})

describe('each wrong field', () => {
  test.each([
    ['email', undefined, 'required'],
    ['email', '   ', 'required'],
    ['email', 'name.example.invalid', 'format'],
    ['email', 'name@invalid', 'format'],
    ['email', 'a b@example.invalid', 'format'],
    ['email', 'a@example.invalid\r\nBcc: b@example.invalid', 'format'],
    ['email', `${'a'.repeat(250)}@example.invalid`, 'too_long'],
    ['email', 42, 'format'],
    ['name', 'x'.repeat(81), 'too_long'],
    ['name', 'Test\nPerson', 'format'],
    ['name', { a: 1 }, 'format'],
    ['heardFrom', 'x'.repeat(121), 'too_long'],
    ['heardFrom', 'a\rb', 'format'],
    ['adult', false, 'required'],
    ['adult', 'yes', 'required'],
    ['consentVersion', 'waitlist-v0', 'format'],
  ])('%s = %j is refused as %s', async (field, value, problem) => {
    const { handle, store } = setup()
    expect(await answer(await handle(post({ ...good, [field]: value })))).toEqual({
      status: 422,
      body: { error: 'invalid', fields: { [field]: problem } },
    })
    expect(store.all()).toEqual([])
  })
})

test('no agreement: nothing is saved', async () => {
  for (const consent of [false, undefined, 'true', 1]) {
    const { handle, store } = setup()
    expect(await answer(await handle(post({ ...good, consent })))).toEqual({ status: 422, body: { error: 'invalid', fields: { consent: 'required' } } })
    expect(store.all()).toEqual([])
  }
})

test('already listed: the same answer, and the first entry is kept', async () => {
  const { handle, store } = setup()
  const first = await handle(post(good))
  const again = await handle(post({ ...good, email: 'person.one@example.invalid', name: 'Someone else' }))
  expect(await answer(again)).toEqual(await answer(first))
  expect(store.all()).toHaveLength(1)
  expect(store.all()[0]!.name).toBe('Test Person')
})

test('trap field filled: looks accepted, saves nothing', async () => {
  const { handle, store } = setup()
  expect(await answer(await handle(post({ ...good, website: 'http://spam.example.invalid' })))).toEqual(accepted)
  expect(store.all()).toEqual([])
})

test('sent in under 2 seconds: asked to wait, never told it was saved', async () => {
  for (const elapsedMs of [0, 1999, undefined, 'soon']) {
    const { handle, store } = setup()
    const response = await handle(post({ ...good, elapsedMs }))
    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('2')
    expect(store.all()).toEqual([])
  }
})

test('wrong origin, or none: forbidden', async () => {
  for (const origin of ['https://other.example.invalid', 'null', '']) {
    const { handle, store } = setup()
    expect(await answer(await handle(post(good, { origin })))).toEqual({ status: 403, body: { error: 'forbidden' } })
    expect(store.all()).toEqual([])
  }
})

test('behind a proxy the forwarded host is the one compared', async () => {
  const { handle } = setup()
  expect((await handle(post(good, { host: 'internal:3000', 'x-forwarded-host': 'empathway.example.invalid' }))).status).toBe(202)
})

test('too large, not JSON, not an object, or not sent as JSON: bad request', async () => {
  const bad = { status: 400, body: { error: 'bad_request' } }
  const { handle, store } = setup()
  expect(await answer(await handle(post({ ...good, extra: 'x'.repeat(5000) })))).toEqual(bad)
  expect(await answer(await handle(post('{"email":')))).toEqual(bad)
  expect(await answer(await handle(post('[1]')))).toEqual(bad)
  expect(await answer(await handle(post(good, { 'content-type': 'text/plain' })))).toEqual(bad)
  expect(store.all()).toEqual([])
})

test('too many tries: 5 an hour for each address, then 429 with Retry-After', async () => {
  vi.useFakeTimers()
  const { handle } = setup()
  for (let i = 0; i < 5; i++) expect((await handle(post(good))).status).toBe(202)
  const sixth = await handle(post(good))
  expect(await answer(sixth.clone())).toEqual({ status: 429, body: { error: 'slow_down' } })
  expect(sixth.headers.get('retry-after')).toBe('3600')
  // Another address is not affected.
  expect((await handle(post(good, { 'x-forwarded-for': '192.0.2.2' }))).status).toBe(202)
  vi.advanceTimersByTime(3_600_000)
  expect((await handle(post(good))).status).toBe(202)
})

test('another site cannot use up a visitor’s tries', async () => {
  const { handle } = setup()
  for (let i = 0; i < 10; i++) await handle(post(good, { origin: 'https://other.example.invalid' }))
  expect((await handle(post(good))).status).toBe(202)
})

// Found by the step 17 security review.
test('only the exact JSON media type is taken', async () => {
  const { handle, store } = setup()
  for (const type of ['application/jsonx', 'application/json-patch+json', 'text/plain;application/json']) {
    expect((await handle(post(good, { 'content-type': type }))).status).toBe(400)
  }
  expect(store.all()).toEqual([])
  expect((await setup().handle(post(good, { 'content-type': 'Application/JSON ; charset=utf-8' }))).status).toBe(202)
})

test('control characters and half characters are refused, and hidden ones in an address', async () => {
  for (const [field, value] of [
    ['email', 'a\u0085b@example.invalid'],
    ['email', 'a\u009bb@example.invalid'],
    ['email', 'a\ud800@example.invalid'],
    ['email', 'a\u200bb@example.invalid'],
    ['email', 'a\u202eb@example.invalid'],
    ['name', 'Test\u0085Person'],
    ['name', 'Test \udc00'],
    ['heardFrom', 'a\u009bb'],
  ] as const) {
    const { handle, store } = setup()
    expect(await answer(await handle(post({ ...good, [field]: value })))).toEqual({ status: 422, body: { error: 'invalid', fields: { [field]: 'format' } } })
    expect(store.all()).toEqual([])
  }
  // A joiner inside a name is ordinary writing in some languages.
  expect((await setup().handle(post({ ...good, name: 'क्\u200dष 🙂' }))).status).toBe(202)
})

test('what a sender claims in x-forwarded-for does not give new tries', async () => {
  const { handle } = setup()
  for (let i = 0; i < 5; i++) await handle(post(good, { 'x-forwarded-for': `203.0.113.${i}, 192.0.2.9` }))
  expect((await handle(post(good, { 'x-forwarded-for': '203.0.113.99, 192.0.2.9' }))).status).toBe(429)
})

test('one IPv6 network is one visitor', async () => {
  const { handle } = setup()
  for (let i = 1; i <= 5; i++) await handle(post(good, { 'x-real-ip': `2001:db8:1:2::${i}` }))
  expect((await handle(post(good, { 'x-real-ip': '2001:0DB8:0001:0002:ffff:ffff:ffff:ffff' }))).status).toBe(429)
  expect((await handle(post(good, { 'x-real-ip': '2001:db8:1:3::1' }))).status).toBe(202)
  expect(addressKey('::1')).toBe('0:0:0:0::/64')
  expect(addressKey('2001:db8::5')).toBe('2001:db8:0:0::/64')
  expect(addressKey('::ffff:192.0.2.1')).toBe('192.0.2.1')
  expect(addressKey('unknown')).toBe('unknown')
})

test('database down, or not set up: 503, and the log holds nothing personal', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const down: WaitlistStore = {
    add: async (entry) => {
      throw new Error(`could not insert ${entry.email}`)
    },
  }
  for (const store of [down, null]) {
    const { handle } = setup(store)
    expect(await answer(await handle(post(good)))).toEqual({ status: 503, body: { error: 'unavailable' } })
  }
  expect(log).toHaveBeenCalled()
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/example\.invalid|Test Person/i)
})

test('slow reply: the server gives up and says unavailable', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  let aborted = false
  const slow: WaitlistStore = {
    add: (_entry, signal) =>
      new Promise((_resolve, reject) => signal.addEventListener('abort', () => ((aborted = true), reject(signal.reason)))),
  }
  const { handle } = setup(slow, 20)
  expect((await handle(post(good))).status).toBe(503)
  expect(aborted).toBe(true)
})

describe('in the browser', () => {
  const reply = (status: number, body: unknown) => async () => Response.json(body, { status })

  test('only 202 with ok counts as saved', async () => {
    const run = (fetch: typeof globalThis.fetch) => joinWaitlist(good, { fetch })
    expect(await run(reply(202, { ok: true }))).toEqual({ kind: 'saved' })
    expect(await run(reply(200, { ok: true }))).toEqual({ kind: 'failed' })
    expect(await run(reply(202, {}))).toEqual({ kind: 'failed' })
    expect(await run(async () => new Response('<html>', { status: 202 }))).toEqual({ kind: 'failed' })
    expect(await run(reply(503, { error: 'unavailable' }))).toEqual({ kind: 'failed' })
    expect(await run(reply(429, { error: 'slow_down' }))).toEqual({ kind: 'slow_down' })
    expect(await run(reply(422, { error: 'invalid', fields: { email: 'format' } }))).toEqual({ kind: 'invalid', fields: { email: 'format' } })
    expect(await run(async () => Promise.reject(new TypeError('offline')))).toEqual({ kind: 'failed' })
  })

  test('says it is still working after 4 seconds and gives up after 60', async () => {
    vi.useFakeTimers()
    const onSlow = vi.fn()
    const hanging: typeof fetch = (_url, init) => new Promise((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('aborted'))))
    let outcome: unknown
    void joinWaitlist(good, { fetch: hanging, onSlow }).then((result) => (outcome = result))
    await vi.advanceTimersByTimeAsync(3999)
    expect(onSlow).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(onSlow).toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(55_999)
    expect(outcome).toBeUndefined()
    await vi.advanceTimersByTimeAsync(1)
    expect(outcome).toEqual({ kind: 'failed' })
  })
})

describe('keeping and deleting', () => {
  test('12 months after joining, or 3 months after sessions open, whichever is first', () => {
    expect(deleteAfter(now)).toBe('2028-01-10')
    expect(deleteAfter(now, '2027-03-01')).toBe('2027-06-01')
    expect(deleteAfter(now, '2027-12-01')).toBe('2028-01-10')
    // As Postgres adds months: the last day of a shorter month.
    expect(deleteAfter(new Date('2028-02-29T12:00:00Z'))).toBe('2029-02-28')
    expect(deleteAfter(now, '2027-11-30')).toBe('2028-01-10')
    expect(deleteAfter(new Date('2027-10-01T00:00:00Z'), '2027-11-30')).toBe('2028-02-29')
  })

  test('a real entry arrives, is deleted on request, and another goes by itself after its date', async () => {
    const { handle, store } = setup()
    await handle(post(good))
    await handle(post({ ...good, email: 'person.two@example.invalid' }))
    expect(store.all()).toHaveLength(2)

    expect(store.deleteByEmail('PERSON.ONE@example.invalid')).toBe(1)
    expect(store.all().map((e) => e.email)).toEqual(['person.two@example.invalid'])

    expect(store.deleteExpired('2028-01-09')).toBe(0)
    expect(store.deleteExpired('2028-01-10')).toBe(1)
    expect(store.all()).toEqual([])
  })
})

describe('the Supabase adapter (never run against a real project)', () => {
  const entry = { email: 'a@example.invalid', name: null, heardFrom: null, consentVersion: 'waitlist-v1', consentedAt: now.toISOString(), deleteAfter: '2028-01-10' }

  test('adds the row, ignoring an address already there', async () => {
    const calls: [string, RequestInit][] = []
    const fake = (async (url: string, init: RequestInit) => (calls.push([url, init]), new Response(null, { status: 201 }))) as typeof fetch
    await supabaseStore('https://db.example.invalid', 'not-a-jwt-key', fake).add(entry, new AbortController().signal)
    const [url, init] = calls[0]!
    // The key and the row are never sent on to another address.
    expect(init.redirect).toBe('error')
    expect(url).toBe('https://db.example.invalid/rest/v1/waitlist?on_conflict=email')
    expect(init.headers).toEqual({ apikey: 'not-a-jwt-key', 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' })
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'a@example.invalid',
      name: null,
      heard_from: null,
      consent_version: 'waitlist-v1',
      consented_at: '2027-01-10T12:00:00.000Z',
      delete_after: '2028-01-10',
    })
  })

  test('an old-style key is also sent as a bearer token, and a refusal is an error without the row in it', async () => {
    let headers: Record<string, string> = {}
    const fake = (async (_url: string, init: RequestInit) => ((headers = init.headers as Record<string, string>), new Response('a@example.invalid', { status: 401 }))) as typeof fetch
    await expect(supabaseStore('https://db.example.invalid/', 'eyJ.test', fake).add(entry, new AbortController().signal)).rejects.toThrow(/^database answered 401$/)
    expect(headers.authorization).toBe('Bearer eyJ.test')
  })
})
