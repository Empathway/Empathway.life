/**
 * Workshop times. `startsAt` is an instant with its offset written out, and
 * `timeZone` is the venue's zone. The venue's time is what is shown, with the
 * zone's name, so it is the same for every visitor wherever they are. Intl knows
 * the clock changes; no date library.
 */
const WITH_OFFSET = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/

export function venueTime(startsAt: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-IE', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'long',
  }).formatToParts(new Date(startsAt))
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return {
    date: `${get('weekday')} ${get('day')} ${get('month')} ${get('year')}`,
    time: `${get('hour')}:${get('minute')}`,
    zone: get('timeZoneName'),
  }
}

export function formatWhen(startsAt: string, timeZone: string): string {
  const { date, time, zone } = venueTime(startsAt, timeZone)
  return `${date}, ${time} ${zone}`
}

/** Minutes ahead of UTC in the zone at that instant. */
function zoneOffset(at: Date, timeZone: string): number {
  const name = new Intl.DateTimeFormat('en-IE', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(at)
    .find((part) => part.type === 'timeZoneName')!.value
  const found = /([+-])(\d{2}):(\d{2})/.exec(name)
  if (!found) return 0
  return (found[1] === '-' ? -1 : 1) * (Number(found[2]) * 60 + Number(found[3]))
}

/**
 * What is wrong with a time, or nothing. The written offset must be the one the
 * zone really has on that day: "19:00+00:00" for Dublin in July would be shown
 * as 20:00, which is how a clock change goes wrong.
 */
export function timeProblem(startsAt: string, timeZone: string): string | undefined {
  const match = WITH_OFFSET.exec(startsAt)
  const at = new Date(startsAt)
  if (!match || Number.isNaN(at.getTime())) return `startsAt "${startsAt}" needs a date, a time and an offset, such as 2027-02-03T19:00:00+00:00`
  try {
    new Intl.DateTimeFormat('en-IE', { timeZone })
  } catch {
    return `timeZone "${timeZone}" is not a time zone`
  }
  const written = match[3]!
  const offset = written === 'Z' ? 0 : (written.startsWith('-') ? -1 : 1) * (Number(written.slice(1, 3)) * 60 + Number(written.slice(4)))
  const real = zoneOffset(at, timeZone)
  // "Z" is plain UTC: an exact instant, so nothing to disagree with.
  if (written !== 'Z' && offset !== real) {
    const hours = `${real < 0 ? '-' : '+'}${String(Math.floor(Math.abs(real) / 60)).padStart(2, '0')}:${String(Math.abs(real) % 60).padStart(2, '0')}`
    return `startsAt "${startsAt}" has offset ${written}, but ${timeZone} is ${hours} then`
  }
  return undefined
}
