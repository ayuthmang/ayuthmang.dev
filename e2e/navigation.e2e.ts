import { expect, hasMenuButton, MENU_BREAKPOINT, test } from './test'

test.describe('site navigation', () => {
  test('the header leads to the blog and the about page', async ({ page }) => {
    test.skip(hasMenuButton(page), 'Small screens use the menu instead')

    await page.goto('/')
    const header = page.getByRole('banner')

    await header.getByRole('link', { name: 'Blog', exact: true }).click()
    await expect(page).toHaveURL('/blog')
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
    await expect(
      header.getByRole('link', { name: 'Blog', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    await header.getByRole('link', { name: 'About', exact: true }).click()
    await expect(page).toHaveURL('/about')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await header.getByRole('link', { name: 'AYUTH' }).click()
    await expect(page).toHaveURL('/')
  })

  test('the menu opens, navigates and closes on a small screen', async ({ page }) => {
    test.skip(!hasMenuButton(page), 'Wide screens show the links in the header')

    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()

    const menu = page.getByRole('dialog', { name: 'Mobile Menu' })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await menu.getByRole('link', { name: 'Blog' }).click()
    await expect(page).toHaveURL('/blog')
    await expect(menu).toBeHidden()
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
  })

  test('the menu closes with its button and with Escape', async ({ page }) => {
    test.skip(!hasMenuButton(page), 'Wide screens show the links in the header')

    await page.goto('/')
    const menu = page.getByRole('dialog', { name: 'Mobile Menu' })

    await page.getByRole('button', { name: 'Open menu' }).click()
    await menu.getByRole('button', { name: 'Close menu' }).click()
    await expect(menu).toBeHidden()

    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })

  test('the menu has a single button to open it', async ({ page }) => {
    test.skip(!hasMenuButton(page), 'Wide screens show the links in the header')

    await page.goto('/')
    const openMenu = page.getByRole('button', { name: 'Open menu', includeHidden: true })
    await expect(openMenu).toHaveCount(1)

    await openMenu.click()
    await expect(page.getByRole('dialog', { name: 'Mobile Menu' })).toBeVisible()
    await expect(openMenu).toHaveCount(1)
  })

  test('the menu closes when the screen grows wide enough for the header links', async ({
    page,
  }) => {
    test.skip(!hasMenuButton(page), 'Wide screens show the links in the header')

    await page.goto('/blog')
    const menu = page.getByRole('dialog', { name: 'Mobile Menu' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(menu).toBeVisible()

    // A rotated tablet, or a window dragged wider.
    const { height } = page.viewportSize()!
    await page.setViewportSize({ width: MENU_BREAKPOINT + 132, height })

    await expect(menu).toBeHidden()
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Blog', exact: true }),
    ).toBeVisible()
    // The page is no longer locked behind the menu.
    await page.evaluate(() => window.scrollTo(0, 300))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })

  test('the footer links to the blog, the about page and the feed', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('navigation', { name: 'Footer' })

    await expect(footer.getByRole('link', { name: 'RSS' })).toHaveAttribute(
      'href',
      '/feed.xml',
    )
    await footer.getByRole('link', { name: 'About' }).click()
    await expect(page).toHaveURL('/about')
  })
})
