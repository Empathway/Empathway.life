import { PolicyPage } from '@/components/policies/PolicyPage'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/terms')

export default function Page() {
  return <PolicyPage id="terms" />
}
