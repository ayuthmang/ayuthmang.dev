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

    // The whole card is one link, named after the post alone.
    await page.getByRole('link', { name: POSTS.medium.title, exact: true }).click()

    await expect(page).toHaveURL(`/blog/${POSTS.medium.slug}`)
    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.medium.title }),
    ).toBeVisible()
  })

  test('every post card is a link named after its post', async ({ page }) => {
    await page.goto('/')

    const cards = page.getByRole('main').getByRole('link').filter({
      has: page.getByRole('article'),
    })
    await expect(cards.first()).toBeVisible()

    for (const card of await cards.all()) {
      const title = (await card.getByRole('heading', { level: 3 }).innerText()).trim()
      await expect(card).toHaveAccessibleName(title)
    }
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
