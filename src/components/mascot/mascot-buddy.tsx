'use client'

import React from 'react'
import { cn } from '@/utils'
import { Mascot } from './mascot'
import { MascotBubble } from './mascot-bubble'
import { MascotGaze } from './mascot-gaze'
import { useGreeting } from './use-greeting'
import styles from './mascot-buddy.module.css'

export type MascotBuddyProps = {
  /** Rendered width in CSS pixels. Use a multiple of 16. */
  size?: number
  className?: string
}

/**
 * Kala as a little companion: his eyes follow the pointer, and when you click
 * or tap him he hops and says hi.
 */
export function MascotBuddy({ size = 96, className }: MascotBuddyProps) {
  const { greeting, greet } = useGreeting()

  return (
    <span className={cn('inline-flex flex-col items-center gap-2', className)}>
      <MascotBubble greeting={greeting} />
      <button
        type="button"
        onClick={greet}
        aria-label="Say hi to Kala"
        className="cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
      >
        {/* The key restarts the hop on every click. */}
        <span
          key={greeting?.id ?? 'resting'}
          className={cn('block', greeting && styles.hop)}
        >
          {greeting ? (
            <Mascot pose="happy" size={size} />
          ) : (
            <MascotGaze size={size} />
          )}
        </span>
      </button>
    </span>
  )
}

export default MascotBuddy
