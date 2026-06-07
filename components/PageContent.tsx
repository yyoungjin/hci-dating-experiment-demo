"use client";

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '../app/contexts/AuthContext'; // 경로 수정: AuthContext는 app 폴더 내에 있음

export default function PageContent() {
  const router = useRouter();
  const { authToken, user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && authToken) {
      const idealKey = user?.idealCompositeKey ?? user?.ideal_composite_key;
      const profileCompleted = Boolean(user?.profile_completed || (user?.name && user?.gender && user?.birthdate));

      if (idealKey !== null && idealKey !== undefined && String(idealKey).trim() !== "") {
        router.push('/main-feed');
      } 
      else if (profileCompleted) {
        router.push('/ideal-type-intro');
      } 
      else {
        router.push('/terms');
      }
    }
  }, [authToken, authLoading, router, user]);

  // 이 컴포넌트는 UI를 직접 렌더링하기보다는 로직 처리에 중점을 두므로 null을 반환하거나,
  // 필요한 경우 로딩 상태 등을 표시할 수 있습니다.
  // Suspense의 fallback이 있으므로 여기서는 null 반환도 괜찮습니다.
  return null;
} 
