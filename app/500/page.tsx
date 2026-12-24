import { PageStub } from '@/components/ui/PageStub'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/500')

export default function Page() {
  return <PageStub path="/500" />
}
