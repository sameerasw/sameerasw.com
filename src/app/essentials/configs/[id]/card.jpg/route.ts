import configCard from "@/lib/configCard";
import { getConfigs } from "@/lib/essentialsConfigs";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getConfigs().map(({ id }) => ({ id }));
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return configCard(getConfigs().find((c) => c.id === id));
}
