"use client";

import Image from "next/image";
import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from './contexts/AuthContext';
import PageContent from '../components/PageContent';

export const dynamic = 'force-dynamic';

export default function Home() {
  const { isLoading: authLoading, login } = useAuth();
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLocalLogin = async () => {
    const trimmedId = loginId.trim();
    if (!trimmedId) {
      alert("아이디를 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/local-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: trimmedId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "로그인에 실패했습니다." }));
        throw new Error(errorData.message || "로그인에 실패했습니다.");
      }

      const data = await response.json();
      login(data.token, data.user);
      router.push('/terms');
    } catch (error) {
      alert(error instanceof Error ? error.message : "로그인 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>로딩 중...</p>
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-white px-6">
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><p>콘텐츠 로딩 중...</p></div>}>
        <PageContent />
      </Suspense>

      <div className="flex flex-col items-center text-center mt-[40vh]">
        <div>
          <Image src="/app_logo_with_text.png" alt="로고" width={120} height={120} />
        </div>
      </div>

      <div className="absolute bottom-[16vh] left-1/2 w-72 -translate-x-1/2 space-y-3">
        <input
          type="text"
          value={loginId}
          onChange={(event) => setLoginId(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleLocalLogin();
            }
          }}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-sm text-gray-900 outline-none focus:border-pink-400"
          placeholder="아이디를 입력하세요"
        />
        <button
          onClick={handleLocalLogin}
          disabled={isSubmitting}
          className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-300 disabled:text-gray-500 text-black font-bold rounded-lg text-sm transition-colors"
        >
          {isSubmitting ? "진행 중..." : "시작하기"}
        </button>
      </div>
    </main>
  );
}
