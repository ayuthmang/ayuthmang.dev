import { Maven_Pro, Noto_Sans_Thai, Open_Sans } from 'next/font/google'

/**
 * The site's typefaces, self-hosted by `next/font`: downloaded at build time,
 * served from this site, preloaded, and given a size-matched fallback so text
 * does not jump when they arrive.
 *
 * They used to come from two Google Fonts `@import` lines in globals.css. The
 * build silently dropped the Open Sans one, so body text fell back to the
 * heading face, and no Thai face was ever declared.
 *
 * To change a typeface, swap it here. `globals.css` only sees the variables.
 */

/** Body text. */
const bodyFont = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
})

/** Headings, titles and the wordmark. */
const headingFont = Maven_Pro({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-maven-pro',
})

/** Thai glyphs for both of the above; neither has any of its own. */
const thaiFont = Noto_Sans_Thai({
  subsets: ['thai'],
  display: 'swap',
  variable: '--font-noto-sans-thai',
  adjustFontFallback: false,
})

/** Class names that define the font variables; set on `<html>`. */
export const fontVariables = [
  bodyFont.variable,
  headingFont.variable,
  thaiFont.variable,
].join(' ')
