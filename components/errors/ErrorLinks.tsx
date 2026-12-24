import { shared } from '@/content/copy'
import { errorWords } from '@/content/errors'

/** Home, Reset and Get help now (DESIGN.md 12.6). Plain links: a full load is safest after a failure. */
export function ErrorLinks() {
  return (
    <p className="error-links">
      <a className="btn btn-primary" href="/">
        {errorWords.home}
      </a>
      <a href="/reset">{errorWords.breathe}</a>
      <a href="/help">{shared.header.helpNow}</a>
    </p>
  )
}
