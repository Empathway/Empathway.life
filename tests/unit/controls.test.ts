import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Handwritten } from '../../components/paper/Handwritten'
import { Field } from '../../components/ui/Field'
import { fieldWiring } from '../../components/ui/fieldWiring'
import { countWords } from '../../lib/countWords'

describe('field wiring', () => {
  it('points at the error first, then the hint', () => {
    expect(fieldWiring('a', { hint: 'x', error: 'y' })).toMatchObject({ describedBy: 'a-error a-hint', invalid: true })
    expect(fieldWiring('a', { hint: 'x' })).toMatchObject({ describedBy: 'a-hint', invalid: undefined })
    expect(fieldWiring('a', { success: 'ok' }).describedBy).toBe('a-success')
    expect(fieldWiring('a', { success: 'ok', error: 'no' }).successId).toBeUndefined()
    expect(fieldWiring('a', {}).describedBy).toBeUndefined()
  })

  it('joins label, input, hint and error in the HTML', () => {
    const html = renderToStaticMarkup(createElement(Field, { id: 'mail', label: 'Email', type: 'email', name: 'email', hint: 'Once.', error: 'Email needs an @.' }))
    expect(html).toContain('<label for="mail"')
    expect(html).toMatch(/<input[^>]*id="mail"/)
    expect(html).toContain('aria-describedby="mail-error mail-hint"')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('id="mail-error"')
    expect(html).toContain('id="mail-hint"')
    expect(html).toContain('inputMode="email"')
    expect(html).toContain('autoComplete="email"')
  })

  it('has no dangling references when there is nothing to describe', () => {
    const html = renderToStaticMarkup(createElement(Field, { label: 'Name' }))
    expect(html).not.toContain('aria-describedby')
    expect(html).not.toContain('aria-invalid')
    const id = /for="([^"]+)"/.exec(html)![1]
    expect(html).toContain(`id="${id}"`)
  })
})

describe('handwriting', () => {
  it('counts words through line breaks and elements', () => {
    expect(countWords(['breathe in…', createElement('br'), 'breathe out'])).toBe(4)
    expect(countWords(createElement('s', null, 'fine'))).toBe(1)
    expect(countWords('— ♡ :)')).toBe(0)
  })

  it('warns in development over 8 words, and not at 8', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderToStaticMarkup(createElement(Handwritten, null, 'one two three four five six seven eight'))
    expect(warn).not.toHaveBeenCalled()
    renderToStaticMarkup(createElement(Handwritten, null, 'one two three four five six seven eight nine'))
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})
