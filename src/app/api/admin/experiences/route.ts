import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createExperience,
  deleteExperience,
  reorderTable,
  updateExperience,
} from "@/lib/db";
import { experienceInputSchema } from "@/lib/types";

const reorderSchema = z.object({ orderedIds: z.array(z.number().int().positive()) });

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = experienceInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid experience" }, { status: 400 });
  }
  const item = await createExperience({
    role: parsed.data.role,
    company: parsed.data.company,
    companyUrl: parsed.data.companyUrl,
    period: parsed.data.period,
    description: parsed.data.description,
    sortOrder: parsed.data.sortOrder ?? 99,
    visible: parsed.data.visible ?? true,
  });
  revalidatePath("/");
  return NextResponse.json(item, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = experienceInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Valid experience id and fields are required" }, { status: 400 });
  }
  const item = await updateExperience(parsed.data.id, {
    role: parsed.data.role,
    company: parsed.data.company,
    companyUrl: parsed.data.companyUrl,
    period: parsed.data.period,
    description: parsed.data.description,
    sortOrder: parsed.data.sortOrder ?? 0,
    visible: parsed.data.visible ?? true,
  });
  revalidatePath("/");
  return NextResponse.json(item);
}

export async function PATCH(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "orderedIds array is required" }, { status: 400 });
  }
  await reorderTable("experiences", parsed.data.orderedIds);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid id is required" }, { status: 400 });
  }
  await deleteExperience(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
