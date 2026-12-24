import { Button } from '@/components/ui/Button'
import { isFull, isPast, stampFor } from '@/lib/workshops/board'
import type { Card } from '@/lib/workshops/card'
import { words } from './words'

/** Date, length, place, cost and places: shown on every card and page. */
export function When({ card }: { card: Card }) {
  return (
    <>
      <p className="workshops-when">
        <time dateTime={card.startsAt}>{card.when}</time>
      </p>
      <p>{[card.length, card.place, card.cost, card.places].join(' · ')}</p>
    </>
  )
}

/** The stamp is a picture of a word that is also written out, for screen readers and at any size. */
export function Stamp({ card, now }: { card: Card; now: number }) {
  const stamp = stampFor(card, now)
  if (!stamp) return null
  return (
    <p className={`workshops-stamp workshops-stamp-${stamp}`}>
      <span>{words.stamps[stamp]}</span>
    </p>
  )
}

export function Notes({ card, now }: { card: Card; now: number }) {
  if (card.status === 'cancelled') return <p className="workshops-note">{words.cancelledNote}</p>
  if (isPast(card, now)) return <p className="workshops-note">{words.pastNote}</p>
  return null
}

export function Details({ card }: { card: Card }) {
  return (
    <>
      <p>{card.details}</p>
      <dl className="workshops-facts">
        {card.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.text}</dd>
          </div>
        ))}
      </dl>
      {card.leaveAnyTime && <p>{words.leaveAnyTime}</p>}
    </>
  )
}

/** Booking is on an outside site, named on the button. Never for a full, cancelled or past one. */
export function Booking({ card, now }: { card: Card; now: number }) {
  if (card.status === 'cancelled' || isPast(card, now)) return null
  if (isFull(card)) {
    return card.waiting ? (
      <a className="btn btn-secondary" href={card.waiting} rel="noreferrer">
        {words.waitingList}
      </a>
    ) : null
  }
  return card.booking ? (
    <a className="btn btn-primary" href={card.booking.href} rel="noreferrer">
      {card.booking.label}
    </a>
  ) : null
}

/** CONTENT.md 5: every workshop page ends with this. */
export function NotTherapy() {
  return (
    <p className="workshops-footer">
      {words.footer.text}{' '}
      <a href="/help">{words.footer.action}</a>.
    </p>
  )
}

export function EmptyAction() {
  return (
    <Button kind="secondary" href="/reset">
      {words.none.action}
    </Button>
  )
}
