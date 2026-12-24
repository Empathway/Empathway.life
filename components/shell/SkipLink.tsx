import { shared } from '@/content/copy'

export function SkipLink() {
  return (
    <a className="skip-link" href="#main">
      {shared.header.skip}
    </a>
  )
}
