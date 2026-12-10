import Link from "next/link";
import { SITE } from "@/lib/site";

export function Header() {
  const tel = `tel:+1${SITE.phone.replace(/\D/g, "")}`;
  return (
    <header className="bg-brand">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 md:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {SITE.name}
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-secondary">
          <a className="hover:text-text" href={tel}>{SITE.phone}</a>
          <a className="hover:text-text" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <a className="hover:text-text" href={SITE.website}>courtpath.com</a>
        </nav>
      </div>
    </header>
  );
}
