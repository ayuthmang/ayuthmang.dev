import GithubSlugger, { slug } from 'github-slugger'
import { decodeHtmlEntities } from './medium'

export type Heading = {
  depth: 2 | 3
  text: string
  id: string
}

/**
 * Must produce exactly the ids `rehype-slug` puts on rendered headings, or
 * table-of-contents links point nowhere. Both use github-slugger, which keeps
 * Unicode letters (e.g. Thai) and leaves a trailing hyphen where an emoji was
 * stripped ("Hello 🔥" → "hello-").
 */
export function slugify(text: string): string {
  return slug(text)
}

export function extractHeadings(content: string): Heading[] {
  // Strip frontmatter
  let cleanContent = content.replace(/^---[\s\S]*?---\n?/, '')
  
  // Remove fenced code blocks, both the ``` and the ~~~ kind
  cleanContent = cleanContent.replace(/```[\s\S]*?```/g, '')
  cleanContent = cleanContent.replace(/^~~~[^\n]*\n[\s\S]*?^~~~[^\n]*$/gm, '')

  const headings: Heading[] = []
  // One slugger per document so duplicate headings get "-1", "-2" suffixes,
  // matching rehype-slug.
  const slugger = new GithubSlugger()
  // Every level goes through the slugger, because rehype-slug numbers
  // duplicates across all of them ("#### Setup" then "## Setup" gives the
  // second one "setup-1"). Only h2 and h3 are listed.
  const regex = /^(#{1,6})[ \t]+(.+)$/gm
  let match

  while ((match = regex.exec(cleanContent)) !== null) {
    const depth = match[1].length
    let text = match[2]

    // Reduce the Markdown to the text the reader sees, which is what
    // rehype-slug builds the id from: closing hashes, inline code, links,
    // emphasis and entities.
    text = text.replace(/[ \t]+#+[ \t]*$/, '')
    text = text.replace(/`([^`]+)`/g, '$1')
    text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    text = text.replace(/(\*\*|__|~~)(?=\S)(.+?)(?<=\S)\1/g, '$2')
    text = text.replace(/\*(?=\S)(.+?)(?<=\S)\*/g, '$1')
    text = text.replace(/(?<![\p{L}\p{N}])_(?=\S)(.+?)(?<=\S)_(?![\p{L}\p{N}])/gu, '$1')
    text = decodeHtmlEntities(text).trim()

    const id = slugger.slug(text)
    if (depth === 2 || depth === 3) headings.push({ depth, text, id })
  }

  return headings
}
