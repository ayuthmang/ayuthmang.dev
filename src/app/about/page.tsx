import type { Metadata } from 'next'
import Image from 'next/image'
import React from 'react'
import {
  EnvelopeClosedIcon,
  GitHubLogoIcon,
  LinkedInLogoIcon,
} from '@radix-ui/react-icons'
import Mascot, { GAZE_HEADLINE, MascotBuddy } from '@/components/mascot'
import MaxWidthWrapper from '@/components/max-width-wrapper'
import PageBand, { BandTitle } from '@/components/page-band'
import { PlaygroundCard } from '@/components/playground-card'
import { TechStack } from '@/components/tech-stack'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { PROFILE_LINKS } from '@/constants'

export const metadata: Metadata = {
  title: 'About',
  description:
    "Ayuth Mangmesap is a senior software engineer at Ascend Nano with 6+ years of experience building APIs and web platforms for banking and fintech. Currently pursuing a Master's in Computer Science at Chulalongkorn University.",
  openGraph: {
    title: 'About | Ayuth Mangmesap',
    description:
      'Senior software engineer at Ascend Nano with 6+ years in banking and fintech. Security researcher, technical writer, and speaker.',
    url: 'https://ayuthmang-dev.vercel.app/about',
  },
  alternates: {
    canonical: 'https://ayuthmang-dev.vercel.app/about',
  },
}

const linkClassName =
  'text-link underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ring'

const EXPERIENCE = [
  {
    company: 'Ascend Nano',
    position: 'Senior Engineer',
    period: 'Nov 2025 – Present',
    description:
      'Designing and maintaining a Kotlin and Spring Boot BFF (API composition) service on AWS EKS that brings together 15+ downstream services.',
  },
  {
    company: 'OOZOU',
    position: 'Full-Stack Developer',
    period: 'Aug 2023 – Oct 2025',
    description:
      'Built cryptocurrency fund trading and B2B e-commerce platforms with Next.js and NestJS. Improved client collaboration, cutting iteration cycles from 2–4 days to 1 day or less.',
  },
  {
    company: 'SCB TechX',
    position: 'Technology Evangelist & Software Engineer',
    period: 'Jul 2021 – Jul 2023',
    description:
      'Led a reusable component library that sped up prototyping by 40%, built an NFT-based engagement platform, set testing standards with 80%+ code coverage, and gave internal talks on Web 3.0 and smart contracts.',
  },
  {
    company: 'Siam Commercial Bank',
    position: 'Software Engineer, SCB Digital Academy',
    period: 'Sep 2019 – Jun 2021',
    description:
      'Built an internal web portal with React and Spring Boot, taught internal web development bootcamps, and helped run Scrum workshops at five Thai universities.',
  },
]

const HIGHLIGHTS = [
  '1st Runner-Up, SCB Innovation Bootcamp 2022, for a reusable component library that sped up prototype development by 40%',
  'Security researcher discovering and responsibly disclosing vulnerabilities in high-profile platforms',
  'Technical writer and speaker on Web 3.0, Git, Flutter, and modern web development',
  'GitKraken Ambassador, sharing developer tools with the community',
]

