import { cn } from '@/utils'
import styles from './mascot-buddy.module.css'
import type { Greeting } from './use-greeting'

/**
 * The speech bubble above Kala. The slot keeps its height, so a greeting
 * never shifts the layout.
 */
export function MascotBubble({ greeting }: { greeting: Greeting | null }) {
  return (
    <span aria-live="polite" className="flex h-8 items-end">
      {greeting ? (
        <span
          key={greeting.id}
          className={cn(
            styles.bubble,
            'rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-gray-900 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100',
          )}
        >
          {greeting.text}
        </span>
      ) : null}
    </span>
  )
}
