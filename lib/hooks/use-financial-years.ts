'use client';

import { useState, useEffect } from 'react';
import { FinancialYear } from '@/types';
import * as financialYearsData from '@/lib/data/financial-years';

export function useFinancialYears() {
  const [data, setData] = useState<FinancialYear[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const years = await financialYearsData.getFinancialYears();
      setData(years);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return { data, isLoading, error, refetch };
}

export function useEnabledFinancialYears() {
  const [data, setData] = useState<FinancialYear[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const years = await financialYearsData.getEnabledFinancialYears();
      setData(years);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return { data, isLoading, error, refetch };
}

export function useCurrentFinancialYear() {
  const [data, setData] = useState<FinancialYear | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const year = await financialYearsData.getCurrentFinancialYear();
      setData(year);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return { data, isLoading, error, refetch };
}

