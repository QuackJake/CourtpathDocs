export type Article = { slug: string; title: string; markdown: string };
export type Category = { slug: string; title: string; articles: Article[] };
export type Content = { updated: string; categories: Category[]; sizes: Record<string, { width: number; height: number }> };

/** The part of the catalog that navigation needs (no article text). */
export type NavCategory = { slug: string; title: string; articles: { slug: string; title: string }[] };
export type SearchEntry = { title: string; category: string; href: string; text: string };
export type Heading = { id: string; text: string; depth: 2 | 3 };
