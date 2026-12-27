import { expect, POSTS, test } from './test'

test.describe('feeds for readers and search engines', () => {
  test('the RSS feed lists published posts only', async ({ request }) => {
    const response = await request.get('/feed.xml')

    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/rss+xml')

    const xml = await response.text()
    expect(xml).toContain('<rss')
    expect(xml).toContain(POSTS.local.title)
    expect(xml).toContain(POSTS.medium.title)
    expect(xml).toContain(POSTS.mediumThai.title)
    expect(xml).toContain(`/blog/${POSTS.medium.slug}`)
    expect(xml).not.toContain(POSTS.draft.title)
  })

  test('the sitemap lists published posts only', async ({ request }) => {
    const response = await request.get('/sitemap.xml')

    expect(response.status()).toBe(200)
    const xml = await response.text()
    expect(xml).toContain(`/blog/${POSTS.local.slug}`)
    expect(xml).toContain(`/blog/${POSTS.medium.slug}`)
    expect(xml).not.toContain(`/blog/${POSTS.draft.slug}`)
  })

  test('robots.txt points at the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt')

    expect(response.status()).toBe(200)
    expect(await response.text()).toMatch(/Sitemap: .*\/sitemap\.xml/)
  })

  test('every page advertises the feed', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.locator('link[rel="alternate"][type="application/rss+xml"]'),
    ).toHaveAttribute('href', /\/feed\.xml$/)
  })
})
