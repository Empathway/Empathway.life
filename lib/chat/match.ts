/**
 * Step 2 and 3 of "How the helper works" (DESIGN.md 12.2): which written words a
 * message has in it. Pure text in, names out. It never runs before the safety
 * check, and nothing here keeps, logs or sends anything. The word lists are in
 * content/chat-matching.json; they are not crisis phrase lists.
 */
import { rewriter, tokenise, type Token } from './normalise.ts'

export const FEELINGS = ['anxious', 'sad', 'overwhelmed', 'angry', 'lonely', 'numb', 'tired', 'ashamed', 'grieving', 'hopeful', 'okay'] as const
export type Feeling = (typeof FEELINGS)[number]
export const TOPICS = ['sleep', 'study-work', 'family', 'relationships', 'money', 'health', 'loss'] as const
export type Topic = (typeof TOPICS)[number]

export type Intent = 'notAPerson' | 'medical' | 'rude' | 'goodbye' | 'breathe' | 'allow'

export type MatchingData = {
  expansions: Record<string, string>
  negators: string[]
  feelings: Record<string, string[]>
  topics: Record<string, string[]>
} & Record<Intent, string[]>

export type Match = { intent: Intent | null; feeling: Feeling | null; topic: Topic | null }

/** How many words before a feeling word are searched for "not". */
const REACH = 3

export function createMatcher(data: MatchingData): (message: string) => Match {
  const rewrite = rewriter({ expansions: data.expansions, spellingVariants: {} })
  const read = (text: string) => rewrite(tokenise(text))
  const compile = (phrases: string[]) => phrases.map((phrase) => read(phrase).map((token) => token.word))
  const negators = new Set(data.negators.flatMap((word) => tokenise(word).map((token) => token.word)))

  const table = <K extends string>(keys: readonly K[], lists: Record<string, string[]>) =>
    keys.map((key) => [key, compile(lists[key] ?? [])] as const)
  const feelings = table(FEELINGS, data.feelings)
  const topics = table(TOPICS, data.topics)
  const intents = table(['notAPerson', 'medical', 'rude', 'goodbye', 'breathe', 'allow'] as const, data as unknown as Record<string, string[]>)

  const at = (tokens: Token[], from: number, words: string[]) =>
    words.every((word, i) => tokens[from + i]?.word === word)

  const negated = (tokens: Token[], start: number) => {
    for (let i = start - 1; i >= Math.max(0, start - REACH); i--) {
      if (tokens[i + 1]!.newSentence) return false
      if (negators.has(tokens[i]!.word)) return true
    }
    return false
  }

  /** The first place any of these phrases is found, or -1. */
  const find = (tokens: Token[], phrases: string[][], skipNegated = false) => {
    for (let from = 0; from < tokens.length; from++) {
      if (phrases.some((words) => words.length > 0 && at(tokens, from, words)) && !(skipNegated && negated(tokens, from))) return from
    }
    return -1
  }

  /** The name found earliest in the message. */
  const first = <K extends string>(tokens: Token[], lists: (readonly [K, string[][]])[], skipNegated: boolean): K | null => {
    let best: K | null = null
    let place = Infinity
    for (const [key, phrases] of lists) {
      const found = find(tokens, phrases, skipNegated)
      if (found >= 0 && found < place) [best, place] = [key, found]
    }
    return best
  }

  return (message) => {
    const tokens = read(message)
    const intent =
      intents.find(([name, phrases]) => {
        // A goodbye, or one of the page's own slips, must be the whole message:
        // "thanks, but I am so sad" is not a goodbye.
        if (name === 'goodbye' || name === 'breathe' || name === 'allow') {
          return phrases.some((words) => words.length === tokens.length && at(tokens, 0, words))
        }
        return find(tokens, phrases) >= 0
      })?.[0] ?? null
    return { intent, feeling: first(tokens, feelings, true), topic: first(tokens, topics, false) }
  }
}
