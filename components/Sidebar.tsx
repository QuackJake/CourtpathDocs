"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavCategory } from "@/lib/types";
import { Search } from "./Search";

export function Sidebar({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname().replace(/\/$/, "");
  const [open, setOpen] = useState(false);

  return (
    <aside className="border-b border-border p-4 md:w-72 md:shrink-0 md:border-r md:border-b-0">
      <Search />
      <button
        type="button"
        className="mt-3 w-full cursor-pointer rounded-control border border-border-strong px-3 py-2 text-sm font-semibold md:hidden"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide topics" : "Browse topics"}
      </button>
      <nav className={`mt-4 flex-col gap-1 md:flex ${open ? "flex" : "hidden"}`}>
        {categories.map((category) => {
          const here =
            pathname === `/category/${category.slug}` || pathname.startsWith(`/${category.slug}/`);
          return (
            <details key={`${category.slug}-${here}`} open={here}>
              <summary className="cursor-pointer rounded-control px-2 py-2 text-sm font-semibold hover:bg-surface">
                {category.title}
              </summary>
              <ul className="mt-1 mb-2 ml-2 border-l border-border pl-2">
                {category.articles.map((a) => {
                  const href = `/${category.slug}/${a.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={a.slug}>
                      <Link
                        href={`${href}/`}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded-control px-2 py-1.5 text-sm ${
                          active ? "bg-brand font-medium text-text" : "text-muted hover:bg-surface hover:text-text"
                        }`}
                      >
                        {a.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </nav>
    </aside>
  );
}
