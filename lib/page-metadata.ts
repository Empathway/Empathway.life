import type { Metadata } from 'next'
import { pages, type PageCopy, type PagePath } from '@/content/copy'

export function pageMetadata(path: PagePath): Metadata {
  const { title, description }: PageCopy = pages[path]
  return { title, description }
}
