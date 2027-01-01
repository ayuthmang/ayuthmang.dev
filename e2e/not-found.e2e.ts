import { expect, test } from './test'

const MISSING = ['/this-page-does-not-exist', '/blog/this-post-does-not-exist']

test.describe('missing pages', () => {
  for (const path of MISSING) {
    test(`${path} answers 404 and offers a way home`, async ({ page }) => {
      const response = await page.goto(path)

      expect(response?.status()).toBe(404)
      await expect(page).toHaveTitle('Page not found | Ayuth Mangmesap')
      await expect(
        page.getByRole('heading', { level: 1, name: 'Page does not exist' }),
      ).toBeVisible()

      await page.getByRole('link', { name: /Bring me home/ }).click()
      await expect(page).toHaveURL('/')
    })
  }
})
