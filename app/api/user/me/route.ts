import { NextResponse } from "next/server";
import { findUserByRequest, getAuthId, publicUser, readDb } from "@/lib/localDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = await readDb();
  const user = findUserByRequest(db, request);

  if (!user) {
    const authId = getAuthId(request);
    return NextResponse.json({
      id: authId,
      user_id: authId,
      kakao_id: authId,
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
      coin: 0,
      profile_completed: false,
    });
  }

  return NextResponse.json(publicUser(user));
}
