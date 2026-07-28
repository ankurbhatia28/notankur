# notankur.com

Personal site and blog. Built with [Astro](https://astro.build) on the
[Astro Micro](https://github.com/trevortylerlee/astro-micro) theme, deployed to
Cloudflare Pages.

## Running it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type-check + build to ./dist
npm run preview  # serve the built site locally
```

## Writing a post

Create `src/content/blog/<slug>/index.md` (or `.mdx`):

```markdown
---
title: "Post title"
description: "One line, used in listings and link previews."
date: "2026-07-27"
tags:
  - some-tag
---

Body goes here.
```

The folder name becomes the URL: `src/content/blog/hello/` → `/blog/hello`.

Images go in the same folder as the post and are referenced relatively
(`![alt](./photo.jpg)`), so a post stays self-contained.

Set `draft: true` to keep a post out of the site until it's ready. There's a
drafted `markdown-reference` post in the repo covering the full set of supported
Markdown/MDX features — callouts, code blocks, tables, footnotes.

## Adding a project

Same idea, in `src/content/projects/<slug>/index.md`. Two extra optional
frontmatter fields:

```yaml
demoURL: "https://example.com"
repoURL: "https://github.com/you/thing"
```

## Deploying

Push to `main`. GitHub Actions builds the site and deploys it to Cloudflare
Pages (`.github/workflows/deploy.yml`). Takes about a minute.

Two repo secrets drive it:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Config that lives outside this repo

A few things are configured in Cloudflare rather than in code, so they won't
show up in a `git grep`:

- **`www` → apex redirect** — a Single Redirect rule on the zone
  (Rules → Redirect Rules). Pages' `_redirects` file can't do this: it matches
  on paths only, not hostnames.
- **Custom domains** — `notankur.com` and `www.notankur.com` are attached to
  the Pages project; certs renew automatically.
- **Email routing** — `ankur@notankur.com` forwards to a verified address.

## Site-wide settings

`src/consts.ts` — title, description, contact email, social links, and how many
posts/projects show on the homepage.

`astro.config.mjs` — the canonical site URL.

## Things left off

Comments are wired up for [giscus](https://giscus.app) but disabled. To turn
them on: run the giscus setup against this repo, paste the generated config into
`src/components/Giscus.astro`, then uncomment the `<Giscus />` block and its
import in `src/pages/blog/[...id].astro`.
