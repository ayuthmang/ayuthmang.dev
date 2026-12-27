import { describe, expect, test } from 'vitest'
import {
  buildExcerpt,
  cleanTitle,
  decodeHtmlEntities,
  detectLang,
  extractImg,
  htmlToParagraphs,
  isSameTitle,
  longSlugFromLink,
  restoreTruncatedTitle,
  slugFromLink,
  stripDuplicateTitleHeading,
  stripTrackingPixels,
  truncateAtWord,
} from '../medium'

const PIXEL =
  '<img src="https://medium.com/_/stat?event=post.clientViewed&amp;referrerSource=full_rss&amp;postId=808489215fa6" width="1" height="1" alt="">'

describe('cleanTitle', () => {
  test('Collapses the doubled space left where an emoji was dropped', () => {
    expect(cleanTitle('ระดับสูง  by GitKraken')).toBe('ระดับสูง by GitKraken')
  })

  test('Trims and flattens line breaks', () => {
    expect(cleanTitle('  Hello\n world\t ')).toBe('Hello world')
  })

  test('Keeps the hair spaces Medium puts around a dash', () => {
    const title = 'Anti-Debugger\u200a—\u200aHow Does It Work'
    expect(cleanTitle(title)).toBe(title)
  })
})

describe('decodeHtmlEntities', () => {
  test('Decodes the common named entities', () => {
    expect(decodeHtmlEntities('Tom &amp; Jerry &lt;3 &quot;cheese&quot;')).toBe(
      'Tom & Jerry <3 "cheese"',
    )
  })

  test('Decodes decimal and hexadecimal references', () => {
    expect(decodeHtmlEntities('&#39;hi&#39; &#x1F525; &#3585;')).toBe("'hi' 🔥 ก")
  })

  test('Decodes once, not twice', () => {
    expect(decodeHtmlEntities('&amp;lt;p&amp;gt;')).toBe('&lt;p&gt;')
  })

  test('Leaves unknown and invalid entities alone', () => {
    expect(decodeHtmlEntities('&bogus; &#0; &#xD800; &#99999999;')).toBe(
      '&bogus; &#0; &#xD800; &#99999999;',
    )
  })

  test('Does not mistake an inherited object property for an entity', () => {
    expect(decodeHtmlEntities('&constructor; &toString; &hasOwnProperty;')).toBe(
      '&constructor; &toString; &hasOwnProperty;',
    )
  })
})

describe('isSameTitle', () => {
  test('Ignores case and spacing, including typographic spaces', () => {
    expect(
      isSameTitle(
        'Anti-Debugger\u200a—\u200aHow Does It Work',
        'anti-debugger — how  does it work',
      ),
    ).toBe(true)
  })

  test('Accepts one or two stray trailing characters', () => {
    expect(isSameTitle('เตรียมตัวสอบ อย่างไรc', 'เตรียมตัวสอบ อย่างไร')).toBe(true)
    expect(isSameTitle('A longer title', 'A longer title!!')).toBe(true)
  })

  test('Rejects different titles', () => {
    expect(isSameTitle('A longer title', 'A longer title, part two')).toBe(false)
    expect(isSameTitle('Getting started', 'Wrapping up')).toBe(false)
  })

  test('Does not stretch the tolerance to very short strings', () => {
    expect(isSameTitle('Git', 'Git 2')).toBe(false)
    expect(isSameTitle('Git', 'git')).toBe(true)
  })

  test('Is false when either side is empty', () => {
    expect(isSameTitle('', '')).toBe(false)
    expect(isSameTitle('Title', '   ')).toBe(false)
  })
})

