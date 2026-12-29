const THAI = /[\u0e00-\u0e7f]/
const thaiWords = new Intl.Segmenter('th', { granularity: 'word' })

/**
 * Thai is written without spaces between words, so a whole sentence arrives
 * as one whitespace-separated chunk. Chunks containing Thai are split into
 * words by `Intl.Segmenter`; anything else counts as one word, as before.
 */
function countWords(chunk: string): number {
  if (!THAI.test(chunk)) return 1

  let count = 0
  for (const segment of thaiWords.segment(chunk)) {
    if (segment.isWordLike) count++
  }
  return Math.max(1, count)
}

export function estimateReadingTime(content: string): number {
  let text = content
  
  // 1. Strip frontmatter
  text = text.replace(/^---[\s\S]*?---/, '')
  
  // 2. Strip fenced code blocks
  text = text.replace(/```[\s\S]*?```/g, '')
  
  // 3. Strip HTML/JSX tags
  text = text.replace(/<[^>]*>/g, '')
  
  // 4. Strip markdown images
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  
  // 5. Strip inline code
  text = text.replace(/`[^`]+`/g, '')
  
  // 6. Split on whitespace, filter empty strings, count words
  const chunks = text.split(/\s+/).filter(chunk => chunk.length > 0)
  const wordCount = chunks.reduce((total, chunk) => total + countWords(chunk), 0)
  
  // 7. Return Math.max(1, Math.ceil(wordCount / 200))
  return Math.max(1, Math.ceil(wordCount / 200))
}
