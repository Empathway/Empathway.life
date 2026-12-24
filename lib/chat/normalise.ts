/**
 * Step 1 of "How matching works" (DESIGN.md 4.5): lower case, straight quotes,
 * no extra spaces or repeated letters, common shortenings written out.
 * Pure text in, words out. Nothing here keeps, logs or sends anything.
 */
export type Token = {
  word: string
  /** A full stop, question mark or line break came before this word. */
  newSentence: boolean
}

/** The reviewer's word tables (content/chat/safety.json). */
export type Rewrites = {
  /** Shortening to words, for example "wanna" to "want to". */
  expansions: Record<string, string>
  /** A word to the other ways people spell it. */
  spellingVariants: Record<string, string[]>
}

/** "heyyy" and "hey" become the same. Both sides of a comparison pass through here. Digits stay. */
export const collapseRepeats = (word: string) => word.replace(/(\p{L})\1+/gu, '$1')

const SENTENCE_END = /[.!?;]\s|[\n\r]/

export function tokenise(text: string): Token[] {
  const clean = text
    // Curly and look-alike apostrophes, before NFKD splits some of them.
    .replace(/[\u2018\u2019\u201a\u201b\u2032\u02bc\u02b9\uff07\u00b4`]/g, "'")
    .normalize('NFKD')
    .toLowerCase()
    // Accents, and invisible characters such as zero-width spaces and direction marks.
    .replace(/[\p{M}\p{Cf}]/gu, '')
    // "can't" and "cant" become the same word.
    .replace(/'/g, '')

  // Everything that is not a letter or digit separates words, emoji included.
  const parts = clean.split(/([^\p{L}\p{N}]+)/u)
  const tokens: Token[] = []
  let newSentence = false
  parts.forEach((part, index) => {
    if (index % 2 === 1) newSentence ||= SENTENCE_END.test(part)
    else if (part) {
      tokens.push({ word: collapseRepeats(part), newSentence })
      newSentence = false
    }
  })
  return tokens
}

/**
 * Returns a function that writes out shortenings and known misspellings, one word
 * at a time and only once. An entry whose key is not a single word is ignored
 * (the release check reports it).
 */
export function rewriter({ expansions, spellingVariants }: Rewrites): (tokens: Token[]) => Token[] {
  const table = new Map<string, string[]>()
  const add = (from: string, to: string) => {
    const [key, ...rest] = tokenise(from)
    const words = tokenise(to).map((token) => token.word)
    if (key && rest.length === 0 && words.length > 0) table.set(key.word, words)
  }
  for (const [word, others] of Object.entries(spellingVariants)) for (const other of others) add(other, word)
  for (const [short, long] of Object.entries(expansions)) add(short, long)

  return (tokens) =>
    tokens.flatMap((token) =>
      (table.get(token.word) ?? [token.word]).map((word, index) => ({
        word,
        newSentence: index === 0 && token.newSentence,
      })),
    )
}
