import type { Metadata, Viewport } from 'next'
import { preload } from 'react-dom'
import { ShareErrorPage } from '@/components/errors/ShareErrorPage'
import { Footer } from '@/components/shell/Footer'
import { Header } from '@/components/shell/Header'
import { SkipLink } from '@/components/shell/SkipLink'
import { FocusGlide } from '@/components/ui/FocusGlide'
import { shared } from '@/content/copy'
import { registerScript } from '@/lib/offline/register'
import { shellScript } from '@/lib/shell-script'
import { features } from '@/lib/site-mode'
import { siteUrl } from '@/lib/site-url'
import { jsonLd, siteData } from '@/lib/structured-data'
import '@/styles/globals.css'

export const metadata: Metadata = {
  // DESIGN.md 9.3. Made from the mark by scripts/make-pictures.ts.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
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

  const url = siteUrl()

  return (
    // The shell script sets data-motion on <html> before React starts.
    <html lang="en-IE" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: shellScript }} />
        {/* The development server's files change under the worker, so it is for builds only. */}
        {process.env.NODE_ENV === 'production' && <script dangerouslySetInnerHTML={{ __html: registerScript }} />}
        {url && !features.noindex && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteData(url)) }} />
        )}
      </head>
      <body>
        <ShareErrorPage />
        <SkipLink />
        {features.previewBanner && <p className="preview-banner">{shared.previewBanner}</p>}
        <Header />
        {children}
        <Footer />
        <FocusGlide />
      </body>
    </html>
  )
}
