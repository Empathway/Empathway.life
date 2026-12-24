import type { ReactNode } from 'react'
import { PaperClip, PushPin } from '@/components/paper/Details'
import { Doodle } from '@/components/paper/Doodle'
import { Envelope } from '@/components/paper/Envelope'
import { LabelStrip } from '@/components/paper/LabelStrip'
import { Paper } from '@/components/paper/Paper'
import { PostageStamp } from '@/components/paper/PostageStamp'
import { Ticket } from '@/components/paper/Ticket'
import { words } from './content'

type Id = 'talk' | 'workshops' | 'sessions' | 'reset'

/**
 * The whole object is one link. Its name is its own words, title first, so what
 * a voice control user sees is what they can say (WCAG 2.5.3).
 */
function Room({ id, href, children }: { id: Id; href: string; children: ReactNode }) {
  return (
    <li className={`room-place room-place-${id}`}>
      <a className={`room room-${id}`} data-room={id} href={href}>
        {children}
      </a>
    </li>
  )
}

function Words({ text, go }: { text: string; go?: string }) {
  return (
    <>
      <p>{text}</p>
      {go && (
        <p className="room-go">
          {go} <span aria-hidden="true" className="arrow">→</span>
        </p>
      )}
    </>
  )
}

/**
 * Four different objects (DESIGN.md 12.1). The order here is the phone order
 * (PAGE-LAYOUTS.md 2); styles/home.css places them on wide screens. While chat
 * is off there is no Talk room and the other three make their own arrangement.
 */
export function Rooms({ chat, waitlist, hasWorkshops }: { chat: boolean; waitlist: boolean; hasWorkshops: boolean }) {
  const { talk, reset, workshops, sessions } = words.rooms
  const resetRoom = (
    <Room id="reset" href="/reset" key="reset">
      <Paper variant="grid" attached={<PaperClip />}>
        <span className="room-fold" aria-hidden="true" />
        <span className="room-breath" aria-hidden="true">
          <span />
        </span>
        <h3>{reset.title}</h3>
        <Words text={reset.text} go={reset.go} />
      </Paper>
    </Room>
  )
  const workshopsRoom = (
    <Room id="workshops" href="/workshops" key="workshops">
      {/* IndexCard's look without its <article>, whose label would replace the link's name. */}
      <div className="index-card">
        <PushPin />
        <h3 className="index-title">{workshops.title}</h3>
        <div className="index-body">
          <Words text={hasWorkshops ? workshops.text : workshops.textNone} go={workshops.go} />
        </div>
      </div>
    </Room>
  )
  return (
    <div className="rooms-area">
      <ul className={chat ? 'rooms rooms-four' : 'rooms rooms-three'}>
        {chat && (
          <Room id="talk" href="/chat">
            <Envelope>
              <h3>{talk.title}</h3>
              <Words text={talk.text} go={talk.go} />
            </Envelope>
          </Room>
        )}
        {/* On phones Reset is second, because it helps right away. With no Talk room it leads. */}
        {resetRoom}
        {workshopsRoom}
        <Room id="sessions" href="/sessions">
          <Ticket size="large" stub={sessions.stub}>
            <h3>{sessions.title}</h3>
            {/* No invitation to join a list that cannot take names yet. */}
            <Words text={`${sessions.text} ${waitlist ? sessions.save : sessions.closed}`} go={waitlist ? sessions.go : undefined} />
          </Ticket>
        </Room>
      </ul>
      <div className="rooms-deco" aria-hidden="true">
        <Doodle name="star" size={38} className="rooms-star" />
        <LabelStrip tone="rose" angle={-6} className="rooms-label">
          {words.rooms.label}
        </LabelStrip>
        <PostageStamp text={words.pieces.care} angle={-8} className="rooms-stamp" />
      </div>
    </div>
  )
}
