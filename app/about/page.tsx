import { PageStub } from '@/components/ui/PageStub'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/about')

export default function Page() {
  return <PageStub path="/about" />
}
