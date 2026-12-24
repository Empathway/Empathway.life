import { describe, expect, test } from 'vitest'
import { workshops } from '../../content/workshops'
import { isListed, listingProblems, orderFor, readUrl, stampFor, writeUrl } from '../../lib/workshops/board'
import { toCard, toCards } from '../../lib/workshops/card'
import { formatWhen, timeProblem } from '../../lib/workshops/time'
import type { Listing } from '../../lib/workshops/types'
import { demoWorkshops, testWorkshop } from '../fixtures/workshops'

const at = (date: string) => Date.parse(date)
const dublin = (instant: string) => formatWhen(instant, 'Europe/Dublin')

test('the published file starts empty, and whatever is added later must be valid', () => {
  expect(listingProblems(workshops as Listing[])).toEqual([])
  // Delete this line when the team adds its first real workshop.
  expect(workshops).toEqual([])
})

describe('the venue’s time, with its zone named', () => {
  test('either side of the Irish spring change', () => {
    expect(dublin('2027-03-27T19:00:00+00:00')).toBe('Saturday 27 March 2027, 19:00 Greenwich Mean Time')
    expect(dublin('2027-03-29T19:00:00+01:00')).toBe('Monday 29 March 2027, 19:00 Irish Standard Time')
    // The clocks jump from 01:00 to 02:00.
    expect(dublin('2027-03-28T00:59:00Z')).toBe('Sunday 28 March 2027, 00:59 Greenwich Mean Time')
    expect(dublin('2027-03-28T01:00:00Z')).toBe('Sunday 28 March 2027, 02:00 Irish Standard Time')
  })

  test('either side of the Irish autumn change, where one wall time happens twice', () => {
    expect(dublin('2027-10-30T19:00:00+01:00')).toBe('Saturday 30 October 2027, 19:00 Irish Standard Time')
    expect(dublin('2027-11-01T19:00:00+00:00')).toBe('Monday 1 November 2027, 19:00 Greenwich Mean Time')
    expect(dublin('2027-10-31T01:30:00+01:00')).toBe('Sunday 31 October 2027, 01:30 Irish Standard Time')
    expect(dublin('2027-10-31T01:30:00+00:00')).toBe('Sunday 31 October 2027, 01:30 Greenwich Mean Time')
  })

  test('another venue zone keeps its own clock, and the date can differ from Dublin’s', () => {
    expect(formatWhen('2027-07-01T23:30:00Z', 'America/New_York')).toBe('Thursday 1 July 2027, 19:30 Eastern Daylight Time')
    expect(dublin('2027-07-01T23:30:00Z')).toBe('Friday 2 July 2027, 00:30 Irish Standard Time')
  })

  test('does not depend on the machine’s own zone', () => {
    const before = process.env.TZ
    try {
      for (const zone of ['Pacific/Auckland', 'America/Los_Angeles']) {
        process.env.TZ = zone
        expect(dublin('2027-07-15T19:00:00+01:00')).toBe('Thursday 15 July 2027, 19:00 Irish Standard Time')
      }
    } finally {
      if (before === undefined) delete process.env.TZ
      else process.env.TZ = before
    }
  })

  test('refuses a time whose offset is not the zone’s on that day', () => {
    expect(timeProblem('2027-07-15T19:00:00+00:00', 'Europe/Dublin')).toContain('is +01:00 then')
    expect(timeProblem('2027-01-15T19:00:00+01:00', 'Europe/Dublin')).toContain('is +00:00 then')
    expect(timeProblem('2027-07-15T19:00:00+01:00', 'Europe/Dublin')).toBeUndefined()
    expect(timeProblem('2027-07-15T18:00:00Z', 'Europe/Dublin')).toBeUndefined()
    expect(timeProblem('2027-07-15T19:00:00', 'Europe/Dublin')).toContain('offset')
    expect(timeProblem('2027-07-15T19:00:00+01:00', 'Europe/Nowhere')).toContain('not a time zone')
  })
})

describe('which workshops show', () => {
  const now = at('2027-03-10T12:00:00Z')

  test('a past one goes by itself, when it ends', () => {
    const w = testWorkshop({ startsAt: '2027-03-10T11:30:00+00:00', minutes: 60 })
    expect(isListed(w, now)).toBe(true)
    expect(isListed(w, at('2027-03-10T12:30:00Z'))).toBe(false)
  })

  test('a cancelled one stays 7 days', () => {
    const w = testWorkshop({ status: 'cancelled', cancelledOn: '2027-03-04', startsAt: '2027-03-05T19:00:00+00:00' })
    expect(isListed(w, at('2027-03-10T23:59:00Z'))).toBe(true)
    expect(isListed(w, at('2027-03-11T00:00:00Z'))).toBe(false)
    expect(stampFor(w, now)).toBe('cancelled')
  })

  test('New for 14 days, and only one stamp', () => {
    expect(stampFor(testWorkshop({ addedOn: '2027-02-25' }), now)).toBe('new')
    expect(stampFor(testWorkshop({ addedOn: '2027-02-24' }), now)).toBeUndefined()
    expect(stampFor(testWorkshop({ addedOn: '2027-03-11' }), now)).toBeUndefined()
    expect(stampFor(testWorkshop({ addedOn: '2027-03-09', placesLeft: 0 }), now)).toBe('full')
    expect(stampFor(testWorkshop({ addedOn: '2027-03-09', status: 'full' }), now)).toBe('full')
  })

  test('a full one offers a waiting list only if there is one, and never booking words it lacks', () => {
    expect(toCard(testWorkshop({ status: 'full', placesLeft: 0 })).places).toBe('Full, 12 places')
    expect(toCard(testWorkshop()).waiting).toBeNull()
    expect(toCard(testWorkshop({ bookingUrl: '' })).booking).toBeNull()
    expect(toCard(testWorkshop()).booking).toEqual({ href: 'https://booking.example.invalid/a', label: 'Book on Test Booking Site' })
  })

  test('cards come earliest first, and a filter moves matches to the front', () => {
    const cards = toCards(demoWorkshops('2027-03-10'))
    expect(cards.map((c) => c.slug)).toEqual(['test-workshop-past', 'test-workshop-a', 'test-workshop-b', 'test-workshop-c', 'test-workshop-d'])
    expect(orderFor(cards, 'stress').map((c) => c.slug)).toEqual(['test-workshop-b', 'test-workshop-d', 'test-workshop-past', 'test-workshop-a', 'test-workshop-c'])
  })

  test('the URL holds only a known topic and the open card', () => {
    expect(readUrl('?topic=sleep&open=test-workshop-a')).toEqual({ topic: 'sleep', open: 'test-workshop-a' })
    expect(readUrl('?topic=<script>')).toEqual({ topic: null, open: null })
    expect(writeUrl('/workshops', { topic: 'sleep', open: null })).toBe('/workshops?topic=sleep')
    expect(writeUrl('/workshops', { topic: null, open: 'a-b' })).toBe('/workshops?open=a-b')
  })

  test('a mistake in the file is named, and stops the build', () => {
    const bad = testWorkshop({ slug: 'Bad Slug', topic: 'x', placesLeft: 20, bookingUrl: 'http://x', title: '' })
    expect(listingProblems([bad]).join('\n')).toMatch(/slug[\s\S]*title[\s\S]*topic[\s\S]*places[\s\S]*https/)
    expect(listingProblems([testWorkshop(), testWorkshop()]).join()).toContain('twice')
    expect(listingProblems([testWorkshop({ status: 'cancelled' })]).join()).toContain('cancelledOn')
    expect(() => toCards([bad])).toThrow('content/workshops.json')
  })
})
