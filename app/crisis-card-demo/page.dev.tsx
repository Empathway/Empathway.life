import type { Metadata } from 'next'
import { Demo } from './Demo'

export const metadata: Metadata = { title: 'Crisis card demo · Empathway' }

/** Preview builds only: see and test the crisis card before chat exists (step 12). */
export default function Page() {
  return (
    <main id="main" className="page" data-quiet>
      <h1>Crisis card demo</h1>
      <Demo />
    </main>
  )
}
