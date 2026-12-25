'use client'

import React, { useState } from 'react'
import { cn } from '@/utils'
import styles from './six-seven.module.css'

/**
 * A small easter egg for `.mdx` posts. It reads as a plain "67" until it is
 * clicked or tapped, then it wobbles like the meme:
 *
 * `I had more than <SixSeven /> slides.`
 */
export function SixSeven() {
  const [plays, setPlays] = useState(0)

  return (
    <button
      type="button"
      onClick={() => setPlays((count) => count + 1)}
      className="relative cursor-text touch-manipulation"
    >
      {/* A new key restarts the animation on every click. */}
      <span key={plays} className={cn(plays > 0 && styles.playing)}>
        <span className={styles.digit}>6</span>
        <span className={styles.digit}>7</span>
      </span>
      {plays > 0 ? (
        <span
          key={`pop-${plays}`}
          aria-hidden
          className={cn(styles.pop, 'text-xs font-bold text-amber-600 dark:text-amber-400')}
        >
          67 67
        </span>
      ) : null}
    </button>
  )
}

export default SixSeven
