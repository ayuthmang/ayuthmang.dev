import type { Metadata } from 'next'
import type React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import PageBand, { BandTitle } from '@/components/page-band'
import { TableOfContents } from '@/components/table-of-contents'
import {
  getMediumItemsSafe,
  getMediumPostBySlugSafe,
  slugFromLink,
} from '@/hooks/use-medium'
import {
  MEDIUM_USERNAME,
  detectLanguage,
  formatPostDate,
  type PostLanguage,
} from '@/lib/post-list'
import { getAllPosts, getPostBySlug, type Post } from '@/lib/posts'

const siteUrl = 'https://ayuthmang-dev.vercel.app'

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const localSlugs = getAllPosts().map((post) => ({ slug: post.slug }))
  const mediumItems = await getMediumItemsSafe(MEDIUM_USERNAME)
  const mediumSlugs = mediumItems.map((post) => ({
    slug: slugFromLink(post.link),
  }))

  // Local slugs win over Medium slugs if they ever collide.
  const seen = new Set(localSlugs.map((entry) => entry.slug))
  return [
    ...localSlugs,
    ...mediumSlugs.filter((entry) => !seen.has(entry.slug)),
  ]
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params

  const localPost = getPostBySlug(slug)
  if (localPost) {
    return {
      title: localPost.title,
      description: localPost.description,
      openGraph: {
        title: `${localPost.title} | Ayuth Mangmesap`,
        description: localPost.description,
        url: `${siteUrl}/blog/${slug}`,
        type: 'article',
        publishedTime: localPost.date,
        tags: localPost.tags,
        ...(localPost.coverImage
          ? { images: [{ url: localPost.coverImage }] }
          : {}),
      },
      alternates: { canonical: `${siteUrl}/blog/${slug}` },
    }
  }

  const post = await getMediumPostBySlugSafe(MEDIUM_USERNAME, slug)
  if (!post) return {}

  const description = post.description.replace(/<[^>]*>/g, '').slice(0, 160)
  return {
    title: post.title,
    description,
    openGraph: {
      title: `${post.title} | Ayuth Mangmesap`,
      description,
      url: `${siteUrl}/blog/${slug}`,
      type: 'article',
      publishedTime: post.pubDate,
      authors: [post.author],
      tags: post.categories,
      ...(post.thumbnail ? { images: [{ url: post.thumbnail }] } : {}),
    },
    alternates: { canonical: `${siteUrl}/blog/${slug}` },
  }
}

/** Title, date and other facts about a post, in the band above its text. */
function PostBand({
  title,
  lang,
  date,
  children,
}: {
  title: string
  lang: PostLanguage
  date: string
  children?: React.ReactNode
}) {
  return (
    <PageBand>
      <BandTitle lang={lang} className="max-w-[16em]">
        {title}
      </BandTitle>
      <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-lg">
        <time dateTime={date}>{formatPostDate(date, 'long')}</time>
        {children}
      </p>
    </PageBand>
  )
}

function MorePosts() {
  return (
    <p className="border-foreground mt-16 border-t-3 pt-6">
      <Link
        href="/blog"
        className="font-header text-link focus-visible:outline-ring text-xl font-semibold underline-offset-4 hover:underline focus-visible:outline-3"
      >
        Read another post
      </Link>
    </p>
  )
}

async function LocalPost({ post }: { post: Post }) {
  // Dynamic import with a static prefix + `.mdx` suffix lets Turbopack build a
  // module map of `content/blog/*.mdx` and resolve the right one at runtime.
  const { default: MDXContent } = await import(
    `../../../../content/blog/${post.slug}.mdx`
  )
  const lang = detectLanguage(post.title)

  return (
    <>
      <PostBand title={post.title} lang={lang} date={post.date}>
        <span>{post.readingTime} min read</span>
        {post.tags.length > 0 ? <span>{post.tags.join(', ')}</span> : null}
      </PostBand>
      <MaxWidthWrapper className="py-12 md:py-16">
        <div className="justify-between gap-16 lg:grid lg:grid-cols-[minmax(0,680px)_260px]">
          <div className="mx-auto w-full max-w-[680px] min-w-0">
            <article id="post-content" lang={lang} className="prose">
              <MDXContent />
            </article>
            <MorePosts />
          </div>
          <TableOfContents
            headings={post.headings}
            contentId="post-content"
            readingTime={post.readingTime}
          />
        </div>
      </MaxWidthWrapper>
    </>
  )
}

async function MediumPost({ slug }: { slug: string }) {
  const post = await getMediumPostBySlugSafe(MEDIUM_USERNAME, slug)
  if (!post) notFound()
  const lang = detectLanguage(post.title)

  return (
    <>
      <PostBand title={post.title} lang={lang} date={post.pubDate}>
        <a
          href={post.link}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-visible:outline-ring underline underline-offset-4 focus-visible:outline-3"
        >
          Read on Medium
        </a>
      </PostBand>
      <MaxWidthWrapper className="py-12 md:py-16">
        <div className="max-w-[680px]">
          <article
            lang={lang}
            className="prose"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
          <MorePosts />
        </div>
      </MaxWidthWrapper>
    </>
  )
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params

  const localPost = getPostBySlug(slug)
  if (localPost) return <LocalPost post={localPost} />

  return <MediumPost slug={slug} />
}
