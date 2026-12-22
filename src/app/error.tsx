'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Mascot from '@/components/mascot'
import PageBand, { BandTitle } from '@/components/page-band'
import { Button } from '@/components/ui/button'

type ErrorPageProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <PageBand className="flex flex-wrap items-end justify-between gap-10 pb-0 md:pb-0">
      <div className="max-w-xl md:pb-16">
        <BandTitle>Something went wrong</BandTitle>
        <p className="mt-5 text-xl">
          This page failed to load. Trying again often fixes it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={reset}>
            Try again
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
      <Mascot
        pose="sad"
        size={224}
        label="Kala the frog with a tear in his eye"
      />
    </PageBand>
  )
}
