import { Paper } from '@/components/paper/Paper'
import { pages } from '@/content/copy'
import '@/styles/errors.css'
import { ErrorLinks } from './ErrorLinks'
import { Numbers } from './Numbers'

/** The lost page's layout, with the numbers written out (DESIGN.md 12.6). Takes no error, so it cannot show or log one. */
export function ServerError() {
  return (
    <main id="main" className="page error-page" data-quiet="">
      <Paper id="server-error" torn="bottom">
        <h1>{pages['/500'].h1}</h1>
        <ErrorLinks />
      </Paper>
      <Numbers />
    </main>
  )
}
