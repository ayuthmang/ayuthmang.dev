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

  test('restores a title that Medium cut short, and shows it once', async ({ page }) => {
    await page.goto(`/blog/${POSTS.mediumLongTitle.slug}`)

    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.mediumLongTitle.title }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: POSTS.mediumLongTitle.title }),
    ).toHaveCount(1)
    await expect(page).toHaveTitle(new RegExp(POSTS.mediumLongTitle.title))
  })

  test('keeps an embedded player inside the screen', async ({ page }) => {
    await page.goto(`/blog/${POSTS.mediumLongTitle.slug}`)

    // Medium hands the player over 854px wide.
    const player = page.getByRole('main').locator('iframe')
    await expect(player).toBeAttached()
    const box = await player.boundingBox()
    const viewport = page.viewportSize()

    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width)
  })

  test('marks a Thai article as Thai', async ({ page }) => {
    await page.goto(`/blog/${POSTS.mediumThai.slug}`)

    const title = page.getByRole('heading', { level: 1, name: POSTS.mediumThai.title })
    await expect(title).toBeVisible()
    await expect(title).toHaveAttribute('lang', 'th')
  })
})
