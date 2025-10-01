'use client';

import { useState, useEffect } from 'react';
import { Settings } from '@/types';
import * as settingsData from '@/lib/data/settings';

export function useSettings() {
  const [data, setData] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const settings = await settingsData.getSettings();
      setData(settings);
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

