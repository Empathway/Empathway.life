import { PageStub } from '@/components/ui/PageStub'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/404')

export default function NotFound() {
  return <PageStub path="/404" />
}
