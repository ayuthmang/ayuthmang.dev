import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import Footer from '@/components/footer'
import Header from '@/components/header'
import React from 'react'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import Providers from './providers'
import Konami from '@/components/konami'
import { OPEN_GRAPH_BASE, SITE_NAME, SITE_URL } from '@/constants'
import { fontVariables } from './fonts'
import './globals.css'

const siteUrl = SITE_URL

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Ayuth Mangmesap',
    template: '%s | Ayuth Mangmesap',
  },
  description:
    'Senior software engineer building APIs and web platforms with Kotlin, Spring Boot, React, and TypeScript. Writing about web development and open source on Medium and DEV.',
  keywords: [
    'Software Engineer',
    'Full-Stack Developer',
    'Kotlin',
    'Spring Boot',
    'React',
    'Next.js',
    'TypeScript',
    'Node.js',
    'Web Development',
    'Ayuth Mangmesap',
  ],
  authors: [{ name: 'Ayuth Mangmesap', url: siteUrl }],
  creator: 'Ayuth Mangmesap',
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: 'website',
    url: siteUrl,
    title: SITE_NAME,
    description:
      'Senior software engineer building APIs and web platforms with Kotlin, Spring Boot, React, and TypeScript. Writing about web development and open source.',
  },
  // No title or description here on purpose: set at this level they would
  // replace every page's own, and each share card would read like the home
  // page. Left out, Next.js fills them from the page being shared.
  twitter: {
    card: 'summary_large_image',
    creator: '@ayuthmang',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export type RootLayoutProps = {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/*
          Advertised here rather than via `metadata.alternates.types`: Next.js
          merges metadata shallowly per top-level key, so every page that sets
          its own `alternates.canonical` would drop the feed link.
        */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Ayuth Mangmesap"
          href="/feed.xml"
        />
      </head>
      <body suppressHydrationWarning={true}>
        <a
          href="#main-content"
          className="sr-only focus:bg-background focus:text-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md"
        >
          Skip to content
        </a>
        <Konami />
        <Providers>
          <Header />
          <MaxWidthWrapper>
            <main id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </main>
          </MaxWidthWrapper>
          <Footer />
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
