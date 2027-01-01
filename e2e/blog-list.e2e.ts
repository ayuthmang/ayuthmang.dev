import { expect, POSTS, test } from './test'

test.describe('blog list', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/blog')
  })

  test('lists local posts and Medium articles together', async ({ page }) => {
    const posts = page.getByRole('main').getByRole('listitem')

    const local = posts.filter({ hasText: POSTS.local.title })
    await expect(local).toBeVisible()
    await expect(local.getByText('Local', { exact: true })).toBeVisible()
    await expect(local.getByText(/\d+ min read/)).toBeVisible()

    const medium = posts.filter({ hasText: POSTS.medium.title })
    await expect(medium).toBeVisible()
    await expect(medium.getByText('Medium', { exact: true })).toBeVisible()
  })

  test('leaves drafts out', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
    await expect(page.getByText(POSTS.draft.title)).toHaveCount(0)
  })

  test('orders posts newest first', async ({ page }) => {
    const dates = await page
      .getByRole('main')
      .locator('time')
      .evaluateAll((times) => times.map((time) => time.getAttribute('datetime') ?? ''))

    expect(dates.length).toBeGreaterThan(1)
    const newestFirst = [...dates].sort((a, b) => Date.parse(b) - Date.parse(a))
    expect(dates).toEqual(newestFirst)
  })

  test('marks a Thai title as Thai', async ({ page }) => {
    const title = page.getByRole('heading', { level: 2, name: POSTS.mediumThai.title })

    await expect(title).toBeVisible()
    await expect(title).toHaveAttribute('lang', 'th')
  })

  test('shows in full a title that Medium cut short', async ({ page }) => {
    await expect(
      page.getByRole('heading', { level: 2, name: POSTS.mediumLongTitle.title }),
    ).toBeVisible()
    await expect(page.getByText(POSTS.mediumLongTitle.cutTitle)).toHaveCount(0)
  })

  test('a title opens the post', async ({ page }) => {
    await page.getByRole('link', { name: POSTS.local.title }).click()

    await expect(page).toHaveURL(`/blog/${POSTS.local.slug}`)
    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.local.title }),
    ).toBeVisible()
  })
})
