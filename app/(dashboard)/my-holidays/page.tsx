'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/context/auth-context';
import { useHolidayRequests } from '@/lib/hooks/use-holiday-requests';
import { Calendar } from '@/components/ui/calendar';
import { format, isSameDay, isWithinInterval } from 'date-fns';

export default function MyHolidaysPage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: approvedHolidays, isLoading } = useHolidayRequests(
    currentUser?.id,
    currentFinancialYear?.id,
    'approved'
  );

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Check if a date is a holiday
  const isHolidayDate = (date: Date) => {
    return approvedHolidays?.some((holiday) => {
      return isWithinInterval(date, {
        start: holiday.startDate,
        end: holiday.endDate,
      });
    });
  };

  // Get holidays for selected date
  const selectedDateHolidays = approvedHolidays?.filter((holiday) => {
    if (!selectedDate) return false;
    return isWithinInterval(selectedDate, {
      start: holiday.startDate,
      end: holiday.endDate,
    });
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Holidays</h1>
        <p className="text-muted-foreground">
          View your approved holidays for {currentFinancialYear?.name}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Holiday Calendar</CardTitle>
            <CardDescription>Your approved holidays are highlighted</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              modifiers={{
                holiday: (date) => isHolidayDate(date),
              }}
              modifiersStyles={{
                holiday: {
                  backgroundColor: 'rgb(59 130 246)',
                  color: 'white',
                  fontWeight: 'bold',
                },
              }}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
              <CardDescription>Your holiday statistics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Approved Holidays</p>
                <p className="text-2xl font-bold">
                  {approvedHolidays?.reduce((sum, h) => sum + h.daysRequested, 0) || 0} days
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Number of Holiday Periods</p>
                <p className="text-2xl font-bold">{approvedHolidays?.length || 0}</p>
              </div>
            </CardContent>
          </Card>

          {selectedDate && selectedDateHolidays && selectedDateHolidays.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Date</CardTitle>
                <CardDescription>{format(selectedDate, 'PPP')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {selectedDateHolidays.map((holiday) => (
                    <div key={holiday.id} className="p-3 bg-blue-50 rounded-md">
                      <p className="text-sm font-medium">Holiday Period</p>
                      <p className="text-sm text-muted-foreground">
                        {format(holiday.startDate, 'PP')} - {format(holiday.endDate, 'PP')}
                      </p>
                      <Badge className="mt-2" variant="secondary">
                        {holiday.daysRequested} days
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Holidays</CardTitle>
          <CardDescription>Your next scheduled time off</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : approvedHolidays && approvedHolidays.length > 0 ? (
            <div className="space-y-3">
              {approvedHolidays
                .filter((holiday) => holiday.endDate >= new Date())
                .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
                .map((holiday) => (
                  <div
                    key={holiday.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div>
                      <p className="font-medium">
                        {format(holiday.startDate, 'PPP')} - {format(holiday.endDate, 'PPP')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {holiday.daysRequested} day{holiday.daysRequested !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <Badge>Approved</Badge>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No upcoming holidays scheduled.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

