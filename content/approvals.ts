import data from './approvals.json'

/** Reviewer sign-off for wording marked "Needs review". Only the reviewer fills these in. */
export type ReviewedContent = { id: string; words: string; approvedBy: string | null; approvedOn: string | null }

export const approvals: ReviewedContent[] = data
