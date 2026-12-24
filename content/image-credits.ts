import data from './image-credits.json'

/** One entry for every picture under public/. `file` is relative to public/. */
export type ImageCredit = { file: string; credit: string; licence: string; source: string }

export const imageCredits: ImageCredit[] = data
