import type { Metadata, Viewport } from 'next'
import { preload } from 'react-dom'
import { shared } from '@/content/copy'
import { features } from '@/lib/site-mode'
import '@/styles/globals.css'

export const metadata: Metadata = {
  // No icon files yet: an empty one stops the browser asking for /favicon.ico.
  icons: { icon: 'data:,' },
  robots: features.noindex ? { index: false, follow: false } : undefined,
}

export const viewport: Viewport = {
  themeColor: '#141216',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Only the heading and body faces are preloaded (DESIGN.md 6.1).
  for (const font of ['newsreader-latin-500-normal', 'atkinson-hyperlegible-next-latin-400-normal']) {
    preload(`/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  }

  return (
    <html lang="en-IE" data-theme="dark">
      <body>
        {features.previewBanner && <p className="preview-banner">{shared.previewBanner}</p>}
        {children}
      </body>
    </html>
  )
}
