import { SessionsMain } from '@/components/sessions/SessionsMain'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'

// While the waitlist is off the description must not invite anyone to leave an email.
export const metadata = { ...pageMetadata('/sessions'), ...(features.waitlist ? {} : { description: undefined }) }

export default function Page() {
  return <SessionsMain open={features.waitlist} />
}
