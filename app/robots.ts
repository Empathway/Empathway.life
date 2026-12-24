import type { MetadataRoute } from 'next'
import { features } from '@/lib/site-mode'
import { siteUrl } from '@/lib/site-url'

/**
 * Preview pages may be fetched: that is how a search engine sees their
 * `noindex`, which is on every one of them.
 */
export default function robots(): MetadataRoute.Robots {
  const url = siteUrl()
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    ...(url && !features.noindex && { sitemap: `${url}/sitemap.xml` }),
  }
}
