# CourtpathDocs

Courtpath help site. You write Markdown; the site updates itself.

**Live site (after setup):** https://quackjake.github.io/CourtpathDocs/

## Update the docs

1. In Google Docs: **File → Download → Markdown (.md)**.
2. On GitHub, open the `content` folder → **Add file → Upload files**.
3. Upload your file and commit to `main`. The site republishes in a few minutes.

The first time, also delete `content/sample-help.md`. To update later, upload a file with the same name.

> This repository is public. Anything in it can be read by anyone, so leave out customer names, case numbers and internal notes.

## Format your Google Doc

| In Google Docs | On the site |
| --- | --- |
| Heading 1 | Category on the home page |
| Heading 2 | Article (its own page) |
| Heading 3 and lower | Section within an article |

- Use the built-in heading styles; bold text alone is not a heading.
- Don't put any text above the first Heading 1; it isn't published.
- A link to a heading inside your doc keeps working on the site.
- An article's web address comes from its heading, so renaming a heading changes the address.
- Images in the doc come through with the export.

## One-time setup

**Settings → Pages → Build and deployment → Source: GitHub Actions**

If a publish ran before you did this, re-run it from the **Actions** tab.

## Preview on your computer (optional)

```bash
npm install
npm start
```

Search works only in a built site: `npm run build && npm run serve`.

## Change the look

- Name, phone, email, header links: `docusaurus.config.js`
- Colors: `src/css/custom.css`
- Home page: `src/pages/index.js`
