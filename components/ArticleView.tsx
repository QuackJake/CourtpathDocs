import Link from "next/link";
import type { Heading, NavCategory } from "@/lib/types";
import { ArticleBody } from "./ArticleBody";

type Props = {
  categories: NavCategory[];
  categorySlug: string;
  articleSlug: string;
  html: string;
  headings: Heading[];
};

export function ArticleView({ categories, categorySlug, articleSlug, html, headings }: Props) {
  const flat = categories.flatMap((c) => c.articles.map((a) => ({ ...a, category: c, href: `/${c.slug}/${a.slug}/` })));
  const at = flat.findIndex((a) => a.category.slug === categorySlug && a.slug === articleSlug);
  const article = flat[at];
  const around = [
    { label: "Previous", item: flat[at - 1] },
    { label: "Next", item: flat[at + 1] },
  ];

  return (
    <div className="flex gap-8 px-4 py-6 md:px-8">
      <article className="min-w-0 max-w-3xl flex-1">
        <p className="text-sm text-muted">
          <Link href="/" className="hover:text-link">Home</Link> /{" "}
          <Link href={`/category/${categorySlug}/`} className="hover:text-link">{article.category.title}</Link>
        </p>
        <h1 className="mt-2 mb-6 text-3xl font-semibold tracking-tight">{article.title}</h1>
        <ArticleBody html={html} />
        <nav className="mt-12 grid gap-3 sm:grid-cols-2">
          {around.map(({ label, item }) =>
            item ? (
              <Link
                key={label}
                href={item.href}
                className={`rounded-card border border-border bg-surface p-4 hover:border-border-strong ${label === "Next" ? "sm:col-start-2 sm:text-right" : ""}`}
              >
                <span className="block text-xs text-muted">{label}</span>
                <span className="font-medium text-link">{item.title}</span>
              </Link>
            ) : null,
          )}
        </nav>
      </article>
      {headings.length > 1 && (
        <aside className="sticky top-4 hidden max-h-[90vh] w-56 shrink-0 self-start overflow-y-auto text-sm xl:block">
          <p className="mb-2 font-semibold">On this page</p>
          <ul className="border-l border-border">
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className={`block py-1 text-muted hover:text-link ${h.depth === 3 ? "pl-6" : "pl-3"}`}>
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
