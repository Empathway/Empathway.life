import { afterEach, describe, expect, it, vi } from 'vitest'
import { deleteNote, keepNote, NOTE_KEY, readNote } from '../../lib/storage'

function fakeStorage(overrides: Partial<Storage> = {}) {
  const items = new Map<string, string>()
  const localStorage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
    ...overrides,
  }
  vi.stubGlobal('window', { localStorage })
  return items
}

afterEach(() => vi.unstubAllGlobals())

describe('the kept writing', () => {
  it('is nothing until kept, one entry after, and nothing again after delete', () => {
    const items = fakeStorage()
    expect(readNote()).toEqual({ exists: false, text: null })
    expect(items.size).toBe(0)
    expect(keepNote('Line one\nLine "two"')).toBe(true)
    expect([...items]).toEqual([[NOTE_KEY, JSON.stringify({ v: 1, text: 'Line one\nLine "two"' })]])
    expect(readNote()).toEqual({ exists: true, text: 'Line one\nLine "two"' })
    expect(deleteNote()).toBe(true)
    expect(items.size).toBe(0)
  })

  it.each(['', 'not json', '{"v":1,"text":', 'null', '7', '"words"', '[]', '{}', '{"v":2,"text":"a"}', '{"v":1,"text":5}'])(
    'treats damaged data %j as unreadable, but still there to delete',
    (raw) => {
      const items = fakeStorage()
      items.set(NOTE_KEY, raw)
      expect(readNote()).toEqual({ exists: true, text: null })
      expect(deleteNote()).toBe(true)
      expect(items.size).toBe(0)
    },
  )

  it('copes with storage being blocked', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    expect(readNote()).toEqual({ exists: false, text: null })
    expect(keepNote('words')).toBe(false)
    expect(deleteNote()).toBe(false)
  })

  it('says so when storage is full or silently drops the words', () => {
    fakeStorage({
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError')
      },
    })
    expect(keepNote('words')).toBe(false)
    fakeStorage({ setItem: () => {} })
    expect(keepNote('words')).toBe(false)
  })
})
