import { PolicyPage } from '@/components/policies/PolicyPage'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/privacy')

export default function Page() {
  return <PolicyPage id="privacy" />
}
