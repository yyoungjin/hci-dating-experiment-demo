"use client";

import React from 'react';
import Image from 'next/image';

interface Step3BirthdateProps {
  birthdate: string;
  setBirthdate: (date: string) => void;
}

export default function Step3Birthdate({
  birthdate, setBirthdate
}: Step3BirthdateProps) {

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const numbersOnly = inputValue.replace(/[^\d]/g, '');

    let formattedValue = '';

    if (numbersOnly.length <= 4) {
      formattedValue = numbersOnly;
    } else if (numbersOnly.length <= 6) {
      formattedValue = `${numbersOnly.substring(0, 4)}.${numbersOnly.substring(4)}`;
    } else {
      formattedValue = `${numbersOnly.substring(0, 4)}.${numbersOnly.substring(4, 6)}.${numbersOnly.substring(6, 8)}`;
    }
    
    setBirthdate(formattedValue.substring(0, 10));
  };

  return (
    <div className="flex flex-col items-center w-full text-center pt-8">
      <div className="mb-8">
        <Image src="/app_logo.png" alt="로고" width={80} height={80} />
      </div>
      <h2 className="text-xl font-medium text-gray-800 mb-10">생년월일을 알려줘.</h2>
      
      <div className="w-full max-w-xs mb-auto">
        <input
          type="text"
          value={birthdate}
          onChange={handleInputChange}
          placeholder="0000.00.00"
          maxLength={10}
          className="w-full p-4 border-2 rounded-lg text-center text-lg focus:outline-none focus:ring-1"
          style={{ 
            borderColor: 'var(--primary)', 
            caretColor: 'var(--primary)',
          }}
        />
      </div>
    </div>
  );
} 