/**
 * Titles and descriptions (DESIGN.md 14.3 and 19.2). Where DESIGN.md gives no
 * description, it is a sentence already on the page or, for Ground and Timer, on
 * their card on /reset. Server only: keep these out of content/copy.ts, which
 * client code imports.
 */
import type { Metadata } from 'next'
import { approvals } from '@/content/approvals'
import { pages, shared, type PageCopy, type PagePath } from '@/content/copy'
import { NEEDS_APPROVAL, notReady, plainText, published, type PolicyId } from '@/content/policies'
import tools from '@/content/reset/tools.json'
import { site } from '@/content/site'
import { unapproved } from '@/lib/release/checks'
import { features, siteMode } from '@/lib/site-mode'
import { siteUrl } from '@/lib/site-url'

const card = (id: string) => tools.find((tool) => tool.id === id)!.sentence

/** The first sentence of the first paragraph a visitor sees. */
export function firstSentence(text: string): string {
  const paragraph = plainText(text)
    .split('\n')
    .find((line) => line.trim() && !/^(#|-|\||Last updated)/.test(line) && !line.includes('['))
  return paragraph?.match(/^.*?[.?!](?=\s|$)/)?.[0].trim() ?? notReady
}

const signed = (id: string) => unapproved(approvals.filter((entry) => entry.id === id)).length === 0

function policy(id: PolicyId): string {
  const text = published(id, {
    site,
    preview: siteMode === 'preview',
    approved: (NEEDS_APPROVAL as string[]).includes(id) ? signed(id) : true,
    reviewed: false,
    chat: features.chat,
  })
  return text === null ? notReady : firstSentence(text)
}

const described: Partial<Record<PagePath, () => string>> = {
  '/reset/breathe': () => "Follow the circle. In through your nose if that's comfortable, out through your mouth.",
  '/reset/ground': () => card('ground'),
  '/reset/timer': () => card('timer'),
  '/reset/body-scan': () => 'Sit or lie however you like. You can keep your eyes open.',
  '/reset/write': () => 'Write whatever you like. Nobody else can see this.',
  '/about': () => policy('about'),
  '/privacy': () => policy('privacy'),
  '/terms': () => policy('terms'),
  '/accessibility': () => policy('accessibility'),
  '/404': () => pages['/404'].h1,
  '/500': () => pages['/500'].h1,
}

export const SHARE_PICTURE = { url: '/share.jpg', width: 1200, height: 630, alt: 'Empathway' }

/**
 * A message preview of Help or Talk must not give the visitor away (DESIGN.md
 * 19.2): their cards say only the name.
 */
const DISCREET: readonly string[] = ['/help', '/chat']

export function sharedMetadata(
  path: string,
  title: string,
  description: string,
  url: string | null = siteUrl(),
): Metadata {
  const name = shared.header.wordmark
  const address = url && path !== '/404' && path !== '/500' ? `${url}${path === '/' ? '' : path}` : null
  const card = DISCREET.includes(path) ? { title: name, description: name } : { title, description }
  const picture = url ? [{ ...SHARE_PICTURE, url: `${url}${SHARE_PICTURE.url}` }] : undefined
  return {
    title,
    description,
    ...(address && { alternates: { canonical: address } }),
    openGraph: {
      ...card,
      siteName: name,
      type: 'website',
      locale: 'en_IE',
      ...(address && { url: address }),
      ...(picture && { images: picture }),
    },
    twitter: { card: picture ? 'summary_large_image' : 'summary', ...card, ...(picture && { images: picture }) },
  }
}

export function pageMetadata(path: PagePath): Metadata {
  const { title, description }: PageCopy = pages[path]
  return sharedMetadata(path, title, description ?? described[path]!())
}
