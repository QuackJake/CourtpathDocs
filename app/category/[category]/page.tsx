import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";
import { DocsShell } from "@/components/DocsShell";
import { getContent, toNav } from "@/lib/content";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getContent()).categories.map((c) => ({ category: c.slug }));
}

async function find({ params }: Props) {
  const { category } = await params;
  const nav = toNav(await getContent());
  const found = nav.find((c) => c.slug === category);
  if (!found) notFound();
  return { nav, found };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props)).found.title };
}

export default async function CategoryPage(props: Props) {
  const { nav, found } = await find(props);
  return (
    <DocsShell categories={nav}>
      <CategoryView category={found} />
    </DocsShell>
  );
}
