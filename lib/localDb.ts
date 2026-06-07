export const runtime = "nodejs";

export type LocalUser = {
  id: number;
  kakao_id: string | number | null;
  email: string | null;
  nickname: string | null;
  profile_image_url?: string | null;
  name: string | null;
  age: number | null;
  birthdate: string | number | null;
  gender: string | null;
  instagram_id: string | null;
  ideal_composite_key: string | number | null;
  short_bio: string | null;
  coin: number;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
};

export type LocalRecommendation = {
  id: number;
  requester_id: number;
  recommended_user_id: number | null;
  dummy_info_id: number | null;
  recommendation_order: number;
  is_open: boolean;
  created_at: string;
  [key: string]: unknown;
};

type LocalDb = {
  sourceFile?: string;
  sourceModifiedAt?: string;
  generatedAt?: string;
  summary?: Record<string, { columns: number; rows: number }>;
  sheets: {
    Users: { columns: string[]; rows: LocalUser[] };
    Payments: { columns: string[]; rows: any[] };
    UserRecommendations: { columns: string[]; rows: LocalRecommendation[] };
    DummyInfos: { columns: string[]; rows: any[] };
  };
};

const now = () => new Date().toISOString().slice(0, 19);

const demoRecommendedUsers: LocalUser[] = [
  {
    id: 101,
    kakao_id: "demo_recommend_01",
    email: "",
    nickname: "서연",
    name: "서연",
    age: 24,
    birthdate: "020417",
    gender: "female",
    instagram_id: "demo_seoyeon",
    ideal_composite_key: null,
    short_bio: "천천히 친해지는 관계를 좋아해요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
  {
    id: 102,
    kakao_id: "demo_recommend_02",
    email: "",
    nickname: "민지",
    name: "민지",
    age: 25,
    birthdate: "010923",
    gender: "female",
    instagram_id: "demo_minji",
    ideal_composite_key: null,
    short_bio: "카페에서 오래 대화하는 시간이 제일 좋아요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
  {
    id: 103,
    kakao_id: "demo_recommend_03",
    email: "",
    nickname: "하은",
    name: "하은",
    age: 23,
    birthdate: "030611",
    gender: "female",
    instagram_id: "demo_haeun",
    ideal_composite_key: null,
    short_bio: "편안한 농담이 잘 통하는 사람이 좋아요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
  {
    id: 104,
    kakao_id: "demo_recommend_04",
    email: "",
    nickname: "유진",
    name: "유진",
    age: 26,
    birthdate: "001128",
    gender: "female",
    instagram_id: "demo_yujin",
    ideal_composite_key: null,
    short_bio: "서로의 일상을 응원해주는 관계가 좋아요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
  {
    id: 105,
    kakao_id: "demo_recommend_05",
    email: "",
    nickname: "지우",
    name: "지우",
    age: 24,
    birthdate: "020805",
    gender: "female",
    instagram_id: "demo_jiwoo",
    ideal_composite_key: null,
    short_bio: "즉흥적인 약속보다 편안한 계획이 좋아요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
  {
    id: 106,
    kakao_id: "demo_recommend_06",
    email: "",
    nickname: "다은",
    name: "다은",
    age: 25,
    birthdate: "010214",
    gender: "female",
    instagram_id: "demo_daeun",
    ideal_composite_key: null,
    short_bio: "솔직하게 말하고 가볍게 웃는 사람이 좋아요.",
    coin: 0,
    created_at: "2026-01-01T00:00:00",
    updated_at: "2026-01-01T00:00:00",
  },
];

const demoRecommendations: LocalRecommendation[] = demoRecommendedUsers.map((user, index) => ({
  id: index + 1,
  requester_id: 0,
  recommended_user_id: user.id,
  dummy_info_id: null,
  recommendation_order: index + 1,
  is_open: false,
  created_at: "2026-01-01T00:00:00",
}));

const demoDb: LocalDb = {
  sourceFile: "hardcoded-demo",
  generatedAt: "2026-01-01T00:00:00",
  sheets: {
    Users: {
      columns: [
        "id",
        "kakao_id",
        "email",
        "nickname",
        "name",
        "age",
        "birthdate",
        "gender",
        "instagram_id",
        "ideal_composite_key",
        "short_bio",
        "coin",
        "created_at",
        "updated_at",
      ],
      rows: demoRecommendedUsers,
    },
    Payments: { columns: [], rows: [] },
    UserRecommendations: {
      columns: [
        "id",
        "requester_id",
        "recommended_user_id",
        "dummy_info_id",
        "recommendation_order",
        "is_open",
        "created_at",
      ],
      rows: demoRecommendations,
    },
    DummyInfos: { columns: [], rows: [] },
  },
};

function normalizeId(id: unknown) {
  return String(id ?? "").trim();
}

function authIdFromHeader(authorization: string | null) {
  if (!authorization) return "";
  const rawToken = authorization.replace(/^Bearer\s+/i, "").trim();
  try {
    return decodeURIComponent(rawToken);
  } catch {
    return rawToken;
  }
}

export async function readDb(): Promise<LocalDb> {
  return demoDb;
}

export function getAuthId(request: Request) {
  return authIdFromHeader(request.headers.get("authorization"));
}

export function publicUser(user: LocalUser | null | undefined) {
  if (!user) return null;
  const idealCompositeKey = user.ideal_composite_key ?? null;
  const profileCompleted = Boolean(user.name && user.gender && user.birthdate);
  return {
    ...user,
    user_id: user.id,
    idealCompositeKey,
    profile_completed: profileCompleted,
  };
}

export function findUserByKakaoId(db: LocalDb, kakaoId: string) {
  const key = normalizeId(kakaoId);
  return db.sheets.Users.rows.find((user) => normalizeId(user.kakao_id) === key) ?? null;
}

export function findUserByRequest(db: LocalDb, request: Request) {
  const kakaoId = getAuthId(request);
  return kakaoId ? findUserByKakaoId(db, kakaoId) : null;
}

function toProfile(user: any, rec: LocalRecommendation, type: "user" | "dummy", insightIndex = 0) {
  const isOpen = Boolean(rec.is_open);
  const valueInsights = buildDemoValueInsights(insightIndex);

  return {
    id: user.id,
    user_recommendation_id: rec.id,
    type,
    is_open: isOpen,
    short_bio: user.short_bio ?? null,
    matching_rate: 81,
    value_choices: valueInsights.choices,
    value_analysis: valueInsights.analysis,
    kakao_id: user.kakao_id ?? null,
    email: user.email ?? null,
    profile_image_url: user.profile_image_url ?? null,
    nickname: user.nickname ?? user.name ?? "",
    name: user.name ?? user.nickname ?? "",
    age: user.age ?? null,
    birthdate: user.birthdate ?? null,
    gender: user.gender ?? null,
    instagram_id: user.instagram_id ?? null,
    ideal_composite_key: user.ideal_composite_key ?? null,
    coin: user.coin ?? 0,
    created_at: user.created_at ?? null,
    updated_at: user.updated_at ?? null,
  };
}

function buildDemoValueInsights(index: number) {
  const variants = [
    {
      choices: ["연애에서 안정감을 중요하게 생각해요", "연락은 자주, 꾸준하게 하는 편이에요", "갈등은 바로 대화로 풀고 싶어해요"],
      analysis:
        "두 사람 모두 관계에서 예측 가능한 태도와 꾸준한 표현을 중요하게 보는 쪽에 가까워요. 초반에는 속도보다 신뢰가 쌓이는 방식이 잘 맞을 가능성이 크고, 서운한 일이 생겼을 때도 피하기보다 말로 정리하려는 결이 닮아 있어요.",
    },
    {
      choices: ["데이트는 주 1-2회 정도가 편해요", "개인 시간도 충분히 존중받고 싶어해요", "비용은 번갈아 내는 방식을 선호해요"],
      analysis:
        "서로의 생활 리듬을 침범하지 않으면서 관계를 이어가는 데 강점이 있는 조합이에요. 자주 붙어 있기보다 각자의 일상을 유지한 채 만날 때 집중하는 스타일이라, 부담 없이 오래 이어지는 관계로 발전하기 좋아 보여요.",
    },
    {
      choices: ["술자리는 가끔 즐기는 정도를 선호해요", "상대의 오래된 이성친구는 선을 지키면 괜찮다고 봐요", "연애에서는 즐거움과 편안함을 함께 원해요"],
      analysis:
        "관계를 너무 무겁게만 보지 않고, 서로의 사회생활과 취향을 자연스럽게 인정하는 방향이 잘 맞을 수 있어요. 사소한 기준을 미리 맞춰두면 질투나 오해보다 편안한 재미가 더 크게 남는 타입의 궁합이에요.",
    },
    {
      choices: ["설렘보다 편안한 안정감을 더 중요하게 봐요", "데이트 비용은 상황에 따라 자연스럽게 나누는 편이에요", "연락은 짧아도 자주 이어지는 걸 좋아해요"],
      analysis:
        "관계의 온도를 꾸준히 유지하는 데 잘 맞는 조합이에요. 과한 이벤트보다 일상 속 작은 확인을 중요하게 보는 편이라, 서로가 부담 없이 애정을 표현할 때 신뢰가 빠르게 쌓일 가능성이 커요.",
    },
    {
      choices: ["활발하고 사교적인 성향에 끌리는 편이에요", "데이트는 자주 만나며 에너지를 나누고 싶어해요", "갈등이 생기면 바로 이야기하는 걸 선호해요"],
      analysis:
        "둘 다 관계를 미루기보다 직접 확인하려는 쪽에 가까워요. 감정 표현이 빠르고 선명한 만큼 초반 몰입도가 높을 수 있고, 서로의 반응을 숨기지 않을 때 매력이 더 잘 살아나는 궁합이에요.",
    },
    {
      choices: ["혼자만의 시간이 꼭 필요하다고 생각해요", "연락은 중요한 일 위주로 편하게 이어가고 싶어해요", "의견 충돌 때는 생각할 시간을 둔 뒤 대화하는 편이에요"],
      analysis:
        "서로를 계속 붙잡아두기보다 여백을 존중할 때 잘 맞을 수 있는 관계예요. 답장이 느리거나 혼자 있는 시간이 있어도 관계의 거리감으로 받아들이지 않는다면, 안정적인 신뢰가 생기기 쉬워요.",
    },
    {
      choices: ["연애에서는 즐거움과 유머를 중요하게 봐요", "술자리는 가끔 함께 즐기는 정도가 좋아요", "오래된 이성친구는 선을 지키면 괜찮다고 생각해요"],
      analysis:
        "서로의 사회성과 가벼운 장난을 긍정적으로 받아들일 수 있는 조합이에요. 관계를 지나치게 통제하지 않으면서도 기본적인 선을 맞추면, 함께 있을 때 편하고 재미있는 분위기가 오래갈 수 있어요.",
    },
    {
      choices: ["연락 빈도보다 약속을 지키는 태도를 중요하게 봐요", "데이트는 주 1-2회 정도가 적당하다고 느껴요", "상대가 자기 일에 몰입하는 모습을 좋게 봐요"],
      analysis:
        "각자의 목표와 일상을 존중하는 현실적인 궁합이에요. 매일 많은 시간을 쓰지 않아도 관계가 약해진다고 느끼지 않는 편이라, 바쁜 시기에도 서로를 응원하는 방식으로 가까워질 수 있어요.",
    },
    {
      choices: ["연애 초반에는 천천히 알아가는 편이 좋아요", "상대의 흡연 여부는 크게 상관없다고 봐요", "데이트 비용은 번갈아 내는 방식을 선호해요"],
      analysis:
        "초반부터 빠르게 확신을 요구하기보다 자연스럽게 신뢰를 쌓는 쪽이 잘 맞아 보여요. 기준이 너무 빡빡하지 않아 상대를 있는 그대로 볼 여지가 있고, 작은 배려가 쌓일 때 호감이 커질 수 있어요.",
    },
    {
      choices: ["연애에서는 솔직한 대화를 가장 중요하게 봐요", "서운한 일이 있으면 오래 참지 않고 말하는 편이에요", "상대도 감정을 명확히 표현해주길 원해요"],
      analysis:
        "감정을 추측하게 만드는 관계보다 말로 확인하는 관계에서 안정감을 느끼는 조합이에요. 서로가 방어적으로 굴지만 않는다면 오해를 오래 끌지 않고 빠르게 풀 수 있어, 관계의 회복력이 강할 수 있어요.",
    },
    {
      choices: ["차분하고 조용한 분위기를 편하게 느껴요", "데이트는 오래 걷거나 대화하는 시간이 좋아요", "개인 시간과 함께 있는 시간의 균형을 중요하게 봐요"],
      analysis:
        "자극적인 만남보다 깊이 있는 대화와 잔잔한 시간을 통해 가까워질 수 있는 궁합이에요. 서로의 속도를 존중하면서 천천히 마음을 여는 방식이 잘 맞고, 오래 볼수록 안정감이 커질 가능성이 있어요.",
    },
  ];

  return variants[Math.abs(index) % variants.length];
}

function hasShortBio(user: any) {
  return typeof user?.short_bio === "string" && user.short_bio.trim().length > 0;
}

function hasInstagramId(user: any) {
  return typeof user?.instagram_id === "string" && user.instagram_id.trim().length > 0;
}

export function getRecommendationsForUser(_db: LocalDb, user: LocalUser, _round = 0) {
  const recommendations = demoRecommendedUsers
    .filter((candidate) => Number(candidate.id) !== Number(user.id))
    .filter((candidate) => normalizeId(candidate.gender).toLowerCase() === "female")
    .filter((candidate) => hasShortBio(candidate))
    .filter((candidate) => hasInstagramId(candidate))
    .slice(0, 6);

  return recommendations.map((recommendedUser, index) =>
    toProfile(
      recommendedUser,
      {
        id: index + 1,
        requester_id: Number(user.id) || 0,
        recommended_user_id: recommendedUser.id,
        dummy_info_id: null,
        recommendation_order: index + 1,
        is_open: false,
        created_at: now(),
      },
      "user",
      index,
    ),
  );
}

export function findRecommendation(_db: LocalDb, id: number) {
  return demoRecommendations.find((rec) => Number(rec.id) === Number(id)) ?? null;
}
