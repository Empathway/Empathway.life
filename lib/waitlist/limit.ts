/**
 * 5 tries an hour for each address (DESIGN.md 17.1). Held in this server's memory
 * only, as a salted hash, so no IP address is written anywhere. IPv6 senders are
 * counted by their /64 network. With several
 * server instances each counts alone, so the real limit is looser.
 */
import { createHash, randomBytes } from 'node:crypto'
import { isIPv6 } from 'node:net'

export const MAX_TRIES = 5
export const WINDOW_MS = 3_600_000
const MOST_KEYS = 10_000

/**
 * What one visitor is counted as. An IPv6 connection usually holds a whole /64,
 * so counting single addresses would give each sender endless fresh tries.
 */
export function addressKey(address: string): string {
  const text = address.trim().toLowerCase()
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(text)
  if (mapped) return mapped[1]!
  if (!isIPv6(text)) return text
  const [head = '', tail] = text.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const gap = tail === undefined ? [] : Array<string>(8 - left.length - right.length).fill('0')
  const network = [...left, ...gap, ...right].slice(0, 4).map((group) => group.replace(/^0+(?=.)/, ''))
  return `${network.join(':')}::/64`
}

export function createLimiter({ now = Date.now, max = MAX_TRIES, windowMs = WINDOW_MS } = {}) {
  const salt = randomBytes(16)
  const seen = new Map<string, number[]>()
  return {
    /** Counts a try. Says how many seconds to wait, or 0 if it may go on. */
    take(address: string): number {
      const at = now()
      const key = createHash('sha256').update(salt).update(addressKey(address)).digest('base64')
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
