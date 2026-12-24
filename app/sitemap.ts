import type { MetadataRoute } from 'next'
import { approvals } from '@/content/approvals'
import { NEEDS_APPROVAL, published, type PolicyId } from '@/content/policies'
import { site } from '@/content/site'
import { workshops } from '@/content/workshops'
import { publicPaths } from '@/lib/public-paths'
import { unapproved } from '@/lib/release/checks'
import { features } from '@/lib/site-mode'
import { siteUrl } from '@/lib/site-url'
import { toCards } from '@/lib/workshops/card'
import type { Listing } from '@/lib/workshops/types'

const ready = (id: PolicyId) =>
  published(id, {
    site,
    preview: false,
    approved: !NEEDS_APPROVAL.includes(id) || unapproved(approvals.filter((entry) => entry.id === id)).length === 0,
    reviewed: false,
    chat: features.chat,
  }) !== null

/** Empty until content/site.json has a domain: a sitemap needs whole addresses. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl()
  if (!url) return []
  return publicPaths({
    noindex: features.noindex,
    chat: features.chat,
    ready: { privacy: ready('privacy'), terms: ready('terms'), accessibility: ready('accessibility') },
    workshopSlugs: toCards(workshops as Listing[]).map((card) => card.slug),
  }).map((path) => ({ url: `${url}${path === '/' ? '' : path}` }))
}
