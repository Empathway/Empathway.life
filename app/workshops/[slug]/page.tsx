import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WorkshopMain } from '@/components/workshops/WorkshopMain'
import { workshops } from '@/content/workshops'
import { sharedMetadata } from '@/lib/page-metadata'
import { siteUrl } from '@/lib/site-url'
import { eventData, jsonLd } from '@/lib/structured-data'
import { toCards } from '@/lib/workshops/card'
import type { Listing } from '@/lib/workshops/types'

/** One static page for each workshop in the file. Any other address is the lost page. */
export const dynamicParams = false

export function generateStaticParams() {
  return toCards(workshops as Listing[]).map(({ slug }) => ({ slug }))
}

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params
  return toCards(workshops as Listing[]).find((card) => card.slug === slug)
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const card = await find(params)
  return card ? sharedMetadata(`/workshops/${card.slug}`, `${card.title} · Empathway`, card.summary) : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const card = await find(params)
  if (!card) notFound()
  const url = siteUrl()
  return (
    <>
      {url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(eventData(card, url)) }} />}
      <WorkshopMain card={card} />
    </>
  )
}