function AboutPage() {
  return (
    <>
      <PageBand className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-0 md:pb-0">
        <div className="max-w-[640px] flex-[1_1_420px] md:pb-16">
          <BandTitle>Hi there, I&apos;m Ayuth</BandTitle>
          <p className="mt-6 max-w-[30em] text-xl leading-[1.55]">
            I&apos;m a software engineer building reliable APIs and web
            platforms for fintech.
          </p>
        </div>
        <MascotBuddy size={192} rest={GAZE_HEADLINE} />
      </PageBand>

      <MaxWidthWrapper className="py-14 md:py-[72px]">
        <Section title="About me" first>
          <div className="max-w-[680px] space-y-5 text-[19px]">
            <p>
              I&apos;m a senior software engineer with 6+ years of experience in
              banking and fintech. At <strong>Ascend Nano</strong>, I design and
              maintain a Kotlin and Spring Boot service that brings together 15+
              backend services into one API. Before that, I built cryptocurrency
              trading and B2B e-commerce platforms at OOZOU, and worked on open
              APIs, prototypes, and engineering bootcamps at Siam Commercial
              Bank and SCB TechX.
            </p>
            <p>
              Beyond code, I enjoy{' '}
              <Tooltip>
                <TooltipTrigger className="bg-highlight text-highlight-foreground focus-visible:outline-ring cursor-pointer px-1 font-semibold focus-visible:outline-3">
                  exploring vulnerabilities
                </TooltipTrigger>
                <TooltipContent className="flex flex-col items-center p-4">
                  <Image
                    src="https://media.tenor.com/G5YA-Jm1pG4AAAAi/peeposhy-pepe-the-frog.gif"
                    alt="A shy cartoon frog"
                    width="120"
                    height="120"
                    unoptimized
                  />
                </TooltipContent>
              </Tooltip>
              , contributing to open source, and writing about what I learn on{' '}
              <a href={PROFILE_LINKS.MEDIUM} className={linkClassName}>
                Medium
              </a>{' '}
              and{' '}
              <a href={PROFILE_LINKS.DEV} className={linkClassName}>
                DEV
              </a>
              .
            </p>
          </div>
        </Section>

        <Section title="Meet Kala">
          <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
            <Mascot
              pose="shell"
              size={128}
              className="shrink-0"
              label="Kala under his coconut shell"
            />
            <div className="max-w-[560px] space-y-4">
              <p>
                Kala (<span lang="th">กะลา</span>) is the little frog you see
                around this site. His name means &ldquo;coconut shell&rdquo;. In
                Thai, a frog in a coconut shell (<span lang="th">กบในกะลา</span>
                ) is someone who believes their small shell is the whole world.
              </p>
              <p>
                Kala climbed out to see what else is out there, and that is why
                I write this blog. He also guards the 404 page.
              </p>
              <p className="text-muted-foreground">
                Psst: the one at the top is watching your cursor. Click or tap
                him to say hi.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Experience">
          <ol className="space-y-9">
            {EXPERIENCE.map((job) => (
              <li key={job.company}>
                <h3 className="font-header text-[22px] leading-snug font-bold">
                  {job.position}
                </h3>
                <p className="text-muted-foreground flex flex-wrap gap-x-5">
                  <span className="text-link font-semibold">{job.company}</span>
                  <span>{job.period}</span>
                </p>
                <p className="mt-2 max-w-[680px]">{job.description}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Highlights">
          <ul className="marker:text-rail max-w-[680px] list-[square] space-y-3 pl-5">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="pl-1">
                {highlight}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Education">
          <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            <div>
              <h3 className="font-header text-xl font-bold">
                Chulalongkorn University
              </h3>
              <p>Master&apos;s in Computer Science, 2024 – Present</p>
              <p className="text-muted-foreground">
                Thesis: vehicle speed estimation from surveillance video
              </p>
            </div>
            <div>
              <h3 className="font-header text-xl font-bold">
                Thammasat University
              </h3>
              <p>Bachelor of Science in Computer Science, 2015 – 2019</p>
            </div>
            <div className="sm:col-span-2">
              <h3 className="font-header text-xl font-bold">
                Microsoft Certified
              </h3>
              <p>
                Azure AI Fundamentals, Azure Data Fundamentals, Azure
                Fundamentals
              </p>
            </div>
          </div>
        </Section>

        <Section title="Tech stack">
          <TechStack />
        </Section>

        <Section title="Playground">
          <PlaygroundCard />
        </Section>

        <Section title="Let’s connect">
          <p className="max-w-[680px] text-[19px]">
            I&apos;m always happy to talk about new projects, interesting
            technology, and hard problems. Feel free to reach out!
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="mailto:ayuth.mang@gmail.com">
                <EnvelopeClosedIcon aria-hidden />
                Email
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={PROFILE_LINKS.LINKEDIN} target="_blank" rel="noreferrer">
                <LinkedInLogoIcon aria-hidden />
                LinkedIn
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={PROFILE_LINKS.GITHUB} target="_blank" rel="noreferrer">
                <GitHubLogoIcon aria-hidden />
                GitHub
              </a>
            </Button>
          </div>
        </Section>
      </MaxWidthWrapper>
    </>
  )
}

function Section({
  title,
  first = false,
  children,
}: {
  title: string
  first?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      className={
        first
          ? 'grid gap-x-12 gap-y-5 pb-12 md:grid-cols-[200px_minmax(0,1fr)]'
          : 'border-foreground grid gap-x-12 gap-y-5 border-t-3 pt-6 pb-12 md:grid-cols-[200px_minmax(0,1fr)]'
      }
    >
      <h2 className="font-header text-[26px] leading-tight font-bold">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default AboutPage
