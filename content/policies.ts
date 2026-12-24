/**
 * About, Privacy, Terms and Accessibility: which facts fill which brackets, and
 * what each version of the site may show. The words are in ./policy-text.ts.
 * Node reads this too (the release check), so imports keep their ".ts".
 */
import { policyText } from './policy-text.ts'
import type { Fact, Site } from './site.ts'

export type PolicyId = keyof typeof policyText
export const policyIds = Object.keys(policyText) as PolicyId[]

/** Legal pages also need an entry in content/approvals.json with a name and a date. */
export const NEEDS_APPROVAL: readonly PolicyId[] = ['privacy', 'terms']

/** Shown in public in place of a page that is not ready. New wording: needs review. */
export const notReady = "This page isn't ready yet."

type Gap = {
  bracket: string
  /** Words around the bracket, where the same bracket stands for two facts. */
  within?: string
  /** Every fact must be there, or the bracket stays. */
  facts: (site: Site) => Fact[]
  join?: string
}

const lastUpdated = (from: (site: Site) => Fact): Gap => ({
  bracket: '[date]',
  within: 'Last updated: [date]',
  facts: (site) => [from(site)],
})

const gaps: Record<PolicyId, Gap[]> = {
  about: [
    {
      bracket: '[Real names or "We\'re a small team in …". What brought you together, in two honest sentences.]',
      facts: (s) => [s.team.namesOrDescription, s.team.whatBroughtUsTogether],
    },
    {
      bracket: '[name, qualification, date]',
      facts: (s) => [s.reviewer.name, s.reviewer.qualification, s.reviewer.reviewedOn],
      join: ', ',
    },
    { bracket: '[For example: "We pay for it ourselves." Must be true.]', facts: (s) => [s.team.howItIsPaidFor] },
    { bracket: '[Email]', facts: (s) => [s.contactEmail] },
    // "[Use section 3.4.]" has no fact: a person puts the reviewed words into CONTENT.md.
  ],
  privacy: [
    lastUpdated((s) => s.privacy.lastUpdated),
    { bracket: '[Full legal name of the person or organisation]', facts: (s) => [s.legalName] },
    { bracket: '[country]', facts: (s) => [s.country] },
    { bracket: '[email]', facts: (s) => [s.contactEmail] },
    { bracket: '[Hosting company]', facts: (s) => [s.hosting.company] },
    { bracket: '[Database company]', facts: (s) => [s.database.company] },
    { bracket: '[region]', facts: (s) => [s.database.region] },
    {
      bracket: '[How long each keeps them. How data is protected if it leaves the EEA.]',
      facts: (s) => [s.hosting.retention, s.database.retention, s.database.transferOutsideEea],
    },
    { bracket: '[address]', facts: (s) => [s.contactEmail] },
    { bracket: '[18]', facts: (s) => [s.minimumAge.waitlist] },
  ],
  terms: [
    lastUpdated((s) => s.terms.lastUpdated),
    { bracket: '[legal name]', facts: (s) => [s.legalName] },
    { bracket: '[Irish law]', facts: (s) => [s.terms.law] },
  ],
  accessibility: [
    lastUpdated((s) => s.accessibility.lastUpdated),
    { bracket: '[only what was really tested]', facts: (s) => [s.accessibility.testedWith] },
    { bracket: '[date]', within: 'on [date].', facts: (s) => [s.accessibility.testedOn] },
    { bracket: '[list, or "None that we know of"]', facts: (s) => [s.accessibility.knownProblems] },
    { bracket: '[email]', facts: (s) => [s.contactEmail] },
  ],
}

/** The page's words with every known fact put in. Unknown ones keep their brackets. */
export function fill(id: PolicyId, site: Site): string {
  let text: string = policyText[id]
  for (const { bracket, within = bracket, facts, join = ' ' } of gaps[id]) {
    const values = facts(site)
    if (values.some((value) => !value?.trim())) continue
    const filled = within.replace(bracket, () => values.join(join))
    text = text.replace(within, () => filled)
  }
  // An instruction to the team, not words for a visitor: it goes once the facts are in.
  if (!text.includes('[name, qualification, date]')) {
    text = text.replace(' [Delete this whole section until it is true.]', '')
  }
  return text
}

/** Square brackets still waiting for a person. Markdown links are not counted. */
export const placeholders = (text: string): string[] => text.match(/\[[^\]]*\](?!\()/g) ?? []

/** The words as a visitor reads them: no link or bold marks. */
export const plainText = (text: string): string => text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '')

/**
 * What one version of the site shows, or null when the page is not ready.
 * Preview shows everything. Public: a legal page is whole and approved, or it is
 * not shown at all; About leaves out each section that is not ready.
 */
export function published(
  id: PolicyId,
  options: { site: Site; preview: boolean; approved: boolean; reviewed: boolean; chat: boolean },
): string | null {
  const text = fill(id, options.site)
  if (options.preview) return text
  if (id === 'about') {
    return text
      .split(/^(?=## )/m)
      .filter((section) => placeholders(section).length === 0)
      .filter((section) => options.chat || !section.startsWith('## How "Talk it through"'))
      // "Who checked it" is true only once the exercises are signed off.
      .filter((section) => options.reviewed || !section.startsWith('## Who checked it'))
      .join('')
      .trim()
  }
  if (placeholders(text).length > 0) return null
  if (NEEDS_APPROVAL.includes(id) && !options.approved) return null
  return text
}
