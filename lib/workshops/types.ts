import type { Workshop } from '../../content/workshops.ts'

/**
 * DESIGN.md 18.6, with optional fields for the facts CONTENT.md 5 says every
 * workshop must state and the 18.6 shape has no place for. A field that is left
 * out is not shown: nothing is ever filled in for the team.
 */
export type Listing = Workshop & {
  hostBackground?: string
  expect?: string
  talkingRequired?: boolean
  breaks?: string
  leavingEarly?: string
  howToBook?: string
  howToCancel?: string
  /** The name of the outside booking site. Needed with bookingUrl. */
  bookingSite?: string
  /** Where to ask for a place when it is full, if that is offered. */
  waitingListUrl?: string
  /** YYYY-MM-DD. A cancelled workshop stays for 7 days from this date. */
  cancelledOn?: string
  /** True only if the person running it agrees to the standard line (CONTENT.md 5). */
  leaveAnyTime?: boolean
}
