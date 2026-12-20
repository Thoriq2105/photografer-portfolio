import type { Metadata } from "next";
import { getPortfolioInitialData } from "@/lib/data";
import { PublicPortfolioClient } from "@/components/public/PublicPortfolioClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioInitialData();
  return {
    title: data.settings.site_title,
    description: data.settings.seo_description,
  };
}

export default async function HomePage() {
  const data = await getPortfolioInitialData();
  return <PublicPortfolioClient data={data} />;
}
