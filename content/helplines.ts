import data from './helplines.json'

/** DESIGN.md 4.4. The only source of helpline numbers on the site. Step 2 fills the file. */
export type Helpline = {
  id: string
  country: string
  name: string
  about: string
  call: { display: string; tel: string } | null
  text: { display: string; sms: string; body?: string } | null
  email?: string
  hours: string
  cost: string
  source: string
  lastChecked: string
}

export const helplines: Helpline[] = data
