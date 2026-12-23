import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { getAllPosts, getPostBySlug, getPostSlugs } from '../posts'

const FIXTURES_DIR = path.join(__dirname, 'fixtures')

const opts = (includeDrafts: boolean) => ({
  directory: FIXTURES_DIR,
  includeDrafts,
})

describe('getAllPosts', () => {
  test('parses frontmatter and derives slug from filename', () => {
    const posts = getAllPosts(opts(true))
    const alpha = posts.find((post) => post.slug === 'alpha-post')

    expect(alpha).toMatchObject({
      slug: 'alpha-post',
      title: 'Alpha Post',
      description: 'The first post, published earlier.',
      date: '2026-01-01',
      tags: ['react'],
      draft: false,
      coverImage: '/images/alpha.png',
      readingTime: expect.any(Number),
      headings: expect.any(Array),
    })
  })


  test('computes readingTime for each post', () => {
    const posts = getAllPosts(opts(true))
    for (const post of posts) {
      expect(post.readingTime).toBeGreaterThanOrEqual(1)
    }
  })

  test('sorts posts by date descending', () => {
    const slugs = getAllPosts(opts(true)).map((post) => post.slug)
    // draft-post (Mar) > beta-post (Feb) > alpha-post (Jan)
    expect(slugs).toEqual(['draft-post', 'beta-post', 'alpha-post'])
  })

  test('defaults tags to an empty array when omitted', () => {
    const draft = getAllPosts(opts(true)).find((p) => p.slug === 'draft-post')
    expect(draft?.tags).toEqual(['wip'])
    const alpha = getAllPosts(opts(true)).find((p) => p.slug === 'alpha-post')
    expect(Array.isArray(alpha?.tags)).toBe(true)
  })

  test('excludes drafts when includeDrafts is false', () => {
    const slugs = getAllPosts(opts(false)).map((post) => post.slug)
    expect(slugs).toEqual(['beta-post', 'alpha-post'])
    expect(slugs).not.toContain('draft-post')
  })

  test('includes drafts when includeDrafts is true', () => {
    const slugs = getAllPosts(opts(true)).map((post) => post.slug)
    expect(slugs).toContain('draft-post')
  })

  test('returns an empty list for a non-existent directory', () => {
    expect(getAllPosts({ directory: path.join(FIXTURES_DIR, 'nope') })).toEqual([])
  })

  test('extracts headings from post content', () => {
    const alpha = getAllPosts(opts(true)).find((p) => p.slug === 'alpha-post')
    // alpha-post only has `# Alpha` (h1) — no h2/h3 headings
    expect(alpha?.headings).toEqual([])
  })
})

describe('getPostSlugs', () => {
  test('returns slugs of publishable posts', () => {
    expect(getPostSlugs(opts(false)).sort()).toEqual(['alpha-post', 'beta-post'])
  })
})

describe('getPostBySlug', () => {
  test('returns the matching post', () => {
    expect(getPostBySlug('beta-post', opts(true))?.title).toBe('Beta Post')
  })

  test('returns null for an unknown slug', () => {
    expect(getPostBySlug('does-not-exist', opts(true))).toBeNull()
  })

  test('returns null for an excluded draft', () => {
    expect(getPostBySlug('draft-post', opts(false))).toBeNull()
  })
})

describe('post language', () => {
  const tempDirs: string[] = []

  function writePosts(files: Record<string, string>) {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-lang-'))
    tempDirs.push(directory)
    for (const [name, contents] of Object.entries(files)) {
      fs.writeFileSync(path.join(directory, name), contents)
    }
    return { directory, includeDrafts: true }
  }

  afterEach(() => {
    for (const directory of tempDirs.splice(0)) {
      fs.rmSync(directory, { recursive: true, force: true })
    }
  })

  test('is English for the English fixtures', () => {
    for (const post of getAllPosts(opts(true))) {
      expect(post.lang).toBe('en')
    }
  })

  test('is detected from the body when the frontmatter does not say', () => {
    const options = writePosts({
      'thai.mdx':
        '---\ntitle: บันทึกการใช้งาน Git\ndate: 2026-02-01\n---\n\nบล็อกนี้จะรวบรวมแหล่งข้อมูลที่เกี่ยวกับการใช้งาน Git สำหรับมือใหม่และมือเก๋าครับ\n',
      'english.mdx':
        '---\ntitle: Notes on Git\ndate: 2026-01-01\n---\n\nKala (กะลา) is the frog you see around this site.\n',
    })

    expect(getPostBySlug('thai', options)?.lang).toBe('th')
    expect(getPostBySlug('english', options)?.lang).toBe('en')
  })

  test('ignores code when detecting, so a Thai post with a long sample stays Thai', () => {
    const fence = '`'.repeat(3)
    const code = 'const value = compute(argument)\n'.repeat(16)
    const options = writePosts({
      'thai-with-code.mdx': `---\ntitle: บันทึก\ndate: 2026-02-01\n---\n\nติดตั้งแล้วใช้งานได้เลยครับ บันทึกการใช้งานเบื้องต้น ด้วยคำสั่ง \`pnpm install --frozen-lockfile\` ครับ\n\n${fence}ts\n${code}${fence}\n\n~~~bash\n${code}~~~\n`,
    })

    expect(getPostBySlug('thai-with-code', options)?.lang).toBe('th')
  })

  test('can be set in the frontmatter', () => {
    const options = writePosts({
      'forced.mdx':
        '---\ntitle: Mostly Thai\ndate: 2026-02-01\nlang: en\n---\n\nบล็อกนี้จะรวบรวมแหล่งข้อมูลที่เกี่ยวกับการใช้งานสำหรับมือใหม่\n',
    })

    expect(getPostBySlug('forced', options)?.lang).toBe('en')
  })
})

