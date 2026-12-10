import GithubSlugger from "github-slugger";
import type { Element, Root } from "hast";
import { toString } from "hast-util-to-string";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import type { Content, Heading } from "./types";

type Links = { pagePrefix: string; imagePrefix: string };

/** Article Markdown to HTML, plus the headings for "On this page". */
export async function renderMarkdown(markdown: string, sizes: Content["sizes"], links: Links) {
  const headings: Heading[] = [];

  const finish = () => (tree: Root) => {
    const slugger = new GithubSlugger();
    visit(tree, "element", (node: Element) => {
      if (/^h[2-6]$/.test(node.tagName)) {
        // "Title {#custom-id}" sets the anchor, as Google Docs exports it.
        const last = node.children.at(-1);
        let id: string | undefined;
        if (last?.type === "text") last.value = last.value.replace(/\s*\{#([^}]+)\}\s*$/, (_, found) => ((id = found), ""));
        const text = toString(node).trim();
        node.properties.id = id ?? slugger.slug(text);
        if (node.tagName === "h2" || node.tagName === "h3") {
          headings.push({ id: String(node.properties.id), text, depth: node.tagName === "h2" ? 2 : 3 });
        }
      }
      if (node.tagName === "img") {
        const src = String(node.properties.src ?? "");
        const file = src.match(/^(?:\.\.\/_img\/|images\/)(.+)$/)?.[1];
        if (file) {
          node.properties.src = `${links.imagePrefix}${file}`;
          Object.assign(node.properties, sizes[decodeURIComponent(file)], { loading: "lazy" });
        }
      }
      if (node.tagName === "a") {
        const href = String(node.properties.href ?? "");
        // "../category/article.md#section" is how split.mjs links between articles.
        const page = href.match(/^\.\.\/([^/]+)\/([^/#]+)\.md(#.*)?$/);
        if (page) node.properties.href = `${links.pagePrefix}${page[1]}/${page[2]}/${page[3] ?? ""}`;
      }
    });
  };

  const html = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(finish)
    .use(rehypeStringify)
    .process(markdown);

  return { html: String(html), headings };
}
