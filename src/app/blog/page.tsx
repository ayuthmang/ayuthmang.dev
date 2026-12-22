import type { Metadata } from 'next'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import PageBand, { BandTitle } from '@/components/page-band'
import PostList from '@/components/post-list'
import { getPostList } from '@/lib/post-list'

const siteUrl = 'https://ayuthmang-dev.vercel.app'

export const metadata: Metadata = {
  title: 'Writing',
  description:
    'Writing about web development, TypeScript, and building things, in Thai and English.',
  alternates: { canonical: `${siteUrl}/blog` },
}

export default async function BlogIndexPage() {
  const posts = await getPostList()

  return (
    <>
      <PageBand>
        <BandTitle>Writing</BandTitle>
        <p className="mt-5 max-w-[36em] text-xl leading-[1.55]">
          Notes on web development and the things I build, in Thai and English.
        </p>
      </PageBand>
      <MaxWidthWrapper className="py-14 md:py-[72px]">
        {posts.length > 0 ? (
          <PostList detailed heading="All posts" posts={posts} />
        ) : (
          <p>No posts yet. Check back soon.</p>
        )}
      </MaxWidthWrapper>
    </>
  )
}
