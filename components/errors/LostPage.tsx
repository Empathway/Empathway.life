import { Paper } from '@/components/paper/Paper'
import { pages } from '@/content/copy'
import '@/styles/errors.css'
import { ErrorLinks } from './ErrorLinks'

/** One torn sheet, straight (PAGE-LAYOUTS.md 8). */
export function LostPage() {
  return (
    <main id="main" className="page error-page" data-quiet="">
      <Paper id="lost-page" torn="bottom">
        <h1>{pages['/404'].h1}</h1>
        <ErrorLinks />
      </Paper>
    </main>
  )
}
