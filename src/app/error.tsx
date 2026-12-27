'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Mascot from '@/components/mascot'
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
    <div className="flex min-h-96 w-full flex-col items-center justify-center gap-3 text-center">
      <Mascot
        pose="sad"
        size={160}
        label="Kala the frog with a tear in his eye"
        className="mb-3"
      />
      <h1 className="text-xl">Something went wrong</h1>
      <div className="flex items-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  )
}
