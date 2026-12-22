import { getMediumItemsSafe, slugFromLink } from '../hooks/use-medium'
import type { Item } from '../hooks/use-medium.types'
import { getAllPosts, type Post } from './posts'

export const MEDIUM_USERNAME = '@ayuthmang'

export type PostLanguage = 'en' | 'th'

/** One entry in a list of posts, whether it lives here or on Medium. */
export type PostListItem = {
  slug: string
  title: string
  description?: string
  isoDate: string
  displayDate: string
  tags: string[]
  lang: PostLanguage
  readingTime?: number
}

/** Posts are written in Thai or English; any Thai letter means Thai. */
export function detectLanguage(text: string): PostLanguage {
  return /[\u0E00-\u0E7F]/.test(text) ? 'th' : 'en'
}

/** "13 Nov 2026" in lists, "13 November 2026" at the top of an article. */
export function formatPostDate(
  value: string,
  month: 'short' | 'long' = 'short',
): string {
  // Read the calendar date as written, so the server's time zone can't shift it.
  const [year, monthNumber, day] = value.slice(0, 10).split('-').map(Number)
  const monthName = new Date(year, monthNumber - 1, day).toLocaleDateString(
    'en-US',
    { month },
  )
  return `${day} ${monthName} ${year}`
}

/** Tags out, whitespace collapsed, cut at a word boundary. */
export function excerpt(html: string, maxLength = 160): string {
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > maxLength / 2 ? lastSpace : maxLength)}…`
}

/** Merges local and Medium posts, newest first. Local wins on a slug clash. */
export function mergePosts(localPosts: Post[], items: Item[]): PostListItem[] {
  const local: PostListItem[] = localPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    isoDate: post.date,
    displayDate: formatPostDate(post.date),
    tags: post.tags,
    lang: detectLanguage(post.title),
    readingTime: post.readingTime,
  }))

  const localSlugs = new Set(local.map((post) => post.slug))
  const medium: PostListItem[] = items
    .map((item) => ({
      slug: slugFromLink(item.link),
      title: item.title,
      description: excerpt(item.description),
      isoDate: item.pubDate,
      displayDate: formatPostDate(item.pubDate),
      tags: item.categories,
      lang: detectLanguage(item.title),
    }))
    .filter((post) => !localSlugs.has(post.slug))

  return [...local, ...medium].sort(
    (a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime(),
  )
}

export async function getPostList(): Promise<PostListItem[]> {
  return mergePosts(getAllPosts(), await getMediumItemsSafe(MEDIUM_USERNAME))
}
