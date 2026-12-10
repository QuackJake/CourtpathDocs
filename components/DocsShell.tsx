import type { ReactNode } from "react";
import type { NavCategory } from "@/lib/types";
import { Sidebar } from "./Sidebar";

export function DocsShell({ categories, children }: { categories: NavCategory[]; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl md:flex">
      <Sidebar categories={categories} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
