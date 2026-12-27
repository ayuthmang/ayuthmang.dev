import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon } from '@radix-ui/react-icons'
import { Badge } from '@/components/ui/badge'
import { TableOfContents } from '@/components/table-of-contents'
import { OPEN_GRAPH_BASE, postUrl } from '@/constants'
import {
  getBlogPosts,
  getMediumArticle,
  getMediumArticleOrThrow,
  langAttribute,
  type MediumArticle,
} from '@/lib/blog'
import { formatPostDate, toMachineDate } from '@/lib/dates'
import { getPostBySlug, type Post } from '@/lib/posts'
import { ReadNext } from './read-next'

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  // One list for the whole site: local slugs already win over Medium ones.
  return (await getBlogPosts()).map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params

  const localPost = getPostBySlug(slug)
  if (localPost) {
    const url = postUrl(localPost.slug)
    return {
      title: localPost.title,
      description: localPost.description,
      openGraph: {
        ...OPEN_GRAPH_BASE,
        title: `${localPost.title} | Ayuth Mangmesap`,
        description: localPost.description,
        url,
        type: 'article',
        publishedTime: toMachineDate(localPost.date),
        tags: localPost.tags,
        ...(localPost.coverImage ? { images: [{ url: localPost.coverImage }] } : {}),
      },
      alternates: { canonical: url },
    }
  }

  const article = await getMediumArticle(slug)
  // Without a title here the layout's default one replaced the 404 page's
  // "Page not found" in the browser tab.
  if (!article) return { title: 'Page not found' }

  // Always the short slug, even when the page was reached through the legacy
  // long one, so the two addresses do not compete as separate pages.
  const url = postUrl(article.slug)
  return {
    title: article.title,
    description: article.description,
    openGraph: {
      ...OPEN_GRAPH_BASE,
      title: `${article.title} | Ayuth Mangmesap`,
      description: article.description,
      url,
      type: 'article',
      publishedTime: toMachineDate(article.date),
      authors: [article.author],
      tags: article.tags,
      ...(article.cover ? { images: [{ url: article.cover }] } : {}),
    },
    alternates: { canonical: url },
  }
}

function BackLink() {
  return (
    <Link
      href="/blog"
      className="group mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
      Back to blog
    </Link>
  )
}

// `wrap-break-word` lets a long bare URL break instead of pushing the page
// wider than a phone screen; code blocks still scroll inside their own box.
const proseClassName =
  'prose prose-neutral max-w-none wrap-break-word dark:prose-invert prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl prose-headings:scroll-mt-24 dark:prose-a:text-blue-400'

async function LocalPost({ post }: { post: Post }) {
  // Dynamic import with a static prefix + `.mdx` suffix lets Turbopack build a
  // module map of `content/blog/*.mdx` and resolve the right one at runtime.
  const { default: MDXContent } = await import(
    `../../../../content/blog/${post.slug}.mdx`
  )

  return (
    <div className="mx-auto max-w-5xl py-10" lang={langAttribute(post.lang)}>
      {/* `minmax(0, 1fr)`: a long code line scrolls in its block instead of
          stretching the column and pushing the outline off the page. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
        <div>
          <BackLink />
          <header className="mb-8">
            <h1 className="mb-3 text-3xl font-bold leading-tight">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <time dateTime={toMachineDate(post.date)}>
                {formatPostDate(post.date)}
              </time>
              <span aria-hidden>·</span>
              <span>{post.readingTime} min read</span>
              {post.tags.length > 0 ? (
                <>
                  <span aria-hidden>·</span>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </header>

          <article id="post-content" className={proseClassName}>
            <MDXContent />
          </article>
          <ReadNext slug={post.slug} />
        </div>
        <TableOfContents
          headings={post.headings}
          contentId="post-content"
          readingTime={post.readingTime}
        />
      </div>
    </div>
  )
}

function MediumPost({ article }: { article: MediumArticle }) {
  return (
    <div className="mx-auto max-w-3xl py-10">
      <BackLink />
      <header className="mb-8">
        <h1
          lang={langAttribute(article.lang)}
          className="mb-3 text-3xl font-bold leading-tight"
        >
          {article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>{article.author}</span>
          <span aria-hidden>·</span>
          <time dateTime={toMachineDate(article.date)}>
            {formatPostDate(article.date)}
          </time>
          {/* On a phone the link wraps to its own line, where a separator
              would dangle at the end of the first. */}
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 transition-colors hover:text-foreground"
          >
            Read on Medium
          </a>
        </div>
      </header>

      <article
        lang={langAttribute(article.lang)}
        // Medium embeds (a YouTube player, say) come as an iframe with a fixed
        // pixel width, wider than a phone: it made the whole page scroll
        // sideways and pushed the menu button off screen.
        className={`${proseClassName} [&_iframe]:max-w-full`}
        dangerouslySetInnerHTML={{ __html: article.html }}
      />
      <ReadNext slug={article.slug} />
    </div>
  )
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params

  const localPost = getPostBySlug(slug)
  if (localPost) return <LocalPost post={localPost} />

  // Resolved here rather than inside a nested async component, so an unknown
  // slug is rejected before any of the page is rendered.
  // A feed failure throws here instead of becoming `notFound()`: a 404 for
  // an address that is not prerendered is cached, so one failed request left
  // a real article "not found" until the next deploy.
  const article = await getMediumArticleOrThrow(slug)
  if (!article) notFound()

  return <MediumPost article={article} />
}
