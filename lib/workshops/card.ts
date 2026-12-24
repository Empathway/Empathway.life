/** Turns a listing into the words on its card. Runs when the page is built. */
import words from '../../content/workshops-words.json' with { type: 'json' }
import { isFull, listingProblems, type Dated } from './board.ts'
import { formatWhen } from './time.ts'
import type { Listing } from './types.ts'

export type Card = Dated & {
  slug: string
  title: string
  summary: string
  details: string
  topic: string
  when: string
  length: string
  place: string
  cost: string
  places: string
  facts: { label: string; text: string }[]
  booking: { href: string; label: string } | null
  waiting: string | null
  leaveAnyTime: boolean
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))

export function toCard(w: Listing): Card {
  const { labels } = words
  const facts: [string, string | undefined][] = [
    [labels.expect, w.expect],
    [labels.camera, words.camera[w.cameraRequired ? 'required' : 'optional']],
    [labels.talking, w.talkingRequired === undefined ? undefined : words.talking[w.talkingRequired ? 'required' : 'optional']],
    [labels.breaks, w.breaks],
    [labels.access, w.access],
    [labels.leaving, w.leavingEarly],
    [labels.host, [w.host, w.hostBackground].filter(Boolean).join('. ')],
    [labels.booking, w.howToBook],
    [labels.cancelling, w.howToCancel],
  ]
  return {
    slug: w.slug,
    title: w.title,
    summary: w.summary,
    details: w.details,
    topic: w.topic,
    startsAt: w.startsAt,
    minutes: w.minutes,
    status: w.status,
    placesLeft: w.placesLeft,
    addedOn: w.addedOn,
    cancelledOn: w.cancelledOn,
    when: formatWhen(w.startsAt, w.timeZone),
    length: fill(words.minutes, { minutes: w.minutes }),
    place: w.where.toLowerCase() === 'online' ? words.online : w.where,
    cost: w.cost,
    places: isFull(w) ? fill(words.noPlaces, { places: w.places }) : fill(words.placesLeft, { left: w.placesLeft, places: w.places }),
    facts: facts.flatMap(([label, text]) => (text?.trim() ? [{ label, text }] : [])),
    booking: w.bookingUrl && w.bookingSite ? { href: w.bookingUrl, label: fill(words.book, { site: w.bookingSite }) } : null,
    waiting: w.waitingListUrl || null,
    leaveAnyTime: w.leaveAnyTime === true,
  }
}

/** The cards for a list, earliest first. A mistake in the file stops the build. */
export function toCards(list: Listing[]): Card[] {
  const problems = listingProblems(list)
  if (problems.length > 0) throw new Error(`content/workshops.json:\n- ${problems.join('\n- ')}`)
  return [...list].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)).map(toCard)
}
