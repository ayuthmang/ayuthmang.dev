import { describe, expect, test } from 'vitest'
import type { Item } from '../../hooks/use-medium.types'
import { langAttribute, mergeBlogPosts, nextBlogPost, toMediumArticle } from '../blog'
import type { Post } from '../posts'

const PIXEL =
  '<img src="https://medium.com/_/stat?event=post.clientViewed&amp;referrerSource=full_rss&amp;postId=baddf986e059" width="1" height="1" alt="">'

function mediumItem(overrides: Partial<Item> = {}): Item {
  return {
    title: 'Dive Into The Web Anti-Debugger\u200a—\u200aHow Does It Work',
    pubDate: '2025-11-03 15:12:15',
    link: 'https://medium.com/ayuth/dive-into-the-web-anti-debugger-how-does-it-work-baddf986e059?source=rss-37b3ab8c5bd------2',
    guid: 'https://medium.com/p/baddf986e059',
    author: 'Ayuth Mangmesap',
    thumbnail: 'https://cdn-images-1.medium.com/max/783/1*cover.png',
    description: '',
    content: `<h3>Dive Into The Web Anti-Debugger — How Does It Work</h3><figure><img alt="" src="https://cdn-images-1.medium.com/max/783/1*cover.png"><figcaption>Image from Unsplash</figcaption></figure><p>Recently, I was navigating the internet while developer tools were still open to inspect the site&#39;s content.</p><p>Second paragraph.</p>${PIXEL}<hr><p>Footer</p>`,
    enclosure: {},
    categories: ['anti-debugger', 'web-development'],
    ...overrides,
  }
}

function localPost(overrides: Partial<Post> = {}): Post {
  return {
    slug: 'fire-and-then-what',
    title: 'FIRE and then what?',
    description: 'A Korean BBQ dinner and one question.',
    date: '2026-11-13',
    tags: ['fire'],
    draft: false,
    coverImage: '/images/fire-and-then-what-cover.png',
    lang: 'en',
    readingTime: 5,
    headings: [],
    ...overrides,
  }
}

describe('nextBlogPost', () => {
  const posts = mergeBlogPosts(
    [localPost(), localPost({ slug: 'older', date: '2023-10-10' })],
    [mediumItem()],
  )

  test('uses the same order and canonical slugs as the mixed blog index', () => {
    expect(nextBlogPost(posts, 'fire-and-then-what')?.slug).toBe('baddf986e059')
    expect(nextBlogPost(posts, 'baddf986e059')?.slug).toBe('older')
  })

  test('never sends a reader back to the same article', () => {
    expect(nextBlogPost([posts[0], ...posts], posts[0].slug)).toBe(posts[1])
  })

  test('falls back to the index for the last, only or missing post', () => {
    expect(nextBlogPost(posts, 'older')).toBeUndefined()
    expect(nextBlogPost([posts[0]], posts[0].slug)).toBeUndefined()
    expect(nextBlogPost(posts, 'missing')).toBeUndefined()
    expect(nextBlogPost([], 'missing')).toBeUndefined()
  })
})

describe('toMediumArticle', () => {
  test('Produces a clean article from a raw feed item', () => {
    const article = toMediumArticle(mediumItem())

    expect(article).toMatchObject({
      slug: 'baddf986e059',
      title: 'Dive Into The Web Anti-Debugger\u200a—\u200aHow Does It Work',
      date: '2025-11-03 15:12:15',
      tags: ['anti-debugger', 'web-development'],
      source: 'Medium',
      lang: 'en',
      cover: 'https://cdn-images-1.medium.com/max/783/1*cover.png',
      author: 'Ayuth Mangmesap',
    })
  })

  test('Summarises from the prose, not the repeated title or the caption', () => {
    expect(toMediumArticle(mediumItem()).description).toBe(
      "Recently, I was navigating the internet while developer tools were still open to inspect the site's content.",
    )
  })

  test('Drops the duplicate title heading and the tracking pixel from the body', () => {
    const { html } = toMediumArticle(mediumItem())

    expect(html.startsWith('<figure>')).toBe(true)
    expect(html).not.toContain('<h3>')
    expect(html).not.toContain('medium.com/_/stat')
    expect(html).toContain('<p>Second paragraph.</p>')
    expect(html.endsWith('<hr><p>Footer</p>')).toBe(true)
  })

  test('Marks Thai articles as Thai', () => {
    const article = toMediumArticle(
      mediumItem({
        title: 'ติดตั้งและใช้งาน GitKraken CLI',
        content:
          '<p>หลายท่านประสบปัญหาในการติดตั้งและใช้งาน ดังนั้นผมจึงเขียนบันทึกไว้เบื้องต้นสำหรับติดตั้ง GitKraken CLI ครับ</p>',
      }),
    )

    expect(article.lang).toBe('th')
  })

  test('Has no cover or description when the feed gives none', () => {
    const article = toMediumArticle(
      mediumItem({ thumbnail: '', content: '<figure></figure>', categories: [] }),
    )

    expect(article.cover).toBeUndefined()
    expect(article.description).toBeUndefined()
    expect(article.tags).toEqual([])
  })
})

describe('mergeBlogPosts', () => {
  test('Sorts local and Medium posts together, newest first', () => {
    const posts = mergeBlogPosts(
      [
        localPost({ slug: 'newest', date: '2026-11-13' }),
        localPost({ slug: 'oldest', date: '2020-01-01' }),
      ],
      [
        mediumItem({
          pubDate: '2026-06-16 21:13:29',
          link: 'https://medium.com/ayuth/middle-aaaaaaaaaaaa',
        }),
        mediumItem({
          pubDate: '2025-11-03 15:12:15',
          link: 'https://medium.com/ayuth/older-bbbbbbbbbbbb',
        }),
      ],
    )

    expect(posts.map((post) => post.slug)).toEqual([
      'newest',
      'aaaaaaaaaaaa',
      'bbbbbbbbbbbb',
      'oldest',
    ])
    expect(posts.map((post) => post.source)).toEqual([
      'Local',
      'Medium',
      'Medium',
      'Local',
    ])
  })

  test('A local post wins over a Medium item with the same slug', () => {
    const posts = mergeBlogPosts(
      [localPost({ slug: 'baddf986e059', title: 'Local version' })],
      [mediumItem()],
    )

    expect(posts).toHaveLength(1)
    expect(posts[0]).toMatchObject({ title: 'Local version', source: 'Local' })
  })

  test('Carries the list fields and leaves the article body behind', () => {
    const [local, medium] = mergeBlogPosts([localPost()], [mediumItem()])

    expect(local).toEqual({
      slug: 'fire-and-then-what',
      title: 'FIRE and then what?',
      description: 'A Korean BBQ dinner and one question.',
      date: '2026-11-13',
      tags: ['fire'],
      source: 'Local',
      lang: 'en',
      cover: '/images/fire-and-then-what-cover.png',
      readingTime: 5,
    })
    expect(medium).not.toHaveProperty('html')
    expect(medium).not.toHaveProperty('readingTime')
  })

  test('Skips a Medium item whose link yields no slug', () => {
    expect(mergeBlogPosts([], [mediumItem({ link: '' })])).toEqual([])
  })

  test('Is empty when there is nothing to merge', () => {
    expect(mergeBlogPosts([], [])).toEqual([])
  })
})

describe('langAttribute', () => {
  test('Only marks text that is not in the page language', () => {
    expect(langAttribute('th')).toBe('th')
    expect(langAttribute('en')).toBeUndefined()
  })
})
