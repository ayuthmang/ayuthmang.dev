import type { Metadata, Viewport } from 'next'
import {
  Bai_Jamjuree,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Thai,
} from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Footer from '@/components/footer'
import Header from '@/components/header'
import React from 'react'
import Providers from './providers'
import Konami from '@/components/konami'
import './globals.css'

const bai = Bai_Jamjuree({
  weight: ['600', '700'],
  subsets: ['latin', 'thai'],
  variable: '--font-bai',
})

const plex = IBM_Plex_Sans({
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-plex',
})

const plexThai = IBM_Plex_Sans_Thai({
  weight: ['400', '500', '600'],
  subsets: ['thai'],
  variable: '--font-plex-thai',
})

const siteUrl = 'https://ayuthmang-dev.vercel.app'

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
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Ayuth Mangmesap',
    title: 'Ayuth Mangmesap',
    description:
      'Senior software engineer building APIs and web platforms with Kotlin, Spring Boot, React, and TypeScript. Writing about web development and open source.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ayuth Mangmesap',
    description:
      'Senior software engineer building APIs and web platforms with Kotlin, Spring Boot, React, and TypeScript. Writing about web development and open source.',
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

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#b9e173' },
    { media: '(prefers-color-scheme: dark)', color: '#1e4029' },
  ],
}

export type RootLayoutProps = {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${bai.variable} ${plex.variable} ${plexThai.variable}`}
      suppressHydrationWarning
    >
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
        <Konami />
        <Providers>
          <a
            href="#content"
            className="bg-primary text-primary-foreground sr-only z-50 px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            Skip to content
          </a>
          <Header />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
