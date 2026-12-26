'use client'

import React, { useState } from 'react'
import { cn } from '@/utils'
import styles from './six-seven.module.css'

/**
 * A small easter egg for `.mdx` posts. A yellow squiggle hints that "67" is interactive;
 * click or tap to make it wobble like the meme:
 *
 * `I had more than <SixSeven /> slides.`
 */
export function SixSeven() {
  const [plays, setPlays] = useState(0)

  return (
    <button
      type="button"
      onClick={() => setPlays((count) => count + 1)}
      className="relative cursor-pointer touch-manipulation"
    >
      {/* A new key restarts the animation on every click. */}
      <span key={plays} className={cn(plays > 0 && styles.playing)}>
        <span className={styles.digit}>6</span>
        <span className={styles.digit}>7</span>
      </span>
      {/* Keep the hand-drawn cue outside the keyed, animated digits. */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 28 7"
        preserveAspectRatio="none"
        className={cn(styles.underline, 'text-amber-600 dark:text-yellow-400')}
        fill="none"
      >
        <path
          d="M1.1 3 C3.8 3 4.2 5 6.6 5 S10.3 1 13 1 S16.7 5 19.4 5 S23.1 1 26.9 2.6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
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
