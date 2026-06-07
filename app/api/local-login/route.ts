import { NextRequest, NextResponse } from "next/server";
import { findUserByKakaoId, publicUser, readDb } from "@/lib/localDb";
import { upsertParticipant } from "@/lib/experimentResults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { loginId } = await request.json().catch(() => ({ loginId: "" }));
  const kakaoId = String(loginId ?? "").trim();

  if (!kakaoId) {
    return NextResponse.json({ message: "아이디를 입력해주세요." }, { status: 400 });
  }

  const db = await readDb();
  const existingUser = findUserByKakaoId(db, kakaoId);
  const fallbackUser = {
    id: kakaoId,
    user_id: kakaoId,
    kakao_id: kakaoId,
    email: "",
    nickname: "",
    name: null,
    age: null,
    birthdate: null,
    gender: null,
    instagram_id: null,
    ideal_composite_key: null,
    idealCompositeKey: null,
    short_bio: null,
    coin: 100,
    profile_completed: false,
  };
  const user = {
    ...(existingUser ? publicUser(existingUser) ?? fallbackUser : fallbackUser),
    coin: 100,
  };

  await upsertParticipant({
    participant_id: kakaoId,
    kakao_id: kakaoId,
    login_id: kakaoId,
    email: user.email ?? "",
    nickname: user.nickname ?? "",
    last_login_at: new Date().toISOString(),
  });

  return NextResponse.json({ token: kakaoId, user });
}
