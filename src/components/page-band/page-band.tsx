import React from 'react'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import { cn } from '@/utils'

/**
 * The coloured band every page opens with. It continues the header's colour
 * and ends in a row of tiles, so Kala always has something to stand on.
 */
export function PageBand({
  children,
  className,
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div className="bg-band text-band-foreground">
      <MaxWidthWrapper
        className={cn('pt-10 pb-12 md:pt-12 md:pb-14', className)}
      >
        {children}
      </MaxWidthWrapper>
      <div aria-hidden className="pixel-tiles" />
    </div>
  )
}

export function BandTitle({
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<'h1'>) {
  return (
    <h1
      className={cn(
        'text-band-title font-header lang-th:leading-[1.35] lang-th:tracking-normal text-[clamp(2.5rem,7vw,5.25rem)] leading-[1.04] font-bold tracking-tight text-balance',
        className,
      )}
      {...props}
    >
      {children}
    </h1>
  )
}

export default PageBand
