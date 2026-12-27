# ayuthmang.dev

Personal site and blog of Ayuth Mangmesap: <https://ayuthmang-dev.vercel.app>

Built with [Next.js](https://nextjs.org/) (App Router), React, Tailwind CSS v4 and MDX, and deployed on Vercel.

## Getting started

Requires Node.js 22 (see `.nvmrc`) and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Command | What it does |
| :-- | :-- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Playwright) |

CI runs lint, unit tests, a build and the end-to-end tests on every pull request.

## End-to-end tests

The tests in `e2e/` open real pages from a production build in Chromium, WebKit (Safari's engine) and two phone sizes.

```bash
pnpm exec playwright install chromium webkit   # once
pnpm test:e2e                                  # everything
pnpm test:e2e --project=mobile-safari          # one browser
pnpm test:e2e:ui                               # watch and debug
```

`pnpm test:e2e` builds and serves the site by itself. The Medium feed comes from `e2e/fixtures/medium-feed.json`, served by a small local server, so the tests never touch the network: `MEDIUM_FEED_URL` tells the site to read the feed from there. Test files end in `.e2e.ts`, which keeps them out of Vitest.

## Where things live

| Path | Contents |
| :-- | :-- |
| `content/blog/*.mdx` | Posts written for this site |
| `src/app` | Pages and routes: home, `/blog`, `/blog/[slug]`, `/about`, `feed.xml`, sitemap, share image |
| `src/components` | UI components, including Kala the mascot and the reading outline |
| `src/lib` | Post loading, the merged post list, dates, the RSS builder |
| `src/hooks/use-medium.ts` | Fetches the Medium feed |
| `src/constants/site.constants.ts` | The site's address and name, in one place |
| `src/app/fonts.ts` | The typefaces, loaded with `next/font` |

## Writing a post

Add `content/blog/<slug>.mdx`. The file name is the URL: `content/blog/hello.mdx` becomes `/blog/hello`.

```mdx
---
title: Hello
description: One or two sentences for the blog list and link previews.
date: 2026-07-25
tags: [nextjs, mdx]
coverImage: /images/hello-cover.png
draft: false
---

Your post, in Markdown. `<Callout>`, `<Figure>` and `<PieChart>` work without an import.
```

| Field | Required | Notes |
| :-- | :-- | :-- |
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD` |
| `description` | no | Shown in the blog list, the feed and link previews |
| `tags` | no | |
| `coverImage` | no | A path under `public/`; used on the home page and when the post is shared |
| `draft` | no | Drafts show in development and are left out of production builds |
| `lang` | no | `en` or `th`. Detected from the text when omitted |

GitHub-flavoured Markdown and syntax-highlighted code blocks are supported. `##` and `###` headings appear in the post's reading outline.

## Medium posts

Articles from Medium are imported at build time through the `api.rss2json.com` feed proxy and shown alongside local posts at `/blog/<medium-post-id>`.

- They refresh when the site is redeployed, not when an article is published.
- The feed carries only the 10 most recent articles, so older ones do not appear here.
- If the feed cannot be reached during a build, the build still succeeds, without the Medium posts.

## Moving to a custom domain

Change `SITE_URL` in `src/constants/site.constants.ts`. Canonical links, the sitemap, the feed and the share image all read it.
