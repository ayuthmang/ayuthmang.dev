import React from 'react'
import { cn } from '@/utils'

export type TimelineProps = {
  /** Optional note shown above the timeline, e.g. the time zone. */
  caption?: string
  children: React.ReactNode
}

export type TimelineDayProps = {
  /** Short date label, e.g. "Tue 1 Dec". */
  date: string
  /** Optional subtitle for the day, e.g. "Scheduling day". */
  title?: string
  children?: React.ReactNode
}

export type TimelineEventProps = {
  /** Clock time, e.g. "14:46". Omit for an untimed event. */
  time?: string
  /** Emphasise a key moment with a filled dot and a tinted card. */
  highlight?: boolean
  children: React.ReactNode
}

/**
 * A vertical timeline for `.mdx` posts:
 *
 * <Timeline caption="All times are Bangkok time.">
 *   <TimelineDay date="Tue 1 Dec" title="Scheduling day">
 *     <TimelineEvent time="14:46" highlight>The go-ahead.</TimelineEvent>
 *   </TimelineDay>
 * </Timeline>
 */
export function Timeline({ caption, children }: TimelineProps) {
  return (
    <div className="not-prose my-8">
      {caption ? <p className="text-muted-foreground mb-4 text-sm">{caption}</p> : null}
      <ol className="border-border relative ml-2 border-l-2">{children}</ol>
    </div>
  )
}

export function TimelineDay({ date, title, children }: TimelineDayProps) {
  return (
    <li className="mb-8 ml-6 last:mb-0">
      <span
        className="border-background bg-primary absolute -left-[9px] mt-1 size-4 rounded-full border-4"
        aria-hidden
      />
      <h3 className="text-base font-semibold leading-snug">
        {date}
        {title ? <span className="text-muted-foreground font-normal"> · {title}</span> : null}
      </h3>
      {children ? <ol className="mt-3 flex flex-col gap-2">{children}</ol> : null}
    </li>
  )
}

export function TimelineEvent({ time, highlight = false, children }: TimelineEventProps) {
  return (
    <li
      className={cn(
        'flex gap-3 rounded-lg border p-3 text-sm',
        highlight ? 'border-amber-500/40 bg-amber-500/10' : 'border-border',
      )}
    >
      <span
        className={cn(
          'w-12 shrink-0 font-mono tabular-nums',
          highlight ? 'font-semibold text-amber-600 dark:text-amber-400' : 'text-muted-foreground',
        )}
      >
        {time ?? '—'}
      </span>
      <div className="[&>p]:m-0 [&>p:not(:last-child)]:mb-2">{children}</div>
    </li>
  )
}

export default Timeline
