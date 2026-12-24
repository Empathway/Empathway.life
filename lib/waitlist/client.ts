/** The browser's side of sending the form (DESIGN.md 12.5). Nothing is stored or logged. */
import type { Problems } from './fields.ts'

export const SLOW_AFTER_MS = 4000
export const GIVE_UP_AFTER_MS = 60_000

export type Outcome = { kind: 'saved' } | { kind: 'slow_down' } | { kind: 'invalid'; fields: Problems } | { kind: 'failed' }

export async function joinWaitlist(
  body: Record<string, unknown>,
  { fetch: send = fetch, onSlow }: { fetch?: typeof fetch; onSlow?: () => void } = {},
): Promise<Outcome> {
  const stop = new AbortController()
  const slow = setTimeout(() => onSlow?.(), SLOW_AFTER_MS)
  const limit = setTimeout(() => stop.abort(), GIVE_UP_AFTER_MS)
  try {
    const response = await send('/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: stop.signal,
    })
    if (response.status === 429) return { kind: 'slow_down' }
    const reply = (await response.json()) as { ok?: unknown; fields?: Problems }
    // Only this exact answer means the address is on the list.
    if (response.status === 202 && reply.ok === true) return { kind: 'saved' }
    if (response.status === 422 && reply.fields) return { kind: 'invalid', fields: reply.fields }
    return { kind: 'failed' }
  } catch {
    return { kind: 'failed' }
  } finally {
    clearTimeout(slow)
    clearTimeout(limit)
  }
}
