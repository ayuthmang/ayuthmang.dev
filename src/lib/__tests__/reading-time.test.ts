import { describe, test, expect } from 'vitest'
import { estimateReadingTime } from '../reading-time'

describe('estimateReadingTime', () => {
  test('Empty string -> 1', () => {
    expect(estimateReadingTime('')).toBe(1)
  })
  
  test('Short paragraph (< 200 words) -> 1', () => {
    const text = 'hello '.repeat(100)
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('Exactly 200 words -> 1', () => {
    const text = 'word '.repeat(200)
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('401 words -> 3 (rounds up)', () => {
    const text = 'word '.repeat(401)
    expect(estimateReadingTime(text)).toBe(3)
  })
  
  test('Strips YAML frontmatter', () => {
    const text = `---\ntitle: Hello\n---\n${'word '.repeat(200)}`
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('Strips fenced code blocks', () => {
    const text = 'word\n```ts\nconst a = "hello"\n```\nword'
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('Strips HTML/JSX tags', () => {
    const text = '<Callout>word</Callout>'
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('Strips image markdown', () => {
    const text = '![alt text](https://example.com/image.png) word'
    expect(estimateReadingTime(text)).toBe(1)
  })
  
  test('Strips inline code backticks', () => {
    const text = 'Here is some `inline code`'
    expect(estimateReadingTime(text)).toBe(1)
  })

  test('Counts Thai words, which are written without spaces', () => {
    // 8 words per sentence, 500 sentences: 4000 words. Splitting on spaces
    // alone saw 500 "words" and called this a 3 minute read.
    const text = 'ผมเขียนบล็อกเกี่ยวกับการพัฒนาเว็บไซต์ '.repeat(500)
    const minutes = estimateReadingTime(text)

    expect(minutes).toBeGreaterThanOrEqual(15)
    expect(minutes).toBeLessThanOrEqual(25)
  })

  test('Counts mixed Thai and English', () => {
    const text = 'ติดตั้ง GitKraken CLI แล้วใช้งานได้เลย '.repeat(100)

    // Whitespace alone would give 400 words (2 minutes).
    expect(estimateReadingTime(text)).toBeGreaterThanOrEqual(3)
  })

  test('Still counts an English word with punctuation as one word', () => {
    const text = "don't well-known e.g. ".repeat(100)
    expect(estimateReadingTime(text)).toBe(2)
  })
})
