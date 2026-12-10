import Link from "next/link";
import { Search } from "@/components/Search";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">We could not find that page</h1>
      <p className="mt-2 mb-6 text-secondary">The article may have been renamed. Try a search.</p>
      <Search large />
      <Link href="/" className="mt-6 inline-block text-link hover:underline">Go to the home page</Link>
    </main>
  );
}
