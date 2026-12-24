import data from './site.json'

/** Facts only the team can supply. `null` means missing: never make one up. */
export type Fact = string | null

export type Site = {
  legalName: Fact
  country: Fact
  contactEmail: Fact
  domain: Fact
  team: { namesOrDescription: Fact; whatBroughtUsTogether: Fact; howItIsPaidFor: Fact }
  reviewer: { name: Fact; qualification: Fact; reviewedOn: Fact }
  helplineChecker: Fact
  minimumAge: { waitlist: Fact; chat: Fact }
  hosting: { company: Fact; retention: Fact }
  database: { company: Fact; region: Fact; retention: Fact; transferOutsideEea: Fact }
  privacy: { lastUpdated: Fact }
  terms: { lastUpdated: Fact; law: Fact }
  accessibility: { lastUpdated: Fact; testedWith: Fact; testedOn: Fact; knownProblems: Fact }
}

export const site: Site = data
