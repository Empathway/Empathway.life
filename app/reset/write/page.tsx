import { pageMetadata } from '@/lib/page-metadata'
import { WriteTool } from './WriteTool'

export const metadata = pageMetadata('/reset/write')

export default function Page() {
  return <WriteTool />
}
