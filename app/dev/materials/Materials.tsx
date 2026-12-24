'use client'

import { useState } from 'react'
import { CoffeeRing, PaperClip, PushPin } from '@/components/paper/Details'
import { Doodle } from '@/components/paper/Doodle'
import { Envelope } from '@/components/paper/Envelope'
import { GelNote } from '@/components/paper/GelNote'
import { Handwritten } from '@/components/paper/Handwritten'
import { IndexCard } from '@/components/paper/IndexCard'
import { LabelStrip } from '@/components/paper/LabelStrip'
import { Paper } from '@/components/paper/Paper'
import { MARK, PostageStamp } from '@/components/paper/PostageStamp'
import { Polaroid } from '@/components/paper/Polaroid'
import { Postmark } from '@/components/paper/Postmark'
import { RuledPage } from '@/components/paper/RuledPage'
import { StickyNote } from '@/components/paper/StickyNote'
import { Tape, type TapeKind } from '@/components/paper/Tape'
import { Ticket } from '@/components/paper/Ticket'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/lib/useReducedMotion'

const tapes: TapeKind[] = ['mustard', 'stripe', 'dots', 'grid', 'kraft']

export function Materials() {
  const [open, setOpen] = useState(false)
  const [torn, setTorn] = useState(false)
  const reduced = useReducedMotion()

  return (
    <>
      <p data-testid="motion">{reduced ? 'Motion: reduced' : 'Motion: full'}</p>

      <section aria-labelledby="sheets" data-shot="sheets">
        <h2 id="sheets">Sheets</h2>
        <div className="sheets">
          <Paper
            id="sheet-torn"
            torn="bottom"
            tilt={1.2}
            stitched
            attached={
              <>
                <Tape kind="mustard" position="corner-left" />
                <Tape kind="grid" position="corner-right" />
              </>
            }
          >
            <Handwritten as="p">you don’t have to have the words yet.</Handwritten>
            <h3>Plain sheet, torn below</h3>
            <p>Talk it through, take a breath, or just sit here for a minute. No sign-up, no rush.</p>
          </Paper>

          <RuledPage id="sheet-ruled" tilt={1} attached={<Tape kind="stripe" />}>
            <h3>Lined paper</h3>
            <p>Some are just loud. Both are allowed here. Nothing to prove and nothing to fix right now.</p>
          </RuledPage>

          <Paper id="sheet-grid" variant="grid" tilt={1.4} attached={<PaperClip className="at-clip" />} style={{ marginTop: 8 }}>
            <Handwritten as="p">so, where to?</Handwritten>
            <h3>Grid paper</h3>
            <p>Pick one small thing. That’s enough for today.</p>
          </Paper>

          <Paper id="sheet-kraft" variant="kraft" torn="top" tilt={1.2} attached={<Tape kind="dots" position="top-right" />}>
            <h3>Kraft</h3>
            <p>Small group workshops from Empathway.</p>
          </Paper>

          <Paper id="sheet-lift" torn="bottom" tilt lift tabIndex={0}>
            <h3>A sheet that opens</h3>
            <p>It straightens and lifts under the pointer or the keyboard.</p>
          </Paper>

          <Paper id="sheet-footer" torn="top" variant="plain">
            <h3>Torn above</h3>
            <p>The top of the footer.</p>
          </Paper>
        </div>
      </section>

      <section aria-labelledby="tapes" data-shot="tape">
        <h2 id="tapes">Washi tape</h2>
        <div className="spread">
          {tapes.map((kind, i) => (
            <Paper key={kind} id={`tape-${kind}`} tilt={2} style={{ width: 190 }} attached={<Tape kind={kind} angle={i % 2 ? 4 : -5} />}>
              <p>{kind}</p>
            </Paper>
          ))}
        </div>
      </section>

      <section aria-labelledby="photos" data-shot="pictures">
        <h2 id="photos">Polaroids, stamp, postmark</h2>
        <div className="spread">
          <Polaroid id="pol-leaf" caption="notice one thing" tape={<Tape kind="stripe" width={100} />} />
          <Polaroid id="pol-mark" src="/logo/mark-cream-299.webp" caption="the mark" className="polaroid-drawing" tape={<Tape kind="kraft" position="top-left" width={84} />} />
          <Polaroid id="pol-grid" caption="tea first">
            <Paper id="pol-grid-note" variant="grid" tilt={4} style={{ width: '74%' }}>
              <Handwritten as="p">one deep breath</Handwritten>
            </Paper>
          </Polaroid>
          <PostageStamp />
          <PostageStamp text="with care" />
          <Postmark lines={['gentle', 'post', '2026']} />
        </div>
      </section>

      <section aria-labelledby="notes" data-shot="notes">
        <h2 id="notes">Notes and labels</h2>
        <div className="spread">
          <StickyNote id="sticky-a">
            <Handwritten>
              breathe in…
              <br />
              breathe out
            </Handwritten>
          </StickyNote>
          <StickyNote id="sticky-b" tone="pink">
            <Handwritten>it’s okay to not be okay</Handwritten>
          </StickyNote>
          <StickyNote id="sticky-info">Body font when a note holds information, not decoration.</StickyNote>
          <LabelStrip angle={-3}>you are not alone</LabelStrip>
          <LabelStrip tone="rose" angle={4}>
            small steps still count
          </LabelStrip>
          <GelNote arrow="right">me, trying.</GelNote>
          <GelNote arrow="left">keep this one</GelNote>
          <GelNote>both. always both.</GelNote>
        </div>
      </section>

      <section aria-labelledby="tickets" data-shot="tickets">
        <h2 id="tickets">Tickets, envelope, index card</h2>
        <div className="spread">
          <Ticket stub="No. 0001">
            <span className="ticket-kicker">admit one</span>
            <span className="ticket-title">to a calmer day</span>
          </Ticket>
          <div>
            <Ticket size="large" stub="admit one" torn={torn} tornLabel="You’re on the list.">
              <h3>Sessions</h3>
              <p>Real people to talk to are coming soon.</p>
            </Ticket>
            <Button kind="text" onClick={() => setTorn(!torn)}>
              {torn ? 'Put the stub back' : 'Tear the stub off'}
            </Button>
          </div>
          <Envelope>
            <h3>Talk it through</h3>
            <p>Write whatever’s on your mind.</p>
          </Envelope>
          <IndexCard
            id="index-a"
            title="[Workshop title]"
            expanded={open}
            onToggle={setOpen}
            details={<p>[What it is about, in two or three sentences.]</p>}
          >
            <p>
              [Date and time]
              <br />
              [Place] · [Cost]
            </p>
          </IndexCard>
        </div>
      </section>

      <section aria-labelledby="small" data-shot="small">
        <h2 id="small">Small things</h2>
        <div className="spread">
          <PaperClip />
          <PushPin />
          <CoffeeRing />
          <Doodle name="star" />
          <Doodle name="starFilled" size={30} className="rose" />
          <Doodle name="heart" size={80} />
          <Doodle name="spiral" />
          <Doodle name="leaf" />
          <Doodle name="arrow" size={60} />
        </div>
      </section>
    </>
  )
}
