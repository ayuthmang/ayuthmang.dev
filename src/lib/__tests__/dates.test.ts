import { afterEach, describe, expect, test } from 'vitest'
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
})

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

  test('Shows the same day in zones behind and ahead of UTC', () => {
    for (const zone of ['America/Los_Angeles', 'Asia/Bangkok', 'Pacific/Kiritimati']) {
      process.env.TZ = zone
      expect(formatPostDate('2026-11-13')).toBe('November 13, 2026')
      expect(formatPostDate('2026-06-16 21:13:29')).toBe('June 16, 2026')
      expect(formatPostDate('2026-01-01 00:00:00')).toBe('January 1, 2026')
    }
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
