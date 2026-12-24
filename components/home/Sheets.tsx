import type { ReactNode } from 'react'
import { CoffeeRing, PaperClip } from '@/components/paper/Details'
import { Doodle } from '@/components/paper/Doodle'
import { GelNote } from '@/components/paper/GelNote'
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
import { DottedHand } from './DottedHand'
import { Drawing, type DrawingName } from './Drawings'

const arrow = (
  <span aria-hidden="true" className="arrow">
    →
  </span>
)

/** One piece of decoration around a sheet. Its place is set in styles/home.css. */
function Piece({ at, children }: { at: string; children: ReactNode }) {
  return <div className={`home-piece piece-${at}`}>{children}</div>
}

/** A piece the still page does not carry: wide screens, while the story runs. */
function Extra({ at, children }: { at: string; children: ReactNode }) {
  return <div className={`home-piece piece-extra piece-${at}`}>{children}</div>
}

/** A polaroid with a pen drawing: there are no photos with a licence. */
function Snap({ name, tape }: { name: DrawingName; tape: 'stripe' | 'mustard' | 'kraft' | 'dots' | 'grid' }) {
  return (
    <Polaroid id={`home-${name}`} caption={words.pieces.polaroids[name]} tape={<Tape kind={tape} position="top" width={80} />}>
      <Drawing name={name} />
    </Polaroid>
  )
}

/** The heading with one word underlined in rose ink (DESIGN.md 10.3). The words are unchanged. */
function underlined(text: string, word: string) {
  const at = text.indexOf(word)
  if (at < 0) return text
  return (
    <>
      {/* A soft hyphen: at very large text the long word breaks with one. */}
      {text.slice(0, at).replace('everything', 'every\u00adthing')}
      <span className="home-loud">
        {word}
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 10" preserveAspectRatio="none">
          <path d="M2 6.4C22 4.6 47 6.8 70 5.2S92 4.4 98 5.6M5 8.2C30 6.6 62 8.4 95 6.8" />
        </svg>
      </span>
      {text.slice(at + word.length)}
    </>
  )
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
          <h1 id="home-title">{underlined(pages['/'].h1, 'loud')}</h1>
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
          <Extra at="sky">
            <Snap name="sky" tape="stripe" />
          </Extra>
          <Extra at="waves">
            <Snap name="waves" tape="mustard" />
          </Extra>
          <Extra at="gel-trying">
            <GelNote arrow="right" angle={-5}>
              {pieces.gel.trying}
            </GelNote>
          </Extra>
          <Extra at="gel-keep">
            <GelNote arrow="left" angle={4}>
              {pieces.gel.keep}
            </GelNote>
          </Extra>
          <Extra at="heart">
            <Doodle name="heart" size={56} />
          </Extra>
          <Extra at="star-two">
            <Doodle name="starFilled" size={24} />
          </Extra>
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
          <Extra at="tea">
            <Snap name="tea" tape="dots" />
          </Extra>
          <Extra at="window">
            <Snap name="window" tape="kraft" />
          </Extra>
          <Extra at="helped">
            <Paper id="home-helped" variant="grid" attached={<PaperClip />}>
              <Handwritten>{pieces.helped[0]!}</Handwritten>
              {pieces.helped.slice(1).map((line) => (
                <span key={line}>
                  <Handwritten>{`– ${line}`}</Handwritten>
                </span>
              ))}
            </Paper>
          </Extra>
          <Extra at="gel-both">
            <GelNote angle={-3}>{pieces.gel.both}</GelNote>
          </Extra>
          <Extra at="star-both">
            <Doodle name="star" size={30} />
          </Extra>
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
          <Extra at="still">
            <Snap name="still" tape="grid" />
          </Extra>
          <Extra at="gel-here">
            <GelNote angle={-4}>{pieces.gel.here}</GelNote>
          </Extra>
        </Pieces>
      </section>

      <DottedHand />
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
