/**
 * The site's one list of posts: local MDX posts and the articles imported
 * from Medium, merged, cleaned up and sorted. The home page, the blog list,
 * the RSS feed, the sitemap and the post pages all read from here, so they
 * cannot disagree about which posts exist, what they are called or what order
 * they come in.
 */
import { MEDIUM_USERNAME } from '../constants/site.constants'
import {
  getMediumItemsSafe,
  getMediumPostBySlugSafe,
  getMediumPostBySlugStrict,
} from '../hooks/use-medium'
import type { Item } from '../hooks/use-medium.types'
import { byNewestFirst } from './dates'
import {
  buildExcerpt,
  cleanTitle,
  detectLang,
  restoreTruncatedTitle,
  slugFromLink,
  stripDuplicateTitleHeading,
  stripTrackingPixels,
  type PostLang,
} from './medium'
import { getAllPosts, type Post } from './posts'

export type BlogPostSource = 'Local' | 'Medium'

export type BlogPost = {
  slug: string
  title: string
  description?: string
  /** As published: "YYYY-MM-DD" for local posts, UTC "YYYY-MM-DD HH:MM:SS" for Medium. */
  date: string
  tags: string[]
  source: BlogPostSource
  lang: PostLang
  /** Cover image URL or path, when the post has one. */
  cover?: string
  /** Minutes. Only known for local posts. */
  readingTime?: number
}

/** A Medium article ready to render: the list fields plus its cleaned-up body. */
export type MediumArticle = BlogPost & {
  source: 'Medium'
  author: string
  /** The article on medium.com. */
  link: string
  html: string
}

function localToBlogPost(post: Post): BlogPost {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    tags: post.tags,
    source: 'Local',
    lang: post.lang,
    cover: post.coverImage,
    readingTime: post.readingTime,
  }
}

type CleanedItem = { title: string; body: string }

function cleanItem(item: Item): CleanedItem {
  const body = stripTrackingPixels(item.content)
  return { title: restoreTruncatedTitle(cleanTitle(item.title), body), body }
}

function mediumToBlogPost(item: Item, { title, body }: CleanedItem): BlogPost {
  return {
    slug: slugFromLink(item.link),
    title,
    description: buildExcerpt(body, { title }) || undefined,
    date: item.pubDate,
    tags: item.categories ?? [],
    source: 'Medium',
    lang: detectLang(body),
    cover: item.thumbnail || undefined,
  }
}

/** Turns a raw feed item into a clean article. */
export function toMediumArticle(item: Item): MediumArticle {
  const cleaned = cleanItem(item)

  return {
    ...mediumToBlogPost(item, cleaned),
    source: 'Medium',
    author: item.author,
    link: item.link,
    html: stripDuplicateTitleHeading(cleaned.body, cleaned.title),
  }
}

/**
 * Merges local posts with Medium items, newest first. A local post wins over
 * a Medium item with the same slug.
 */
export function mergeBlogPosts(localPosts: Post[], mediumItems: Item[]): BlogPost[] {
  const local = localPosts.map(localToBlogPost)
  const localSlugs = new Set(local.map((post) => post.slug))

  const medium = mediumItems
    .map((item) => mediumToBlogPost(item, cleanItem(item)))
    .filter((post) => post.slug && !localSlugs.has(post.slug))

  return [...local, ...medium].sort(byNewestFirst)
}

/** Every publishable post, newest first. Never throws: see `getMediumItemsSafe`. */
export async function getBlogPosts(): Promise<BlogPost[]> {
  return mergeBlogPosts(getAllPosts(), await getMediumItemsSafe(MEDIUM_USERNAME))
}

/** Follow the blog index in order. At the end, send the reader back to the index. */
export function nextBlogPost(posts: BlogPost[], slug: string): BlogPost | undefined {
  const index = posts.findIndex((post) => post.slug === slug)
  if (index < 0) return undefined
  return posts.slice(index + 1).find((post) => post.slug !== slug)
}

/**
 * The Medium article behind a slug (its short id, or the legacy long slug),
 * or `null` if there is none or the feed cannot be reached.
 */
export async function getMediumArticle(slug: string): Promise<MediumArticle | null> {
  const item = await getMediumPostBySlugSafe(MEDIUM_USERNAME, slug)
  return item ? toMediumArticle(item) : null
}

/**
 * The same, but throws when the feed cannot be reached, so `null` only ever
 * means "the feed has no such post". The post page uses this: answering a
 * feed hiccup with `notFound()` got that 404 cached, and a real article then
 * stayed "not found" long after the feed was back.
 */
export async function getMediumArticleOrThrow(slug: string): Promise<MediumArticle | null> {
  const item = await getMediumPostBySlugStrict(MEDIUM_USERNAME, slug)
  return item ? toMediumArticle(item) : null
}

/**
 * Value for a `lang` attribute on a post's text: set only when the post is
 * not in the page's own language (`<html lang="en">`).
 */
export function langAttribute(lang: PostLang): PostLang | undefined {
  return lang === 'en' ? undefined : lang
}
