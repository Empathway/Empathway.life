import { WorkshopsMain } from '@/components/workshops/WorkshopsMain'
import { workshops } from '@/content/workshops'
import { pageMetadata } from '@/lib/page-metadata'
import { toCards } from '@/lib/workshops/card'
import type { Listing } from '@/lib/workshops/types'

export const metadata = pageMetadata('/workshops')

export default function Page() {
  return <WorkshopsMain cards={toCards(workshops as Listing[])} />
}
