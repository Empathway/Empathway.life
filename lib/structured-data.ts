/**
 * DESIGN.md 19.2: Organization and WebSite, and Event for real workshops only.
 * No medical claims and no ratings. Nothing is written while the address is unknown.
 */
import { shared } from '../content/copy.ts'
import words from '../content/workshops-words.json' with { type: 'json' }
import type { Card } from './workshops/card.ts'

export function siteData(url: string) {
  const name = shared.header.wordmark
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name, url, logo: `${url}/icons/icon-512.png` },
      { '@type': 'WebSite', name, url },
    ],
  }
}

export function eventData(card: Card, url: string) {
  const online = card.place === words.online
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: card.title,
    description: card.summary,
    startDate: card.startsAt,
    eventStatus: `https://schema.org/Event${card.status === 'cancelled' ? 'Cancelled' : 'Scheduled'}`,
    eventAttendanceMode: `https://schema.org/${online ? 'Online' : 'Offline'}EventAttendanceMode`,
    location: online
      ? { '@type': 'VirtualLocation', url: `${url}/workshops/${card.slug}` }
      : { '@type': 'Place', name: card.place, address: card.place },
    organizer: { '@type': 'Organization', name: shared.header.wordmark, url },
  }
}

/** As text for a <script type="application/ld+json">, which the browser never runs. */
export const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c')
