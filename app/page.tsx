import { HomeView } from "@/components/HomeView";
import { getContent, toNav } from "@/lib/content";

export default async function HomePage() {
  const content = await getContent();
  return <HomeView categories={toNav(content)} updated={content.updated} />;
}
