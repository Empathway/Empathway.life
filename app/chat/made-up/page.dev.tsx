import type { Metadata } from 'next'
import { ChatPage } from '@/components/chat/ChatPage'
import { lists } from '@/tests/safety/fixtures'
import '@/styles/chat.css'

export const metadata: Metadata = { title: 'Chat with made-up words · Empathway' }

/**
 * Preview builds only: chat as it will be once the lists are approved (the card
 * shows only on a match), with made-up words such as test-level-2. The real /chat
 * in preview always shows the card, so this is the only way to try the rest.
 */
export default function Page() {
  return <ChatPage lists={lists} listsReady />
}
