'use client'

import React from 'react'
import { ArrowUpIcon } from '@radix-ui/react-icons'
import { Mascot, type MascotPose } from '@/components/mascot'
import { cn } from '@/utils'
import type { Heading } from '@/lib/headings'
import {
  minutesLeft,
  railOffset,
  type SectionPosition,
} from './table-of-contents.utils'

/** How far the rail runs past the last item, so "finished" has its own spot. */
const RAIL_TAIL = 30

/** x-centre of the rail inside the outline. */
const RAIL_X = 16

/** Kala's width on the rail; two screen pixels per sprite pixel. */
const KALA_WIDTH = 32
const KALA_HEIGHT = 26

/** A small overshoot, for things that settle into place. */
export const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

/**
 * Item typography per context. `firstLineCenter` is where the rail node sits:
 * the vertical centre of the item's first line, including any top padding.
 */
const SIZES = {
  /** Desktop sidebar */
  sm: {
    list: 'space-y-4',
    item: 'leading-6',
    depth: { 2: 'pl-11 text-base', 3: 'pl-14 text-[15px]' },
    firstLineCenter: 12,
  },
  /** Mobile sheet: 40px rows so every item is an easy tap target */
  lg: {
    list: '',
    item: 'py-2 leading-6',
    depth: { 2: 'pl-12 text-base', 3: 'pl-16 text-[15px]' },
    firstLineCenter: 20,
  },
} as const

type OutlineSize = keyof typeof SIZES

type RailNode = { y: number; depth: Heading['depth'] }
type RailLayout = { nodes: RailNode[]; end: number }

/** Measures where each outline item sits so the rail can line up with it. */
function useRailLayout(
  containerRef: React.RefObject<HTMLDivElement | null>,
  headings: Heading[],
  firstLineCenter: number,
): RailLayout | null {
  const [layout, setLayout] = React.useState<RailLayout | null>(null)

  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const measure = () => {
      const items = Array.from(
        container.querySelectorAll<HTMLElement>('[data-toc-item]'),
      )
      if (items.length === 0) {
        setLayout(null)
        return
      }
      const last = items[items.length - 1]
      setLayout({
        nodes: items.map((item, i) => ({
          y: item.offsetTop + firstLineCenter,
          depth: headings[i]?.depth ?? 2,
        })),
        end: last.offsetTop + last.offsetHeight + RAIL_TAIL,
      })
    }

    measure()
    // Re-measure when web fonts load or the outline re-wraps.
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [containerRef, headings, firstLineCenter])

  return layout
}

type OutlineProps = {
  headings: Heading[]
  section: SectionPosition
  progress: number
  onJump: (id: string, index: number) => void
  size?: OutlineSize
  /** Extra classes for the scroll container, typically its max height */
  className?: string
}

