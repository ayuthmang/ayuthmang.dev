import { expect, test } from './test'

test.describe('about page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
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
