import { NextResponse } from "next/server";
import { createInquiry } from "@/lib/db";
import { inquiryInputSchema } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Simple honeypot field check
    if (body && typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const parsed = inquiryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry data" },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      name: parsed.data.name,
      contact: parsed.data.contact,
      projectName: parsed.data.projectName || "",
      message: parsed.data.message,
    });

    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch (err) {
    console.error("Inquiry submission failed:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try email or Telegram." },
      { status: 500 }
    );
  }
}
