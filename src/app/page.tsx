import { BundleBuilder } from "~/components/bundle/bundle-builder";
import { getCatalog } from "~/lib/bundle/data";

export default function Home() {
  // Same source as GET /api/bundle, read directly to skip a round trip.
  const catalog = getCatalog();

  return (
    <main className="flex-1">
      <h1 className="sr-only">Build your Wyze security system</h1>
      <BundleBuilder catalog={catalog} />
    </main>
  );
}
