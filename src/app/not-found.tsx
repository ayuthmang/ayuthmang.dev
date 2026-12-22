import Link from 'next/link'
import Mascot from '@/components/mascot'
import PageBand, { BandTitle } from '@/components/page-band'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants'

function FourOFour() {
  return (
    <PageBand className="flex flex-wrap items-end justify-between gap-10 pb-0 md:pb-0">
      <div className="max-w-xl md:pb-16">
        <BandTitle>Page not found</BandTitle>
        <p className="mt-5 text-xl">
          Kala looked everywhere, then went back under his shell. The link may
          be old, or the address may have a typo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={ROUTES.BLOG}>See all posts</Link>
          </Button>
        </div>
      </div>
      <Mascot
        pose="shell"
        size={256}
        label="Kala the frog hiding under a coconut shell"
      />
    </PageBand>
  )
}

export default FourOFour
