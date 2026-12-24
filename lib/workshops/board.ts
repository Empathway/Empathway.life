/** Which workshops show, how they are stamped and ordered, and what the URL says. */
import type { Listing } from './types.ts'
import { timeProblem } from './time.ts'

export const TOPICS = ['sleep', 'stress', 'starting-again', 'other'] as const
export type Topic = (typeof TOPICS)[number]
const DAY = 86_400_000
export const NEW_FOR_DAYS = 14
export const CANCELLED_FOR_DAYS = 7

export type Dated = Pick<Listing, 'startsAt' | 'minutes' | 'status' | 'placesLeft' | 'addedOn' | 'cancelledOn'>

const day = (date: string) => Date.parse(`${date}T00:00:00Z`)

export const isPast = (w: Dated, now: number) => Date.parse(w.startsAt) + w.minutes * 60_000 <= now

/** Past workshops go by themselves. A cancelled one stays 7 days with its note. */
export function isListed(w: Dated, now: number): boolean {
  if (w.status === 'cancelled' && w.cancelledOn) return now < day(w.cancelledOn) + CANCELLED_FOR_DAYS * DAY
  return !isPast(w, now)
}

export const isFull = (w: Dated) => w.status === 'full' || (w.status === 'open' && w.placesLeft <= 0)

/** One stamp at most. */
export function stampFor(w: Dated, now: number): 'cancelled' | 'full' | 'new' | undefined {
  if (w.status === 'cancelled') return 'cancelled'
  if (isFull(w)) return 'full'
  const age = now - day(w.addedOn)
  return age >= 0 && age < NEW_FOR_DAYS * DAY ? 'new' : undefined
}

/** Matching cards first, otherwise the order they came in. */
export function orderFor<T extends { topic: string }>(cards: T[], topic: Topic | null): T[] {
  if (!topic) return cards
  return [...cards.filter((c) => c.topic === topic), ...cards.filter((c) => c.topic !== topic)]
}

/** Only known values count; anything else in the URL is ignored. */
export function readUrl(search: string): { topic: Topic | null; open: string | null } {
  const params = new URLSearchParams(search)
  const topic = params.get('topic')
  return { topic: TOPICS.find((t) => t === topic) ?? null, open: params.get('open') }
}

export function writeUrl(path: string, state: { topic: Topic | null; open: string | null }): string {
  const params = new URLSearchParams()
  if (state.topic) params.set('topic', state.topic)
  if (state.open) params.set('open', state.open)
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Everything wrong with the file, in plain words. The build stops if there is any. */
export function listingProblems(list: Listing[]): string[] {
  const problems: string[] = []
  const slugs = new Set<string>()
  list.forEach((w, i) => {
    const say = (text: string) => problems.push(`workshop ${w.slug || i + 1}: ${text}`)
    // "demo" is the preview-only page with made-up workshops.
    if (!SLUG.test(w.slug) || w.slug === 'demo') say('slug must be lower-case words joined by hyphens, and not "demo"')
    if (slugs.has(w.slug)) say('slug is used twice')
    slugs.add(w.slug)
    for (const field of ['title', 'summary', 'details', 'where', 'cost', 'host', 'access'] as const) {
      if (!w[field]?.trim()) say(`${field} is empty`)
    }
    if (!TOPICS.some((t) => t === w.topic)) say(`topic must be one of ${TOPICS.join(', ')}`)
    const time = timeProblem(w.startsAt, w.timeZone)
    if (time) say(time)
    if (!(w.minutes > 0)) say('minutes must be more than 0')
    if (!Number.isInteger(w.places) || !Number.isInteger(w.placesLeft) || w.places < 1 || w.placesLeft < 0 || w.placesLeft > w.places) {
      say('places and placesLeft must be whole numbers, with placesLeft from 0 to places')
    }
    if (!['open', 'full', 'cancelled'].includes(w.status)) say('status must be open, full or cancelled')
    if (typeof w.cameraRequired !== 'boolean') say('cameraRequired must be true or false')
    if (!DATE.test(w.addedOn)) say('addedOn must be a date, such as 2027-01-10')
    if (w.status === 'cancelled' && !DATE.test(w.cancelledOn ?? '')) say('a cancelled workshop needs cancelledOn')
    for (const field of ['bookingUrl', 'waitingListUrl'] as const) {
      if (w[field] && !w[field]!.startsWith('https://')) say(`${field} must start with https://`)
    }
    if (w.bookingUrl && !w.bookingSite?.trim()) say('bookingUrl needs bookingSite, the name shown on the button')
  })
  return problems
}
