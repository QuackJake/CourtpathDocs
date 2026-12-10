// Reads content/ (.md or .docx) and writes what the Next.js app needs:
//   .generated/content.json   categories and articles
//   public/_img/              pictures
//   public/search-index.json  text for the search box
import fs from 'node:fs';
import path from 'node:path';
import {imageSize} from 'image-size';
import {split} from './split.mjs';
import {docxToMarkdown} from './docx.mjs';

const root = path.resolve(import.meta.dirname, '..');
const content = path.join(root, 'content');
const imageDir = path.join(root, 'public/_img');

const names = fs.readdirSync(content).filter((f) => /\.(md|docx)$/i.test(f)).sort();
const stems = new Set(names.filter((f) => /\.docx$/i.test(f)).map((f) => f.replace(/\.docx$/i, '').toLowerCase()));

const files = [];
const pictures = new Map();
for (const name of names) {
  const full = path.join(content, name);
  if (/\.docx$/i.test(name)) {
    const {markdown, images} = await docxToMarkdown(fs.readFileSync(full), name);
    for (const [file, data] of images) pictures.set(file, data);
    files.push({name: name.replace(/\.docx$/i, '.md'), text: markdown});
  } else if (stems.has(name.replace(/\.md$/i, '').toLowerCase())) {
    console.warn(`[content] ${name} skipped: the .docx with the same name is used instead.`);
  } else {
    files.push({name, text: fs.readFileSync(full, 'utf8')});
  }
}

const {outputs, catalog, warnings} = split(files);
if (!catalog.length) throw new Error('No articles found. Add a file to content/ that uses Heading 1 and Heading 2.');

const uploaded = path.join(content, 'images');
if (fs.existsSync(uploaded)) {
  for (const f of fs.readdirSync(uploaded)) if (!f.startsWith('.')) pictures.set(f, fs.readFileSync(path.join(uploaded, f)));
}
for (const [file, data] of outputs) if (file.startsWith('_img/')) pictures.set(file.slice(5), data);

fs.rmSync(imageDir, {recursive: true, force: true});
fs.mkdirSync(imageDir, {recursive: true});
const sizes = {};
for (const [file, data] of pictures) {
  fs.writeFileSync(path.join(imageDir, file), data);
  try {
    const {width, height} = imageSize(data);
    sizes[file] = {width, height};
  } catch {}
}

let categories = catalog.map((category) => {
  const slug = category.link.split('/').pop();
  return {
    slug,
    title: category.title,
    articles: category.articles.map((a) => {
      const name = a.link.split('/').pop();
      const markdown = outputs.get(`${slug}/${name}.md`).replace(/^---\n[\s\S]*?\n---\n+/, '');
      return {slug: name, title: a.title, markdown};
    }),
  };
});

// The document's cover and table of contents are not help articles: the site has its own menu.
let updated = '';
categories = categories.filter((c) => {
  if (c.slug === 'table-of-contents') return false;
  const cover = c.articles.length === 1 && c.articles[0].markdown.trim().match(/^Last Updated:?\s*(.{1,30})$/i);
  if (cover) updated = cover[1];
  return !cover;
});

const plain = (markdown) =>
  markdown
    .replace(/^\s*\[[^\]]+\]:.*$/gm, ' ')
    .replace(/!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])/g, ' ')
    .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
    .replace(/<[^>]+>|\{#[^}]*\}|[#*_`>|]|\\(?=\W)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const index = categories.flatMap((c) =>
  c.articles.map((a) => ({title: a.title, category: c.title, href: `/${c.slug}/${a.slug}/`, text: plain(a.markdown)})),
);

fs.mkdirSync(path.join(root, '.generated'), {recursive: true});
fs.writeFileSync(path.join(root, '.generated/content.json'), JSON.stringify({categories, sizes, updated}));
fs.writeFileSync(path.join(root, 'public/search-index.json'), JSON.stringify(index));

for (const warning of warnings.filter((w) => !w.startsWith('"Table of Contents"'))) console.warn(`[content] warning: ${warning}`);
console.log(`[content] ${index.length} articles in ${categories.length} categories, ${pictures.size} pictures`);
