import { expect, it } from 'vitest'
import words from '../../content/reset/ground.json'

it('counts down five senses, each with its own swap (DESIGN.md 12.3, CONTENT.md 4.3)', () => {
  expect(words.cards.map((card) => card.count)).toEqual([5, 4, 3, 2, 1])
  expect(words.cards.map((card) => card.thing.split(' ').at(-1))).toEqual(['see', 'feel', 'hear', 'smell', 'taste'])
  expect(new Set(words.cards.map((card) => card.swap)).size).toBe(5)
})
