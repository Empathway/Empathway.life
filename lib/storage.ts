/**
 * The only way the site keeps a visitor's words, and only on their device, only
 * when they press "Keep on this device" (DESIGN.md 12.3 and 16). Storage may be
 * blocked, full or hold something damaged: none of that may break a page.
 */
export const NOTE_KEY = 'writing'

export type Note = {
  /** Something is under our key, readable or not, so "Delete" must be offered. */
  exists: boolean
  /** The kept words, or null if there are none that can be read. */
  text: string | null
}

/** Reading `window.localStorage` itself throws where storage is blocked. */
const store = () => window.localStorage

export function readNote(): Note {
  try {
    const raw = store().getItem(NOTE_KEY)
    if (raw === null) return { exists: false, text: null }
    return { exists: true, text: parse(raw) }
  } catch {
    return { exists: false, text: null }
  }
}

function parse(raw: string): string | null {
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return null
    const { v, text } = data as { v?: unknown; text?: unknown }
    return v === 1 && typeof text === 'string' ? text : null
  } catch {
    return null
  }
}

/** True only if the words really were kept. */
export function keepNote(text: string): boolean {
  try {
    const value = JSON.stringify({ v: 1, text })
    store().setItem(NOTE_KEY, value)
    return store().getItem(NOTE_KEY) === value
  } catch {
    return false
  }
}

/** True only if nothing of ours is left. */
export function deleteNote(): boolean {
  try {
    store().removeItem(NOTE_KEY)
    return store().getItem(NOTE_KEY) === null
  } catch {
    return false
  }
}
