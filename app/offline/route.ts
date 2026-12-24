import { offlineHtml } from '@/components/errors/offlineHtml'
import { features } from '@/lib/site-mode'

export const dynamic = 'force-static'

/**
 * GET /offline: one HTML answer with its style inside, no script, font or
 * picture, so step 16's service worker has a single thing to cache.
 */
export function GET() {
  return new Response(offlineHtml(features.previewBanner), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
