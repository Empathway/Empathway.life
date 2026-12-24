'use client'

import { ErrorCork } from '@/components/workshops/States'
import { pages } from '@/content/copy'
import '@/components/workshops/workshops.css'

/** The error is not read or logged. */
export default function WorkshopsError({ retry }: { retry: () => void }) {
  return (
    <main id="main" className="workshops">
      <h1>{pages['/workshops'].h1}</h1>
      <ErrorCork onRetry={retry} />
    </main>
  )
}
