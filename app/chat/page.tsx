import type { Metadata, Viewport } from 'next'
import { NotReady } from '@/components/chat/NotReady'
import { safetyData, safetyListsReady } from '@/content/chat/safety'
import { pages } from '@/content/copy'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'
import '@/styles/chat.css'

// While chat is off, no text may promise it, the description included.
export const metadata: Metadata = features.chat ? pageMetadata('/chat') : { title: pages['/chat'].title }

// Android shrinks the page for its keyboard, so the box stays above it.
export const viewport: Viewport = { interactiveWidget: 'resizes-content' }

export default async function Page() {
  // Asked of the variable itself, so that a build with chat off leaves the
  // unapproved replies out of the website's files altogether.
  if (process.env.NEXT_PUBLIC_FEATURE_CHAT === 'on') {
    const { ChatPage } = await import('@/components/chat/ChatPage')
    return <ChatPage lists={safetyData} listsReady={safetyListsReady} />
  }
  return <NotReady />
}
