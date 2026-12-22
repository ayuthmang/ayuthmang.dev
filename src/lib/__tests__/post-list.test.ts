import { describe, expect, test } from 'vitest'
import type { Item } from '../../hooks/use-medium.types'
import type { Post } from '../posts'
import {
  detectLanguage,
  excerpt,
  formatPostDate,
  mergePosts,
} from '../post-list'

const local = (slug: string, title: string, date: string): Post => ({
  slug,
  title,
  date,
  tags: [],
  draft: false,
  readingTime: 3,
  headings: [],
})

const medium = (id: string, title: string, pubDate: string): Item => ({
  title,
  pubDate,
  link: `https://medium.com/@ayuthmang/some-title-${id}?source=rss`,
  guid: id,
  author: 'Ayuth',
  thumbnail: '',
  description: '<p>Hello</p>',
  content: '',
  enclosure: {},
  categories: ['git'],
})

describe('detectLanguage', () => {
  test.each([
    ['Better Way To Copy Large Files to the Server', 'en'],
    ['ติดตั้งและใช้งาน GitKraken CLI', 'th'],
    ['Theme ที่ดีที่สุดของ VSCode ในปีนี้', 'th'],
  ])('%s is %s', (title, expected) => {
    expect(detectLanguage(title)).toBe(expected)
  })
})

describe('formatPostDate', () => {
  test('handles both the local and the Medium date formats', () => {
    expect(formatPostDate('2026-06-16 09:00:00')).toBe('16 Jun 2026')
    expect(formatPostDate('2026-11-13', 'long')).toBe('13 November 2026')
  })
})

describe('excerpt', () => {
  test('strips tags and collapses whitespace', () => {
    expect(excerpt('<p>One</p>\n<p>two   three</p>')).toBe('One two three')
  })

  test('cuts long text at a word boundary', () => {
    expect(excerpt('aaaa bbbb cccc dddd', 12)).toBe('aaaa bbbb…')
  })

  test('still cuts Thai text, which has no spaces between words', () => {
    expect(excerpt('ก'.repeat(50), 20)).toBe(`${'ก'.repeat(20)}…`)
  })
})

describe('mergePosts', () => {
  test('sorts local and Medium posts together, newest first', () => {
    const posts = mergePosts(
      [local('fire', 'FIRE and then what?', '2026-11-13')],
      [
        medium('aaa', 'Old', '2024-03-01 10:00:00'),
        medium('bbb', 'New', '2026-12-01 10:00:00'),
      ],
    )
    expect(posts.map((post) => post.slug)).toEqual(['bbb', 'fire', 'aaa'])
  })

  test('keeps the local post when a slug exists in both places', () => {
    const posts = mergePosts(
      [local('aaa', 'Local copy', '2026-01-01')],
      [medium('aaa', 'Medium copy', '2026-01-01 10:00:00')],
    )
    expect(posts.map((post) => post.title)).toEqual(['Local copy'])
  })
})
