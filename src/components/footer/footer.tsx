import Link from 'next/link'
import React from 'react'
import MaxWidthWrapper from '../max-width-wrapper'
import { PROFILE_LINKS, ROUTES } from '@/constants'

const linkClassName =
  'text-footer-link flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-footer-link'

type FooterLinkProps = {
  href: string
  external?: boolean
  children: React.ReactNode
}

function FooterLink({ href, external = false, children }: FooterLinkProps) {
  if (external) {
    return (
      <a className={linkClassName} href={href} target="_blank" rel="noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }

  return (
    <Link className={linkClassName} href={href}>
      {children}
    </Link>
  )
}

function Footer() {
  return (
    <footer className="bg-footer text-footer-foreground text-base">
      <MaxWidthWrapper className="flex flex-col gap-4 py-10 md:flex-row md:items-center md:justify-between">
        <p>© 2022–present Ayuth Mangmesap</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <FooterLink href={ROUTES.BLOG}>Writing</FooterLink>
            </li>
            <li>
              <FooterLink href={ROUTES.ABOUT}>About</FooterLink>
            </li>
            <li>
              <FooterLink href={ROUTES.FEED}>RSS</FooterLink>
            </li>
            <li>
              <FooterLink external href={PROFILE_LINKS.GITHUB}>
                GitHub
              </FooterLink>
            </li>
            <li>
              <FooterLink external href={PROFILE_LINKS.MEDIUM}>
                Medium
              </FooterLink>
            </li>
            <li>
              <FooterLink external href={PROFILE_LINKS.DEV}>
                DEV
              </FooterLink>
            </li>
            <li>
              <FooterLink external href={PROFILE_LINKS.LINKEDIN}>
                LinkedIn
              </FooterLink>
            </li>
          </ul>
        </nav>
      </MaxWidthWrapper>
    </footer>
  )
}

export default Footer
