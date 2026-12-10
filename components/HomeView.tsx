import Link from "next/link";
import type { NavCategory } from "@/lib/types";
import { Search } from "./Search";

const SHOWN = 6;

export function HomeView({ categories, updated }: { categories: NavCategory[]; updated?: string }) {
  return (
    <main>
      <section className="border-b border-border bg-linear-to-b from-brand to-bg px-4 py-14 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">How can we help?</h1>
        <p className="mt-2 text-secondary">Search by topic or paste the error message you received.</p>
        <div className="mx-auto mt-6 max-w-xl">
          <Search large />
        </div>
        {updated && <p className="mt-3 text-xs text-muted">Guide last updated {updated}</p>}
      </section>
      <div className="mx-auto grid max-w-7xl grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 px-4 py-8 md:px-6">
        {categories.map((category) => (
          <section key={category.slug} className="rounded-card border border-border bg-surface p-5">
            <h2 className="border-b-2 border-brand-hover pb-2 text-lg font-semibold">
              <Link href={`/category/${category.slug}/`} className="hover:text-link">{category.title}</Link>
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {category.articles.slice(0, SHOWN).map((a) => (
                <li key={a.slug}>
                  <Link href={`/${category.slug}/${a.slug}/`} className="text-link hover:underline">{a.title}</Link>
                </li>
              ))}
            </ul>
            {category.articles.length > SHOWN && (
              <Link href={`/category/${category.slug}/`} className="mt-3 inline-block text-sm font-semibold hover:text-link">
                View all {category.articles.length} articles →
              </Link>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