/** The heading list with its progress rail. Shared by the sidebar and the mobile sheet. */
export function Outline({
  headings,
  section,
  progress,
  onJump,
  size = 'sm',
  className,
}: OutlineProps) {
  const sizing = SIZES[size]
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const railRef = React.useRef<HTMLDivElement>(null)
  const layout = useRailLayout(railRef, headings, sizing.firstLineCenter)
  const activeIndex = section.index

  // Keep the current item in view when the outline is taller than its box.
  React.useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller || activeIndex < 0) return
    const item =
      scroller.querySelectorAll<HTMLElement>('[data-toc-item]')[activeIndex]
    if (!item) return
    const { offsetTop, offsetHeight } = item
    if (offsetTop < scroller.scrollTop) {
      scroller.scrollTop = offsetTop
    } else if (
      offsetTop + offsetHeight >
      scroller.scrollTop + scroller.clientHeight
    ) {
      scroller.scrollTop = offsetTop + offsetHeight - scroller.clientHeight
    }
  }, [activeIndex])

  return (
    <nav aria-label="Table of contents">
      {/* Side padding leaves room for the active nudge, top padding for Kala. */}
      <div
        ref={scrollRef}
        className={cn(
          '-mx-2 overflow-x-hidden overflow-y-auto overscroll-contain px-2 pt-3 pb-3',
          className,
        )}
      >
        <div
          ref={railRef}
          className="relative"
          style={{ paddingBottom: RAIL_TAIL }}
        >
          {layout ? (
            <Rail
              layout={layout}
              pose={railPose(progress)}
              progressY={railOffset(
                layout.nodes.map((node) => node.y),
                layout.end,
                section,
              )}
            />
          ) : null}
          <ul className={sizing.list}>
            {headings.map((heading, i) => {
              const isActive = i === activeIndex
              return (
                <li key={heading.id} data-toc-item>
                  <a
                    href={`#${heading.id}`}
                    onClick={(event) => {
                      if (!document.getElementById(heading.id)) return
                      event.preventDefault()
                      onJump(heading.id, i)
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    style={{ transitionTimingFunction: SPRING }}
                    className={cn(
                      'block rounded-sm transition-[color,translate] duration-500 motion-reduce:transition-none',
                      'focus-visible:outline-ring focus-visible:outline-3',
                      sizing.item,
                      sizing.depth[heading.depth],
                      isActive
                        ? 'text-foreground translate-x-1 font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:translate-x-0.5',
                    )}
                  >
                    {heading.text}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </nav>
  )
}

/** Title on the left, progress ring + percentage on the right. */
export function OutlineHeader({
  title,
  progress,
  className,
}: {
  title: React.ReactNode
  progress: number
  className?: string
}) {
  const percent = Math.round(progress * 100)
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      {title}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="text-muted-foreground flex items-center gap-1.5 text-sm tabular-nums"
      >
        <ProgressRing value={progress} />
        <span className="w-9 text-right">{percent}%</span>
      </div>
    </div>
  )
}

/** "N min left" on the left, back-to-top on the right. */
export function OutlineFooter({
  progress,
  readingTime,
  onBackToTop,
  className,
}: {
  progress: number
  readingTime: number
  onBackToTop: () => void
  className?: string
}) {
  const showBackToTop = progress > 0.05
  const status =
    progress >= 1
      ? 'All done'
      : progress > 0
        ? `${minutesLeft(readingTime, progress)} min left`
        : `${readingTime} min read`

  return (
    <div
      className={cn(
        'text-muted-foreground flex items-center justify-between gap-3 border-t pt-4 text-sm',
        className,
      )}
    >
      <span aria-live="polite">{status}</span>
      <button
        type="button"
        onClick={onBackToTop}
        tabIndex={showBackToTop ? 0 : -1}
        aria-hidden={!showBackToTop}
        className={cn(
          'group hover:text-foreground inline-flex items-center gap-1 rounded-sm transition-[opacity,color] duration-300',
          'focus-visible:outline-ring focus-visible:outline-3',
          showBackToTop ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        Back to top
        <ArrowUpIcon className="size-3.5 transition-transform group-hover:-translate-y-0.5" />
      </button>
    </div>
  )
}

/** Kala starts under his shell, climbs out to read, and grins at the end. */
function railPose(progress: number): MascotPose {
  if (progress <= 0) return 'shell'
  return progress >= 1 ? 'happy' : 'idle'
}

/**
 * The outline's spine: a track with a square per heading. The track and the
 * squares fill in as the reader passes them, and Kala marks the spot.
 */
function Rail({
  layout,
  progressY,
  pose,
}: {
  layout: RailLayout
  progressY: number
  pose: MascotPose
}) {
  const { nodes, end } = layout
  const start = nodes[0].y

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span
        className="bg-border absolute w-0.5"
        style={{ left: RAIL_X - 1, top: start, height: end - start }}
      />
      <span
        className="bg-ground absolute w-0.5"
        style={{ left: RAIL_X - 1, top: start, height: progressY - start }}
      />
      {nodes.map((node, i) => {
        const size = node.depth === 2 ? 10 : 6
        return (
          <span
            key={i}
            className={cn(
              'absolute',
              node.y <= progressY ? 'bg-ground' : 'bg-border',
            )}
            style={{
              top: node.y - size / 2,
              left: RAIL_X - size / 2,
              width: size,
              height: size,
            }}
          />
        )
      })}
      <span
        className="absolute top-0 flex items-end transition-transform duration-100 ease-linear motion-reduce:transition-none"
        style={{
          left: RAIL_X - KALA_WIDTH / 2,
          height: KALA_HEIGHT,
          transform: `translateY(${progressY - KALA_HEIGHT / 2}px)`,
        }}
      >
        <Mascot pose={pose} size={KALA_WIDTH} />
      </span>
    </div>
  )
}

export function ProgressRing({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const radius = 7
  const circumference = 2 * Math.PI * radius

  return (
    <svg
      viewBox="0 0 18 18"
      className={cn('size-[18px] -rotate-90', className)}
      aria-hidden
    >
      <circle
        cx="9"
        cy="9"
        r={radius}
        fill="none"
        strokeWidth="2.5"
        className="stroke-border"
      />
      {value > 0 ? (
        <circle
          cx="9"
          cy="9"
          r={radius}
          fill="none"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value)}
          className="stroke-link transition-[stroke-dashoffset] duration-150 ease-out motion-reduce:transition-none"
        />
      ) : null}
    </svg>
  )
}
