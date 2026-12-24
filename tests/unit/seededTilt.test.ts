import { describe, expect, it } from 'vitest'
import { seededIndex, seededTilt } from '../../lib/seededTilt'

const ids = Array.from({ length: 2000 }, (_, i) => `item-${i}`)

describe('seededTilt', () => {
  it('gives the same answer every time', () => {
    for (const id of ids.slice(0, 50)) expect(seededTilt(id)).toBe(seededTilt(id))
    // Pinned values: a change here moves every item on the site.
    expect([seededTilt('mood-anxious'), seededTilt('sheet-torn', 5)]).toEqual([0.6, -3.8])
  })

  it('stays within the range', () => {
    for (const max of [1, 1.6, 2, 6, 14]) {
      for (const id of ids) expect(Math.abs(seededTilt(id, max))).toBeLessThanOrEqual(max)
    }
  })

  it('never looks accidentally straight', () => {
    for (const id of [...ids, '', 'a']) expect(Math.abs(seededTilt(id))).toBeGreaterThanOrEqual(0.4)
  })

  it('varies, and leans both ways', () => {
    const tilts = ids.map((id) => seededTilt(id))
    expect(new Set(tilts).size).toBeGreaterThan(20)
    expect(Math.min(...tilts)).toBeLessThan(-1)
    expect(Math.max(...tilts)).toBeGreaterThan(1)
  })

  it('picks a fixed shape in range', () => {
    for (const id of ids) {
      expect(seededIndex(id, 6)).toBe(seededIndex(id, 6))
      expect([0, 1, 2, 3, 4, 5]).toContain(seededIndex(id, 6))
    }
  })
})
