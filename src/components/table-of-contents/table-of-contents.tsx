'use client'

import React from 'react'
import type { Heading } from '@/lib/headings'
import type { SectionPosition } from './table-of-contents.utils'
import { MobileOutline } from './mobile-outline'
import { Outline, OutlineFooter, OutlineHeader } from './outline'
import {
  scrollBehavior,
  usePinnedIndex,
  useReadingState,
} from './use-reading-state'

type TableOfContentsProps = {
  headings: Heading[]
  /** id of the element wrapping the article body; progress is measured against it */
  contentId: string
  /** Estimated reading time in minutes */
  readingTime: number
}

export function TableOfContents({
  headings,
  contentId,
  readingTime,
}: TableOfContentsProps) {
  const reading = useReadingState(headings, contentId)
  const [pinnedIndex, pin] = usePinnedIndex()
  const { progress } = reading
  const section: SectionPosition =
    pinnedIndex === null
      ? reading.section
      : {
          index: pinnedIndex,
          fraction:
            reading.section.index === pinnedIndex
              ? reading.section.fraction
              : 0,
        }

  const jumpTo = (id: string, index: number) => {
    const target = document.getElementById(id)
    if (!target) return
    pin(index)
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() })
    history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    )
  }

  return (
    <div className="contents">
      {/* Small screens: a progress bar under the header plus a floating outline button. */}
      <div
        aria-hidden
        className="bg-link fixed inset-x-0 top-(--navbar-height) z-10 h-1 lg:hidden"
        style={{
          clipPath: `inset(0 ${100 - progress * 100}% 0 0)`,
        }}
      />
      <MobileOutline
        headings={headings}
        section={section}
        progress={progress}
        readingTime={readingTime}
        onJump={jumpTo}
        onBackToTop={backToTop}
      />

      <aside aria-label="Article outline" className="hidden lg:block">
        <div className="sticky top-24">
          <OutlineHeader
            className="mb-4"
            progress={progress}
            title={
              <p className="font-header text-lg font-bold">On this page</p>
            }
          />
          {headings.length > 0 ? (
            <Outline
              headings={headings}
              section={section}
              progress={progress}
              onJump={jumpTo}
              className="max-h-[calc(100vh-16rem)]"
            />
          ) : null}
          <OutlineFooter
            className="mt-5"
            progress={progress}
            readingTime={readingTime}
            onBackToTop={backToTop}
          />
        </div>
      </aside>
    </div>
  )
}
