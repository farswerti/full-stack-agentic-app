import { notFound } from "next/navigation";
import { platform } from "@/lib/core/seed";
import { UniversePageClient } from "@/components/UniversePageClient";

interface UniversePageProps {
  params: Promise<{ universeId: string }>;
}

export function generateStaticParams() {
  return platform.dimensions.universes.list().map(({ id }) => ({ universeId: id }));
}

export const dynamicParams = false;

export default async function UniversePage({ params }: UniversePageProps) {
  const { universeId } = await params;
  const universe = platform.modules.get(`universe.${universeId}`);
  if (!universe || universe.kind !== "universe") notFound();
  return <UniversePageClient universe={universe} />;
}
