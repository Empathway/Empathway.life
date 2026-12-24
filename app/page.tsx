import { Intro } from '@/components/home/Intro'
import { MoodCheck } from '@/components/home/MoodCheck'
import { RoomMotion } from '@/components/home/RoomMotion'
import { Rooms } from '@/components/home/Rooms'
import { Sheets } from '@/components/home/Sheets'
import { StoryMotion } from '@/components/home/StoryMotion'
import { moodsFor, words } from '@/components/home/content'
import { Doodle } from '@/components/paper/Doodle'
import { Paper } from '@/components/paper/Paper'
import { Polaroid } from '@/components/paper/Polaroid'
import { RuledPage } from '@/components/paper/RuledPage'
import { Tape } from '@/components/paper/Tape'
import { workshops } from '@/content/workshops'
import { pageMetadata } from '@/lib/page-metadata'
import { features } from '@/lib/site-mode'
import '@/styles/home.css'

export const metadata = pageMetadata('/')

/**
 * Home (DESIGN.md 12.1, PAGE-LAYOUTS.md 2): three sheets, the mood check and
 * the rooms. As the server sends it, it is a still page, complete without
 * JavaScript or movement. With both, an intro and a scroll story are added on
 * top. The stories section is left out until real stories exist.
 */
export default function Page() {
  return (
    <main id="main" className="home">
      <Intro />
      <StoryMotion />
      <RoomMotion />
      <Sheets chat={features.chat} />

      <section className="home-mood" id="mood" data-home="mood" aria-labelledby="mood-title">
        <RuledPage
          id="home-mood-page"
          attached={
            <>
              <Tape kind="stripe" position="top-right" angle={3} />
              <Polaroid id="home-mood-photo" className="mood-polaroid" caption={words.mood.polaroid} tape={<Tape kind="kraft" position="top" width={80} />}>
                <Doodle name="leaf" size={60} />
              </Polaroid>
            </>
          }
        >
          <Doodle name="heart" size={84} className="mood-heart" />
          <p className="mood-hand" aria-hidden="true">
            <span className="handwritten">{words.mood.hand}</span> <Doodle name="arrow" size={44} />
          </p>
          <h2 id="mood-title">{words.mood.heading}</h2>
          <p className="mood-text">{words.mood.text}</p>
          <MoodCheck moods={moodsFor(features.chat)} labelledBy="mood-title" />
        </RuledPage>
      </section>

      <section className="home-rooms" id="rooms" data-home="rooms" aria-labelledby="rooms-title">
        <Paper id="home-rooms-title" variant="kraft" className="rooms-heading" attached={<Tape kind="mustard" position="top-left" angle={-20} width={80} />}>
          <h2 id="rooms-title">{words.rooms.heading}</h2>
        </Paper>
        <p className="rooms-lead">{features.chat ? words.rooms.lead : words.rooms.leadWithoutChat}</p>
        <Rooms chat={features.chat} waitlist={features.waitlist} hasWorkshops={workshops.length > 0} />
      </section>
    </main>
  )
}
