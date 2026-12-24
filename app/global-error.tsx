'use client'

import { BareFrame } from '@/components/errors/BareFrame'
import { ServerError } from '@/components/errors/ServerError'
import { pages } from '@/content/copy'
import { features } from '@/lib/site-mode'
import '@/styles/globals.css'

/** Replaces the layout when the layout itself fails, so it brings its own header. */
export default function GlobalError() {
  return (
    <html lang="en-IE" data-theme="dark">
      <body>
        <title>{pages['/500'].title}</title>
        <BareFrame preview={features.previewBanner}>
          <ServerError />
        </BareFrame>
      </body>
    </html>
  )
}
