'use client';

import { useState, useEffect } from 'react';
import { HolidayRequest, HolidayRequestWithUser, HolidayRequestStatus } from '@/types';
import * as holidayRequestsData from '@/lib/data/holiday-requests';

export function useHolidayRequests(
  userId?: string,
  financialYearId?: string,
  status?: HolidayRequestStatus
) {
  const [data, setData] = useState<HolidayRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const requests = await holidayRequestsData.getHolidayRequests(userId, financialYearId, status);
      setData(requests);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [userId, financialYearId, status]);

  return { data, isLoading, error, refetch };
}

export function useHolidayRequestsWithUsers(
  userId?: string,
  financialYearId?: string,
  status?: HolidayRequestStatus
) {
  const [data, setData] = useState<HolidayRequestWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const requests = await holidayRequestsData.getHolidayRequestsWithUsers(userId, financialYearId, status);
      setData(requests);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [userId, financialYearId, status]);

  return { data, isLoading, error, refetch };
}

export function useApprovedHolidaysForDepartment(
  departmentId: string | undefined,
  financialYearId: string | undefined
) {
  const [data, setData] = useState<HolidayRequestWithUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    if (!departmentId || !financialYearId) {
      setData([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const requests = await holidayRequestsData.getApprovedHolidaysForDepartment(departmentId, financialYearId);
      setData(requests);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [departmentId, financialYearId]);

  return { data, isLoading, error, refetch };
}

