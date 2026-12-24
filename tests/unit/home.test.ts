import { describe, expect, test } from 'vitest'
import { moodsFor, words } from '../../components/home/content'
import { pages } from '../../content/copy'

const links = (chat: boolean) => moodsFor(chat).flatMap((mood) => [mood.link, ...(mood.also ? [mood.also] : [])])

describe('the mood check', () => {
  test('has the nine moods of DESIGN.md 12.1, each leading where it says', () => {
    expect(moodsFor(true).map((mood) => [mood.word, mood.link.href, mood.also?.href])).toEqual([
      ['anxious', '/reset/breathe', undefined],
      ['tired', '/reset/breathe?minutes=2', undefined],
      ['overwhelmed', '/reset/ground', undefined],
      ['lonely', '/chat', '/help'],
      ['numb', '/reset/body-scan', undefined],
      ['sad', '/reset/write', undefined],
      ['restless', '/reset/timer?minutes=10', undefined],
      ['actually okay', '/reset/write', undefined],
      ['hopeful', '/reset/write', undefined],
    ])
  })

  test('never leads to chat while chat is off', () => {
    expect(links(false).map((link) => link.href)).not.toContain('/chat')
    expect(moodsFor(false).find((mood) => mood.id === 'lonely')!.link).toEqual({ label: 'Write it down', href: '/reset/write' })
  })

  test('links only to real pages, and no address holds a mood', () => {
    for (const chat of [true, false]) {
      for (const { href } of links(chat)) {
        const url = new URL(href, 'https://example.invalid')
        expect(Object.keys(pages)).toContain(url.pathname)
        expect([...url.searchParams.keys()].filter((key) => key !== 'minutes')).toEqual([])
        expect(url.hash).toBe('')
        for (const mood of words.mood.moods) expect(href).not.toContain(mood.id)
      }
    }
  })
})

test('public wording promises no chat', () => {
  expect(words.sheets.one.leadWithoutChat).not.toMatch(/talk/i)
  expect(words.rooms.leadWithoutChat).not.toMatch(/four/i)
})
