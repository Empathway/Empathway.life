/**
 * The real database: Supabase's REST interface with plain fetch, so there is no
 * client library to add.
 *
 * NEVER RUN AGAINST A REAL PROJECT. It is written from the Supabase and PostgREST
 * documents and tested with a stand-in fetch. docs/LAUNCH-DETAILS.md has the steps to
 * prove it before the form is shown to anyone.
 */
import type { WaitlistStore } from './store.ts'

export function supabaseStore(url: string, key: string, send: typeof fetch = fetch): WaitlistStore {
  const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/waitlist?on_conflict=email`
  // New secret keys go in `apikey` only. The older service_role key is a token and goes in both.
  const bearer: Record<string, string> = key.startsWith('eyJ') ? { authorization: `Bearer ${key}` } : {}
  return {
    async add(entry, signal) {
      const response = await send(endpoint, {
        method: 'POST',
        headers: { apikey: key, ...bearer, 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({
          email: entry.email,
          name: entry.name,
          heard_from: entry.heardFrom,
          consent_version: entry.consentVersion,
          consented_at: entry.consentedAt,
          delete_after: entry.deleteAfter,
        }),
        signal,
        cache: 'no-store',
        // A redirect would send the key and the entry on to wherever it points.
        redirect: 'error',
      })
      // The reply's text is not read: an error from a database can quote the row.
      if (!response.ok) throw new Error(`database answered ${response.status}`)
    },
  }
}
