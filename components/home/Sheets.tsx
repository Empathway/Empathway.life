import type { ReactNode } from 'react'
import { CoffeeRing, PaperClip } from '@/components/paper/Details'
import { Doodle } from '@/components/paper/Doodle'
import { Handwritten } from '@/components/paper/Handwritten'
import { LabelStrip } from '@/components/paper/LabelStrip'
import { Paper } from '@/components/paper/Paper'
import { Polaroid } from '@/components/paper/Polaroid'
import { PostageStamp, MARK } from '@/components/paper/PostageStamp'
import { Postmark } from '@/components/paper/Postmark'
import { RuledPage } from '@/components/paper/RuledPage'
import { StickyNote } from '@/components/paper/StickyNote'
import { Tape } from '@/components/paper/Tape'
import { Ticket } from '@/components/paper/Ticket'
import { pages } from '@/content/copy'
import { words } from './content'

const arrow = (
  <span aria-hidden="true" className="arrow">
    →
  </span>
)

/** One piece of decoration around a sheet. Its place is set in styles/home.css. */
function Piece({ at, children }: { at: string; children: ReactNode }) {
  return <div className={`home-piece piece-${at}`}>{children}</div>
}

/** Decoration only: hidden from screen readers and never over a sheet's words. */
function Pieces({ children }: { children: ReactNode }) {
  return (
    <div className="home-pieces" data-home-pieces="" aria-hidden="true">
      {children}
    </div>
  )
}

function Stub({ ticket }: { ticket: { kicker: string; title: string; number: string } }) {
  return (
    <Ticket stub={ticket.number}>
      <span className="ticket-kicker">{ticket.kicker}</span>
      <span className="ticket-title">{ticket.title}</span>
    </Ticket>
  )
}

/**
 * The story's three sheets, straight, one under another: what a visitor with no
 * JavaScript or with reduced motion gets (DESIGN.md 12.1). StoryMotion lays the
 * scroll story over this same HTML.
 */
export function Sheets({ chat }: { chat: boolean }) {
  const { one, two, three } = words.sheets
  const { pieces } = words
  return (
    <div className="home-story" data-home="story">
      {/* No box of its own in the still page. It is the story's stage when the story runs. */}
      <div className="home-stage">
      <section className="home-sheet" data-home-sheet="1" id="sheet-1" aria-labelledby="home-title">
        <Paper
          id="home-sheet-1"
          torn="bottom"
          stitched
          attached={
            <>
              <Tape kind="mustard" position="corner-left" />
              <Tape kind="grid" position="corner-right" />
            </>
          }
        >
          <img className="home-bigmark" src={MARK.src} alt="" width={MARK.width} height={MARK.height} />
          <p className="home-hand">
            <Handwritten>{one.hand}</Handwritten>
          </p>
          <h1 id="home-title">{pages['/'].h1}</h1>
          <p className="home-lead">{chat ? one.lead : one.leadWithoutChat}</p>
          <p className="home-actions">
            {chat ? (
              <>
                <a className="btn btn-primary" href="/chat">
                  {one.talk}
                </a>
                <a className="btn btn-text" href="/reset/breathe">
                  {one.justBreathe} {arrow}
                </a>
              </>
            ) : (
              <a className="btn btn-primary" href="/reset/breathe">
                {one.takeBreath}
              </a>
            )}
          </p>
          {/* Shown only while the story runs: the still page has nothing to skip. */}
          <p className="home-skip">
            <a href="#mood">{words.story.skip}</a>
          </p>
          <p className="home-date" aria-hidden="true">
            <Handwritten>{one.date}</Handwritten>
          </p>
        </Paper>
        <Pieces>
          <Piece at="not-alone">
            <LabelStrip angle={-3}>{pieces.notAlone}</LabelStrip>
          </Piece>
          <Piece at="breathe">
            <StickyNote id="home-breathe">
              <Handwritten>
                {pieces.breathe[0]}
                <br />
                {pieces.breathe[1]}
              </Handwritten>
            </StickyNote>
          </Piece>
          <Piece at="leaf">
            <Doodle name="leaf" size={60} />
          </Piece>
          <Piece at="stamp">
            <PostageStamp text={pieces.stamp} angle={8} />
          </Piece>
          <Piece at="postmark">
            <Postmark lines={pieces.postmark} angle={-12} />
          </Piece>
          <Piece at="ticket-one">
            <Stub ticket={pieces.ticketOne} />
          </Piece>
          <Piece at="star-one">
            <Doodle name="star" size={34} />
          </Piece>
        </Pieces>
      </section>

      <section className="home-sheet" data-home-sheet="2" id="sheet-2" aria-labelledby="sheet-2-title">
        <RuledPage id="home-sheet-2" attached={<Tape kind="stripe" position="top" />}>
          <p className="home-hand home-hand-rose">
            <Handwritten>
              {two.handStart} <s aria-hidden="true">{two.handStruck}</s> {two.handEnd}
            </Handwritten>
          </p>
          <h2 id="sheet-2-title">{two.heading}</h2>
          <p className="home-lead">{two.text}</p>
        </RuledPage>
        <Pieces>
          <Piece at="ring">
            <CoffeeRing />
          </Piece>
          <Piece at="small-steps">
            <LabelStrip tone="rose" angle={4}>
              {pieces.smallSteps}
            </LabelStrip>
          </Piece>
          <Piece at="okay">
            <StickyNote id="home-okay" tone="pink">
              <Handwritten>{pieces.okay}</Handwritten>
            </StickyNote>
          </Piece>
          <Piece at="care">
            <PostageStamp text={pieces.care} angle={-9} />
          </Piece>
          <Piece at="spiral">
            <Doodle name="spiral" size={46} />
          </Piece>
        </Pieces>
      </section>

      <section className="home-sheet" data-home-sheet="3" id="sheet-3" aria-labelledby="sheet-3-title">
        <Paper id="home-sheet-3" variant="grid" attached={<Tape kind="dots" position="top-right" />}>
          <p className="home-hand">
            <Handwritten>{three.hand}</Handwritten>
          </p>
          <h2 id="sheet-3-title">{three.heading}</h2>
          <p className="home-actions">
            <a className="btn btn-primary" href="#mood">
              {three.checkIn}
            </a>
            <a className="btn btn-text" href="#rooms">
              {three.inside} {arrow}
            </a>
          </p>
        </Paper>
        <Pieces>
          <Piece at="water">
            <StickyNote id="home-water">
              <Handwritten>{pieces.water}</Handwritten>
            </StickyNote>
          </Piece>
          <Piece at="clip-note">
            <Polaroid id="home-leaf" tape={<Tape kind="kraft" position="top" width={80} />}>
              <Doodle name="leaf" size={56} />
            </Polaroid>
            <PaperClip />
          </Piece>
          <Piece at="ticket-two">
            <Stub ticket={pieces.ticketTwo} />
          </Piece>
          <Piece at="keep-going">
            <LabelStrip angle={-4}>{pieces.keepGoing}</LabelStrip>
          </Piece>
          <Piece at="star-three">
            <Doodle name="starFilled" size={30} />
          </Piece>
        </Pieces>
      </section>

      <p className="story-hint" aria-hidden="true">
        <Handwritten>{words.story.hint}</Handwritten>
        <Doodle name="arrow" size={28} />
      </p>
      <span className="story-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      </div>
    </div>
  )
}
