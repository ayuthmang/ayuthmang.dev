/**
 * Date helpers for post metadata.
 *
 * Post dates arrive in two shapes: MDX frontmatter (`2026-07-25`) and the
 * Medium feed via rss2json (`2026-06-16 21:13:29`, which is UTC but carries
 * no zone). `new Date()` reads the first as UTC and the second as *local*
 * time, and `toLocaleDateString()` then formats in the machine's zone, so the
 * same post could land on a different day depending on where the build runs.
 * Everything here parses and formats in UTC instead.
 */

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/
const ZONELESS_DATE_TIME =
  /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/
/** Ends with Z, GMT, UTC, or a numeric offset after a time (e.g. "21:13:29 +0700"). */
const HAS_ZONE =
  /(?:Z|GMT|UTC?|\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?\s?[+-]\d{2}:?\d{2})(?:\s*\([^)]*\))?\s*$/i

const longDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

/**
 * Parses a post date, treating values without a zone as UTC. Returns `null`
 * when the value is not a date at all.
 */
export function parsePostDate(value: string): Date | null {
  const trimmed = value.trim()

  let date: Date
  if (DATE_ONLY.test(trimmed)) {
    date = new Date(`${trimmed}T00:00:00Z`)
  } else {
    const zoneless = ZONELESS_DATE_TIME.exec(trimmed)
    if (zoneless) {
      date = new Date(`${zoneless[1]}T${zoneless[2]}Z`)
    } else {
      // Any other shape ("Jan 5, 2026", "2026/01/05"): let the engine read
      // it, then, unless it names a zone, take what it read as UTC as well.
      date = new Date(trimmed)
      if (!Number.isNaN(date.getTime()) && !HAS_ZONE.test(trimmed)) {
        date = wallClockAsUtc(date)
      }
    }
  }

  return Number.isNaN(date.getTime()) ? null : date
}

/** Re-reads a date's local calendar and clock fields as if they were UTC. */
function wallClockAsUtc(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
      date.getSeconds(),
      date.getMilliseconds(),
    ),
  )
}

/** Milliseconds since the epoch, or 0 for an unparseable date, for sorting. */
export function postTimestamp(value: string): number {
  return parsePostDate(value)?.getTime() ?? 0
}

/** Sort comparator: newest post first. */
export function byNewestFirst(a: { date: string }, b: { date: string }): number {
  return postTimestamp(b.date) - postTimestamp(a.date)
}

/**
 * Human-readable date, e.g. "November 13, 2026". Falls back to the raw value
 * rather than printing "Invalid Date".
 */
export function formatPostDate(value: string): string {
  const date = parsePostDate(value)
  return date ? longDateFormatter.format(date) : value
}

/**
 * Machine-readable value for `<time dateTime>` and Open Graph: a plain date
 * stays a plain date, anything with a time becomes a full ISO 8601 instant.
 * Returns `undefined` for an unparseable date so the attribute is omitted.
 */
export function toMachineDate(value: string): string | undefined {
  const trimmed = value.trim()
  if (DATE_ONLY.test(trimmed)) {
    return parsePostDate(trimmed) ? trimmed : undefined
  }
  return parsePostDate(trimmed)?.toISOString()
}
