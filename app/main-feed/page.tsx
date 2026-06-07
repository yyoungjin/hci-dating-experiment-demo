"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { UserCircleIcon, ArrowPathIcon, HeartIcon } from '@heroicons/react/24/solid';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

// 사용자 정보 타입 정의 (API 응답에 맞춰 조정 필요)
interface RecommendedUser {
  id: number;
  user_recommendation_id: number;
  type: "user" | "dummy";
  is_open: boolean;
  short_bio: string | null;
  nickname?: string; // is_open:true 시 제공
  gender?: string;   // is_open:true 시 제공
  birthdate?: string; // is_open:true 시 제공 (YYMMDD)
  mbti?: string;     // is_open:true 시 제공
  instagram_id?: string; // is_open:true 시 제공
  matchScore: number; // UI용 임시 매칭 점수
  // User.to_profile_dict()의 추가 필드들 (is_open:true and type:"user")
  kakao_id?: string;
  email?: string;
  profile_image_url?: string;
  name?: string;
  age?: number;
  ideal_composite_key?: string;
  coin?: number; // 추천된 사용자의 "하트" (API 필드명은 coin 유지)
  created_at?: string;
  updated_at?: string;
  matching_rate?: number;
  value_choices?: string[];
  value_analysis?: string;
}

// YYMMDD 형식에서 "YY년생" 문자열 반환 함수
const getShortBirthYearText = (birthdate?: string): string | null => {
  if (!birthdate || birthdate.length !== 6) return null;
  const yearPrefix = birthdate.substring(0, 2);
  if (isNaN(parseInt(yearPrefix))) return null;
  return `${yearPrefix}년생`;
};

const baseRecommendationRevealDelays = [1000, 1000, 2000, 2000, 3000, 3000];
const analysisMessages = [
  {
    title: "생각중이에요",
    body: "답변 패턴을 정리하고 있어요.",
  },
  {
    title: "AI가 가치관 응답을 읽고 있어요",
    body: "연애에서 중요하게 보는 기준을 먼저 살펴보고 있어요.",
  },
  {
    title: "후보 정보를 가져오는 중이에요",
    body: "한 줄 소개와 인스타그램 정보가 있는 사람을 찾고 있어요.",
  },
  {
    title: "공통된 연애 기준을 비교하고 있어요",
    body: "연락, 데이트 빈도, 갈등 해결 방식을 함께 보고 있어요.",
  },
  {
    title: "매칭 가능성이 높은 사람을 추리는 중이에요",
    body: "가치관 설명을 만들고 추천 순서를 정리하고 있어요.",
  },
  {
    title: "한 명 더 살펴보고 있어요",
    body: "앞선 후보와 겹치지 않는 매력을 가진 사람을 찾고 있어요.",
  },
  {
    title: "마지막 후보를 정리하고 있어요",
    body: "전체 추천 흐름이 자연스럽도록 마지막 결과를 준비하고 있어요.",
  },
];

const fallbackValueChoices = [
  "연애에서 안정감을 중요하게 생각해요",
  "연락은 꾸준히 주고받는 편이에요",
  "갈등은 대화로 풀고 싶어해요",
];

const fallbackValueAnalysis =
  "두 사람 모두 관계에서 편안함과 신뢰를 중요하게 보는 쪽에 가까워요. 서로의 속도를 맞추면서도 마음을 숨기지 않는 방식이 잘 맞을 수 있고, 초반 대화에서 생활 리듬만 잘 맞추면 안정적으로 가까워질 가능성이 있어요.";

const shuffleDelays = () => {
  const delays = [...baseRecommendationRevealDelays];
  for (let index = delays.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [delays[index], delays[randomIndex]] = [delays[randomIndex], delays[index]];
  }
  return delays;
};

