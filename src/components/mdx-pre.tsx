'use client'

import React, { useRef, useState } from 'react'
import { CheckIcon, CopyIcon } from '@radix-ui/react-icons'

export function Pre({
  children,
  className,
  ...props
}: React.ComponentProps<'pre'>) {
  const preRef = useRef<HTMLPreElement>(null)
  const [isCopied, setIsCopied] = useState(false)

  const copy = async () => {
    if (!preRef.current) return
    const text = preRef.current.textContent || ''
    await navigator.clipboard.writeText(text)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="group relative">
      <pre ref={preRef} className={className} {...props}>
        {children}
      </pre>
      <button
        disabled={isCopied}
        onClick={copy}
        className="bg-background hover:bg-accent absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center border opacity-0 transition-all group-hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-50"
        aria-label="Copy code"
      >
        {isCopied ? (
          <CheckIcon className="text-link h-4 w-4" />
        ) : (
          <CopyIcon className="text-muted-foreground h-4 w-4" />
        )}
      </button>
    </div>
  )
}