describe('stripDuplicateTitleHeading', () => {
  test('Removes a leading heading that repeats the title', () => {
    const html =
      '<h3>Dive Into The Web Anti-Debugger — How Does It Work</h3><figure><img alt="" src="a.png"></figure><p>Recently</p>'

    expect(
      stripDuplicateTitleHeading(
        html,
        'Dive Into The Web Anti-Debugger\u200a—\u200aHow Does It Work',
      ),
    ).toBe('<figure><img alt="" src="a.png"></figure><p>Recently</p>')
  })

  test('Removes it when the feed title has a stray trailing character', () => {
    expect(
      stripDuplicateTitleHeading(
        '\n<h3>AZ-900 คืออะไร เตรียมตัวสอบ อย่างไร</h3><p>ฤกษ์ดี</p>',
        'AZ-900 คืออะไร เตรียมตัวสอบ อย่างไรc',
      ),
    ).toBe('<p>ฤกษ์ดี</p>')
  })

  test('Reads through inline markup inside the heading', () => {
    expect(
      stripDuplicateTitleHeading(
        '<h3><strong>Tom &amp; Jerry</strong> at home</h3><p>Body</p>',
        'Tom & Jerry at home',
      ),
    ).toBe('<p>Body</p>')
  })

  test('Keeps a leading heading that says something else', () => {
    const html = '<h3>TL;DR</h3><p>Use rsync.</p>'
    expect(stripDuplicateTitleHeading(html, 'Better Way To Copy Large Files')).toBe(html)
  })

  test('Keeps a repeated title that is not the first thing in the article', () => {
    const html = '<p>Intro</p><h3>My Title Goes Here</h3><p>Body</p>'
    expect(stripDuplicateTitleHeading(html, 'My Title Goes Here')).toBe(html)
  })

  test('Leaves an article with no heading untouched', () => {
    const html = '<figure><img alt="" src="a.png"></figure><p>Body</p>'
    expect(stripDuplicateTitleHeading(html, 'Anything')).toBe(html)
    expect(stripDuplicateTitleHeading('', 'Anything')).toBe('')
  })
})

describe('stripTrackingPixels', () => {
  test('Removes Medium\'s view-tracking image and nothing else', () => {
    const html = `<p>End</p>${PIXEL}<hr><figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/1*x.png"></figure>`

    expect(stripTrackingPixels(html)).toBe(
      '<p>End</p><hr><figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/1*x.png"></figure>',
    )
  })

  test('Leaves HTML without a pixel untouched', () => {
    expect(stripTrackingPixels('<p>Hello</p>')).toBe('<p>Hello</p>')
  })

  test('Accepts single quotes and other attributes around the src', () => {
    expect(
      stripTrackingPixels(
        "<p>a</p><img alt='' width='1' src='https://medium.com/_/stat?event=post.clientViewed' height='1'><p>b</p>",
      ),
    ).toBe('<p>a</p><p>b</p>')
  })

  test('Stays fast on malformed markup that never closes', () => {
    // The first, single-pattern version of this took seconds on 30 KB of this.
    const hostile = '<img src="https://medium.com/_/stat?'.repeat(2000)

    const startedAt = performance.now()
    const result = stripTrackingPixels(hostile)
    const elapsed = performance.now() - startedAt

    expect(result).toBe(hostile)
    expect(elapsed).toBeLessThan(500)
  })

  test('Stops the pixel being picked as the cover of a post with no pictures', () => {
    const html = `<p>Words only</p>${PIXEL}`

    expect(extractImg(html)).toContain('medium.com/_/stat')
    expect(extractImg(stripTrackingPixels(html))).toBeNull()
  })
})

describe('htmlToParagraphs', () => {
  test('Returns paragraph text in order, without markup', () => {
    expect(
      htmlToParagraphs(
        '<p>First <strong>bold</strong> and <a href="https://example.com">a link</a>.</p><p>Second<br>line</p>',
      ),
    ).toEqual(['First bold and a link.', 'Second line'])
  })

  test('Skips headings, figures with captions, code, lists, quotes and tables', () => {
    const html = [
      '<h3>Heading</h3>',
      '<figure><img alt="" src="a.png"><figcaption>Photo from Unsplash</figcaption></figure>',
      '<blockquote>TL;DR: use rsync</blockquote>',
      '<p>Real prose.</p>',
      '<pre>$ brew install<br>$ run</pre>',
      '<ul><li>One</li><li>Two</li></ul>',
      '<table><tr><td>cell</td></tr></table>',
      '<p>More prose.</p>',
    ].join('')

    expect(htmlToParagraphs(html)).toEqual(['Real prose.', 'More prose.'])
  })

  test('Decodes entities and collapses whitespace', () => {
    expect(htmlToParagraphs('<p>  Tom &amp;\n Jerry&nbsp;&lt;3 </p>')).toEqual([
      'Tom & Jerry <3',
    ])
  })

  test('Drops empty paragraphs', () => {
    expect(htmlToParagraphs('<p> </p><p><br></p><p>Text</p>')).toEqual(['Text'])
  })

  test('Falls back to all the text when there is no paragraph', () => {
    expect(htmlToParagraphs('Plain <em>text</em> only')).toEqual(['Plain text only'])
    expect(htmlToParagraphs('')).toEqual([])
  })
})

