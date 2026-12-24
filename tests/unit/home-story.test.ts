import { describe, expect, it } from 'vitest'
import { camera, chapterAt, handAt, REST, sheetState, TRAVEL } from '../../lib/home/story'

const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)
const opacities = (p: number) => [0, 1, 2].map((i) => sheetState(i, camera(p)).opacity)

describe('the home story', () => {
  it('travels from the first sheet to the third, never backwards', () => {
    expect(camera(0)).toBe(0)
    expect(camera(1)).toBe(TRAVEL)
    for (let i = 1; i < steps.length; i++) expect(camera(steps[i]!)).toBeGreaterThanOrEqual(camera(steps[i - 1]!))
  })

  it('rests each sheet at its own size', () => {
    REST.forEach((p, i) => expect(sheetState(i, camera(p))).toEqual({ rel: 0, depth: 0, leaving: 0, opacity: 1, reading: true }))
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

  it('never draws a sheet large while it leaves, or tiny while it arrives', () => {
    for (const p of steps) {
      for (const i of [0, 1, 2]) {
        const { depth, opacity } = sheetState(i, camera(p))
        if (opacity === 0) continue
        const size = 1100 / (1100 - depth)
        expect(size).toBeLessThan(1.14)
        expect(size).toBeGreaterThan(0.78)
      }
    }
  })

  it('moves the hand down between 36% and 48% and up between 52% and 67%', () => {
    expect(handAt(0.36)).toMatchObject({ down: 0, up: 0 })
    expect(handAt(0.48)).toMatchObject({ down: 1, up: 0 })
    expect(handAt(0.52).up).toBe(0)
    expect(handAt(0.671).up).toBe(1)
  })
})
