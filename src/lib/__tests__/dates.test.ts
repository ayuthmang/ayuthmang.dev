import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  byNewestFirst,
  formatPostDate,
  parsePostDate,
  postTimestamp,
  toMachineDate,
} from '../dates'

const originalTimeZone = process.env.TZ

afterEach(() => {
  if (originalTimeZone === undefined) delete process.env.TZ
  else process.env.TZ = originalTimeZone
  vi.resetModules()
})

/**
 * Loads a fresh copy of the module as if the machine were in `zone`. The
 * formatter is created when the module loads, so changing TZ afterwards would
 * not show whether it depends on the machine's zone.
 */
async function loadDatesIn(zone: string) {
  process.env.TZ = zone
  vi.resetModules()
  return import('../dates')
}

const ZONES = ['America/Los_Angeles', 'Asia/Bangkok', 'Pacific/Kiritimati']

describe('parsePostDate', () => {
  test('Reads a plain date as UTC midnight', () => {
    expect(parsePostDate('2026-11-13')?.toISOString()).toBe(
      '2026-11-13T00:00:00.000Z',
    )
  })

  test('Reads a Medium timestamp without a zone as UTC', () => {
    expect(parsePostDate('2026-06-16 21:13:29')?.toISOString()).toBe(
      '2026-06-16T21:13:29.000Z',
    )
  })

  test('Reads a zoneless timestamp as UTC whatever the machine zone is', () => {
    process.env.TZ = 'America/Los_Angeles'
    expect(parsePostDate('2026-06-16 21:13:29')?.toISOString()).toBe(
      '2026-06-16T21:13:29.000Z',
    )
    process.env.TZ = 'Asia/Bangkok'
    expect(parsePostDate('2026-06-16T21:13')?.toISOString()).toBe(
      '2026-06-16T21:13:00.000Z',
    )
  })

  test('Respects an explicit zone', () => {
    expect(parsePostDate('2026-06-16T21:13:29+07:00')?.toISOString()).toBe(
      '2026-06-16T14:13:29.000Z',
    )
    expect(
      parsePostDate('Tue, 16 Jun 2026 21:13:29 GMT')?.toISOString(),
    ).toBe('2026-06-16T21:13:29.000Z')
  })

  test('Ignores surrounding whitespace', () => {
    expect(parsePostDate('  2026-11-13 ')?.toISOString()).toBe(
      '2026-11-13T00:00:00.000Z',
    )
  })

  test('Returns null for something that is not a date', () => {
    expect(parsePostDate('soon')).toBeNull()
    expect(parsePostDate('')).toBeNull()
    expect(parsePostDate('2026-13-45')).toBeNull()
  })
})

describe('formatPostDate', () => {
  test('Formats a plain date', () => {
    expect(formatPostDate('2026-11-13')).toBe('November 13, 2026')
  })

  test('Formats a Medium timestamp', () => {
    expect(formatPostDate('2026-06-16 21:13:29')).toBe('June 16, 2026')
  })

  test('Shows the same day in zones behind and ahead of UTC', async () => {
    for (const zone of ZONES) {
      const dates = await loadDatesIn(zone)

      expect(dates.formatPostDate('2026-11-13')).toBe('November 13, 2026')
      expect(dates.formatPostDate('2026-06-16 21:13:29')).toBe('June 16, 2026')
      expect(dates.formatPostDate('2026-01-01 00:00:00')).toBe('January 1, 2026')
      expect(dates.formatPostDate('2026-12-31 23:59:59')).toBe('December 31, 2026')
    }
  })

  test('Keeps the written day for other zoneless shapes, in any zone', async () => {
    for (const zone of ZONES) {
      const dates = await loadDatesIn(zone)

      expect(dates.formatPostDate('Jan 5, 2026')).toBe('January 5, 2026')
      expect(dates.formatPostDate('2026/01/05')).toBe('January 5, 2026')
      expect(dates.formatPostDate('January 5, 2026 23:30')).toBe('January 5, 2026')
      expect(dates.toMachineDate('Jan 5, 2026')).toBe('2026-01-05T00:00:00.000Z')
    }
  })

  test('Still honours a zone when one is written', async () => {
    const dates = await loadDatesIn('Asia/Bangkok')

    // 21:13 at +07:00 on the 16th is 14:13 UTC on the 16th...
    expect(dates.formatPostDate('2026-06-16T21:13:29+07:00')).toBe('June 16, 2026')
    // ...and 03:00 at +07:00 on the 16th is still the 15th in UTC.
    expect(dates.formatPostDate('Tue, 16 Jun 2026 03:00:00 +0700')).toBe('June 15, 2026')
    expect(dates.formatPostDate('Tue, 16 Jun 2026 21:13:29 GMT')).toBe('June 16, 2026')
  })

  test('Falls back to the raw value instead of printing Invalid Date', () => {
    expect(formatPostDate('soon')).toBe('soon')
  })
})

describe('toMachineDate', () => {
  test('Keeps a plain date as a plain date', () => {
    expect(toMachineDate('2026-11-13')).toBe('2026-11-13')
  })

  test('Turns a Medium timestamp into an ISO 8601 instant', () => {
    expect(toMachineDate('2026-06-16 21:13:29')).toBe('2026-06-16T21:13:29.000Z')
  })

  test('Returns undefined for an unparseable value', () => {
    expect(toMachineDate('soon')).toBeUndefined()
    expect(toMachineDate('2026-13-45')).toBeUndefined()
  })
})

describe('postTimestamp and byNewestFirst', () => {
  test('Orders mixed date shapes newest first', () => {
    const posts = [
      { date: '2025-11-03 14:49:10' },
      { date: '2026-11-13' },
      { date: '2025-11-03 15:12:15' },
      { date: '2026-06-16 21:13:29' },
    ]

    expect([...posts].sort(byNewestFirst).map((post) => post.date)).toEqual([
      '2026-11-13',
      '2026-06-16 21:13:29',
      '2025-11-03 15:12:15',
      '2025-11-03 14:49:10',
    ])
  })

  test('Puts an unparseable date last instead of breaking the sort', () => {
    const posts = [{ date: 'soon' }, { date: '2026-01-01' }]

    expect(postTimestamp('soon')).toBe(0)
    expect([...posts].sort(byNewestFirst).map((post) => post.date)).toEqual([
      '2026-01-01',
      'soon',
    ])
  })
})
