import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/ArticleView";
import { DocsShell } from "@/components/DocsShell";
import { getContent, toNav } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { BASE_PATH } from "@/lib/site";

type Props = { params: Promise<{ category: string; article: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const { categories } = await getContent();
  return categories.flatMap((c) => c.articles.map((a) => ({ category: c.slug, article: a.slug })));
}

async function find({ params }: Props) {
  const { category, article } = await params;
  const content = await getContent();
  const found = content.categories.find((c) => c.slug === category)?.articles.find((a) => a.slug === article);
  if (!found) notFound();
  return { category, article, content, found };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props)).found.title };
}

export default async function ArticlePage(props: Props) {
  const { category, article, content, found } = await find(props);
  const { html, headings } = await renderMarkdown(found.markdown, content.sizes, {
    pagePrefix: `${BASE_PATH}/`,
    imagePrefix: `${BASE_PATH}/_img/`,
  });
  const nav = toNav(content);
  return (
    <DocsShell categories={nav}>
      <ArticleView categories={nav} categorySlug={category} articleSlug={article} html={html} headings={headings} />
    </DocsShell>
  );
}
