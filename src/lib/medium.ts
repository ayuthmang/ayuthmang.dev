/**
 * Pure helpers for cleaning up posts imported from the Medium feed.
 *
 * The feed hands over each article as one blob of HTML (the "description" is
 * the full article too), so summaries, titles and the article body all need
 * tidying before they are shown. Nothing here touches the network or `fs`.
 *
 * The HTML handling is deliberately conservative: it only ever removes exact,
 * well-known fragments or extracts plain text, and returns its input untouched
 * when the markup is not what it expects.
 */

export type PostLang = 'en' | 'th'

// ---------------------------------------------------------------------------
// Links and images
// ---------------------------------------------------------------------------

function stripQueryAndHash(value: string): string {
  return value.split('?')[0].split('#')[0]
}

/**
 * Derives a short URL-safe slug from a Medium article link.
 * Medium article URLs end with a stable post id after the final hyphen.
 */
export function slugFromLink(link: string): string {
  const lastSegment = stripQueryAndHash(link).split('/').filter(Boolean).pop() ?? ''
  if (!lastSegment) return ''

  const decodedSegment = decodeURIComponent(lastSegment)
  return decodedSegment.split('-').pop() ?? decodedSegment
}

/** The last path segment of a Medium link, decoded: the legacy long slug. */
export function longSlugFromLink(link: string): string {
  const lastSegment = stripQueryAndHash(link).split('/').filter(Boolean).pop() ?? ''
  return decodeURIComponent(lastSegment)
}

/** Returns the `src` of the first `<img>` in an HTML string, or `null`. */
export function extractImg(html: string): string | null {
  const regex = /<img[^>]*src\s*=\s*["']([^"']+)["']/i
  const match = html.match(regex)
  return match && match[1]
}

const IMG_TAG = /<img\b[^>]*>/gi
const TRACKING_PIXEL_SRC = /\bsrc\s*=\s*["']https:\/\/medium\.com\/_\/stat\?/i

/**
 * Removes Medium's 1x1 "post.clientViewed" tracking image, which the feed
 * appends to every article. Left in, it pings medium.com from every reader's
 * browser and could be mistaken for the article's cover.
 *
 * Two simple passes (find each `<img>`, then look at its `src`) rather than
 * one pattern, which backtracked badly on malformed markup.
 */
export function stripTrackingPixels(html: string): string {
  return html.replace(IMG_TAG, (tag) => (TRACKING_PIXEL_SRC.test(tag) ? '' : tag))
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

// A Map, not an object: a lookup like `&constructor;` must not reach
// `Object.prototype`.
const NAMED_ENTITIES = new Map<string, string>(Object.entries({
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  copy: '©',
  reg: '®',
  trade: '™',
  middot: '·',
  bull: '•',
  laquo: '«',
  raquo: '»',
  times: '×',
}))

function fromCodePoint(codePoint: number, original: string): string {
  const isValid =
    Number.isInteger(codePoint) &&
    codePoint > 0 &&
    codePoint <= 0x10ffff &&
    !(codePoint >= 0xd800 && codePoint <= 0xdfff)
  return isValid ? String.fromCodePoint(codePoint) : original
}

/**
 * Decodes the HTML entities that turn up in feed text. Runs in a single pass,
 * so `&amp;lt;` becomes `&lt;` rather than `<`. Unknown entities are kept.
 */
export function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);/gi,
    (original, body: string) => {
      if (body[0] === '#') {
        const isHex = body[1] === 'x' || body[1] === 'X'
        const codePoint = parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10)
        return fromCodePoint(codePoint, original)
      }
      return NAMED_ENTITIES.get(body.toLowerCase()) ?? original
    },
  )
}

/** Collapses runs of whitespace (including non-breaking spaces) and trims. */
function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Tidies a feed title: collapses ordinary whitespace and trims. One title in
 * the feed carries a doubled space where an emoji was dropped upstream.
 * Typographic spaces (e.g. the hair spaces Medium puts around a dash) are kept.
 */
export function cleanTitle(title: string): string {
  return title.replace(/[\t\n\r ]+/g, ' ').trim()
}

/** Plain text of an HTML fragment: tags removed, entities decoded. */
function fragmentToText(html: string): string {
  const withoutTags = html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '')
  return collapseWhitespace(decodeHtmlEntities(withoutTags))
}

function normalizeForComparison(text: string): string {
  return collapseWhitespace(text.normalize('NFKC')).toLowerCase()
}

/**
 * Whether two strings are the same title. Besides an exact match (ignoring
 * case and spacing) this accepts one being the other plus at most two trailing
 * characters, because the title in the feed's metadata can differ from the
 * heading inside the article by a stray character.
 */
export function isSameTitle(a: string, b: string): boolean {
  const left = Array.from(normalizeForComparison(a))
  const right = Array.from(normalizeForComparison(b))
  if (left.length === 0 || right.length === 0) return false

  const [shorter, longer] = left.length <= right.length ? [left, right] : [right, left]
  if (longer.length - shorter.length > 2) return false
  if (longer.length !== shorter.length && shorter.length < 8) return false
  return shorter.every((char, index) => char === longer[index])
}

// ---------------------------------------------------------------------------
// Article body
// ---------------------------------------------------------------------------

const LEADING_HEADING = /^\s*<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1\s*>/i

/**
 * Some imported articles open with a heading that repeats the title, so the
 * page showed it twice (once as the page `<h1>`, once in the body). Drops that
 * heading when, and only when, it is the first thing in the article and says
 * the same as the title.
 */
