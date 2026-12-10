// Converts a Word (.docx) download to the Markdown that split.mjs reads.
// Unlike the Markdown download, .docx carries the pictures as separate files.
import mammoth from 'mammoth';
import TurndownService from 'turndown';
import {gfm} from 'turndown-plugin-gfm';

export async function docxToMarkdown(buffer, name) {
  const images = new Map();
  const stem = name.toLowerCase().replace(/\.docx$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'doc';

  const {value: html} = await mammoth.convertToHtml(
    {buffer},
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        const ext = image.contentType.split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
        const file = `${stem}-${images.size + 1}.${ext}`;
        images.set(file, await image.readAsBuffer());
        return {src: `images/${file}`};
      }),
    },
  );

  const turndown = new TurndownService({headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced'});
  turndown.use(gfm);
  // Keep each heading's bookmark so links inside the document still work.
  turndown.addRule('headingWithBookmark', {
    filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    replacement: (content, node) => {
      const id = node.querySelector('a[id]')?.getAttribute('id');
      const text = content.replace(/\s*\n\s*/g, ' ').trim();
      return `\n\n${'#'.repeat(Number(node.nodeName[1]))} ${text}${id ? ` {#${id}}` : ''}\n\n`;
    },
  });
  turndown.addRule('emptyBookmark', {
    filter: (node) => node.nodeName === 'A' && !node.getAttribute('href'),
    replacement: (content) => content,
  });
  return {markdown: turndown.turndown(html), images};
}
