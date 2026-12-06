import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPortfolioData(false);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Failed to fetch portfolio:", err);
    return NextResponse.json(
      { error: "Failed to load portfolio data" },
      { status: 500 }
    );
  }
}
