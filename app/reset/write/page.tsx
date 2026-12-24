import { EmptyTool } from '@/components/reset/EmptyTool'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'

export const metadata = pageMetadata('/reset/write')

export default function Page() {
  return <EmptyTool tool="write" trial={features.devPages} />
}
