# CourtpathDocs

Courtpath help site. You write in Google Docs; the site updates itself.

**Live site:** https://quackjake.github.io/CourtpathDocs/

## Update the docs

1. In Google Docs: **File → Download → Microsoft Word (.docx)**. This keeps your pictures at full quality; the Markdown download shrinks them.
2. On GitHub, open the `content` folder → **Add file → Upload files**.
3. Upload your file and commit to `main`. The site republishes in a few minutes.

Name it `CourtpathDocumentation.docx` so it takes the place of the `.md` file. When both are there, the `.docx` is used.

> This repository is public. Anything in it can be read by anyone, so leave out customer names, case numbers and internal notes.

## Format your Google Doc

| In Google Docs | On the site |
| --- | --- |
| Heading 1 | Category on the home page |
| Heading 2 | Article (its own page) |
| Heading 3 and lower | Section within an article |

- Use the built-in heading styles; bold text alone is not a heading.
- Don't put any text above the first Heading 1; it isn't published.
- A table of contents and a "Last Updated" cover heading are handled for you.
- An article's web address comes from its heading, so renaming a heading changes the address.

## For developers

Next.js (App Router, static export), TypeScript, Tailwind CSS v4.

```bash
npm install
npm run dev     # http://localhost:3000/CourtpathDocs/
npm test
npm run build   # writes the site to out/
```

| Path | What it holds |
| --- | --- |
| `app/` | Routes: home, `/[category]/[article]`, `/category/[category]` |
| `components/` | Header, sidebar, search, page views |
| `lib/` | Content loading, Markdown rendering, site details |
| `scripts/` | Turns `content/` into pages and pictures before each build |
| `app/globals.css` | Colors |
| `lib/site.ts` | Name, phone, email, website |
| `next.config.ts` | The `/CourtpathDocs` base path |

The content script runs once when `npm run dev` starts. After editing `content/`, run `npm run content`.
