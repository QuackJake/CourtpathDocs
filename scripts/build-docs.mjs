// Reads content/*.md and writes docs/ (pages) and src/data/catalog.json (home page).
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {split} from './split.mjs';

const root = path.resolve(import.meta.dirname, '..');
const content = path.join(root, 'content');
const docs = path.join(root, 'docs');

function write(file, data) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  const next = Buffer.from(data);
  if (!fs.existsSync(file) || !fs.readFileSync(file).equals(next)) fs.writeFileSync(file, next);
}

function build() {
  const files = fs
    .readdirSync(content)
    .filter((f) => f.toLowerCase().endsWith('.md'))
    .sort()
    .map((name) => ({name, text: fs.readFileSync(path.join(content, name), 'utf8')}));
  const {outputs, catalog, warnings} = split(files);
  if (!catalog.length) throw new Error('No articles found. Add a .md file to content/ that uses Heading 1 and Heading 2.');

  const images = path.join(content, 'images');
  if (fs.existsSync(images)) {
    for (const f of fs.readdirSync(images)) if (!f.startsWith('.')) outputs.set(`_img/${f}`, fs.readFileSync(path.join(images, f)));
  }

  for (const [file, data] of outputs) write(path.join(docs, file), data);
  for (const entry of fs.readdirSync(docs, {recursive: true, withFileTypes: true})) {
    const full = path.join(entry.parentPath, entry.name);
    if (entry.isFile() && !outputs.has(path.relative(docs, full).split(path.sep).join('/'))) fs.rmSync(full);
  }
  for (const dir of fs.readdirSync(docs)) {
    const full = path.join(docs, dir);
    if (fs.statSync(full).isDirectory() && !fs.readdirSync(full).length) fs.rmdirSync(full);
  }
  write(path.join(root, 'src/data/catalog.json'), JSON.stringify(catalog, null, 2));

  for (const warning of warnings) console.warn(`[docs] warning: ${warning}`);
  console.log(`[docs] ${catalog.reduce((n, c) => n + c.articles.length, 0)} articles in ${catalog.length} categories`);
}

build();

if (process.argv.includes('--watch')) {
  let timer;
  fs.watch(content, {recursive: true}, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { build(); } catch (error) { console.error(`[docs] ${error.message}`); }
    }, 300);
  });
  const [command, ...args] = process.argv.slice(process.argv.indexOf('--') + 1);
  spawn(command, args, {stdio: 'inherit', shell: true}).on('exit', (code) => process.exit(code ?? 0));
}
