/** The waitlist's fields (DESIGN.md 12.5, 18.4). The browser and the server check with the same rules. */

/** Change this whenever the agreement's words change, so it is known what each person agreed to. */
export const CONSENT_VERSION = 'waitlist-v1'
export const LIMITS = { email: 254, name: 80, heardFrom: 120 } as const
export const MIN_ELAPSED_MS = 2000

export type Problem = 'required' | 'format' | 'too_long'
export type Problems = Partial<Record<'email' | 'name' | 'heardFrom' | 'adult' | 'consent' | 'consentVersion', Problem>>
export type Fields = { email: string; name: string | null; heardFrom: string | null; consentVersion: string }

// Line breaks and other control characters, so nothing can add an email header
// later, and half characters, which a database cannot hold.
const CONTROL = /[\p{Cc}\p{Cs}\u2028\u2029]/u
// An address also takes no invisible characters: it would look like another one.
const INVISIBLE = /\p{Cf}/u
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function emailProblem(value: unknown): Problem | undefined {
  if (value === undefined || value === null) return 'required'
  if (typeof value !== 'string') return 'format'
  const email = value.trim()
  if (email === '') return 'required'
  if (email.length > LIMITS.email) return 'too_long'
  return CONTROL.test(email) || INVISIBLE.test(email) || !EMAIL.test(email) ? 'format' : undefined
}

function lineProblem(value: unknown, max: number): Problem | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string' || CONTROL.test(value.trim())) return 'format'
  return value.trim().length > max ? 'too_long' : undefined
}

const line = (value: unknown) => (typeof value === 'string' && value.trim()) || null

export function validate(input: Record<string, unknown>): { value: Fields } | { problems: Problems } {
  const all: Problems = {
    email: emailProblem(input.email),
    name: lineProblem(input.name, LIMITS.name),
    heardFrom: lineProblem(input.heardFrom, LIMITS.heardFrom),
    adult: input.adult === true ? undefined : 'required',
    consent: input.consent === true ? undefined : 'required',
    consentVersion: input.consentVersion === CONSENT_VERSION ? undefined : 'format',
  }
  const problems = Object.fromEntries(Object.entries(all).filter(([, problem]) => problem)) as Problems
  if (Object.keys(problems).length > 0) return { problems }
  return {
    value: {
      email: (input.email as string).trim().toLowerCase(),
      name: line(input.name),
      heardFrom: line(input.heardFrom),
      consentVersion: CONSENT_VERSION,
    },
  }
}
