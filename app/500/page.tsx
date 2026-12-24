import { ServerError } from '@/components/errors/ServerError'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/500')

export default function Page() {
  return <ServerError />
}
