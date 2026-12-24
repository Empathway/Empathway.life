import { CrisisNote } from './CrisisNote'
import type { CardWording } from '@/lib/chat/safety'

/**
 * The crisis card of DESIGN.md 4.6, to sit directly above the message box.
 * Render it all the time and pass `card={crisisCard(state)}`: the alert region
 * must already be on the page for screen readers to announce what appears in it.
 * It has no close button, moves no focus and keeps nothing.
 */
export function CrisisCard({
  card,
  softerSentence,
}: {
  card: { wording: CardWording; compact: boolean } | null
  softerSentence?: string | null
}) {
  return (
    <div className="crisis-card-region">
      <div role="alert">
        {card && !card.compact && <CrisisNote size="card" wording={card.wording} softerSentence={softerSentence} />}
      </div>
      {/* Outside the alert, so that shrinking does not interrupt again. */}
      {card?.compact && <CrisisNote size="line" />}
    </div>
  )
}
