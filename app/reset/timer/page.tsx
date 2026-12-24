import { pageMetadata } from '@/lib/page-metadata'
import { TimerTool } from './TimerTool'

export const metadata = pageMetadata('/reset/timer')

export default function Page() {
  return <TimerTool />
}
