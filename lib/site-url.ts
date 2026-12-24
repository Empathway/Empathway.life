/**
 * The site's address, from content/site.json's `domain`. It is not known yet, so
 * this is null and nothing that needs an absolute address is written: no
 * canonical link, sharing picture address, sitemap entry or structured data.
 * The release check fails while the value is missing. Never make one up.
 */
import { site } from '@/content/site'

export function siteUrl(domain: string | null = site.domain): string | null {
  const host = domain?.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
  if (!host) return null
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(host)) throw new Error(`content/site.json: "domain" is not a domain name: ${domain}`)
  return `https://${host.toLowerCase()}`
}
