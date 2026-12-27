import { expect, POSTS, test } from './test'

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'blog list', path: '/blog' },
  { name: 'about', path: '/about' },
  { name: 'local post', path: `/blog/${POSTS.local.slug}` },
  // The fixture article carries a very long bare URL and a long code line.
  { name: 'Medium article', path: `/blog/${POSTS.medium.slug}` },
  // This one embeds a player that Medium sizes wider than a phone.
  { name: 'Medium article with an embed', path: `/blog/${POSTS.mediumLongTitle.slug}` },
  { name: 'Thai Medium article', path: `/blog/${POSTS.mediumThai.slug}` },
  { name: 'missing page', path: '/this-page-does-not-exist' },
]

test.describe('layout', () => {
  for (const { name, path } of PAGES) {
    test(`${name} fits the screen and loads without errors`, async ({
      page,
      pageErrors,
    }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('contentinfo')).toBeAttached()

      // Nothing may push the page wider than the screen.
      const overflow = await page.evaluate(() => {
        const root = document.documentElement
        return root.scrollWidth - root.clientWidth
      })
      expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0)

      // The header stays on top and inside the screen.
      const header = await page.getByRole('banner').boundingBox()
      const viewport = page.viewportSize()
      expect(header?.y).toBe(0)
      expect(header?.width).toBeLessThanOrEqual(viewport?.width ?? 0)

      expect(pageErrors).toEqual([])
    })
  }
})
