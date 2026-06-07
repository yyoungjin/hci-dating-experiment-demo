"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '../contexts/AuthContext'; // AuthContext 경로 확인

export default function TermsPage() {
  const router = useRouter();
  const { authToken, isLoading: authLoading } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [showButton, setShowButton] = useState(true);
  const [displayText, setDisplayText] = useState(
    "안녕! 너의 진짜 사랑을<br />찾고 있구나!"
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !authLoading && !authToken) {
      alert('로그인이 필요한 페이지입니다. 로그인 페이지로 이동합니다.');
      router.push('/');
    }
  }, [isClient, authToken, authLoading, router]);

  const handleConfirm = () => {
    // 1. 첫 번째 텍스트 표시 및 버튼 숨김
    setDisplayText("몇 가지 질문들로 너에게<br />꼭 맞는 사람을 찾아줄게!");
    setShowButton(false);

    // 2. 1초 후 두 번째 텍스트로 변경
    setTimeout(() => {
      setDisplayText("먼저 너에 대한<br />간단한 정보가 필요해");

      // 3. (두 번째 텍스트 표시 후) 다시 1초 후 페이지 이동
      setTimeout(() => {
        router.push('/profile-setup');
      }, 1000); // 두 번째 텍스트를 1초 동안 보여줌
    }, 1000); // 첫 번째 텍스트를 1초 동안 보여줌
  };

  // 인증 상태 확인 중이거나 비로그인 상태일 때 보여줄 로딩/대체 화면
  if (!isClient || authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-white">
        <p>로딩 중입니다...</p>
      </div>
    );
  }

  // 로그인된 사용자에게 보여줄 새로운 UI
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-between bg-white p-6">
      {/* 로고와 텍스트 컨테이너: 화면 중앙에 위치 (상하 공간 확보를 위해 justify-center 대신 수동 마진 또는 flex-grow 사용 고려) */}
      <div className="flex flex-col items-center justify-center flex-grow text-center">
        <div className="mb-8"> {/* 로고와 텍스트 사이 간격 */}
          <Image src="/app_logo.png" alt="로고" width={80} height={80} />
        </div>
        {/* dangerouslySetInnerHTML을 사용하여 <br /> 태그를 HTML로 렌더링 */}
        <p 
          className="text-xl text-gray-700 px-4"
          dangerouslySetInnerHTML={{ __html: displayText }}
        />
      </div>

      {showButton && (
        <div className="w-full pb-4 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full text-white font-bold py-3 px-4 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }} // 기본 배경 및 테두리 색상
            onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(90%)'} // Hover 효과
            onMouseOut={(e) => e.currentTarget.style.filter = 'brightness(100%)'} // Hover 해제
            onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--primary)`} // Focus 링 효과
            onBlur={(e) => e.currentTarget.style.boxShadow = 'none'} // Focus 해제
          >
            안녕!
          </button>
        </div>
      )}
    </main>
  );
} 