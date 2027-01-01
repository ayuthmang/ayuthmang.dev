import { expect, test } from './test'

test.describe('about page', () => {
  test.beforeEach(async ({ page, pageErrors }) => {
    await page.goto('/about')
    expect(pageErrors).toEqual([])
  })

  test('Kala says hi when clicked', async ({ page, pageErrors }) => {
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

  test('the "exploring vulnerabilities" note opens on a tap or click', async ({
    page,
    hasTouch,
  }) => {
    const trigger = page.getByRole('button', { name: 'exploring vulnerabilities' })
    const note = page.locator('[data-slot="tooltip-content"]')
    await expect(note).toHaveCount(0)

    // A touch screen has no hover, and Safari does not focus a button on
    // click, so the tap itself has to open it.
    if (hasTouch) await trigger.tap()
    else await trigger.click()
    await expect(note).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(note).toHaveCount(0)
  })

  test('the note opens from the keyboard', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'exploring vulnerabilities' })

    await trigger.focus()

    await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible()
  })

  test('the note opens on hover', async ({ page, hasTouch }) => {
    test.skip(hasTouch, 'Touch screens have no hover')

    await page.getByRole('button', { name: 'exploring vulnerabilities' }).hover()

    await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible()
  })
})
