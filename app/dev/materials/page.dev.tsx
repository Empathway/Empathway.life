import type { Metadata } from 'next'
import { FocusGlide } from '@/components/ui/FocusGlide'
import { Controls } from './Controls'
import { Materials } from './Materials'
import './materials-page.css'

export const metadata: Metadata = { title: 'Materials · Empathway' }

/** Preview builds only: every paper piece and every control, in every state. */
export default function Page() {
  return (
    <main id="main" className="materials">
      <h1>Materials and controls</h1>
      <p>An internal page. Preview builds only. Nothing typed here is sent or kept.</p>
      <FocusGlide />
      <Materials />
      <Controls />
    </main>
  )
}
