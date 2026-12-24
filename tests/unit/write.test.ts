import { describe, expect, it } from 'vitest'
import { addStarter, statusFor, unsaved, type Kept } from '../../app/reset/write/text'
import words from '../../content/reset/write.json'

describe('a starter', () => {
  const starter = words.starters[0]!

  it('goes in at the cursor, ready to carry on', () => {
    expect(addStarter('', starter, 0)).toEqual({ text: 'Right now I feel ', cursor: 17 })
    expect(addStarter('Hello.', starter, 6)).toEqual({ text: 'Hello. Right now I feel ', cursor: 24 })
    expect(addStarter('Hello.\n', starter, 7).text).toBe('Hello.\nRight now I feel ')
  })

  it('never replaces text', () => {
    const { text, cursor } = addStarter('before after', starter, 7)
    expect(text).toBe('before Right now I feel after')
    expect(text.slice(cursor)).toBe('after')
  })
})

describe('the line under the box', () => {
  const nothing: Kept = { text: null, news: null }
  const kept: Kept = { text: 'a', news: null }

  it('never says words are saved when they are not', () => {
    expect(statusFor('', nothing)).toBe('notSaved')
    expect(statusFor('a', nothing)).toBe('notSaved')
    expect(statusFor('a', kept)).toBe('kept')
    expect(statusFor('a and more', kept)).toBe('notSaved')
    // The box was cleared; the kept words are still on the device.
    expect(statusFor('', kept)).toBe('kept')
    expect(statusFor('a', { text: 'a', news: 'returning' })).toBe('returning')
  })

  it('warns only when words would be lost', () => {
    expect(unsaved('', nothing)).toBe(false)
    expect(unsaved('   \n', nothing)).toBe(false)
    expect(unsaved('a', nothing)).toBe(true)
    expect(unsaved('a', kept)).toBe(false)
    expect(unsaved('ab', kept)).toBe(true)
  })
})
