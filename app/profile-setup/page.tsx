"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Step1Name from './steps/Step1Name';
import Step2Gender from './steps/Step2Gender';
import Step3Birthdate from './steps/Step3Birthdate';
// import Step4Component from './steps/Step4Component'; // 다음 단계 컴포넌트 예시
import { useAuth } from '../contexts/AuthContext'; // AuthContext 경로 확인

// 아이콘 플레이스홀더 (실제로는 SVG 아이콘 컴포넌트나 Image 컴포넌트 사용)
const MaleIcon = () => <div className="w-12 h-12 bg-blue-500 rounded-md flex items-center justify-center text-white text-2xl font-bold">♂</div>;
const FemaleIcon = () => <div className="w-12 h-12 bg-pink-500 rounded-md flex items-center justify-center text-white text-2xl font-bold">♀</div>;
const OtherIcon = () => <div className="w-12 h-12 bg-yellow-500 rounded-md flex items-center justify-center text-white text-xl font-bold">★</div>;

// 날짜 옵션 생성 함수
const CURRENT_YEAR = new Date().getFullYear();
const MIN_AGE = 18;
const MAX_AGE = 80;
const START_YEAR = CURRENT_YEAR - MAX_AGE;
const END_YEAR = CURRENT_YEAR - MIN_AGE;

const years = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => START_YEAR + i).reverse();
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const days = Array.from({ length: 31 }, (_, i) => i + 1);

