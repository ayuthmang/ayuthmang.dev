import type { Page } from '@playwright/test'
import { expect, hasMenuButton, test } from './test'

/** The theme button sits in the header, or in the menu on a small screen. */
async function chooseTheme(page: Page, theme: 'Light' | 'Dark') {
  if (hasMenuButton(page)) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .getByRole('dialog', { name: 'Mobile Menu' })
      .getByRole('button', { name: 'Toggle theme' })
      .click()
  } else {
    await page.getByRole('banner').getByRole('button', { name: 'Toggle theme' }).click()
  }
  await page.getByRole('menuitem', { name: theme }).click()
}

test.describe('theme', () => {
  test.use({ colorScheme: 'light' })

  test('follows the device until the reader chooses', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/\blight\b/)

    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  })

  test('the chosen theme survives a reload', async ({ page }) => {
    await page.goto('/')

    await chooseTheme(page, 'Dark')
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    await page.reload()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await expect(page.locator('html')).not.toHaveClass(/\blight\b/)
  })
})
