'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import Mascot, { MascotGaze } from '@/components/mascot'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import { ModeToggle } from '@/components/mode-toggle'
import { ROUTES } from '@/constants'
import { cn } from '@/utils'

export function Header() {
  return (
    <header className="bg-band text-band-foreground sticky top-0 z-20">
      <MaxWidthWrapper className="flex h-(--navbar-height) items-center justify-between gap-4">
        <HomeLink />
        <nav
          aria-label="Main"
          className="flex items-center gap-5 font-medium sm:gap-7"
        >
          <NavLink href={ROUTES.BLOG}>Writing</NavLink>
          <NavLink href={ROUTES.ABOUT}>About</NavLink>
          <ModeToggle />
        </nav>
      </MaxWidthWrapper>
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: string }) {
  const pathname = usePathname()
  const isCurrent = pathname === href || pathname.startsWith(`${href}/`)

  return (
    <NextLink
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      className={cn(
        'focus-visible:outline-ring flex min-h-11 items-center underline-offset-[6px] hover:underline focus-visible:outline-3',
        isCurrent && 'underline decoration-2',
      )}
    >
      {children}
    </NextLink>
  )
}

function HomeLink() {
  return (
    <NextLink
      href="/"
      className="group font-header focus-visible:outline-ring flex min-h-11 items-center gap-3 text-[22px] font-bold focus-visible:outline-3 focus-visible:outline-offset-4"
    >
      {/* Kala watches the pointer, and grins while the link is hovered or focused. */}
      <MascotGaze
        size={32}
        className="block group-hover:hidden group-focus-visible:hidden"
      />
      <Mascot
        pose="happy"
        size={32}
        className="hidden group-hover:block group-focus-visible:block"
      />
      Ayuth
    </NextLink>
  )
}

export default Header
