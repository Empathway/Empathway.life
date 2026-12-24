/**
 * The one address on this site that takes anything from a visitor (DESIGN.md
 * 18.2: one server function). A route handler rather than a server action,
 * because DESIGN.md 18.5 fixes the address, the JSON shape and the status codes,
 * and a server action can set none of them.
 */
import { features } from '@/lib/site-mode'
import { createWaitlistHandler } from '@/lib/waitlist/handler'
import { createLimiter } from '@/lib/waitlist/limit'
import { supabaseStore } from '@/lib/waitlist/supabase'

/** Room for a database that is slow to wake (DESIGN.md 12.5). */
export const maxDuration = 60

const limiter = createLimiter()

export function POST(request: Request) {
  // Read here, on the server only. Neither value ever reaches a browser.
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const store = features.waitlist && url && key ? supabaseStore(url, key) : null
  return createWaitlistHandler({ store, limiter })(request)
}
