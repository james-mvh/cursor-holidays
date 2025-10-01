'use client';

import { useAuth } from '@/lib/context/auth-context';
import { useEnabledFinancialYears } from '@/lib/hooks/use-financial-years';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from 'lucide-react';

export function AppHeader() {
  const { currentUser, currentFinancialYear, setCurrentFinancialYear } = useAuth();
  const { data: financialYears } = useEnabledFinancialYears();

  if (!currentUser) {
    return null;
  }

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold">Meadowvale Holidays</h1>
        </div>

        <div className="flex items-center gap-4">
          {financialYears && financialYears.length > 0 && currentFinancialYear && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">Financial Year:</span>
              <Select
                value={currentFinancialYear.id}
                onValueChange={(value) => {
                  const year = financialYears.find((y) => y.id === value);
                  if (year) setCurrentFinancialYear(year);
                }}
              >
                <SelectTrigger className="w-[140px] sm:w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {financialYears.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-sm font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground capitalize hidden sm:block">
                {currentUser.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

