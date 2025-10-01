'use client';

import { useState, useEffect } from 'react';
import { UserAllowance } from '@/types';
import * as userAllowancesData from '@/lib/data/user-allowances';

export function useUserAllowance(
  userId: string | undefined,
  financialYearId: string | undefined
) {
  const [data, setData] = useState<UserAllowance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    if (!userId || !financialYearId) {
      setData(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const allowance = await userAllowancesData.getUserAllowance(userId, financialYearId);
      setData(allowance);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [userId, financialYearId]);

  return { data, isLoading, error, refetch };
}

