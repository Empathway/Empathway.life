import { expect, it } from 'vitest'
import { moves, SLOW_MS } from '../../app/reset/body-scan/pace'
import words from '../../content/reset/body-scan.json'

it('has the ten passages in order (DESIGN.md 12.3)', () => {
  expect(words.parts.map((part) => part.name)).toEqual(['Feet', 'Legs', 'Hips', 'Belly', 'Chest', 'Hands', 'Arms', 'Shoulders', 'Face', 'Whole body'])
})

it('at a slow pace moves on every 30 seconds, but not before Start or off the last passage', () => {
  expect(SLOW_MS).toBe(30_000)
  expect(Array.from({ length: 11 }, (_, at) => moves(at, 10))).toEqual([false, ...Array(9).fill(true), false])
})
