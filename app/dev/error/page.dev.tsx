import type { Metadata } from 'next'
import { Thrower } from './Thrower'

export const metadata: Metadata = { title: 'Error test · Empathway' }

/** Preview builds only: a button that breaks the page, to see app/error.tsx. */
export default function Page() {
  return (
    <main id="main" className="page">
      <h1>Error test</h1>
      <Thrower />
    </main>
  )
}
