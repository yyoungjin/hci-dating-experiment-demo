"use client";

import Image from 'next/image';

interface InterstitialScreenProps {
  text: string;
  imageUrl: string;
}

const InterstitialScreen: React.FC<InterstitialScreenProps> = ({ text, imageUrl }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <Image src={imageUrl} alt="Loading animation" width={80} height={80} className="mb-4" unoptimized />
      <p className="text-xl text-gray-700 font-semibold">{text}</p>
    </div>
  );
};

export default InterstitialScreen; 