import { describe, expect, it } from 'vitest'
import {
  breathAt,
  elapsed,
  endMs,
  isHalfway,
  LENGTHS,
  minutesFromQuery,
  patternIds,
  patterns,
  pause,
  resume,
  SMALL,
  startWatch,
  toNoHolding,
  type PatternId,
} from '../../app/reset/breathe/timing'
import words from '../../content/reset/breathe.json'

/** Every whole second of one cycle, as "word count". */
const cycle = (pattern: PatternId) => {
  const length = patterns[pattern].reduce((sum, phase) => sum + phase.seconds, 0)
  return Array.from({ length }, (_, second) => {
    const at = breathAt(pattern, second * 1000, 600_000)
    return `${at.breath} ${at.count}`
  })
}
const run = (breath: string, seconds: number) => Array.from({ length: seconds }, (_, i) => `${breath} ${i + 1}`)

describe('the four patterns', () => {
  it('are the ones in DESIGN.md 12.3, and no other', () => {
    expect(patternIds).toEqual(['gentle', 'noHolding', 'box', 'fourSevenEight'])
    expect(Object.keys(words.patterns)).toEqual(patternIds)
    expect(cycle('gentle')).toEqual([...run('in', 4), ...run('hold', 4), ...run('out', 6)])
    expect(cycle('noHolding')).toEqual([...run('in', 4), ...run('out', 6)])
    expect(cycle('box')).toEqual([...run('in', 4), ...run('hold', 4), ...run('out', 4), ...run('hold', 4)])
    expect(cycle('fourSevenEight')).toEqual([...run('in', 4), ...run('hold', 7), ...run('out', 8)])
  })

  it('changes word and count exactly on the second', () => {
    expect(breathAt('gentle', 3999, 120_000)).toMatchObject({ breath: 'in', count: 4 })
    expect(breathAt('gentle', 4000, 120_000)).toMatchObject({ breath: 'hold', count: 1, scale: 1 })
    expect(breathAt('gentle', 14_000, 120_000)).toMatchObject({ breath: 'in', count: 1, scale: SMALL, step: 3 })
  })

  it.each(patternIds)('%s: the circle follows the word', (pattern) => {
    let before = breathAt(pattern, 0, 600_000)
    expect(before.scale).toBe(SMALL)
    for (let ms = 50; ms < 70_000; ms += 50) {
      const now = breathAt(pattern, ms, 600_000)
      expect(now.scale).toBeGreaterThanOrEqual(SMALL)
      expect(now.scale).toBeLessThanOrEqual(1)
      // No jumps, grows on "In", shrinks on "Out", still on "Hold".
      expect(Math.abs(now.scale - before.scale)).toBeLessThan(0.02)
      if (now.step === before.step) {
        if (now.breath === 'in') expect(now.scale).toBeGreaterThan(before.scale)
        if (now.breath === 'out') expect(now.scale).toBeLessThan(before.scale)
        if (now.breath === 'hold') expect(now.scale).toBe(before.scale)
      }
      before = now
    }
  })

  it.each(patternIds)('%s: every length ends on a full out-breath, at or just after the time', (pattern) => {
    const length = patterns[pattern].reduce((sum, phase) => sum + phase.seconds, 0) * 1000
    for (const minutes of LENGTHS) {
      const target = minutes * 60_000
      const end = endMs(pattern, target)
      expect(end).toBeGreaterThanOrEqual(target)
      expect(end).toBeLessThan(target + length)
      const out = patterns[pattern].find((phase) => phase.breath === 'out')!
      const last = breathAt(pattern, end - 1, target)
      expect(last).toMatchObject({ breath: 'out', count: out.seconds, done: false })
      expect(last.scale).toBeCloseTo(SMALL, 3)
      expect(breathAt(pattern, end, target)).toMatchObject({ breath: 'out', done: true, scale: SMALL })
    }
  })

  it('two minutes of each takes this long', () => {
    expect(patternIds.map((pattern) => endMs(pattern, 120_000) / 1000)).toEqual([126, 120, 124, 133])
  })
})

describe('the clock', () => {
  it('does not move while paused, and carries on from the same place', () => {
    let watch = startWatch(1000)
    expect(elapsed(watch, 6500)).toBe(5500)
    watch = pause(watch, 6500)
    watch = pause(watch, 9000) // A second pause changes nothing.
    expect(elapsed(watch, 600_000)).toBe(5500)
    watch = resume(watch, 600_000)
    expect(elapsed(watch, 600_000)).toBe(5500)
    expect(elapsed(watch, 602_000)).toBe(7500)
    expect(resume(watch, 700_000)).toBe(watch)
  })

  it.each(patternIds)('%s: a tab hidden for 5 minutes comes back finished', (pattern) => {
    const watch = startWatch(0)
    // Nothing ran in between: the next look is five minutes later.
    expect(breathAt(pattern, elapsed(watch, 300_000), 120_000).done).toBe(true)
  })

  it('hidden for 5 minutes in a 5 minute session, part way, is exactly where the time says', () => {
    expect(breathAt('gentle', 10_000 + 280_000, 300_000)).toMatchObject({ breath: 'out', count: 3, done: false })
  })
})

describe('changing to No holding', () => {
  const at = (pattern: PatternId, second: number) => {
    const next = toNoHolding(pattern, second * 1000, 120_000)
    return { ...breathAt('noHolding', next.ms, next.targetMs), left: next.targetMs - next.ms }
  }

  it('lets go of a hold at once, without the circle jumping', () => {
    expect(at('gentle', 5)).toMatchObject({ breath: 'out', count: 1, scale: 1, left: 115_000 })
    expect(at('box', 13)).toMatchObject({ breath: 'in', count: 1, scale: SMALL, left: 107_000 })
    expect(at('fourSevenEight', 10)).toMatchObject({ breath: 'out', count: 1, left: 110_000 })
  })

  it('leaves an in- or out-breath where it was', () => {
    for (const second of [2, 11]) {
      expect(at('gentle', second).scale).toBeCloseTo(breathAt('gentle', second * 1000, 120_000).scale, 9)
      expect(at('gentle', second).breath).toBe(breathAt('gentle', second * 1000, 120_000).breath)
    }
  })

  it('changes nothing before the first breath', () => {
    expect(toNoHolding('gentle', -2000, 60_000)).toEqual({ ms: -2000, targetMs: 60_000 })
  })
})

describe('?minutes=', () => {
  it('takes only the offered lengths', () => {
    for (const minutes of LENGTHS) expect(minutesFromQuery(`?minutes=${minutes}`)).toBe(minutes)
    for (const bad of ['', '?minutes=', '?minutes=4', '?minutes=0', '?minutes=-1', '?minutes=1.5', '?minutes=2min', '?minutes=%202', '?minutes=999999', '?minutes=abc', '?other=1']) {
      expect(minutesFromQuery(bad)).toBeNull()
    }
  })
})

it('says "Halfway" once, only on lengths of 3 minutes or more', () => {
  expect(isHalfway(90_000, 180_000)).toBe(true)
  expect(isHalfway(89_999, 180_000)).toBe(false)
  expect(isHalfway(100_000, 180_000)).toBe(false)
  expect(isHalfway(60_000, 120_000)).toBe(false)
})
