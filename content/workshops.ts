import data from './workshops.json'

/** DESIGN.md 18.6. The published file starts empty. Never add a made-up workshop. */
export type Workshop = {
  slug: string
  title: string
  summary: string
  details: string
  topic: string
  startsAt: string
  minutes: number
  timeZone: string
  where: string
  cost: string
  places: number
  placesLeft: number
  status: 'open' | 'full' | 'cancelled'
  host: string
  cameraRequired: boolean
  access: string
  bookingUrl: string
  addedOn: string
}

export const workshops = data as Workshop[]
