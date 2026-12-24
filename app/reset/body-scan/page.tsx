import { EmptyTool } from '@/components/reset/EmptyTool'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'

export const metadata = pageMetadata('/reset/body-scan')

export default function Page() {
  return <EmptyTool tool="body-scan" trial={features.devPages} />
}
