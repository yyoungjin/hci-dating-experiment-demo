"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image'; // Next.js Image 컴포넌트 사용 고려

// 임시 체크 아이콘 (실제로는 SVG 아이콘 컴포넌트나 라이브러리 사용 권장)
const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 text-purple-600">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

export default function IdealTypeIntroPage() {
  const router = useRouter();

  const handleConfirm = () => {
    // TODO: 실제 이상형 정보 입력 페이지 경로로 수정해야 합니다.
    router.push('/ideal-type-setup'); 
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-between bg-white p-6 max-w-md mx-auto shadow-lg">
      {/* 로고와 텍스트 컨테이너 */}
      <div className="flex flex-col items-center justify-center flex-grow text-center">
        <div className="mb-8"> 
          <Image src="/app_logo.png" alt="로고" width={80} height={80} />
        </div>
        <p className="text-xl text-gray-700 px-4">
          좋아! 이제 너를 더 잘<br />알기 위한 질문을 해볼게.
        </p>
      </div>

      {/* 하단 고정 버튼 */}
      <div className="w-full pb-4 pt-2">
        <button
          onClick={handleConfirm}
          className="w-full text-white font-bold py-3 px-4 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
          style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }}
          onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(90%)'}
          onMouseOut={(e) => e.currentTarget.style.filter = 'brightness(100%)'}
          onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 2px var(--primary)`}
          onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
        >
          그래!
        </button>
      </div>
    </main>
  );
} 