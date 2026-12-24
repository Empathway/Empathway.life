/**
 * 5 tries an hour for each address (DESIGN.md 17.1). Held in this server's memory
 * only, as a salted hash, so no IP address is written anywhere. With several
 * server instances each counts alone, so the real limit is looser.
 */
import { createHash, randomBytes } from 'node:crypto'

export const MAX_TRIES = 5
export const WINDOW_MS = 3_600_000
const MOST_KEYS = 10_000

export function createLimiter({ now = Date.now, max = MAX_TRIES, windowMs = WINDOW_MS } = {}) {
  const salt = randomBytes(16)
  const seen = new Map<string, number[]>()
  return {
    /** Counts a try. Says how many seconds to wait, or 0 if it may go on. */
    take(address: string): number {
      const at = now()
      const key = createHash('sha256').update(salt).update(address).digest('base64')
      const tries = (seen.get(key) ?? []).filter((time) => at - time < windowMs)
      if (tries.length >= max) return Math.ceil((tries[0]! + windowMs - at) / 1000)
      tries.push(at)
      seen.delete(key)
      seen.set(key, tries)
      // Oldest first, so a flood of addresses cannot fill the memory.
      if (seen.size > MOST_KEYS) seen.delete(seen.keys().next().value!)
      return 0
    },
  }
}
