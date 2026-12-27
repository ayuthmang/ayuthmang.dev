import React from 'react'
import Link from 'next/link'
import { cn } from '@/utils'
import { Badge } from '@/components/ui/badge'
import { formatPostDate, toMachineDate } from '@/lib/dates'
import Image from 'next/image'

/** Cards stay compact: a few tags, then a count of the rest. */
const MAX_TAGS = 3

export type ArticleProps = {
  slug: string
  title: string
  /** As published, e.g. "2026-07-25" or "2026-06-16 21:13:29". */
  date: string
  categories: string[]
  thumbnail: string
  /** Language of the title, when it is not the page's. */
  lang?: string
  /** Load the cover eagerly; for the first card on the page. */
  preload?: boolean
}

function Article({
  slug,
  title,
  date,
  categories,
  thumbnail,
  lang,
  preload = false,
}: ArticleProps) {
  const visibleCategories = categories.slice(0, MAX_TAGS)
  const hiddenCount = categories.length - visibleCategories.length
  const titleId = React.useId()
  const dateId = React.useId()

  return (
    <Link
      href={`/blog/${slug}`}
      // The link wraps a whole <article>, and browsers then report its name
      // as empty: a screen reader announced each card as a bare "link". Name
      // it after the title, with the date as its description.
      aria-labelledby={titleId}
      aria-describedby={dateId}
      className={cn(
        'group -m-3 overflow-hidden rounded-lg p-3',
        'border border-transparent transition-all duration-300 ease-out',
        'hover:rounded-xl hover:bg-gray-300/50 hover:shadow-md hover:dark:bg-gray-200/20',
        'hover:-translate-y-0.5',
      )}
    >
      <article className="flex flex-col gap-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
          {/* Decorative: the title right below already names the post. */}
          <Image
            className={cn(
              'inline h-full w-full object-cover transition-all duration-500 ease-in-out',
              'brightness-90 group-hover:scale-105 group-hover:brightness-100',
            )}
            src={thumbnail}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
            alt=""
            preload={preload}
          />
        </div>
        <div className="flex flex-col gap-1">
          <time
            id={dateId}
            dateTime={toMachineDate(date)}
            className="text-muted-foreground text-sm"
          >
            {formatPostDate(date)}
          </time>
          <h3
            id={titleId}
            lang={lang}
            className="group-hover:text-primary font-bold transition-colors duration-300"
          >
            {title}
          </h3>
        </div>
        {visibleCategories.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {visibleCategories.map((category) => (
              <Badge key={`${slug}-${category}`} variant="secondary">
                {category}
              </Badge>
            ))}
            {hiddenCount > 0 ? (
              <span className="text-muted-foreground text-xs">
                +{hiddenCount}
                <span className="sr-only"> more</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </article>
    </Link>
  )
}

export default Article
