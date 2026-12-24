import type { Card } from '@/lib/workshops/card'
import { OneWorkshop } from './OneWorkshop'
import { NotTherapy } from './Parts'
import { words } from './words'
import './workshops.css'

export function WorkshopMain({ card, base = '/workshops' }: { card: Card; base?: string }) {
  return (
    <main id="main" className="workshops workshops-one">
      <p>
        <a className="workshops-link" href={base}>
          {words.back}
        </a>
      </p>
      <h1>{card.title}</h1>
      <OneWorkshop card={card} builtAt={Date.now()} />
      <NotTherapy />
    </main>
  )
}
