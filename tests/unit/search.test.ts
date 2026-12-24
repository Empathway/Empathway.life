import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { pages, type PagePath } from '../../content/copy'
import { site } from '../../content/site'
import { pageMetadata, sharedMetadata } from '../../lib/page-metadata'
import { publicPaths } from '../../lib/public-paths'
import { siteUrl } from '../../lib/site-url'
import { eventData, jsonLd, siteData } from '../../lib/structured-data'
import { toCards } from '../../lib/workshops/card'
import { testWorkshop } from '../fixtures/workshops'

const root = join(import.meta.dirname, '../..')
const paths = Object.keys(pages) as PagePath[]

describe('titles and descriptions', () => {
  it('every page has a title and a description, with no brackets', () => {
    for (const path of paths) {
      const data = pageMetadata(path)
      expect(data.title, path).toBe(pages[path].title)
      expect(data.description, path).toBeTruthy()
      expect(data.description, path).not.toMatch(/[[\]]/)
    }
  })

  it('a message preview of Help or Talk says only the name', () => {
    for (const path of ['/help', '/chat'] as const) {
      const data = pageMetadata(path)
      for (const card of [data.openGraph!, data.twitter!]) {
        expect(card.title).toBe('Empathway')
        expect(card.description).toBe('Empathway')
      }
    }
    expect(pageMetadata('/reset').openGraph!.title).toBe(pages['/reset'].title)
  })
})

describe('the site’s address', () => {
  it('is not made up while content/site.json has none', () => {
    expect(site.domain).toBeNull()
    expect(siteUrl()).toBeNull()
    const data = pageMetadata('/')
    expect(data.alternates).toBeUndefined()
    expect(data.openGraph).not.toHaveProperty('images')
    expect(JSON.stringify(data)).not.toMatch(/https?:|localhost/)
  })

  it('once given, fills the canonical link and the sharing picture', () => {
    expect(siteUrl(' https://Example.ie/ ')).toBe('https://example.ie')
    expect(() => siteUrl('not a domain')).toThrow()
    const data = sharedMetadata('/reset', 'T', 'D', 'https://example.ie')
    expect(data.alternates).toEqual({ canonical: 'https://example.ie/reset' })
    expect(data.openGraph).toMatchObject({ url: 'https://example.ie/reset', images: [{ url: 'https://example.ie/share.jpg' }] })
    expect(sharedMetadata('/', 'T', 'D', 'https://example.ie').alternates).toEqual({ canonical: 'https://example.ie' })
    expect(sharedMetadata('/404', 'T', 'D', 'https://example.ie').alternates).toBeUndefined()
  })
})

describe('the sitemap', () => {
  const open = { noindex: false, chat: false, ready: { privacy: false, terms: false, accessibility: false }, workshopSlugs: [] }

  it('lists only pages that are open in public', () => {
    const list = publicPaths(open)
    expect(list).toContain('/help')
    for (const path of ['/chat', '/offline', '/500', '/404', '/privacy', '/terms', '/accessibility']) expect(list).not.toContain(path)
    expect(list.filter((path) => path.startsWith('/api') || path.startsWith('/dev') || path.includes('demo'))).toEqual([])
    expect(publicPaths({ ...open, chat: true, ready: { ...open.ready, terms: true }, workshopSlugs: ['a'] })).toEqual(
      expect.arrayContaining(['/chat', '/terms', '/workshops/a']),
    )
  })

  it('is empty for a preview', () => {
    expect(publicPaths({ ...open, noindex: true })).toEqual([])
  })
})

describe('structured data', () => {
  it('names the organisation, the site and a real workshop, with no ratings or medical claims', () => {
    const card = toCards([testWorkshop()])[0]!
    const text = jsonLd([siteData('https://example.ie'), eventData(card, 'https://example.ie')])
    expect(text).toContain('"Organization"')
    expect(text).toContain('"WebSite"')
    expect(text).toContain(card.startsAt)
    expect(text).not.toMatch(/rating|review|Medical/i)
    expect(jsonLd({ name: '</script>' })).not.toContain('<')
  })
})

describe('pictures', () => {
  it('every icon and the sharing picture exist, are credited and are under 120 KB', () => {
    const credits = JSON.parse(readFileSync(join(root, 'content/image-credits.json'), 'utf8')) as { file: string }[]
    for (const file of ['favicon.ico', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'share.jpg']) {
      expect(statSync(join(root, 'public', file)).size, file).toBeLessThan(120_000)
      expect(credits.map((credit) => credit.file)).toContain(file)
    }
  })
})
