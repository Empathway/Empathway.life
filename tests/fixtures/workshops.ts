/**
 * Made-up workshops, for tests and the preview-only demo page. None of this is
 * real. Never copy any of it into content/workshops.json.
 */
import type { Listing } from '../../lib/workshops/types.ts'

const base: Listing = {
  slug: 'test-workshop-a',
  title: 'Test workshop A',
  summary: 'A made-up workshop for testing. It does not exist.',
  details: 'This is test text. No group meets, and nothing can be booked.',
  topic: 'sleep',
  startsAt: '2090-02-01T19:00:00+00:00',
  minutes: 60,
  timeZone: 'Europe/Dublin',
  where: 'online',
  cost: 'Free',
  places: 12,
  placesLeft: 5,
  status: 'open',
  host: 'Test Host',
  hostBackground: 'A made-up person used in tests',
  expect: 'Test text about what to expect.',
  cameraRequired: false,
  talkingRequired: false,
  breaks: 'One made-up break halfway.',
  access: 'Test text about access.',
  leavingEarly: 'Test text about leaving early.',
  howToBook: 'Test text about booking.',
  howToCancel: 'Test text about cancelling.',
  bookingUrl: 'https://booking.example.invalid/a',
  bookingSite: 'Test Booking Site',
  leaveAnyTime: true,
  addedOn: '2020-01-01',
}

export const testWorkshop = (over: Partial<Listing> = {}): Listing => ({ ...base, ...over })

/** One of each state. `today` (YYYY-MM-DD) dates the new and the cancelled one. */
export const demoWorkshops = (today: string): Listing[] => [
  testWorkshop(),
  testWorkshop({ slug: 'test-workshop-b', title: 'Test workshop B', topic: 'stress', startsAt: '2090-03-02T18:30:00+00:00', minutes: 90, addedOn: today }),
  testWorkshop({
    slug: 'test-workshop-c',
    title: 'Test workshop C',
    topic: 'sleep',
    startsAt: '2090-04-03T19:00:00+01:00',
    status: 'full',
    placesLeft: 0,
    where: 'Test Room, Test Street, Nowhere',
    cost: 'Test price',
    cameraRequired: true,
    talkingRequired: true,
    waitingListUrl: 'https://booking.example.invalid/c-wait',
  }),
  testWorkshop({ slug: 'test-workshop-d', title: 'Test workshop D', topic: 'stress', startsAt: '2090-05-04T19:00:00+01:00', status: 'cancelled', cancelledOn: today }),
  testWorkshop({ slug: 'test-workshop-past', title: 'Test workshop from the past', startsAt: '2020-01-01T19:00:00+00:00' }),
]
