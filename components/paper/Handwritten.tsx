import type { ElementType, ReactNode } from 'react'
import { countWords, textOf } from '@/lib/countWords'

export const MAX_HAND_WORDS = 8

/**
 * The handwriting face. Decoration of at most 8 words: never instructions,
 * buttons, errors or anything about safety (DESIGN.md 6.3).
 */
export function Handwritten({ children, as: Tag = 'span', className = '' }: { children: ReactNode; as?: ElementType; className?: string }) {
  if (process.env.NODE_ENV !== 'production' && countWords(children) > MAX_HAND_WORDS) {
    console.warn(`Handwritten: more than ${MAX_HAND_WORDS} words: "${textOf(children)}"`)
  }
  return <Tag className={`handwritten ${className}`}>{children}</Tag>
}
