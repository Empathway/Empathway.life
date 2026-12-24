import { pageMetadata } from '@/lib/page-metadata'
import { BreatheTool } from './BreatheTool'

export const metadata = pageMetadata('/reset/breathe')

export default function Page() {
  return <BreatheTool />
}
