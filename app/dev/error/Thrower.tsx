'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export function Thrower() {
  const [broken, setBroken] = useState(false)
  if (broken) throw new Error('Made-up error from /dev/error')
  return <Button onClick={() => setBroken(true)}>Break this page</Button>
}
