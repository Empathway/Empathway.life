import { SessionsMain } from '@/components/sessions/SessionsMain'
import { pages } from '@/content/copy'
import words from '@/content/sessions.json'
import { pageMetadata, sharedMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'

// While the waitlist is off the description must not invite anyone to leave an email.
export const metadata = features.waitlist
  ? pageMetadata('/sessions')
  : sharedMetadata('/sessions', pages['/sessions'].title, words.closed)

export default function Page() {
  return <SessionsMain open={features.waitlist} />
}
