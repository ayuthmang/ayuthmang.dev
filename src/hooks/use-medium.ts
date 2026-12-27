import axios from 'axios'
import type { Item, RssToJsonMediumResponse } from './use-medium.types'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  extractImg,
  longSlugFromLink,
  slugFromLink,
  stripTrackingPixels,
} from '../lib/medium'

export { extractImg, slugFromLink }

const DEFAULT_FEED_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/{username}'

/**
 * Where the Medium feed is fetched from. `MEDIUM_FEED_URL` replaces the real
 * API with another address in the same response shape; the end-to-end tests
 * point it at a local server (see `e2e/mock-feed-server.mjs`) so they never
 * depend on Medium being reachable. `{username}` is filled in when present.
 */
export function mediumFeedUrl(username: string): string {
  const template = process.env.MEDIUM_FEED_URL || DEFAULT_FEED_URL
  return template.replace('{username}', username)
}

/** Give up on a hung request rather than stalling a build or a page. */
const REQUEST_TIMEOUT_MS = 10_000

export async function getLatestMediumPosts(username: string) {
  const response = await axios.get<RssToJsonMediumResponse>(
    mediumFeedUrl(username),
    { timeout: REQUEST_TIMEOUT_MS },
  )
  const responseData = response.data
  // rss2json reports some failures (bad feed, rate limit) as HTTP 200 with a
  // non-"ok" status and no items. Treat that as the failure it is.
  if (responseData.status !== 'ok' || !Array.isArray(responseData.items)) {
    throw new Error(
      `Medium feed responded with status "${String(responseData.status)}"`,
    )
  }
  responseData.items = responseData.items.map((item) => {
    return {
      ...item,
      // The feed's own tracking pixel must never be picked as the cover.
      thumbnail: extractImg(stripTrackingPixels(item.content)) || '',
    }
  })
  return responseData
}

export function useLatestMediumPosts(username: string) {
  const postsQuery = useSuspenseQuery({
    queryKey: ['medium', username],
    queryFn: () => getLatestMediumPosts(username),
    staleTime: 60 * 60 * 1000, // 1 hrs
  })

  return postsQuery
}

/**
 * How long one fetched copy of the feed is reused. A build renders the home
 * page, the blog list, the feed, the sitemap and two passes over every post;
 * without this each of them asked the API again (25 requests for 10 posts),
 * which is how builds ran into its rate limit.
 */
const FEED_TTL_MS = 5 * 60 * 1000
/** A failure is remembered briefly, so one outage is not retried per page. */
const FEED_FAILURE_TTL_MS = 30 * 1000

type FeedCacheEntry = { expires: number; items: Promise<Item[]> }
const feedCache = new Map<string, FeedCacheEntry>()

function loadMediumItems(username: string): Promise<Item[]> {
  const cached = feedCache.get(username)
  if (cached && cached.expires > Date.now()) return cached.items

  const items = getLatestMediumPosts(username).then((data) => data.items)
  const entry: FeedCacheEntry = { expires: Date.now() + FEED_TTL_MS, items }
  feedCache.set(username, entry)
  items.catch(() => {
    entry.expires = Date.now() + FEED_FAILURE_TTL_MS
  })
  return items
}

/** Forgets the cached feed. For tests. */
export function clearMediumFeedCache() {
  feedCache.clear()
}

/**
 * Fetches Medium posts but never throws — returns an empty list if the RSS
 * feed is unreachable (e.g. during a build with no network). Lets local MDX
 * posts render even when Medium is down.
 */
export async function getMediumItemsSafe(username: string): Promise<Item[]> {
  try {
    return await loadMediumItems(username)
  } catch (error) {
    console.warn(
      '[medium] failed to fetch posts, continuing without them:',
      error instanceof Error ? error.message : error,
    )
    return []
  }
}

/** Finds the item a slug refers to: the short post id or the legacy long slug. */
export function findMediumItemBySlug(items: Item[], slug: string): Item | null {
  let normalizedSlug = slug
  try {
    normalizedSlug = decodeURIComponent(slug)
  } catch {
    // Not valid percent-encoding: compare the raw value instead.
  }
  return (
    items.find((item) =>
      [slugFromLink(item.link), longSlugFromLink(item.link)].includes(
        normalizedSlug,
      ),
    ) ?? null
  )
}

/**
 * Like {@link getMediumPostBySlug} but never throws; returns `null` on failure.
 */
export async function getMediumPostBySlugSafe(username: string, slug: string) {
  try {
    return findMediumItemBySlug(await loadMediumItems(username), slug)
  } catch (error) {
    console.warn(
      '[medium] failed to fetch post by slug, continuing without it:',
      error instanceof Error ? error.message : error,
    )
    return null
  }
}

/**
 * Like {@link getMediumPostBySlugSafe} but lets a feed failure throw. `null`
 * then means one thing only: the feed loaded and has no such post. Callers
 * that answer `null` with a 404 need that difference, because a 404 is cached.
 */
export async function getMediumPostBySlugStrict(username: string, slug: string) {
  return findMediumItemBySlug(await loadMediumItems(username), slug)
}

/**
 * Finds a single Medium post by its slug.
 */
export async function getMediumPostBySlug(username: string, slug: string) {
  const { items } = await getLatestMediumPosts(username)
  return findMediumItemBySlug(items, slug)
}
