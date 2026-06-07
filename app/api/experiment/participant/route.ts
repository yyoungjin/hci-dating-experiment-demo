import { NextRequest, NextResponse } from "next/server";
import { upsertParticipant } from "@/lib/experimentResults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const participant = await upsertParticipant(body);
    return NextResponse.json({ ok: true, participant });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "failed to save participant" },
      { status: 400 },
    );
  }
}
