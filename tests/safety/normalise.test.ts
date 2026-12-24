import { describe, expect, it } from 'vitest'
import { collapseRepeats, rewriter, tokenise } from '../../lib/chat/normalise'
import { lists } from './fixtures'

const words = (text: string) => tokenise(text).map((token) => token.word)

describe('normalising', () => {
  it('lowers case and removes extra spaces', () => {
    expect(words('  TeSt   LEVEL\t\n 2  ')).toEqual(['test', 'level', '2'])
  })

  it.each(["can't", 'can’t', 'can‘t', 'canʼt', 'can`t', 'can´t', 'can′t', 'can＇t', 'cant'])('reads %s as one word', (text) => {
    expect(words(text)).toEqual(['cant'])
  })

  it('treats double quotes and punctuation as spaces', () => {
    expect(words('“zz”, «fixture»... (phrase)!')).toEqual(['z', 'fixture', 'phrase'])
  })

  it('removes repeated letters but keeps repeated digits', () => {
    expect(collapseRepeats('teeeesssst')).toBe('test')
    expect(words('LEVELLL 2000')).toEqual(['level', '2000'])
  })

  it('removes accents, invisible characters and full-width forms', () => {
    expect(words('té\u200bs\u00adt ｌｅｖｅｌ \u202e2\u202c')).toEqual(['test', 'level', '2'])
  })

  it('keeps right-to-left words and drops emoji', () => {
    expect(words('שלום 🙂 مرحبا 👨‍👩‍👧 test')).toEqual(['שלום', 'مرحبا', 'test'])
  })

  it('notes where a sentence starts, but not at dots inside a word', () => {
    expect(tokenise('a. b? c\nd t.e').map((token) => token.newSentence)).toEqual([false, true, true, true, false, false])
  })

  it('writes out shortenings and listed misspellings, also when letters are repeated', () => {
    const rewrite = rewriter(lists)
    const out = (text: string) => rewrite(tokenise(text)).map((token) => token.word)
    expect(out('Im wannnna')).toEqual(['i', 'am', 'want', 'to'])
    expect(out('I’m fixshure')).toEqual(['i', 'am', 'fixture'])
  })
})
