import { EmptyTool } from '@/components/reset/EmptyTool'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'

export const metadata = pageMetadata('/reset/ground')

export default function Page() {
  return <EmptyTool tool="ground" trial={features.devPages} />
}
