import { ArrowRightIcon } from '@radix-ui/react-icons'
import Image from 'next/image'
import Link from 'next/link'
import { ROUTES } from '@/constants'
import { getBlogPosts, langAttribute, nextBlogPost } from '@/lib/blog'
import { cn } from '@/utils'
import styles from './read-next.module.css'

export async function ReadNext({ slug }: { slug: string }) {
  const next = nextBlogPost(await getBlogPosts(), slug)

  return (
    <div lang="en" className="mt-12 border-t pt-4">
      <Link
        href={next ? `/blog/${next.slug}` : ROUTES.BLOG}
        className={cn(
          styles.link,
          'group flex items-center justify-between gap-4 rounded-sm',
          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none',
        )}
      >
        <span className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400">
            {next ? 'Read next' : 'All posts'}
            <ArrowRightIcon aria-hidden className="size-4" />
          </span>
          {next ? (
            <span
              lang={langAttribute(next.lang)}
              className="font-header mt-1 block text-xl leading-snug font-bold wrap-anywhere underline-offset-4 group-hover:underline group-focus-visible:underline"
            >
              {next.title}
            </span>
          ) : null}
        </span>
        {/* Two square frames. Only the first is visible without animation. */}
        <span
          aria-hidden
          className={cn(
            styles.kala,
            'size-20 shrink-0 overflow-clip sm:size-24',
          )}
        >
          <span className={styles.frames}>
            <Image
              src="/images/kala-smug.webp"
              alt=""
              width={96}
              height={96}
              unoptimized
            />
            <Image
              src="/images/kala-wave.webp"
              alt=""
              width={96}
              height={96}
              unoptimized
            />
          </span>
        </span>
      </Link>
    </div>
  )
}
