'use client'

import { Paper } from '@/components/paper/Paper'
import type { Card } from '@/lib/workshops/card'
import { Booking, Details, Notes, Stamp, When } from './Parts'
import { useNow } from './useNow'

/** The plain page for one workshop, for sharing and search. Works without JavaScript. */
export function OneWorkshop({ card, builtAt }: { card: Card; builtAt: number }) {
  const now = useNow(builtAt)
  return (
    <Paper className="workshops-sheet">
      <Notes card={card} now={now} />
      <When card={card} />
      <p className="workshops-summary">{card.summary}</p>
      <Details card={card} />
      <div className="workshops-foot">
        <Booking card={card} now={now} />
        <Stamp card={card} now={now} />
      </div>
    </Paper>
  )
}
