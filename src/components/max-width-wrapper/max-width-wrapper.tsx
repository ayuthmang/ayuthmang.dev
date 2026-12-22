import { cn } from '@/utils'
import React from 'react'

export function MaxWidthWrapper({
  children,
  className,
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cn('mx-auto w-full max-w-[1120px] px-6', className)}>
      {children}
    </div>
  )
}

export default MaxWidthWrapper
