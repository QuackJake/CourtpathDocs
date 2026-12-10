"use client";

import Link from "next/link";
import { useState } from "react";
import { BASE_PATH } from "@/lib/site";
import type { SearchEntry } from "@/lib/types";

const normalize = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'");

function search(index: SearchEntry[], query: string) {
  const words = [...new Set(normalize(query).match(/[a-z0-9']+/g) ?? [])].filter((w) => w.length > 1);
  if (!words.length) return [];
  return index
    .map((entry) => {
      const title = normalize(entry.title);
      const text = normalize(entry.text);
      const found = words.filter((w) => title.includes(w) || text.includes(w));
      // Most words must match, so a pasted error message still finds its article.
      if (found.length / words.length < 0.7) return null;
      const phrase = text.includes(normalize(query.trim())) ? 20 : 0;
      const score = phrase + found.length + 5 * words.filter((w) => title.includes(w)).length;
      const at = Math.max(0, text.indexOf(found.find((w) => text.includes(w)) ?? "") - 40);
      return { entry, score, snippet: entry.text.slice(at, at + 130) };
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

export function Search({ large = false }: { large?: boolean }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchEntry[]>();

  const load = async () => {
    if (!index) setIndex(await (await fetch(`${BASE_PATH}/search-index.json`)).json());
  };
  const results = index ? search(index, query) : [];

  return (
    <div className="relative w-full">
      <input
        type="search"
        aria-label="Search help articles"
        placeholder="Search by topic or paste an error message"
        value={query}
        onFocus={load}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setQuery("")}
        className={`w-full border border-border-strong bg-surface text-text outline-none placeholder:text-muted focus:border-link focus:ring-3 focus:ring-link/25 ${
          large ? "h-12 rounded-full px-5 text-base" : "h-10 rounded-control px-3 text-sm"
        }`}
      />
      {query.trim() && index && (
        <ul className="absolute inset-x-0 z-20 mt-2 max-h-[70vh] overflow-y-auto rounded-card border border-border-strong bg-surface p-2 text-left shadow-2xl">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-muted">No matching articles.</li>}
          {results.map(({ entry, snippet }) => (
            <li key={entry.href}>
              <Link href={entry.href} onClick={() => setQuery("")} className="block rounded-control px-3 py-2 hover:bg-sunken">
                <span className="block text-sm font-semibold">{entry.title}</span>
                <span className="block text-xs text-muted">{entry.category}</span>
                <span className="mt-1 block truncate text-xs text-secondary">{snippet}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
