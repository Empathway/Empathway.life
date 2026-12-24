import { LostPage } from '@/components/errors/LostPage'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('/404')

export default function NotFound() {
  return <LostPage />
}