describe('truncateAtWord', () => {
  test('Returns short text unchanged', () => {
    expect(truncateAtWord('Short text.', 160)).toBe('Short text.')
  })

  test('Cuts on a word boundary and adds an ellipsis', () => {
    const result = truncateAtWord('The quick brown fox jumps over the lazy dog', 20)

    expect(result).toBe('The quick brown fox…')
    expect(result.length).toBeLessThanOrEqual(20)
  })

  test('Drops punctuation left dangling before the ellipsis', () => {
    expect(truncateAtWord('Hello there, general Kenobi, you are bold', 13)).toBe(
      'Hello there…',
    )
  })

  test('Cuts Thai between words, never inside one', () => {
    const text = 'บล็อกนี้จะรวบรวมแหล่งข้อมูลที่เกี่ยวกับการใช้งานสำหรับมือใหม่และมือเก๋าครับ'
    const result = truncateAtWord(text, 30)

    expect(result.endsWith('…')).toBe(true)
    expect(result.length).toBeLessThanOrEqual(30)
    expect(text.startsWith(result.slice(0, -1))).toBe(true)
    // "รวบรวม" is one word: the cut must not land in the middle of it.
    expect(truncateAtWord(text, 14)).toBe('บล็อกนี้จะ…')
  })

  test('Never splits an emoji', () => {
    const result = truncateAtWord('👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦', 15)

    expect(result).toBe('👩‍👩‍👧‍👦…')
  })

  test('Falls back to a hard cut for one very long word', () => {
    const result = truncateAtWord('https://example.com/a/very/long/path/that/never/ends', 20)

    expect(result.length).toBeLessThanOrEqual(20)
    expect(result.endsWith('…')).toBe(true)
  })

  test('Handles a zero or negative limit', () => {
    expect(truncateAtWord('Anything', 0)).toBe('')
  })
})

describe('buildExcerpt', () => {
  test('Uses the first prose paragraph, not the title, caption or quote', () => {
    const html =
      '<h3>My Great Post Title</h3><figure><img alt="" src="a.png"><figcaption>Obviously AI generated</figcaption></figure><blockquote>TL;DR: use rsync</blockquote><p>I just got a massive dataset that’s a raw recorded video, and I want to copy it to the server to process it.</p><p>Second paragraph.</p>'

    expect(buildExcerpt(html, { title: 'My Great Post Title' })).toBe(
      'I just got a massive dataset that’s a raw recorded video, and I want to copy it to the server to process it.',
    )
  })

  test('Joins a short opening line to the next paragraph with a space', () => {
    const html =
      '<p>ไม่อารัมภบท เข้าเรื่องเลย</p><p>หลังจาก GitHub Copilot เปลี่ยนการใช้งานไปเป็นแบบ Usage Based Billing เชื่อว่า dev หลายท่านมีขนลุกแน่นอน เพราะค่าใช้จ่ายจะสูงขึ้นมาก</p>'

    const excerpt = buildExcerpt(html)

    expect(excerpt.startsWith('ไม่อารัมภบท เข้าเรื่องเลย หลังจาก GitHub Copilot')).toBe(true)
  })

  test('Skips a paragraph that only repeats the title', () => {
    expect(
      buildExcerpt('<p>My Great Post Title</p><p>The actual opening sentence of the post.</p>', {
        title: 'My Great Post Title',
      }),
    ).toBe('The actual opening sentence of the post.')
  })

  test('Respects the length limit and ends with an ellipsis when cut', () => {
    const html = `<p>${'word '.repeat(80)}</p>`
    const excerpt = buildExcerpt(html, { maxLength: 50 })

    expect(excerpt.length).toBeLessThanOrEqual(50)
    expect(excerpt.endsWith('…')).toBe(true)
    expect(excerpt).not.toMatch(/\s…$/)
  })

  test('Is empty for an article with no text', () => {
    expect(buildExcerpt('<figure><img alt="" src="a.png"></figure>')).toBe('')
    expect(buildExcerpt('')).toBe('')
  })
})

