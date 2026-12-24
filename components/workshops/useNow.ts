'use client'

import { useEffect, useState } from 'react'

/**
 * The time, for dropping past workshops and dating stamps. The first render uses
 * the time the page was built, as the server did; then the visitor's clock.
 */
export function useNow(builtAt: number): number {
  const [now, setNow] = useState(builtAt)
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
