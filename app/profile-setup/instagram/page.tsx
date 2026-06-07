"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';

export default function InstagramSetupPage() {
  const [step, setStep] = useState(1);
  const [instagramId, setInstagramId] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { authToken, isLoading: authLoading, updateUser } = useAuth();

  useEffect(() => {
    if (!authLoading && !authToken) {
      router.push('/');
    }
  }, [authToken, authLoading, router]);

  const handleNext = () => {
    if (!instagramId) return;
    setStep(2);
  };

  const handleComplete = async () => {
    if (!shortBio) return;
    if (!authToken) {
      router.push('/');
      return;
    }
    setIsLoading(true);
    updateUser({ instagram_id: instagramId, short_bio: shortBio });
    await fetch('/api/experiment/participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participant_id: authToken,
        kakao_id: authToken,
        instagram_id: instagramId,
        short_bio: shortBio,
        instagram_completed_at: new Date().toISOString(),
      }),
    }).catch((error) => {
      console.error('Failed to save participant instagram locally:', error);
    });
    setIsLoading(false);
    router.push('/main-feed');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      {/* 뒤로가기(선택) */}
      {/* <button className="absolute top-6 left-4 text-2xl">←</button> */}
      <div className="flex flex-col items-center w-full max-w-xs">
        <img src="/app_logo.png" alt="logo" className="w-16 h-16 mb-6 object-contain" style={{ filter: 'drop-shadow(0 0 0 #6366f1)' }} />
        {step === 1 ? (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-8 text-center">너의 인스타그램 아이디가 뭐야?</h2>
            <input
              type="text"
              value={instagramId}
              onChange={e => setInstagramId(e.target.value)}
              placeholder="인스타그램 아이디를 입력해주세요."
              className="w-full border-2 border-primary rounded-xl px-4 py-3 text-lg text-gray-800 text-center focus:outline-none focus:border-primary mb-3 placeholder:text-gray-400"
            />
            <div className="text-xs text-gray-400 text-center mb-8">
              꼭 실제로 사용하는 계정의 아이디를 알려줘.<br />
              전체 공개 상태일 때만 상대방의 연락을 받을 수 있어.
            </div>
            <button
              className={`w-full py-3 rounded-xl text-lg font-semibold transition-colors ${instagramId ? 'bg-primary text-white' : 'bg-primary/20 text-primary cursor-not-allowed'}`}
              disabled={!instagramId}
              onClick={handleNext}
            >
              다음
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-8 text-center">어떤 한 줄 소개로 널 표현하면 좋을까?</h2>
            <input
              type="text"
              value={shortBio}
              onChange={e => setShortBio(e.target.value)}
              placeholder="저는 절대 한 눈 안 팝니다."
              className="w-full border-2 border-primary rounded-xl px-4 py-3 text-lg text-gray-800 text-center focus:outline-none focus:border-primary mb-3 placeholder:text-gray-400"
              maxLength={40}
            />
            <div className="text-xs text-gray-400 text-center mb-2">
              한 줄 소개는 상대방이 너의 인스타그램 아이디를 알기 전, 확인할 수 있는 유일한 정보야.
            </div>
            <button
              className={`w-full py-3 rounded-xl text-lg font-semibold transition-colors ${shortBio ? 'bg-primary text-white' : 'bg-primary/20 text-primary cursor-not-allowed'}`}
              disabled={!shortBio || isLoading}
              onClick={handleComplete}
            >
              {isLoading ? '저장 중...' : '완료'}
            </button>
          </>
        )}
      </div>
    </div>
  );
} 