describe('detectLang', () => {
  test('Recognises Thai writing that quotes English terms', () => {
    expect(
      detectLang('<p>ในการพัฒนา Software ในปัจจุบันที่ต้องการความรวดเร็ว มักอาศัย Framework หรือ Library</p>'),
    ).toBe('th')
  })

  test('Recognises English', () => {
    expect(detectLang('<p>Setting up a Java development environment can be tricky.</p>')).toBe('en')
  })

  test('Treats English that mentions a Thai word as English', () => {
    expect(
      detectLang('Kala (กะลา) is the little frog you see around this site. His name means coconut shell.'),
    ).toBe('en')
  })

  test('Does not count code or markup as English prose', () => {
    expect(
      detectLang('<p class="some-long-english-class-name">ติดตั้งแล้วใช้งานได้เลยครับ</p><pre>brew install gitkraken-cli --with-many-english-flags-here</pre>'),
    ).toBe('th')
  })

  test('Defaults to English when there is nothing to go on', () => {
    expect(detectLang('')).toBe('en')
    expect(detectLang('12345 !!!')).toBe('en')
  })
})

describe('slugFromLink and longSlugFromLink', () => {
  const link =
    'https://medium.com/ayuth/better-way-to-copy-large-files-to-the-server-808489215fa6?source=rss-37b3ab8c5bd------2'

  test('Short slug is the post id', () => {
    expect(slugFromLink(link)).toBe('808489215fa6')
  })

  test('Long slug is the whole last path segment, decoded', () => {
    expect(longSlugFromLink(link)).toBe(
      'better-way-to-copy-large-files-to-the-server-808489215fa6',
    )
    expect(
      longSlugFromLink('https://medium.com/ayuth/%E0%B8%95%E0%B8%B4%E0%B8%94-cli-b5560900f8ce'),
    ).toBe('ติด-cli-b5560900f8ce')
  })
})

describe('restoreTruncatedTitle', () => {
  const full =
    '“กล้าตั้งคำถามกับสิ่งเดิม, ยึดลูกค้าเป็นศูนย์กลาง, มี Growth Mindset”: CEO แชร์ Culture ของ SCB TechX'
  const cut =
    '“กล้าตั้งคำถามกับสิ่งเดิม, ยึดลูกค้าเป็นศูนย์กลาง, มี Growth Mindset”: CEO แชร์ Culture ของ SCB…'

  test('Takes the full title from the opening heading when the feed cut it', () => {
    expect(restoreTruncatedTitle(cut, `<h3>${full}</h3><p>Body</p>`)).toBe(full)
  })

  test('Lets the repeated heading be recognised and removed', () => {
    const html = `<h3>${full}</h3><p>Body</p>`
    const title = restoreTruncatedTitle(cut, html)

    expect(stripDuplicateTitleHeading(html, cut)).toBe(html) // the bug
    expect(stripDuplicateTitleHeading(html, title)).toBe('<p>Body</p>')
  })

  test('Accepts three dots and a space before the ellipsis', () => {
    const html = '<h3>A fairly long article title that goes on and on</h3>'
    expect(restoreTruncatedTitle('A fairly long article title that ...', html)).toBe(
      'A fairly long article title that goes on and on',
    )
  })

  test('Keeps a title that was not cut', () => {
    const html = '<h3>A fairly long article title, the director’s cut</h3>'
    expect(restoreTruncatedTitle('A fairly long article title', html)).toBe(
      'A fairly long article title',
    )
  })

  test('Keeps the cut title when the heading says something else', () => {
    expect(
      restoreTruncatedTitle('A fairly long article title that…', '<h3>TL;DR</h3><p>Body</p>'),
    ).toBe('A fairly long article title that…')
  })

  test('Keeps the cut title when the heading is not the first thing', () => {
    const html = '<p>Intro</p><h3>A fairly long article title that goes on</h3>'
    expect(restoreTruncatedTitle('A fairly long article title that…', html)).toBe(
      'A fairly long article title that…',
    )
  })

  test('Does not guess from a very short stub', () => {
    expect(restoreTruncatedTitle('Wait…', '<h3>Wait for it, there is more</h3>')).toBe('Wait…')
  })
})
