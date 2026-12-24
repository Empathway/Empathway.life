import { preload } from 'react-dom'
import { shared } from '@/content/copy'
import type { SafetyData } from '@/lib/chat/safety'
import { ChatRoom } from './ChatRoom'

export function ChatPage({ lists, listsReady }: { lists: SafetyData; listsReady: boolean }) {
  // Loaded with the page, so that nothing is asked of the server while chatting.
  preload('/fonts/atkinson-hyperlegible-next-latin-600-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  return (
    <main id="main" className="chat-page" data-quiet>
      <ChatRoom lists={lists} listsReady={listsReady} />
      <noscript>
        <style>{'.chat-needs-js{display:none}'}</style>
        <p className="chat-noscript">
          <a href="/reset">{shared.names.reset}</a> <a href="/help">{shared.header.helpNow}</a>
        </p>
      </noscript>
    </main>
  )
}
