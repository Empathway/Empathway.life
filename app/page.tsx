import { PageStub } from '@/components/ui/PageStub'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/')

export default function Page() {
  return <PageStub path="/" />
}
