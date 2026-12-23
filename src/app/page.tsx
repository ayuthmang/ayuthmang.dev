import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'
import { ArrowRightIcon } from '@radix-ui/react-icons'
import ArticleGrid from '@/components/article-grid'
import ArticleGridSkeleton from '@/components/article-grid-skeleton'
import { OPEN_GRAPH_BASE, ROUTES, SITE_NAME, SITE_URL } from '@/constants'

const siteDescription =
  'Senior software engineer at Ascend Nano writing about web development, TypeScript, and the things I build.'

/** How many posts the home page shows; the rest are one click away on /blog. */
const LATEST_POSTS = 6

export const metadata: Metadata = {
  title: SITE_NAME,
  description: siteDescription,
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: 'website',
    title: SITE_NAME,
    description: siteDescription,
    url: SITE_URL,
  },
  alternates: {
    canonical: SITE_URL,
  },
}

function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
    >
      {children}
      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  )
}

function HomePage() {
  return (
    <div className="my-8">
      <section aria-labelledby="intro-heading" className="mb-10 md:mb-12">
        <h1
          id="intro-heading"
          className="font-header text-3xl font-bold tracking-tight md:text-4xl"
        >
          Hi, I&apos;m Ayuth.
        </h1>
        <p className="text-muted-foreground mt-3 max-w-2xl text-lg text-balance">
          Senior software engineer at Ascend Nano, building APIs and web
          platforms with Kotlin, Spring Boot, React, and TypeScript. I write
          about web development and whatever I&apos;m learning along the way.
        </p>
        <div className="mt-5">
          <ArrowLink href={ROUTES.ABOUT}>More about me</ArrowLink>
        </div>
      </section>

      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-semibold">Latest writing</h2>
        <ArrowLink href={ROUTES.BLOG}>All posts</ArrowLink>
      </div>

      <Suspense fallback={<ArticleGridSkeleton rows={2} columns={3} />}>
        <ArticleGrid limit={LATEST_POSTS} />
      </Suspense>
    </div>
  )
}

export default HomePage
