import type { MetadataRoute } from 'next'
import { pages, shared } from '@/content/copy'

/** Names the app icons of DESIGN.md 9.3. It opens in the browser: nothing asks to be installed. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: shared.header.wordmark,
    short_name: shared.header.wordmark,
    description: pages['/'].description,
    start_url: '/',
    display: 'browser',
    background_color: '#141216',
    theme_color: '#141216',
    icons: [192, 512].map((size) => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })),
  }
}
