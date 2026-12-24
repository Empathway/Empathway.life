import data from './helplines.json' with { type: 'json' }

/** DESIGN.md 4.4. The only source of helpline numbers on the site. Read on the official pages named in each entry. */
export type Helpline = {
  id: string
  country: string
  kind: 'emergency' | 'helpline'
  name: string
  about: string
  call: { display: string; tel: string } | null
  text: { display: string; sms: string; body?: string } | null
  email?: string
  hours: string
  cost: string
  /** A plain sentence the visitor needs, shown on the card. */
  note?: string
  source: string
  otherSources?: string[]
  lastChecked: string
}

export const helplines = data as Helpline[]

/** 999 and 112. */
export const emergencyNumbers = helplines.flatMap((h) => (h.kind === 'emergency' && h.call ? [h.call] : []))

export const supportLines = helplines.filter((h) => h.kind === 'helpline')

/** The two shown in the footer and on the chat card: Samaritans and Text About It, or whatever is there. */
export const mainLines = ['samaritans-ie', 'text-about-it-ie']
  .map((id) => supportLines.find((h) => h.id === id))
  .filter((h) => h !== undefined)

/** "tel:" and "sms:" addresses. "?&body=" is read by both iPhone and Android. */
export const telHref = (call: NonNullable<Helpline['call']>) => `tel:${call.tel}`
export const smsHref = (text: NonNullable<Helpline['text']>) =>
  `sms:${text.sms}${text.body ? `?&body=${encodeURIComponent(text.body)}` : ''}`
export const textLabel = (text: NonNullable<Helpline['text']>) => `Text ${text.body ? `${text.body} to ` : ''}${text.display}`

export const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  )
