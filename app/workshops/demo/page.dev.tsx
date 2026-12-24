import type { Metadata } from 'next'
import { EmptyCork } from '@/components/workshops/Board'
import { ErrorCork, LoadingCork } from '@/components/workshops/States'
import { WorkshopsMain } from '@/components/workshops/WorkshopsMain'
import { toCards } from '@/lib/workshops/card'
import { demoWorkshops } from '@/tests/fixtures/workshops'

/** Preview only: every state of DESIGN.md 12.4, with made-up workshops. */
export const metadata: Metadata = { title: 'Workshops demo (made-up data)' }

export default function Page() {
  return (
    <WorkshopsMain cards={toCards(demoWorkshops(new Date().toISOString().slice(0, 10)))} base="/workshops/demo">
      <section data-state="empty">
        <h2>Demo: none yet</h2>
        <EmptyCork />
      </section>
      <section data-state="loading">
        <h2>Demo: loading</h2>
        <LoadingCork />
      </section>
      <section data-state="error">
        <h2>Demo: error</h2>
        <ErrorCork />
      </section>
    </WorkshopsMain>
  )
}