export function stripDuplicateTitleHeading(html: string, title: string): string {
  const match = LEADING_HEADING.exec(html)
  if (!match) return html
  if (!isSameTitle(fragmentToText(match[2]), title)) return html
  return html.slice(match[0].length)
}

/** Too short a stub could match an unrelated heading by accident. */
const MIN_TRUNCATED_TITLE_LENGTH = 20

/**
 * Medium cuts a long title short in its feed and ends it with "…", while the
 * article still opens with a heading carrying the title in full. Returns that
 * full title when the heading clearly continues the cut one; otherwise the
 * title as given.
 *
 * Besides showing the whole title, this lets `stripDuplicateTitleHeading`
 * recognise the heading: against the cut title it did not, and the page
 * showed the title twice.
 */
export function restoreTruncatedTitle(title: string, html: string): string {
  const cut = /^([\s\S]*?)\s*(?:…|\.{3})$/.exec(title)
  if (!cut) return title

  const stub = normalizeForComparison(cut[1])
  if (Array.from(stub).length < MIN_TRUNCATED_TITLE_LENGTH) return title

  const match = LEADING_HEADING.exec(html)
  if (!match) return title

  const heading = fragmentToText(match[2])
  return normalizeForComparison(heading).startsWith(stub) ? heading : title
}

/** Blocks whose text never belongs in a summary. */
const NON_PROSE_BLOCKS =
  /<(figure|figcaption|pre|script|style|iframe|svg|table|blockquote|ul|ol|h[1-6])\b[^>]*>[\s\S]*?<\/\1\s*>/gi
const PARAGRAPH = /<p\b[^>]*>([\s\S]*?)<\/p\s*>/gi

/**
 * The article's prose paragraphs as plain text, in order. Headings, figures
 * and their captions, code, lists, quotes and tables are skipped. Falls back
 * to the text of the whole fragment when it contains no `<p>` at all.
 */
export function htmlToParagraphs(html: string): string[] {
  const prose = html.replace(/<!--[\s\S]*?-->/g, '').replace(NON_PROSE_BLOCKS, ' ')

  const paragraphs: string[] = []
  for (const match of prose.matchAll(PARAGRAPH)) {
    const text = fragmentToText(match[1])
    if (text) paragraphs.push(text)
  }
  if (paragraphs.length > 0) return paragraphs

  const everything = collapseWhitespace(
    decodeHtmlEntities(prose.replace(/<[^>]*>/g, ' ')),
  )
  return everything ? [everything] : []
}

const TRAILING_PUNCTUATION = /[\s.,;:!?…\-–—([{“‘"']+$/

function hardCut(text: string, maxLength: number): string {
  // Grapheme-safe: never splits an emoji or a Thai consonant from its marks.
  let result = ''
  for (const { segment } of new Intl.Segmenter(undefined, {
    granularity: 'grapheme',
  }).segment(text)) {
    if (result.length + segment.length > maxLength) break
    result += segment
  }
  return result
}

/**
 * Shortens text to at most `maxLength` characters without cutting a word in
 * half, and marks the cut with an ellipsis. Word boundaries come from
 * `Intl.Segmenter`, so this also works for Thai, which has no spaces.
 */
export function truncateAtWord(text: string, maxLength: number): string {
  if (maxLength <= 0) return ''
  if (text.length <= maxLength) return text

  const budget = maxLength - 1 // room for the ellipsis
  let end = 0
  for (const { segment, index } of new Intl.Segmenter(undefined, {
    granularity: 'word',
  }).segment(text)) {
    if (index + segment.length > budget) break
    end = index + segment.length
  }

  const cut = (end > 0 ? text.slice(0, end) : hardCut(text, budget)).replace(
    TRAILING_PUNCTUATION,
    '',
  )
  return cut ? `${cut}…` : ''
}

export type ExcerptOptions = {
  /** Skipped if the article happens to open with a paragraph repeating it. */
  title?: string
  /** Defaults to 160, about what a search result or a two-line summary shows. */
  maxLength?: number
}

/**
 * Builds a readable one-or-two sentence summary from an article's HTML.
 * Whole paragraphs are joined by a space until the summary is a decent length
 * (60% of the limit), so a short opening line gets company but a full opening
 * paragraph is not followed by a scrap of the next one. Anything over the
 * limit is cut on a word boundary.
 */
export function buildExcerpt(html: string, options: ExcerptOptions = {}): string {
  const { title, maxLength = 160 } = options
  const longEnough = Math.floor(maxLength * 0.6)

  let text = ''
  for (const paragraph of htmlToParagraphs(html)) {
    if (title && isSameTitle(paragraph, title)) continue
    text = text ? `${text} ${paragraph}` : paragraph
    if (text.length >= longEnough) break
  }

  return truncateAtWord(text, maxLength)
}

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------

const CODE_AND_MARKUP = /<(pre|code|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<[^>]*>/gi

/**
 * Tells Thai writing from English by the share of Thai letters, so the page
 * can mark it with `lang="th"`. Thai posts here quote plenty of English terms
 * and still sit around 70% Thai; English posts have none.
 */
export function detectLang(text: string): PostLang {
  const prose = text.replace(CODE_AND_MARKUP, ' ')
  const thai = prose.match(/[\u0e00-\u0e7f]/g)?.length ?? 0
  const latin = prose.match(/[a-z]/gi)?.length ?? 0
  if (thai === 0) return 'en'
  return thai / (thai + latin) >= 0.3 ? 'th' : 'en'
}
