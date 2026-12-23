/**
 * The one place the site's address and identity are written down. Moving to a
 * custom domain means changing `SITE_URL` here and nowhere else.
 */
export const SITE_URL = 'https://ayuthmang-dev.vercel.app'
export const SITE_HOST = new URL(SITE_URL).host
export const SITE_NAME = 'Ayuth Mangmesap'
export const MEDIUM_USERNAME = '@ayuthmang'

/** Absolute URL of a path on this site, e.g. `absoluteUrl('/blog')`. */
export function absoluteUrl(path = ''): string {
  if (!path || path === '/') return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Absolute URL of a blog post. */
export function postUrl(slug: string): string {
  return `${SITE_URL}/blog/${slug}`
}

/** The site-wide share image, rendered by `src/app/opengraph-image.tsx`. */
export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image',
  type: 'image/png',
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}, senior software engineer`,
}

/**
 * Open Graph fields every page shares. Next.js replaces a parent's whole
 * `openGraph` object when a page sets its own, so pages spread this in rather
 * than silently losing the site name and share image.
 */
export const OPEN_GRAPH_BASE = {
  siteName: SITE_NAME,
  locale: 'en_US',
  images: [DEFAULT_OG_IMAGE],
}
