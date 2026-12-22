import type { Metadata } from 'next'
import Link from 'next/link'
import Mascot, { GAZE_HEADLINE, MascotBuddy } from '@/components/mascot'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import PageBand, { BandTitle } from '@/components/page-band'
import PostList from '@/components/post-list'
import { getPostList } from '@/lib/post-list'

const siteDescription =
  'Senior software engineer at Ascend Nano writing about web development, TypeScript, and the things I build.'

export const metadata: Metadata = {
  title: 'Ayuth Mangmesap',
  description: siteDescription,
  openGraph: {
    title: 'Ayuth Mangmesap',
    description: siteDescription,
    url: 'https://ayuthmang-dev.vercel.app',
  },
  alternates: {
    canonical: 'https://ayuthmang-dev.vercel.app',
  },
}

async function HomePage() {
  const [latest, ...rest] = await getPostList()

  return (
    <>
      <PageBand className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8 pb-0 md:pb-0">
        <div className="max-w-[620px] min-w-0 flex-[1_1_440px] md:pb-16">
          <BandTitle className="text-[clamp(2.6rem,6.4vw,5rem)] leading-[1.02]">
            Notes from outside the shell
          </BandTitle>
          <p className="mt-6 max-w-[34em] text-xl leading-[1.55]">
            I&apos;m Ayuth, a senior software engineer at Ascend Nano, building
            APIs and web platforms with Kotlin, Spring Boot, React, and
            TypeScript. I write in Thai and English about web development and
            whatever I&apos;m learning along the way.
          </p>
        </div>
        <div className="grid w-full max-w-[412px] grid-cols-[224fr_160fr] items-end gap-7 max-md:max-w-[300px]">
          <MascotBuddy
            size={224}
            rest={GAZE_HEADLINE}
            spriteClassName="h-auto w-full"
          />
          <Mascot
            pose="emptyShell"
            size={160}
            label="Kala's empty coconut shell"
            className="h-auto w-full"
          />
        </div>
      </PageBand>

      <MaxWidthWrapper className="py-14 md:py-[72px]">
        {latest ? (
          <article className="mb-14 grid items-end gap-x-14 gap-y-5 md:grid-cols-2">
            <h2
              lang={latest.lang}
              className="font-header lang-th:leading-[1.35] lang-th:tracking-normal text-[clamp(2.1rem,5vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-balance"
            >
              <Link
                href={`/blog/${latest.slug}`}
                className="hover:text-link focus-visible:outline-ring focus-visible:outline-3 focus-visible:outline-offset-4"
              >
                {latest.title}
              </Link>
            </h2>
            <div>
              {latest.description ? (
                <p lang={latest.lang} className="text-[19px]">
                  {latest.description}
                </p>
              ) : null}
              <p className="text-muted-foreground mt-3">
                Newest,{' '}
                <time dateTime={latest.isoDate}>{latest.displayDate}</time>
                {latest.readingTime ? `. ${latest.readingTime} min read` : null}
                .
              </p>
            </div>
          </article>
        ) : (
          <p>No posts yet. Check back soon.</p>
        )}

        {rest.length > 0 ? (
          <PostList heading="Everything else" posts={rest} />
        ) : null}
      </MaxWidthWrapper>
    </>
  )
}

export default HomePage
