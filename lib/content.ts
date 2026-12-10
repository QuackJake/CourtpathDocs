import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Content, NavCategory } from "./types";

/** Server only. scripts/prepare-content.mjs writes this file before each build. */
export async function getContent(): Promise<Content> {
  return JSON.parse(await readFile(path.join(process.cwd(), ".generated/content.json"), "utf8"));
}

export const toNav = ({ categories }: Content): NavCategory[] =>
  categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    articles: c.articles.map(({ slug, title }) => ({ slug, title })),
  }));
