import { expect, test } from './test'

test.describe('about page', () => {
  test('Kala says hi when clicked', async ({ page, pageErrors }) => {
    await page.goto('/about')

    // He is the 3D model where the browser has WebGL and the pixel sprite
    // where it does not; either way he is one button that answers.
    const kala = page.getByRole('button', { name: 'Say hi to Kala' })
    await kala.scrollIntoViewIfNeeded()
    await expect(kala).toBeVisible()

    // Clicked once the page is interactive, he answers within a moment.
    await expect(async () => {
      await kala.click()
      await expect(page.getByText('Hi!', { exact: true })).toBeVisible({
        timeout: 1000,
      })
    }).toPass()

    expect(pageErrors).toEqual([])
  })
})
