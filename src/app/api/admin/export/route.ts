import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getPortfolioData,
  importPortfolioData,
  resetPortfolioToDefaults,
} from "@/lib/db";
import { portfolioImportSchema } from "@/lib/types";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getPortfolioData(true);
  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="iamayo-portfolio-backup.json"',
    },
  });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  if (body?.action === "reset") {
    const data = await resetPortfolioToDefaults();
    revalidatePath("/");
    return NextResponse.json(data);
  }
  if (body?.action === "import") {
    const parsed = portfolioImportSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid backup JSON structure", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = await importPortfolioData(parsed.data);
    revalidatePath("/");
    return NextResponse.json(data);
  }
  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

