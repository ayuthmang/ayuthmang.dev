'use client'

import Link from 'next/link'
import React from 'react'
import type { PostListItem } from '@/lib/post-list'
import { cn } from '@/utils'

type Filter = 'all' | PostListItem['lang']

const LANGUAGE_COLOR: Record<PostListItem['lang'], string> = {
  en: 'bg-lang-en',
  th: 'bg-lang-th',
}

const FILTERS: { value: Filter; label: string; lang?: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'en', label: 'English' },
  { value: 'th', label: 'ไทย', lang: 'th' },
]

export type PostListProps = {
  heading: string
  posts: PostListItem[]
  /** Also show each post's description and tags. */
  detailed?: boolean
}

/** Every post on one line each, with a filter once there are two languages. */
export function PostList({ heading, posts, detailed = false }: PostListProps) {
  const [filter, setFilter] = React.useState<Filter>('all')
  const isBilingual = new Set(posts.map((post) => post.lang)).size > 1
  const visible = posts.filter(
    (post) => filter === 'all' || post.lang === filter,
  )

  return (
    <section>
      <div className="border-foreground flex flex-wrap items-center justify-between gap-4 border-b-3 pb-4">
        <h2 className="font-header text-[26px] leading-tight font-bold">
          {heading}
        </h2>
        {isBilingual ? (
          <div
            role="group"
            aria-label="Filter posts by language"
            className="flex gap-2"
          >
            {FILTERS.map(({ value, label, lang }) => (
              <button
                key={value}
                type="button"
                lang={lang}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  'border-foreground focus-visible:outline-ring min-h-11 cursor-pointer border-2 px-4 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2',
                  filter === value
                    ? 'bg-foreground text-background'
                    : 'hover:bg-accent',
                )}
              >
                {value === 'all' ? null : (
                  <span
                    aria-hidden
                    className={cn(
                      'mr-2 inline-block size-2.5',
                      LANGUAGE_COLOR[value],
                    )}
                  />
                )}
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <ul>
        {visible.map((post) => (
          <li
            key={post.slug}
            className="flex flex-col gap-x-8 gap-y-1 border-b py-5 md:flex-row md:items-baseline"
          >
            <time
              dateTime={post.isoDate}
              className="text-muted-foreground w-34 shrink-0 tabular-nums"
            >
              <span
                aria-hidden
                className={cn(
                  'mr-3 inline-block size-2.5',
                  LANGUAGE_COLOR[post.lang],
                )}
              />
              {post.displayDate}
            </time>
            <div className="min-w-0 flex-1">
              <Link
                href={`/blog/${post.slug}`}
                lang={post.lang}
                className="font-header hover:text-link focus-visible:outline-ring block text-[21px] leading-[1.45] font-semibold underline-offset-4 hover:underline focus-visible:outline-3"
              >
                {post.title}
              </Link>
              {detailed && post.description ? (
                <p
                  lang={post.lang}
                  className="mt-1.5 line-clamp-2 max-w-[42em]"
                >
                  {post.description}
                </p>
              ) : null}
              {detailed && post.tags.length > 0 ? (
                <p className="text-muted-foreground mt-1.5 text-[15px]">
                  {post.tags.join(', ')}
                </p>
              ) : null}
            </div>
            <span
              lang={post.lang}
              className="text-muted-foreground w-16 shrink-0 max-md:hidden"
            >
              {post.lang === 'th' ? 'ไทย' : 'English'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PostList
