import Article from '@/components/article'
import React from 'react'
import { getBlogPosts, langAttribute } from '@/lib/blog'

const FALLBACK_COVER = '/images/post-placeholder.svg'

export type ArticleGridProps = {
  /** Show only the newest `limit` posts. Omit to show all of them. */
  limit?: number
}

export async function ArticleGrid({ limit }: ArticleGridProps) {
  const posts = await getBlogPosts()
  const visiblePosts = limit === undefined ? posts : posts.slice(0, limit)

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(275px,1fr))] gap-4 lg:gap-6">
      {visiblePosts.map((post, index) => (
        <Article
          key={`${post.source}-${post.slug}`}
          slug={post.slug}
          title={post.title}
          date={post.date}
          categories={post.tags}
          thumbnail={post.cover ?? FALLBACK_COVER}
          lang={langAttribute(post.lang)}
          // The first cover is the largest thing above the fold.
          preload={index === 0}
        />
      ))}
    </div>
  )
}

export default ArticleGrid
