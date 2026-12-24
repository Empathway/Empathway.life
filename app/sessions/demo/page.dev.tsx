import { SessionsMain } from '@/components/sessions/SessionsMain'

/**
 * Preview only: the form as it is when the waitlist is on. Without a database the
 * server refuses, so nothing typed here is ever shown as saved.
 */
export const metadata = { title: 'Waitlist demo (preview only)' }

export default function Page() {
  return <SessionsMain open />
}
