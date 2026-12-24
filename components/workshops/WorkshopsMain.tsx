import { pages } from '@/content/copy'
import type { Card } from '@/lib/workshops/card'
import { Board } from './Board'
import { NotTherapy } from './Parts'
import { words } from './words'
import './workshops.css'

export function WorkshopsMain({ cards, base = '/workshops', children }: { cards: Card[]; base?: string; children?: React.ReactNode }) {
  return (
    <main id="main" className="workshops">
      <h1>{pages['/workshops'].h1}</h1>
      <p className="workshops-intro">{words.intro}</p>
      <Board cards={cards} builtAt={Date.now()} base={base} />
      {children}
      <NotTherapy />
    </main>
  )
}
