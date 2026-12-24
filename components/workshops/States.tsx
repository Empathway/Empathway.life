'use client'

import { PushPin } from '@/components/paper/Details'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDelayedFlag } from '@/components/ui/useDelayedFlag'
import { words } from './words'

/** Pencil outlines of cards, only after 200 ms. */
export function LoadingCork() {
  const shown = useDelayedFlag(true)
  return (
    <div className="workshops-cork">
      <div className="workshops-cards" aria-busy="true">
        {shown && [0, 1, 2].map((i) => <Skeleton key={i} className="workshops-ghost" label={i === 0 ? words.loading : ''} />)}
      </div>
    </div>
  )
}

export function ErrorCork({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="workshops-cork">
      <div className="index-card workshops-lone" role="alert">
        <PushPin />
        <p>{words.error.text}</p>
        <Button kind="secondary" onClick={onRetry}>
          {words.error.action}
        </Button>
      </div>
    </div>
  )
}
