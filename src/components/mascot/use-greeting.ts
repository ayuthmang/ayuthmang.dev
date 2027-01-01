'use client'

import React from 'react'
import { MASCOT_GREETINGS } from './mascot.utils'

export const GREETING_DURATION_MS = 1800

export type Greeting = { id: number; text: string }

/** Kala's greetings, one after another, each shown for a moment. */
export function useGreeting() {
  const [greeting, setGreeting] = React.useState<Greeting | null>(null)
  const count = React.useRef(0)
  const timeout = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  )

  React.useEffect(() => () => clearTimeout(timeout.current), [])

  const greet = React.useCallback(() => {
    const id = count.current++
    setGreeting({ id, text: MASCOT_GREETINGS[id % MASCOT_GREETINGS.length] })
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setGreeting(null), GREETING_DURATION_MS)
  }, [])

  return { greeting, greet }
}
