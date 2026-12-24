'use client'

import { ServerError } from '@/components/errors/ServerError'
import { pages } from '@/content/copy'

/** The error is not read, shown or logged by us: it may hold what the visitor was doing. */
export default function ErrorPage() {
  return (
    <>
      <title>{pages['/500'].title}</title>
      <ServerError />
    </>
  )
}
