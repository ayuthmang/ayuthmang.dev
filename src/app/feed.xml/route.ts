import { SITE_NAME, SITE_URL, absoluteUrl, postUrl } from '@/constants'
import { getBlogPosts } from '@/lib/blog'
import { buildRssFeed, type FeedItem } from '@/lib/feed'

/** Prerender the feed at build time, the same way `sitemap.ts` is generated. */
export const dynamic = 'force-static'

export async function GET() {
  const items: FeedItem[] = (await getBlogPosts()).map((post) => ({
    title: post.title,
    url: postUrl(post.slug),
    description: post.description,
    date: post.date,
    tags: post.tags,
  }))

  const xml = buildRssFeed({
    title: SITE_NAME,
    description:
      'Writing about web development, TypeScript, and building things.',
    siteUrl: SITE_URL,
    feedUrl: absoluteUrl('/feed.xml'),
    items,
  })

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
