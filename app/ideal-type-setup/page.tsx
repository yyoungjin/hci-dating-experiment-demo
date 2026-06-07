"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { idealTypeSteps, StepConfig, StepOption } from './steps/stepData'; // 스텝 데이터 import

// OptionButton 컴포넌트 정의 (page.tsx 내부로 이동)
interface OptionButtonProps {
  label: string;
  value: string;
  selected: boolean;
  onClick: (value: string) => void;
}

const OptionButton: React.FC<OptionButtonProps> = ({
  label,
  value,
  selected,
  onClick,
}) => {
  return (
    <button
      onClick={() => onClick(value)}
      className={`
        w-full text-left p-4 my-2 border rounded-lg transition-all duration-200 ease-in-out
        flex items-center space-x-3
        text-lg font-medium
        ${selected 
          ? 'border-2 border-[var(--primary)] text-[var(--primary)] bg-white' 
          : 'bg-white hover:bg-gray-50 border-gray-300 hover:shadow-sm text-gray-700'
        }
      `}
    >
      {label}
    </button>
  );
};

export default function IdealTypeSetupPage() {
  const router = useRouter();
  const { authToken, isLoading: authIsLoading, updateUser } = useAuth();
  const [isComponentLoading, setIsComponentLoading] = useState(true);
  const [step, setStep] = useState(1);
  const totalSteps = idealTypeSteps.length;

  // answers 객체로 통합 관리
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});

  const currentStepConfig = idealTypeSteps.find(s => s.step === step);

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

  const handleNextStep = () => {
    if (!currentStepConfig) return;
    const currentValue = answers[currentStepConfig.stateKey] ?? '';
    if (!currentValue) {
      alert(`${currentStepConfig.question} 값을 선택해주세요.`);
      return;
    }
    if (step < totalSteps) {
      const nextStepConfig = idealTypeSteps.find(s => s.step === step + 1);
      setAnswers(prev => ({
        ...prev,
        [nextStepConfig?.stateKey || '']: '', // 다음 스텝 선택값 초기화
      }));
      setStep(prev => prev + 1);
    } else {
      handleSubmitIdealType();
    }
  };

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    }
  };

  const handleSubmitIdealType = async () => {
    // 모든 스텝의 stateKey 순서대로 answers에서 값을 추출
    const selectedValues: string[] = idealTypeSteps.map(s_config => answers[s_config.stateKey] ?? '');
    const concatenatedValues = selectedValues.join('');
    const apiPayload = { idealCompositeKey: concatenatedValues };

    if (!authToken) {
      router.push('/');
      return;
    }

    console.log(`Saving ideal type data locally (총 ${totalSteps}단계 완료):`, apiPayload);
    updateUser({
      idealCompositeKey: concatenatedValues,
      ideal_composite_key: concatenatedValues,
      ideal_answers: answers,
    });
    await fetch('/api/experiment/participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participant_id: authToken,
        kakao_id: authToken,
        idealCompositeKey: concatenatedValues,
        ideal_composite_key: concatenatedValues,
        ideal_answers: answers,
        ideal_completed_at: new Date().toISOString(),
      }),
    }).catch((error) => {
      console.error('Failed to save participant ideal answers locally:', error);
    });
    router.push('/main-feed'); 
  };

  const progressPercentage = totalSteps > 0 ? (step / totalSteps) * 100 : 0;

  const renderStepContent = () => {
    if (!currentStepConfig) {
      return <p>현재 단계를 찾을 수 없습니다. (1~{totalSteps}단계)</p>;
    }
    const currentValue = answers[currentStepConfig.stateKey] ?? '';
    return (
      <div className="flex flex-col h-full pt-2">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">{currentStepConfig.question}</h2>
        <div className="space-y-1 mb-auto">
          {currentStepConfig.options.map((opt) => (
            <OptionButton
              key={opt.value}
              label={opt.label}
              value={opt.value}
              selected={currentValue === opt.value}
              onClick={(value) => setAnswers(prev => ({
                ...prev,
                [currentStepConfig.stateKey]: value === prev[currentStepConfig.stateKey] ? '' : value
              }))}
            />
          ))}
        </div>
      </div>
    );
  };

  const isNextButtonDisabled = () => {
    if (!currentStepConfig) return true;
    const currentValue = answers[currentStepConfig.stateKey] ?? '';
    return !currentValue;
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
        <div className="w-10 h-10 flex items-center justify-center">
          {step > 1 ? (
            <button onClick={handlePreviousStep} className="p-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
          ) : (
            <div className="w-10 h-10"></div>
          )}
        </div>
        <div className="flex-grow h-2 bg-gray-200 rounded-full mx-2">
          <div 
            className="h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${progressPercentage}%`, backgroundColor: 'var(--primary)' }}
          ></div>
        </div>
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
          disabled={isNextButtonDisabled()}
          className={`w-full font-bold py-3 px-4 rounded-lg text-lg transition-colors
            ${isNextButtonDisabled()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'text-white'
            }`}
           style={{ backgroundColor: isNextButtonDisabled() ? undefined : 'var(--primary)' }}
        >
          {step === totalSteps ? '완료' : '다음'} 
        </button>
      </div>
    </div>
  );
} 
