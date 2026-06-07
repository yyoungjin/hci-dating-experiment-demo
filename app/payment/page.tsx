"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { HeartIcon, XMarkIcon } from '@heroicons/react/24/solid';

export default function PaymentPage() {
  // 계좌 정보 및 예금주
  const BANK_NAME = '농협은행';
  const ACCOUNT_NUMBER = '17512656009473';
  const ACCOUNT_OWNER_MASKED = '노*진';
  const HEART_COUNT = 9;
  const MALE_AMOUNT = 1500;
  const FEMALE_AMOUNT = 1000;

  const { authToken, user, isLoading: authLoading, updateUser } = useAuth();
  const [amount, setAmount] = useState<number | null>(null);
  const [gender, setGender] = useState<string>('');
  const [depositorName, setDepositorName] = useState('');
  const [userName, setUserName] = useState('');
  const [nameWarning, setNameWarning] = useState('');
  const router = useRouter();
  const [showAccount, setShowAccount] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingDeposit, setIsCheckingDeposit] = useState(false);

  useEffect(() => {
    if (!authLoading && !authToken) {
      router.push('/');
      return;
    }

    const g = String(user?.gender || '').toLowerCase();
    setGender(g);
    if (g === 'female') setAmount(FEMALE_AMOUNT);
    else setAmount(MALE_AMOUNT);

    if (user?.name) {
      setUserName(user.name);
      setDepositorName(user.name);
    }
  }, [authToken, authLoading, router, user]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_NUMBER);
      alert('계좌번호가 복사되었습니다!');
    } catch {
      alert('복사에 실패했습니다.');
    }
  };

  const handleDepositorNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDepositorName(e.target.value);
    if (userName && e.target.value !== userName) {
      setNameWarning('입금자명이 회원정보와 다릅니다. 맞는지 확인해주세요.');
    } else {
      setNameWarning('');
    }
  };

  const handleInitiatePayment = async () => {
    if (!depositorName) {
      alert('입금자명을 입력해주세요.');
      return;
    }
    if (!amount) {
      alert('결제 금액이 설정되지 않았습니다.');
      return;
    }
    if (!authToken) {
      router.push('/');
      return;
    }
    setIsProcessing(true);
    updateUser({
      pending_payment: {
        depositor_name: depositorName,
        amount,
        created_at: new Date().toISOString(),
      },
    });
    setShowAccount(true);
    setIsProcessing(false);
  };

  const handleClose = () => {
    router.push('/main-feed');
  };

  const handleCompleteDeposit = async () => {
    if (!authToken) {
      router.push('/');
      return;
    }
    setIsCheckingDeposit(true);
    await new Promise(resolve => setTimeout(resolve, 5000));
    const nextCoin = (Number(user?.coin) || 0) + HEART_COUNT;
    updateUser({ coin: nextCoin, pending_payment: null });
    await fetch('/api/experiment/participant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participant_id: authToken,
        kakao_id: authToken,
        coin: nextCoin,
        last_payment: {
          depositor_name: depositorName,
          amount,
          heart_count: HEART_COUNT,
          completed_at: new Date().toISOString(),
        },
      }),
    }).catch((error) => {
      console.error('Failed to save participant payment locally:', error);
    });
    alert('입금이 정상적으로 확인되었습니다! 하트가 곧 지급됩니다.');
    setIsCheckingDeposit(false);

    if (!user?.instagram_id) {
      router.push('/profile-setup/instagram');
    } else {
      router.push('/main-feed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-8 px-2">
      <div className="w-full max-w-sm p-6 relative mx-auto">
        {/* 닫기 버튼 */}
        <button
          className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"
          onClick={handleClose}
          aria-label="닫기"
        >
          <XMarkIcon className="w-6 h-6 text-gray-400" />
        </button>
        {/* 타이틀 */}
        <div className="flex items-center mb-4">
          <HeartIcon className="w-6 h-6 text-pink-400 mr-2" />
          <span className="text-lg font-bold text-gray-800">충전하기</span>
        </div>
        {/* 금액 -> 하트 */}
        <div className="flex items-center justify-center mb-2">
          <div className="flex items-center bg-blue-50 border border-blue-200 rounded-lg px-3 py-1 mr-2">
            <span className="text-blue-700 font-semibold text-base">₩</span>
            <span className="ml-1 text-blue-700 font-semibold text-base">{amount ? amount.toLocaleString() : '1,500'}원</span>
          </div>
          <span className="mx-2 text-gray-400 text-xl">→</span>
          <div className="flex items-center bg-pink-50 border border-pink-200 rounded-lg px-3 py-1">
            <HeartIcon className="w-5 h-5 text-pink-400 mr-1" />
            <span className="text-pink-500 font-semibold text-base">{HEART_COUNT}</span>
          </div>
        </div>
        {/* 안내문구 */}
        <div className="text-center text-gray-700 text-base mt-4 mb-6">
          상대방의 정보를 보려면 하트가 필요해!<br />
          아래의 계좌로 <span className="font-bold">{amount ? amount.toLocaleString() : '1,500'}원</span>을 입금해줘.
        </div>
        <hr className="my-4" />
        {/* 입금하기 버튼 또는 계좌번호/복사 UI */}
        {!showAccount ? (
          <>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-1">입금자명</label>
              <input
                type="text"
                value={depositorName}
                onChange={handleDepositorNameChange}
                className="w-full border rounded-lg px-3 py-2 text-gray-800"
                placeholder="입금자명을 입력하세요"
              />
              {nameWarning && (
                <div className="text-red-500 text-sm mt-1">{nameWarning}</div>
              )}
            </div>
            <button
              onClick={handleInitiatePayment}
              disabled={isProcessing}
              className={`w-full font-semibold py-3 px-4 rounded-lg text-lg transition-colors mt-4
                ${isProcessing ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600 text-white'}`}
            >
              {isProcessing ? '처리 중...' : '입금하기'}
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mt-2">
              <span className="text-gray-800 text-base font-semibold">
                {BANK_NAME} {ACCOUNT_NUMBER}({ACCOUNT_OWNER_MASKED})
              </span>
              <button
                onClick={handleCopy}
                className="ml-2 px-4 py-1 rounded-lg bg-pink-200 text-pink-700 font-semibold text-sm hover:bg-pink-300 transition"
              >
                복사
              </button>
            </div>
            {/* 입금 완료 버튼 */}
            <button
              onClick={handleCompleteDeposit}
              disabled={isCheckingDeposit}
              className={`w-full font-semibold py-3 px-4 rounded-lg text-lg transition-colors mt-6 ${isCheckingDeposit ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
            >
              {isCheckingDeposit ? '확인 중...' : '입금 완료'}
            </button>
          </>
        )}
      </div>
    </div>
  );
} 
