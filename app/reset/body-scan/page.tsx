import { pageMetadata } from '@/lib/page-metadata'
import { BodyScanTool } from './BodyScanTool'

export const metadata = pageMetadata('/reset/body-scan')

export default function Page() {
  return <BodyScanTool />
}
