import Link from "next/link";
import type { NavCategory } from "@/lib/types";

export function CategoryView({ category }: { category: NavCategory }) {
  return (
    <div className="max-w-3xl px-4 py-6 md:px-8">
      <p className="text-sm text-muted">
        <Link href="/" className="hover:text-link">Home</Link>
      </p>
      <h1 className="mt-2 mb-6 text-3xl font-semibold tracking-tight">{category.title}</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {category.articles.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/${category.slug}/${a.slug}/`}
              className="block h-full rounded-card border border-border bg-surface p-4 font-medium text-link hover:border-border-strong"
            >
              {a.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
