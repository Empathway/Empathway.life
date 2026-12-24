import { PolicyPage } from '@/components/policies/PolicyPage'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/accessibility')

export default function Page() {
  return <PolicyPage id="accessibility" />
}
