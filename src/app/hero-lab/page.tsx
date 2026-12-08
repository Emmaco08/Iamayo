import type { Metadata } from "next";
import { HeroLabClient } from "@/components/HeroLabClient";
import { getPortfolioData } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hero Lab Preview — iamÅyo",
  description:
    "Isolated preview sandbox for testing the new stipple portrait hero and scroll unmasking choreography.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function HeroLabPage() {
  const data = await getPortfolioData(false);
  return <HeroLabClient data={data} />;
}
