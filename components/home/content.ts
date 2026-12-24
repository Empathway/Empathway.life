import words from '../../content/home.json' with { type: 'json' }

/** Home's words (DESIGN.md 12.1) and the choices that depend on what is switched on. */
export { words }

export type Link = { label: string; href: string }
export type Mood = { id: string; word: string; answer: string; link: Link; also?: Link }

/**
 * The nine moods. While chat is off, an answer that leads to chat leads to Write
 * instead (docs/AUTOBUILD.md). A mood is never put in a URL: the links are a
 * tool and a length only (DESIGN.md 15.3, 16).
 */
export function moodsFor(chat: boolean): Mood[] {
  return words.mood.moods.map((mood) => ({
    id: mood.id,
    word: mood.word,
    answer: mood.answer,
    link: !chat && mood.linkWithoutChat ? mood.linkWithoutChat : mood.link,
    also: mood.also,
  }))
}