export default function MainFeedPage() {
  const router = useRouter();
  const { user, authToken, isLoading: authLoading, updateUser } = useAuth();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [recommendedUsers, setRecommendedUsers] = useState<RecommendedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleRecommendationCount, setVisibleRecommendationCount] = useState(0);
  const [recommendationBatchId, setRecommendationBatchId] = useState(0);
  const [recommendationRevealDelays, setRecommendationRevealDelays] = useState(baseRecommendationRevealDelays);
  const [apiError, setApiError] = useState(false);
  const [currentUserNickname, setCurrentUserNickname] = useState("당신");
  const [heartCount, setHeartCount] = useState(0);
  const [ratingTargetId, setRatingTargetId] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [analysisMessageIndex, setAnalysisMessageIndex] = useState(0);
  const visibleRecommendedUsers = recommendedUsers.slice(0, visibleRecommendationCount);
  const visibleRecommendationsAreOpen = visibleRecommendedUsers.every((recommendedUser) => recommendedUser.is_open);
  const hasHiddenRecommendations = visibleRecommendationCount < recommendedUsers.length;
  const isStillThinking = isLoading
    || (
      recommendationBatchId > 0
      && recommendedUsers.length > 0
      && hasHiddenRecommendations
      && visibleRecommendationsAreOpen
    );

  // fetchRecommendedUsers 함수를 useCallback을 사용하여 컴포넌트 스코프로 이동
  const fetchRecommendedUsers = useCallback(async () => {
    console.log("fetchRecommendedUsers 호출됨. authToken:", authToken);
    if (!authToken) {
      router.push('/');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setApiError(false);
    try {
      const params = new URLSearchParams({ round: "0" });
      if (user?.gender) params.set('gender', user.gender);
      const response = await fetch(`/api/users/random-opposite-gender?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${encodeURIComponent(authToken)}`,
        },
      });
      console.log("/random-opposite-gender API 응답 상태:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("/random-opposite-gender API 응답 데이터:", data);
        const usersWithScoresAndRecId = (data.recommendations || [])
          .map((rec: any) => ({
            ...rec,
            id: rec.id,
            user_recommendation_id: rec.user_recommendation_id,
            matchScore: assignMatchScore(rec),
          }))
          .sort((a: RecommendedUser, b: RecommendedUser) => {
            const getScore = (recommendedUser: RecommendedUser) =>
              typeof recommendedUser.matching_rate === 'number'
                ? recommendedUser.matching_rate
                : recommendedUser.matchScore;
            return getScore(b) - getScore(a);
          });
        setVisibleRecommendationCount(0);
        setRecommendationRevealDelays(shuffleDelays());
        setRecommendedUsers(usersWithScoresAndRecId as RecommendedUser[]);
        setRecommendationBatchId((prevBatchId) => prevBatchId + 1);
      } else if (response.status === 401) {
        alert("인증에 실패했거나 세션이 만료되었습니다. 다시 로그인해주세요.");
        router.push('/');
        setApiError(false);
      } else if (response.status === 402) {
        updateUser({ coin: 100 });
        setHeartCount(100);
        setApiError(true);
      } else {
        console.error("Failed to fetch recommended users, status:", response.status);
        setApiError(true);
      }
    } catch (error) {
      console.error("Error fetching recommended users:", error);
      setApiError(true);
    } finally {
      setIsLoading(false);
    }
  }, [authToken, router, user?.gender]);

  useEffect(() => {
    setCurrentUserNickname(user?.nickname || user?.name || "당신");
    const currentCoin = Number(user?.coin) || 0;
    if (user && currentCoin < 100) {
      updateUser({ coin: 100 });
      setHeartCount(100);
      return;
    }
    setHeartCount(currentCoin || 100);
  }, [updateUser, user]);

  // assignMatchScore는 fetchRecommendedUsers 내부에서만 사용되지만, useCallback으로 분리된 fetchRecommendedUsers 외부로 이동해도 무방
  // 또는 fetchRecommendedUsers의 의존성으로 추가할 수도 있으나, 여기서는 외부로 두겠습니다.
  const assignMatchScore = (recommendation: any): number => {
    return 81;
  };

  useEffect(() => {
    if (!authLoading && !authToken) {
      router.push('/');
      return;
    }
    if (!authLoading && authToken) {
      setIsLoading(true);
      setAnalysisMessageIndex(0);
      setVisibleRecommendationCount(0);
      fetchRecommendedUsers();
    }
  }, [authToken, authLoading, router, fetchRecommendedUsers]);

  useEffect(() => {
    if (!recommendationBatchId || recommendedUsers.length === 0) return;
    if (!hasHiddenRecommendations || !visibleRecommendationsAreOpen) return;

    const nextRecommendationIndex = visibleRecommendationCount;
    const timer = window.setTimeout(() => {
      setVisibleRecommendationCount((prevCount) => Math.max(prevCount, nextRecommendationIndex + 1));
    }, recommendationRevealDelays[nextRecommendationIndex] ?? 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    hasHiddenRecommendations,
    recommendationBatchId,
    recommendationRevealDelays,
    recommendedUsers,
    recommendedUsers.length,
    visibleRecommendationCount,
    visibleRecommendationsAreOpen,
  ]);

  useEffect(() => {
    if (!isStillThinking) return;
    const timer = window.setInterval(() => {
      setAnalysisMessageIndex((prevIndex) => Math.min(prevIndex + 1, analysisMessages.length - 1));
    }, 1300);
    return () => window.clearInterval(timer);
  }, [isStillThinking]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleRecommendationCount, analysisMessageIndex, recommendedUsers]);

  const allCardsOpened = recommendedUsers.length > 0
    && visibleRecommendationCount >= recommendedUsers.length
    && recommendedUsers.every((recommendedUser) => recommendedUser.is_open);

  const openCardAfterRating = async (userRecommendationId: number) => {
    const targetUser = recommendedUsers.find(
      (recommendedUser) => Number(recommendedUser.user_recommendation_id) === Number(userRecommendationId),
    );
    const rate = targetUser
      ? typeof targetUser.matching_rate === 'number'
        ? targetUser.matching_rate
        : targetUser.matchScore
      : null;

    if (authToken && targetUser && selectedRating !== null) {
      const recommendationOrder = recommendedUsers.findIndex(
        (recommendedUser) => Number(recommendedUser.user_recommendation_id) === Number(userRecommendationId),
      );
      await fetch('/api/experiment/rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participant_id: authToken,
          kakao_id: authToken,
          round_index: 0,
          round_number: 1,
          recommendation_order: recommendationOrder + 1,
          reveal_delay_ms: recommendationRevealDelays[recommendationOrder] ?? null,
          rating: selectedRating,
          recommended_user_id: targetUser.id,
          user_recommendation_id: targetUser.user_recommendation_id,
          recommended_type: targetUser.type,
          recommended_name: targetUser.name ?? null,
          recommended_nickname: targetUser.nickname ?? null,
          recommended_gender: targetUser.gender ?? null,
          recommended_birthdate: targetUser.birthdate ?? null,
          recommended_instagram_id: targetUser.instagram_id ?? null,
          recommended_short_bio: targetUser.short_bio ?? null,
          matching_rate: rate,
          value_choices: targetUser.value_choices ?? fallbackValueChoices,
          value_analysis: targetUser.value_analysis ?? fallbackValueAnalysis,
          revealed_after_rating: true,
        }),
      }).catch((error) => {
        console.error('Failed to save matching rating locally:', error);
      });
    }

    setRecommendedUsers((prevUsers) =>
      prevUsers.map((recommendedUser) =>
        Number(recommendedUser.user_recommendation_id) === Number(userRecommendationId)
          ? { ...recommendedUser, is_open: true }
          : recommendedUser,
      ),
    );
    setRatingTargetId(null);
    setSelectedRating(null);
  };

  const handleOpenCard = async (userRecommendationId: number) => {
    console.log(`handleOpenCard 호출됨. userRecommendationId: ${userRecommendationId}, 현재 heartCount: ${heartCount}`);
    if (!authToken) {
      router.push('/');
      return;
    }
    
    const nextCoin = Math.max(Number(user?.coin) || 100, 100);
    updateUser({ coin: nextCoin });
    setHeartCount(nextCoin);
    setRatingTargetId(userRecommendationId);
    setSelectedRating(null);
  };

  const goToPaymentPage = () => {
    if (!authToken) {
      router.push('/');
      return;
    }
    router.push('/payment');
  };

  React.useEffect(() => {
    const checkInstagramAndCoin = async () => {
      if (authLoading) return;
      if (!authToken) {
        router.push('/');
        return;
      }
      if (!user?.instagram_id && Number(user?.coin) > 0) {
        router.replace('/profile-setup/instagram');
      }
    };
    checkInstagramAndCoin();
  }, [authToken, authLoading, router, user]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white py-8 px-4 text-center">
        <img src="/app_logo.png" alt="logo" className="mb-6 h-16 w-16" />
        <p className="text-lg font-semibold text-gray-800">로딩 중...</p>
      </div>
    );
  }

  const analysisMessage = analysisMessages[analysisMessageIndex] ?? analysisMessages[0];

  return (
    <div className="min-h-screen bg-white text-gray-800 px-4 pb-8 relative">
      {/* 상단 로고와 하트(코인) */}
      <div className="mx-auto flex max-w-md items-center justify-center pt-10 pb-5 relative">
        <div className="absolute right-0 top-10">
          <button className="flex h-10 items-center gap-1 rounded-lg bg-pink-50 px-3 text-pink-600 transition hover:bg-pink-100" onClick={goToPaymentPage}>
            <HeartIcon className="w-5 h-5 text-pink-500" />
            <span className="font-semibold text-sm text-pink-600">{heartCount}</span>
          </button>
        </div>
        <img src="/app_logo.png" alt="logo" className="w-16 h-16 mx-auto" />
      </div>
      <div className="mx-auto mb-7 flex max-w-md flex-col items-center">
        <div className="text-center text-xl font-semibold leading-8 text-gray-900">
          {currentUserNickname}! 너에게 맞는 사람을<br />AI가 한 명씩 살펴볼게.
        </div>
        <p className="mt-2 text-center text-sm leading-5 text-gray-500">
          한 줄 소개와 가치관 답변을 바탕으로 천천히 추천할게.
        </p>
      </div>
      <div className="max-w-md mx-auto">
        <div className="mb-4 flex items-start gap-2">
          <img src="/app_logo.png" alt="" className="mt-1 h-8 w-8 rounded-full" />
          <div className="max-w-[82%] rounded-lg rounded-tl-sm bg-gray-100 px-4 py-3">
            <p className="text-sm font-semibold text-gray-900">AI 매칭 매니저</p>
            <p className="mt-1 text-sm leading-6 text-gray-700">
              네가 입력한 가치관을 기준으로 잘 맞을 수 있는 사람을 찾아볼게.
            </p>
          </div>
        </div>
        <div>
          <div className="space-y-4">
            {visibleRecommendedUsers.length > 0 ? visibleRecommendedUsers.map((recUser, index) => (
              <div key={recUser.user_recommendation_id ?? `rec-${index}`} className="relative rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                {(() => {
                    const rate = typeof recUser.matching_rate === 'number'
                      ? recUser.matching_rate
                      : recUser.matchScore;
                    const degree = (rate / 100) * 360;
                    return (
                      <div className="mb-4 flex min-h-14 items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-500">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1 pt-1">
                            <div className="flex min-w-0 items-center gap-2">
                              {recUser.is_open ? (
                                <UserCircleIcon className="h-5 w-5 shrink-0 text-pink-300" />
                              ) : (
                                <LockClosedIcon className="h-4 w-4 shrink-0 text-gray-400" />
                              )}
                              {recUser.is_open ? (
                                <div className="truncate text-base font-semibold text-gray-900">
                                  {recUser.type === 'dummy' ? recUser.name : recUser.nickname}
                                </div>
                              ) : (
                                <div className="h-5 w-20 max-w-full rounded bg-gray-200 blur-sm" />
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              {recUser.birthdate && <span>{getShortBirthYearText(String(recUser.birthdate))}</span>}
                              {recUser.gender && <span>{recUser.gender === 'male' ? '남성' : recUser.gender === 'female' ? '여성' : recUser.gender}</span>}
                            </div>
                          </div>
                        </div>
                        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                          <span
                            className="absolute inset-0 rounded-full"
                            style={{
                              background: `conic-gradient(#ec4899 ${degree}deg, #f3f4f6 ${degree}deg 360deg)`,
                              zIndex: 1
                            }}
                          />
                          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg font-bold text-pink-500" style={{zIndex: 2}}>
                            {rate}
                          </span>
                        </span>
                      </div>
                    );
                  })()}
                    <div className="rounded-lg bg-gray-50 px-3 py-3 text-sm leading-6 text-gray-700">
                      {recUser.short_bio ? `"${recUser.short_bio}"` : '한 줄 소개가 아직 없어요.'}
                    </div>

                    <div className="mt-4">
                      <div className="text-xs font-semibold text-gray-500 mb-2">이 사람이 선택한 답변</div>
                      <div className="space-y-2">
                        {(recUser.value_choices?.length ? recUser.value_choices : fallbackValueChoices).map((choice) => (
                          <div key={choice} className="rounded-lg bg-pink-50 px-3 py-2 text-xs font-medium leading-5 text-pink-700">
                            {choice}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 rounded-lg border border-pink-100 bg-pink-50/40 px-3 py-3">
                      <div className="text-xs font-semibold text-pink-500 mb-1">가치관 매칭 분석</div>
                      <p className="text-sm leading-6 text-gray-700">
                        {recUser.value_analysis || fallbackValueAnalysis}
                      </p>
                    </div>
                    {recUser.is_open && recUser.instagram_id && (
                      <a
                        href={`https://instagram.com/${recUser.instagram_id.replace('@','').trim()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 block w-full rounded-lg border border-blue-100 bg-blue-50 py-3 text-center text-sm font-semibold text-blue-600"
                      >
                        @{recUser.instagram_id.replace('@','').trim()}
                      </a>
                    )}
                    <button
                      onClick={() => {
                        if (recUser.is_open) {
                          if (recUser.instagram_id) {
                            const cleanedInstaId = recUser.instagram_id.replace('@', '').trim();
                            window.open(`https://instagram.com/${cleanedInstaId}`, '_blank');
                          } else {
                            router.push(`/profile/${recUser.id}`);
                          }
                        } else {
                          handleOpenCard(recUser.user_recommendation_id);
                        }
                      }}
                      className="mt-4 h-11 w-full rounded-lg bg-pink-400 text-sm font-semibold text-white transition hover:bg-pink-500"
                    >
                      {recUser.is_open ? '프로필 확인' : '확인'}
                    </button>
              </div>
            )) : !isStillThinking && (
              <div className="text-center py-10">
                <p className="text-gray-500">
                  {apiError ? '추천을 불러오지 못했어요. 잠시 후 다시 시도해주세요.' : '추천할 사용자가 아직 없어요.'}
                </p>
              </div>
            )}
            {isStillThinking && (
              <div className="mb-20 flex items-start gap-2">
                <img src="/app_logo.png" alt="" className="mt-1 h-8 w-8 rounded-full" />
                <div className="max-w-[82%] rounded-lg rounded-tl-sm bg-gray-100 px-4 py-3">
                  <div className="mb-2 flex items-center gap-2">
                    <ArrowPathIcon className="h-4 w-4 animate-spin text-pink-500" />
                    <p className="text-sm font-semibold text-gray-900">{analysisMessage.title}</p>
                  </div>
                  <p className="text-sm leading-6 text-gray-700">{analysisMessage.body}</p>
                </div>
              </div>
            )}
          </div>
        </div>
        {allCardsOpened && (
          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm">
            <p className="text-sm leading-6 text-gray-600">
              준비된 추천 6명을 모두 확인했어요.<br />
              참여해줘서 고마워요.
            </p>
          </div>
        )}
        <div ref={bottomRef} className="h-10" />
      </div>

      {/* CS 문의 링크 추가 */}
      <div className="text-center py-8 mt-8 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          문의사항이 있으신가요? <a href="https://www.instagram.com/___hylove___" target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:text-pink-600 font-semibold">인스타그램 DM으로 문의하기</a>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          (인스타그램 @___hylove___)
        </p>
      </div>

      {ratingTargetId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <div className="text-lg font-semibold text-gray-900">공개 전에 평가해주세요</div>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              이름과 인스타그램을 보기 전에, 지금 보이는 가치관 정보만으로 이 사람이 나와 얼마나 잘 맞는다고 느끼나요?
            </p>
            <div className="mt-5 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setSelectedRating(score)}
                  className={`h-12 rounded-lg border text-base font-semibold transition ${
                    selectedRating === score
                      ? 'border-pink-400 bg-pink-400 text-white'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-pink-50'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between px-1 text-xs text-gray-400">
              <span>전혀 아님</span>
              <span>매우 잘 맞음</span>
            </div>
            <button
              type="button"
              disabled={selectedRating === null}
              onClick={() => openCardAfterRating(ratingTargetId)}
              className={`mt-5 h-11 w-full rounded-lg text-sm font-semibold transition ${
                selectedRating === null
                  ? 'bg-gray-200 text-gray-500'
                  : 'bg-pink-400 text-white hover:bg-pink-500'
              }`}
            >
              이름과 인스타그램 보기
            </button>
          </div>
        </div>
      )}

    </div>
  );
} 
