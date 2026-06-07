"use client";

import React from 'react';
import Image from 'next/image'; // Next.js Image 컴포넌트 import

interface Step1NameProps {
  name: string;
  setName: (name: string) => void;
}

export default function Step1Name({ name, setName }: Step1NameProps) { // 컴포넌트 함수명 변경
  return (
    <div className="flex flex-col items-center w-full text-center pt-8">
      <div className="mb-8">
        <Image src="/app_logo.png" alt="로고" width={80} height={80} />
      </div>
      <h2 className="text-xl font-medium text-gray-800 mb-10">이름이 뭐야?</h2>
      <div className="w-full max-w-xs"> {/* 입력 필드 너비 제어 */}
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="이름을 입력해주세요" // 플레이스홀더 추가
          className="w-full p-4 border-2 rounded-lg text-center text-lg focus:outline-none focus:ring-1"
          style={{ 
            borderColor: 'var(--primary)', 
            caretColor: 'var(--primary)', // 커서 색상도 primary로
            // 포커스 시 링 색상도 primary로 하려면 className에 focus:ring-[var(--primary)] 추가가 필요하나,
            // JIT 모드가 아닐 경우 CSS 변수를 Tailwind 클래스에 직접 사용하기 어려울 수 있음.
            // 여기서는 style 객체에 직접 focus 스타일링은 생략하고 className으로 기본 포커스 스타일 적용.
          }}
        />
      </div>
      <div className="mt-8 text-sm text-gray-600">
        <a
          href="https://www.notion.so/1fbe6c58e4fe80279754c48898fc1b0c"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-800"
        >
          개인정보 처리방침
        </a>
        <span> 및 </span>
        <a
          href="https://www.notion.so/1fbe6c58e4fe807fb3bffe7c2f0a9c44?pvs=4"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-800"
        >
          이용약관
        </a>
        <span>에 동의합니다.</span>
      </div>
    </div>
  );
} 