'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, FinancialYear } from '@/types';
import { useSettings } from '@/lib/hooks/use-settings';
import { useUser } from '@/lib/hooks/use-users';
import { useCurrentFinancialYear } from '@/lib/hooks/use-financial-years';

interface AuthContextType {
  currentUser: User | null;
  currentFinancialYear: FinancialYear | null;
  isLoading: boolean;
  setCurrentFinancialYear: (year: FinancialYear) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: settings, isLoading: settingsLoading } = useSettings();
  const { data: user, isLoading: userLoading } = useUser(settings?.currentUserId);
  const { data: defaultFinancialYear, isLoading: yearLoading } = useCurrentFinancialYear();
  const [currentFinancialYear, setCurrentFinancialYear] = useState<FinancialYear | null>(null);

  useEffect(() => {
    if (defaultFinancialYear && !currentFinancialYear) {
      setCurrentFinancialYear(defaultFinancialYear);
    }
  }, [defaultFinancialYear, currentFinancialYear]);

  const isLoading = settingsLoading || userLoading || yearLoading;

  return (
    <AuthContext.Provider
      value={{
        currentUser: user,
        currentFinancialYear,
        isLoading,
        setCurrentFinancialYear,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

