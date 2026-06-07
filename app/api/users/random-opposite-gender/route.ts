import { NextResponse } from "next/server";
import { findUserByRequest, getAuthId, getRecommendationsForUser, readDb, type LocalUser } from "@/lib/localDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = await readDb();
  const authId = getAuthId(request);
  const url = new URL(request.url);
  const gender = url.searchParams.get("gender");
  const round = Number(url.searchParams.get("round") ?? 0);
  const user = findUserByRequest(db, request) ?? ({
    id: 0,
    kakao_id: authId,
    email: "",
    nickname: "",
    name: null,
    age: null,
    birthdate: null,
    gender,
    instagram_id: null,
    ideal_composite_key: null,
    short_bio: null,
    coin: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as LocalUser);

  const recommendations = getRecommendationsForUser(db, user, Number.isFinite(round) ? round : 0);

  return NextResponse.json({
    recommendations,
    currentUserCoin: Number(user.coin) || 0,
  });
}
