import { describe, expect, it } from 'vitest'
import { camera, chapterAt, REST, sheetState, TRAVEL } from '../../lib/home/story'

const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)
const opacities = (p: number) => [0, 1, 2].map((i) => sheetState(i, camera(p)).opacity)

describe('the home story', () => {
  it('travels from the first sheet to the third, never backwards', () => {
    expect(camera(0)).toBe(0)
    expect(camera(1)).toBe(TRAVEL)
    for (let i = 1; i < steps.length; i++) expect(camera(steps[i]!)).toBeGreaterThanOrEqual(camera(steps[i - 1]!))
  })

  it('rests each sheet at its own size', () => {
    REST.forEach((p, i) => expect(sheetState(i, camera(p))).toEqual({ rel: 0, opacity: 1, reading: true }))
  })

  it('never shows two sheets at once, so words never lie over words', () => {
    for (const p of steps) expect(opacities(p).filter((o) => o > 0).length).toBeLessThanOrEqual(1)
  })

  it('changes sheet at 30% and 75% of the scroll', () => {
    expect([chapterAt(0.29), chapterAt(0.3), chapterAt(0.74), chapterAt(0.75)]).toEqual([0, 1, 1, 2])
    expect(opacities(0.3)[1]).toBe(1)
    expect(opacities(0.25)[1]).toBe(0)
    expect(opacities(0.75)[2]).toBe(1)
    expect(opacities(0.7)[2]).toBe(0)
  })
})
