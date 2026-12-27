import { expect, POSTS, test } from './test'

test.describe('Medium article', () => {
  test('renders the imported article', async ({ page }) => {
    await page.goto(`/blog/${POSTS.medium.slug}`)

    // Medium repeats the title as the first heading of the body; it is shown once.
    await expect(page.getByRole('heading', { name: POSTS.medium.title })).toHaveCount(1)
    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.medium.title }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'A section heading' })).toBeVisible()
    await expect(page.getByText('First point')).toBeVisible()

    const onMedium = page.getByRole('link', { name: 'Read on Medium' })
    await expect(onMedium).toHaveAttribute('href', /^https:\/\/medium\.com\//)
    await expect(onMedium).toHaveAttribute('target', '_blank')
  })

  test("drops Medium's tracking pixel", async ({ page }) => {
    await page.goto(`/blog/${POSTS.medium.slug}`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('img[src*="medium.com/_/stat"]')).toHaveCount(0)
  })

  test('still answers at the old long address', async ({ page }) => {
    const response = await page.goto(`/blog/${POSTS.medium.longSlug}`)

    expect(response?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.medium.title }),
    ).toBeVisible()
    // Both addresses name the short one as the page's real address.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`/blog/${POSTS.medium.slug}$`),
    )
  })

  test('marks a Thai article as Thai', async ({ page }) => {
    await page.goto(`/blog/${POSTS.mediumThai.slug}`)

    const title = page.getByRole('heading', { level: 1, name: POSTS.mediumThai.title })
    await expect(title).toBeVisible()
    await expect(title).toHaveAttribute('lang', 'th')
  })
})
