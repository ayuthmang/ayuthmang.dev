import { test as base, expect, type Page } from '@playwright/test'

/**
 * Posts the tests rely on. The Medium ones come from
 * `e2e/fixtures/medium-feed.json`; the local one is a real post, chosen
 * because it has enough headings to exercise the reading outline.
 */
export const POSTS = {
  local: {
    slug: 'the-ending-of-masters',
    title: 'Is this the end of the tunnel?',
  },
  draft: { slug: 'hello-world', title: 'Hello, World' },
  medium: {
    slug: 'a1b2c3d4e5f6',
    longSlug: 'a-made-up-article-for-the-end-to-end-tests-a1b2c3d4e5f6',
    title: 'A made-up article for the end-to-end tests',
  },
  /** Its feed title is cut short with "…"; its body embeds a wide player. */
  mediumLongTitle: {
    slug: 'c3d4e5f6a1b2',
    cutTitle: 'A made-up article whose very long title Medium cuts short in its feed…',
    title:
      'A made-up article whose very long title Medium cuts short in its feed every single time',
  },
  mediumThai: {
    slug: 'b2c3d4e5f6a1',
    title: 'บันทึกทดสอบภาษาไทยสำหรับชุดทดสอบ',
  },
} as const

/** Tailwind's `md`: below it the header collapses into the menu button. */
export const MENU_BREAKPOINT = 768
/** Tailwind's `lg`: below it the outline sidebar becomes a floating button. */
export const OUTLINE_BREAKPOINT = 1024

function viewportWidth(page: Page): number {
  return page.viewportSize()?.width ?? 0
}

export function hasMenuButton(page: Page): boolean {
  return viewportWidth(page) < MENU_BREAKPOINT
}

export function hasFloatingOutline(page: Page): boolean {
  return viewportWidth(page) < OUTLINE_BREAKPOINT
}

type Fixtures = {
  /** Uncaught errors and React hydration errors seen on the page so far. */
  pageErrors: string[]
}

// Playwright calls a fixture's second argument `use`; it is named `provide`
// here because the React lint rules take any call to `use()` for a hook.
export const test = base.extend<Fixtures>({
  // Keep every run offline and repeatable: photos, embeds and analytics on
  // other hosts are not part of what these tests check.
  context: async ({ context }, provide) => {
    await context.route(
      (url) => !['127.0.0.1', 'localhost'].includes(url.hostname),
      (route) => route.abort(),
    )
    await provide(context)
  },

  pageErrors: async ({ page }, provide) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() !== 'error') return
      const text = message.text()
      if (/hydrat|Minified React error/i.test(text)) errors.push(text)
    })
    await provide(errors)
  },
})

export { expect }
