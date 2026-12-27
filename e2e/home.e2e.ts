import { expect, POSTS, test } from './test'

test.describe('home page', () => {
  test('introduces the author and shows the latest posts', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', { level: 1, name: "Hi, I'm Ayuth." }),
    ).toBeVisible()

    const cards = page.getByRole('main').getByRole('article')
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeLessThanOrEqual(6)

    // Local posts and Medium articles share one list.
    await expect(
      page.getByRole('heading', { level: 3, name: POSTS.local.title }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: POSTS.medium.title }),
    ).toBeVisible()
  })

  test('a post card opens the post', async ({ page }) => {
    await page.goto('/')

    // The whole card is one link; its title is the part readers aim for.
    await page.getByRole('heading', { level: 3, name: POSTS.medium.title }).click()

    await expect(page).toHaveURL(`/blog/${POSTS.medium.slug}`)
    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.medium.title }),
    ).toBeVisible()
  })

  test('"All posts" and "More about me" lead on', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'All posts' }).click()
    await expect(page).toHaveURL('/blog')

    await page.goto('/')
    await page.getByRole('link', { name: 'More about me' }).click()
    await expect(page).toHaveURL('/about')
  })
})
