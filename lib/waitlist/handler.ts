/**
 * POST /api/waitlist (DESIGN.md 18.5). Nothing about a request is ever logged:
 * not the email, not a field, not an error that might quote one.
 */
import { MIN_ELAPSED_MS, validate } from './fields.ts'
import type { createLimiter } from './limit.ts'
import { deleteAfter } from './retention.ts'
import type { WaitlistStore } from './store.ts'

export const MAX_BODY_BYTES = 4096
/** Under the browser's 60 seconds, so the visitor gets an answer rather than giving up. */
export const STORE_TIMEOUT_MS = 50_000

type Options = {
  /** `null` when there is no database: nothing is accepted. */
  store: WaitlistStore | null
  limiter: ReturnType<typeof createLimiter>
  now?: () => Date
  timeoutMs?: number
}

const reply = (status: number, body: object, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } })
const accepted = () => reply(202, { ok: true })
const badRequest = () => reply(400, { error: 'bad_request' })
const unavailable = () => reply(503, { error: 'unavailable' })
const slowDown = (seconds: number) => reply(429, { error: 'slow_down' }, { 'retry-after': String(seconds) })

const first = (value: string | null) => value?.split(',')[0]?.trim() || undefined

/** The browser sends Origin on every POST. It must be the host the request came to. */
function ownOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  const host = first(request.headers.get('x-forwarded-host')) ?? request.headers.get('host') ?? new URL(request.url).host
  try {
    return Boolean(origin) && new URL(origin!).host === host
  } catch {
    return false
  }
}

/**
 * The hosting company sets these. Without a proxy in front, a sender could
 * choose its own. A proxy adds the address it saw to the end of
 * `x-forwarded-for`; anything before that is what the sender claimed.
 */
const addressOf = (request: Request) =>
  request.headers.get('x-real-ip') ?? (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown')

/** Exactly JSON, with or without a charset: not `application/jsonx`. */
const JSON_TYPE = /^application\/json\s*(;|$)/i

/** Reads at most 4 KB, whatever the request claims about its length. */
async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader()
  if (!reader) return null
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return Buffer.concat(chunks).toString('utf8')
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
}

export function createWaitlistHandler({ store, limiter, now = () => new Date(), timeoutMs = STORE_TIMEOUT_MS }: Options) {
  return async function handle(request: Request): Promise<Response> {
    if (!ownOrigin(request)) return reply(403, { error: 'forbidden' })
    const wait = limiter.take(addressOf(request))
    if (wait > 0) return slowDown(wait)

    let input: Record<string, unknown>
    try {
      if (!JSON_TYPE.test(request.headers.get('content-type') ?? '')) return badRequest()
      const text = await readBody(request)
      if (text === null) return badRequest()
      const parsed: unknown = JSON.parse(text)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return badRequest()
      input = parsed as Record<string, unknown>
    } catch {
      return badRequest()
    }

    // The hidden trap field: a robot is told all is well, and nothing is kept.
    if (input.website) return accepted()

    const checked = validate(input)
    if ('problems' in checked) return reply(422, { error: 'invalid', fields: checked.problems })
    // Too quick for a person. Never answered with success: the page itself waits.
    if (!(typeof input.elapsedMs === 'number' && input.elapsedMs >= MIN_ELAPSED_MS)) return slowDown(MIN_ELAPSED_MS / 1000)
    if (!store) return unavailable()

    const at = now()
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(new Error('timeout')), timeoutMs)
    try {
      await store.add({ ...checked.value, consentedAt: at.toISOString(), deleteAfter: deleteAfter(at) }, stop.signal)
      return accepted()
    } catch {
      console.error('waitlist: the database did not take an entry')
      return unavailable()
    } finally {
      clearTimeout(timer)
    }
  }
}