export default function ProfileSetupPage() {
  const router = useRouter();
  const { authToken, isLoading: authIsLoading, updateUser } = useAuth(); // useAuth 사용
  const [isComponentLoading, setIsComponentLoading] = useState(true); // 컴포넌트 자체 로딩 상태
  const [step, setStep] = useState(1);
  const totalSteps = 3; // 총 단계 수를 3으로 변경

  // 프로필 데이터 상태
  const [name, setName] = useState<string>('');
  const [gender, setGender] = useState<string | null>(null);
  const [birthdateString, setBirthdateString] = useState<string>(''); // YYYY.MM.DD 형식
  const [smoking, setSmoking] = useState<boolean | null>(null);
  const [drinkingHabit, setDrinkingHabit] = useState<number | null>(null);
  const [mbti, setMbtiState] = useState<{
    ei: string | null;
    sn: string | null;
    ft: string | null;
    pj: string | null;
  }>({ ei: null, sn: null, ft: null, pj: null }); // MBTI 상태 추가
  const [instagramId, setInstagramId] = useState<string>(''); // instagramId 상태 추가
  const [agreedToPolicy, setAgreedToPolicy] = useState<boolean>(false); // agreedToPolicy 상태 추가
  // const [name, setName] = useState(''); // 이전 코드에서 가져오거나 필요시 추가
  // const [email, setEmail] = useState(''); // 이전 코드에서 가져오거나 필요시 추가
  // ... 다른 프로필 정보 상태들 (birthdate, mbti 등)

  useEffect(() => {
    if (!authIsLoading) { 
      if (!authToken) {
        alert('로그인이 필요한 서비스입니다. 로그인 페이지로 이동합니다.');
        router.push('/');
      } else {
        setIsComponentLoading(false);
      }
    }
  }, [authToken, authIsLoading, router]);

  const handleSetMbti = (mbtiPart: { dimension: 'ei' | 'sn' | 'ft' | 'pj'; value: string }) => {
    setMbtiState(prev => ({ ...prev, [mbtiPart.dimension]: mbtiPart.value }));
  };

  // 생년월일 유효성 검사 함수
  const isValidBirthdate = (dateString: string): boolean => {
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(dateString)) return false; // 형식 체크 (YYYY.MM.DD)
    const parts = dateString.split('.');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    // 간단한 월별 일자 체크 (윤년 미고려)
    if ([4, 6, 9, 11].includes(month) && day > 30) return false;
    if (month === 2 && day > 29) return false; // 윤년 고려 시 더 복잡해짐, 여기서는 29일까지 허용
    
    // 나이 제한 (예: 만 18세 이상)
    const today = new Date();
    const birthDate = new Date(year, month - 1, day);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age >= 18; // 최소 나이 18세로 가정
  };

  const handleNextStep = () => {
    if (step === 1 && name.trim() === '') {
      alert('이름을 입력해주세요.');
      return;
    }
    if (step === 2 && gender === null) {
      alert('성별을 선택해주세요.');
      return;
    }
    if (step === 3 && !isValidBirthdate(birthdateString)) {
      alert('올바른 생년월일 (YYYY.MM.DD)을 입력해주세요. (만 18세 이상)');
      return;
    }

    if (step < totalSteps) {
      setStep(prev => prev + 1);
    } else {
      handleSubmitProfile();
    }
  };

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    }
  };

  const handleSubmitProfile = async () => {
    // 생년월일 문자열 (YYYY.MM.DD)에서 나이 계산
    let age = null;
    if (isValidBirthdate(birthdateString)) { // isValidBirthdate는 만 18세 이상도 체크
      const parts = birthdateString.split('.');
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const day = parseInt(parts[2], 10);
      const today = new Date();
      const birthDate = new Date(year, month - 1, day);
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      age = calculatedAge;
    }

    // YYMMDD 형식으로 변환 (API 전송용)
    const birthdateForApi = birthdateString 
      ? birthdateString.replace(/\./g, '').substring(2) 
      : null;

    const profileData = {
      name: name.trim() || null,
      age: age, // 계산된 나이
      gender: gender, // gender 다시 추가
      birthdate: birthdateForApi, // YYMMDD 형식
    };

    if (!authToken) {
      router.push('/');
      return;
    }

    updateUser({
      ...profileData,
      profile_completed: true,
    });
    await fetch('/api/experiment/participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participant_id: authToken,
        kakao_id: authToken,
        ...profileData,
        profile_completed: true,
        profile_completed_at: new Date().toISOString(),
      }),
    }).catch((error) => {
      console.error('Failed to save participant profile locally:', error);
    });
    router.push('/ideal-type-intro');
  };

  const progressPercentage = (step / totalSteps) * 100;

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return <Step1Name name={name} setName={setName} />;
      case 2:
        return <Step2Gender gender={gender} setGender={setGender} />;
      case 3:
        return <Step3Birthdate 
                  birthdate={birthdateString} 
                  setBirthdate={setBirthdateString} 
               />;
      default:
        return <p>현재 단계를 찾을 수 없습니다.</p>;
    }
  };

  if (authIsLoading || isComponentLoading) {
    return (
      <div className="flex flex-col h-screen bg-white text-black max-w-md mx-auto shadow-lg items-center justify-center">
        <p>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white text-black max-w-md mx-auto shadow-lg">
      {/* 상단 바 */}
      <div className="p-4 flex items-center justify-between">
        {/* 왼쪽: 뒤로가기 버튼 또는 동일 크기의 스페이서 */}
        <div className="w-10 h-10 flex items-center justify-center">
          {step > 1 ? (
            <button 
              onClick={handlePreviousStep} 
              className="p-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
          ) : (
            <div className="w-10 h-10"></div>
          )}
        </div>
        
        {/* 프로그레스 바 (가운데 정렬을 위해 flex-grow 유지) */}
        <div className="flex-grow h-2 bg-gray-200 rounded-full mx-2">
          <div 
            className="h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${progressPercentage}%`, backgroundColor: 'var(--primary)' }}
          ></div>
        </div>

        {/* 오른쪽: 뒤로가기 버튼과 동일한 크기의 스페이서 (균형을 위해) */}
        <div className="w-10 h-10"></div>
      </div>

      {/* 내용 영역 */}
      <div className="flex-grow p-6 flex flex-col">
        {renderStepContent()}
      </div>

      {/* 하단 버튼 */}
      <div className="p-4 bg-white">
        <button
          onClick={handleNextStep}
          disabled={ 
            (step === 1 && name.trim() === '') || 
            (step === 2 && gender === null) ||
            (step === 3 && !isValidBirthdate(birthdateString))
          }
          className={`w-full font-bold py-3 px-4 rounded-lg text-lg transition-colors
            ${( 
              (step === 1 && name.trim() === '') || 
              (step === 2 && gender === null) ||
              (step === 3 && !isValidBirthdate(birthdateString))
             )
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'text-white'
            }`}
          style={{
            backgroundColor: ( 
              (step === 1 && name.trim() === '') || 
              (step === 2 && gender === null) ||
              (step === 3 && !isValidBirthdate(birthdateString))
            ) ? undefined : 'var(--primary)'
          }}
        >
          {step === totalSteps ? '완료' : '다음'}
        </button>
      </div>
    </div>
  );
}

// 성별 선택 버튼 컴포넌트 (재사용 가능하도록 분리)
interface GenderButtonProps {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  onClick: () => void;
  className?: string;
}

function GenderButton({ icon, label, selected, onClick, className = '' }: GenderButtonProps) {
  return (
    <button 
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg h-32 transition-colors 
                  ${selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 bg-white'}
                  ${className}`}
    >
      <div className="mb-2">{icon}</div>
      <span className={`font-medium ${selected ? 'text-blue-600' : 'text-gray-700'}`}>{label}</span>
    </button>
  );
} 
