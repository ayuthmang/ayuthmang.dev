import type { MetadataRoute } from 'next'
import { SITE_URL, absoluteUrl, postUrl } from '@/constants'
import { getBlogPosts } from '@/lib/blog'
import { parsePostDate } from '@/lib/dates'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getBlogPosts()

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: postUrl(post.slug),
    lastModified: parsePostDate(post.date) ?? undefined,
    changeFrequency: post.source === 'Local' ? 'monthly' : 'yearly',
    priority: post.source === 'Local' ? 0.7 : 0.6,
  }))

  // The home page and the blog list change when a post is published, not on
  // every build, so they carry the newest post's date.
  const newestPost = posts[0] ? (parsePostDate(posts[0].date) ?? undefined) : undefined

  return [
    {
      url: SITE_URL,
      lastModified: newestPost,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: absoluteUrl('/blog'),
      lastModified: newestPost,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/about'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...postEntries,
  ]
}
