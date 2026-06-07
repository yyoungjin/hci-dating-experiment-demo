import { NextRequest, NextResponse } from "next/server";
import { appendRating } from "@/lib/experimentResults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const rating = await appendRating(body);
    return NextResponse.json({ ok: true, rating });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "failed to save rating" },
      { status: 400 },
    );
  }
}
