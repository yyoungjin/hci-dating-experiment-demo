"use client";

import React from 'react';
import Image from 'next/image'; // Image 컴포넌트 import

interface GenderButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

function GenderButton({ label, selected, onClick }: GenderButtonProps) {
  return (
    <button 
      type="button"
      onClick={onClick}
      className={`w-full p-4 border-2 rounded-lg text-lg transition-colors font-medium
                  ${selected ? 'border-[var(--primary)] text-[var(--primary)] bg-pink-50' : 'border-gray-300 text-gray-700 hover:border-gray-400 bg-white'}`}
    >
      {label}
    </button>
  );
}

interface Step2GenderProps {
  gender: string | null;
  setGender: (gender: string | null) => void;
}

export default function Step2Gender({ gender, setGender }: Step2GenderProps) {
  return (
    <div className="flex flex-col items-center w-full text-center pt-8">
      <div className="mb-8">
        <Image src="/app_logo.png" alt="로고" width={80} height={80} />
      </div>
      <h2 className="text-xl font-medium text-gray-800 mb-10">성별이 뭐야?</h2>
      
      <div className="grid grid-cols-2 gap-4 w-full max-w-xs mb-auto">
        <GenderButton label="여자" selected={gender === 'female'} onClick={() => setGender('female')} />
        <GenderButton label="남자" selected={gender === 'male'} onClick={() => setGender('male')} />
      </div>
    </div>
  );
} 