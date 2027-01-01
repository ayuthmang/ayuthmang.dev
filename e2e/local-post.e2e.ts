import type { Page } from '@playwright/test'
import { expect, hasFloatingOutline, OUTLINE_BREAKPOINT, POSTS, test } from './test'

const url = `/blog/${POSTS.local.slug}`

/** The second section heading of the post: far enough down to need a scroll. */
async function secondHeading(page: Page) {
  const heading = page.locator('#post-content h2').nth(1)
  const id = await heading.getAttribute('id')
  const text = (await heading.innerText()).trim()
  expect(id).toBeTruthy()
  return { heading, id: id as string, text }
}

test.describe('local post', () => {
  test('shows the title, date and reading time', async ({ page }) => {
    await page.goto(url)

    await expect(
      page.getByRole('heading', { level: 1, name: POSTS.local.title }),
    ).toBeVisible()
    const header = page.getByRole('main').locator('header')
    await expect(header.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}/)
    await expect(header.getByText(/\d+ min read/)).toBeVisible()
    await expect(page).toHaveTitle(new RegExp(POSTS.local.title.replace('?', '\\?')))
  })

  test('"Back to blog" returns to the list', async ({ page }) => {
    await page.goto(url)
    await page.getByRole('link', { name: 'Back to blog' }).click()
    await expect(page).toHaveURL('/blog')
  })

  test('"Read next" leads to another post', async ({ page }) => {
    await page.goto(url)

    const readNext = page.getByRole('link', { name: /Read next|All posts/ }).last()
    await readNext.scrollIntoViewIfNeeded()
    await readNext.click()

    await expect(page).not.toHaveURL(url)
    await expect(page).toHaveURL(/\/blog(\/.+)?$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('the sidebar outline jumps to a section', async ({ page }) => {
    test.skip(hasFloatingOutline(page), 'Small screens use the floating outline')

    await page.goto(url)
    const { heading, id, text } = await secondHeading(page)
    await expect(heading).not.toBeInViewport()

    const outline = page.getByRole('complementary', { name: 'Article outline' })
    await outline.getByRole('link', { name: text, exact: true }).click()

    await expect(heading).toBeInViewport()
    await expect(page).toHaveURL(`${url}#${id}`)
    await expect(
      outline.getByRole('link', { name: text, exact: true }),
    ).toHaveAttribute('aria-current', 'location')
  })

  test('the floating outline opens a sheet and jumps to a section', async ({ page }) => {
    test.skip(!hasFloatingOutline(page), 'Wide screens show the outline in a sidebar')

    await page.goto(url)
    const { heading, id, text } = await secondHeading(page)
    const pill = page.getByRole('button', { name: /^Table of contents/ })

    // Hidden until the reader has started, then back when they scroll up.
    await expect(pill).not.toBeInViewport()
    await page.evaluate(() => window.scrollTo(0, 900))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800)
    await page.evaluate(() => window.scrollTo(0, 500))
    await expect(pill).toBeInViewport()

    await pill.click()
    const sheet = page.getByRole('dialog', { name: 'On this page' })
    await expect(sheet).toBeVisible()

    await sheet.getByRole('link', { name: text, exact: true }).click()

    await expect(sheet).toBeHidden()
    await expect(heading).toBeInViewport()
    await expect(page).toHaveURL(`${url}#${id}`)
  })

  test('the outline sheet closes with its button', async ({ page }) => {
    test.skip(!hasFloatingOutline(page), 'Wide screens show the outline in a sidebar')

    await page.goto(url)
    await page.evaluate(() => window.scrollTo(0, 900))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800)
    await page.evaluate(() => window.scrollTo(0, 500))

    await page.getByRole('button', { name: /^Table of contents/ }).click()
    const sheet = page.getByRole('dialog', { name: 'On this page' })
    await sheet.getByRole('button', { name: 'Close table of contents' }).click()

    await expect(sheet).toBeHidden()
    // The page scrolls again once the sheet has let go of it.
    await page.evaluate(() => window.scrollTo(0, 1200))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  })

  test('the outline sheet closes when the screen grows wide enough for the sidebar', async ({
    page,
  }) => {
    test.skip(!hasFloatingOutline(page), 'Wide screens show the outline in a sidebar')

    await page.goto(url)
    await page.evaluate(() => window.scrollTo(0, 900))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800)
    await page.evaluate(() => window.scrollTo(0, 500))
    await page.getByRole('button', { name: /^Table of contents/ }).click()
    const sheet = page.getByRole('dialog', { name: 'On this page' })
    await expect(sheet).toBeVisible()

    const { height } = page.viewportSize()!
    await page.setViewportSize({ width: OUTLINE_BREAKPOINT + 176, height })

    await expect(sheet).toBeHidden()
    await expect(page.getByRole('complementary', { name: 'Article outline' })).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 1500))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  })

  test('at the end of a post nothing covers the footer links', async ({ page }) => {
    await page.goto(url)

    // Read to the very end, the way a reader does: downwards.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 2,
        ),
      )
      .toBe(true)

    // The floating outline stays away here; it used to sit on these links.
    if (hasFloatingOutline(page)) {
      await expect(
        page.getByRole('button', { name: /^Table of contents/, includeHidden: true }),
      ).not.toBeInViewport()
    }

    const footer = page.getByRole('navigation', { name: 'Footer' })
    for (const name of ['Blog', 'About', 'RSS', 'GitHub', 'Medium', 'DEV', 'LinkedIn']) {
      const link = footer.getByRole('link', { name })
      await expect(link).toBeInViewport()
      // A trial click fails if anything else would receive the tap.
      await link.click({ trial: true })
    }
  })

  test('a draft has no page', async ({ page }) => {
    const response = await page.goto(`/blog/${POSTS.draft.slug}`)
    expect(response?.status()).toBe(404)
  })
})
