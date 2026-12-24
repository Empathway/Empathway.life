import { describe, expect, it } from 'vitest'
import { add, clockFace, left, pause, QUICK, resume, start } from '../../app/reset/timer/time'

describe('the timer', () => {
  it('offers the lengths in DESIGN.md 12.3', () => {
    expect(QUICK).toEqual([5, 10, 15, 25])
  })

  it('shows each second until it has passed', () => {
    expect(clockFace(500_000)).toBe('8:20')
    expect(clockFace(499_001)).toBe('8:20')
    expect(clockFace(499_000)).toBe('8:19')
    expect(clockFace(1)).toBe('0:01')
    expect(clockFace(0)).toBe('0:00')
    expect(clockFace(3_900_000)).toBe('65:00')
  })

  it('comes from the clock, so a long wait cannot make it drift', () => {
    const timer = start(5, 1000)
    expect(left(timer, 1000 + 299_000)).toBe(1000)
    expect(left(timer, 10_000_000)).toBe(0)
  })

  it('holds while paused and carries on', () => {
    const paused = pause(start(5, 0), 60_000)
    expect(left(paused, 900_000)).toBe(240_000)
    expect(pause(paused, 999_000)).toBe(paused)
    const again = resume(paused, 900_000)
    expect(left(again, 901_000)).toBe(239_000)
  })

  it('adds 5 minutes, running or paused', () => {
    expect(left(add(start(1, 0), 30_000), 30_000)).toBe(330_000)
    const paused = add(pause(start(1, 0), 30_000), 30_000)
    expect(left(paused, 100_000)).toBe(330_000)
    expect(paused.total).toBe(360_000)
  })
})
