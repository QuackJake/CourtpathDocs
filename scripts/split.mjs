// Turns the Markdown in content/ into one page per article.
//   Heading 1 = category, Heading 2 = article, Heading 3+ = sections in the article.
import GithubSlugger, {slug as slugify} from 'github-slugger';

const DEFINITION = /^ {0,3}\[([^\]^]+)\]:\s*(<[^>]*>|\S+)(\s+"[^"]*")?\s*$/;
const DATA_IMAGE = /^<?data:image\/([a-z+]+);base64,([A-Za-z0-9+/=\s]+?)>?$/i;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

// Google Docs exports headings like "## **1\. Sign up** {#sign-up}"
export function cleanTitle(raw) {
  let id;
  const title = raw
    .replace(/\s*\{#([^}]+)\}\s*$/, (_, found) => ((id = found), ''))
    .replace(/\s+#+\s*$/, '')
    .replace(/!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])/g, '')
    .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
    .replace(/(\*\*|__|`)/g, '')
    .replace(/(^|\s)[*_](\S.*?\S|\S)[*_](?=\s|$)/g, '$1$2')
    .replace(/\\([\\`*_{}[\]()#+\-.!>~|<&"'=])/g, '$1')
    .trim();
  return {title, id};
}

// Splits one file into [{level, title, id, body[]}]; level 0 is text before any heading.
function sections(text) {
  const out = [{level: 0, title: '', body: []}];
  let fence = null;
  for (const line of text.split('\n')) {
    const mark = line.match(FENCE)?.[1];
    if (mark) {
      if (!fence) fence = mark;
      else if (mark[0] === fence[0] && mark.length >= fence.length) fence = null;
    }
    const heading = !fence && line.match(/^ {0,3}(#{1,6})\s+(.*)$/);
    if (!heading) {
      out.at(-1).body.push(line);
      continue;
    }
    const level = heading[1].length;
    const {title, id} = cleanTitle(heading[2]);
    if (!title) {
      // Google Docs leaves empty headings behind. One that holds a picture keeps the picture.
      const picture = heading[2].replace(/\s*\{#[^}]*\}\s*$/, '');
      if (/!\[[^\]]*\](\(|\[)/.test(picture)) out.at(-1).body.push('', picture, '');
      continue;
    }
    if (level <= 2) out.push({level, title, id, body: []});
    else out.at(-1).body.push(`${'#'.repeat(level - 1)} ${heading[2]}`);
  }
  return out;
}

// files: [{name, text}] -> {outputs: Map(path -> string|Buffer), catalog, warnings}
export function split(files) {
  const categories = new Map();
  const warnings = [];
  const outputs = new Map();
  const anchors = new Map(); // "#heading" in the source -> article it ended up in

  const category = (title) => {
    const slug = slugify(title) || 'general';
    if (!categories.has(slug)) categories.set(slug, {title, slug, articles: [], slugger: new GithubSlugger()});
    return categories.get(slug);
  };

  files.forEach(({name, text}, fileIndex) => {
    // Pull out reference definitions (Google Docs puts images there as base64).
    const definitions = new Map();
    const kept = [];
    for (const line of text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n')) {
      const found = line.match(DEFINITION);
      if (!found) {
        kept.push(line);
        continue;
      }
      const [, label, target, caption = ''] = found;
      const image = target.match(DATA_IMAGE);
      if (image) {
        const ext = image[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
        const file = `${slugify(name.replace(/\.md$/i, '')) || 'file'}-${fileIndex}-${slugify(label)}.${ext}`;
        outputs.set(`_img/${file}`, Buffer.from(image[2], 'base64'));
        definitions.set(label.toLowerCase(), `[${label}]: ../_img/${file}${caption}`);
      } else {
        definitions.set(label.toLowerCase(), line.trim().replace(/(\]:\s*<?)images\//, '$1../_img/'));
      }
    }

    const parts = sections(kept.join('\n'));
    const hasH1 = parts.some((p) => p.level === 1);
    const fallback = name.replace(/\.md$/i, '').replace(/[-_]+/g, ' ').trim();
    let current = hasH1 ? null : category(fallback);

    const add = (cat, title, body, id) => {
      const article = {title, slug: cat.slugger.slug(title) || cat.slugger.slug('article'), body, definitions, category: cat};
      cat.articles.push(article);
      for (const key of [id, slugify(title)]) if (key && !anchors.has(key)) anchors.set(key, {article, hash: ''});
      const inner = new GithubSlugger();
      for (const line of body) {
        const heading = line.match(/^#{2,5}\s+(.*)$/);
        if (!heading) continue;
        const sub = cleanTitle(heading[1]);
        const hash = sub.id || inner.slug(sub.title);
        for (const key of [sub.id, slugify(sub.title)]) if (key && !anchors.has(key)) anchors.set(key, {article, hash});
      }
    };

    parts.forEach((part, i) => {
      const empty = !part.body.join('').trim();
      if (part.level === 0) {
        if (!empty && hasH1) warnings.push(`${name}: text above the first Heading 1 is not published.`);
        else if (!empty) add(current, 'Overview', part.body);
      } else if (part.level === 1) {
        const hasArticles = parts[i + 1]?.level === 2;
        if (empty && !hasArticles) {
          current = null;
          return;
        }
        current = category(part.title);
        if (!empty) add(current, hasArticles ? 'Overview' : part.title, part.body, part.id);
        else if (part.id) anchors.set(part.id, {category: current});
        if (!anchors.has(slugify(part.title))) anchors.set(slugify(part.title), {category: current});
      } else {
        current ??= category(fallback);
        add(current, part.title, part.body, part.id);
      }
    });
  });

  const list = [...categories.values()].filter((c) => c.articles.length);

  list.forEach((cat, c) => {
    outputs.set(
      `${cat.slug}/_category_.json`,
      JSON.stringify({label: cat.title, position: c + 1, collapsed: true, link: {type: 'generated-index', slug: `/category/${cat.slug}`}}, null, 2),
    );
    cat.articles.forEach((article, a) => {
      // Point "#heading" links at the page that heading now lives on.
      const link = (key) => {
        let decoded = key;
        try { decoded = decodeURIComponent(key); } catch {}
        const to = anchors.get(key) ?? anchors.get(decoded);
        if (!to) {
          warnings.push(`"${article.title}": link to #${key} does not match any heading.`);
          return `#${key}`;
        }
        const target = to.article ?? to.category.articles[0];
        const hash = to.hash ? `#${to.hash}` : '';
        if (target === article) return hash || '#';
        return `../${target.category.slug}/${target.slug}.md${hash}`;
      };
      let body = article.body
        .join('\n')
        .replace(/\]\(#([^)\s]+)\)/g, (_, key) => `](${link(key)})`)
        .replace(/\]\((<?)images\//g, ']($1../_img/')
        // Docusaurus only bundles inline images, so expand ![alt][label].
        .replace(/!\[([^\]]*)\]\[([^\]]*)\]/g, (whole, alt, label) => {
          const target = article.definitions.get((label || alt).toLowerCase())?.match(DEFINITION)?.[2];
          return target ? `![${alt}](${target})` : whole;
        })
        .trim();
      const used = [...article.definitions]
        .filter(([label]) => body.toLowerCase().includes(`[${label}]`))
        .map(([, line]) => line.replace(/(\]:\s*)#(\S+)/, (_, start, key) => start + link(key)));
      if (used.length) body += `\n\n${used.join('\n')}`;
      const front = ['---', `title: ${JSON.stringify(article.title)}`, `slug: ${JSON.stringify(`/${cat.slug}/${article.slug}`)}`, `sidebar_position: ${a + 1}`, '---'];
      outputs.set(`${cat.slug}/${article.slug}.md`, `${front.join('\n')}\n\n${body}\n`);
    });
  });

  const catalog = list.map((cat) => ({
    title: cat.title,
    link: `/category/${cat.slug}`,
    articles: cat.articles.map((a) => ({title: a.title, link: `/${cat.slug}/${a.slug}`})),
  }));
  return {outputs, catalog, warnings};
}
