import type { Metadata } from "next";
import { PortfolioClient } from "@/components/PortfolioClient";
import { getPortfolioData } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { settings } = await getPortfolioData(false);
    return {
      title: `${settings.displayName} — ${settings.roleTitle}`,
      description: settings.heroIntro,
      openGraph: {
        title: `${settings.displayName} — ${settings.roleTitle}`,
        description: settings.heroIntro,
        type: "website",
      },
    };
  } catch {
    return {
      title: "iamÅyo — Web3 Community Manager & Moderator",
      description:
        "Portfolio of Ayo (@ayoonchain_), Web3 Community Manager and Moderator.",
    };
  }
}

export default async function HomePage() {
  const data = await getPortfolioData(false);
  return <PortfolioClient data={data} />;
}
