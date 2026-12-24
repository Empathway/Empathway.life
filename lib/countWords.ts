import { isValidElement, type ReactNode } from 'react'

/** Words in everything a node would print, for the 8-word rule on handwriting. */
export function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return node.type === 'br' ? ' ' : textOf(node.props.children)
  }
  return ''
}

export const countWords = (node: ReactNode): number =>
  textOf(node).split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
