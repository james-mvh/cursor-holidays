'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/context/auth-context';
import { useApprovedHolidaysForDepartment } from '@/lib/hooks/use-holiday-requests';
import { Calendar } from '@/components/ui/calendar';
import { format, isWithinInterval } from 'date-fns';

export default function TeamHolidaysPage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: teamHolidays, isLoading } = useApprovedHolidaysForDepartment(
    currentUser?.departmentId,
    currentFinancialYear?.id
  );

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Check if a date has any team holidays
  const isHolidayDate = (date: Date) => {
    return teamHolidays?.some((holiday) => {
      return isWithinInterval(date, {
        start: holiday.startDate,
        end: holiday.endDate,
      });
    });
  };

  // Get holidays for selected date
  const selectedDateHolidays = teamHolidays?.filter((holiday) => {
    if (!selectedDate) return false;
    return isWithinInterval(selectedDate, {
      start: holiday.startDate,
      end: holiday.endDate,
    });
  });

  // Get unique team members on holiday
  const teamMembersOnHoliday = new Set(teamHolidays?.map((h) => h.user?.name)).size;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Team Holidays</h1>
        <p className="text-muted-foreground">
          View your team's holidays for {currentFinancialYear?.name}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Team Holiday Calendar</CardTitle>
            <CardDescription>Team holidays are highlighted</CardDescription>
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
                  backgroundColor: 'rgb(34 197 94)',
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
              <CardTitle>Team Summary</CardTitle>
              <CardDescription>Holiday statistics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Holiday Periods</p>
                <p className="text-2xl font-bold">{teamHolidays?.length || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Members</p>
                <p className="text-2xl font-bold">{teamMembersOnHoliday}</p>
              </div>
            </CardContent>
          </Card>

          {selectedDate && selectedDateHolidays && selectedDateHolidays.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>On Holiday</CardTitle>
                <CardDescription>{format(selectedDate, 'PPP')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {selectedDateHolidays.map((holiday) => (
                    <div key={holiday.id} className="p-3 bg-green-50 rounded-md">
                      <p className="text-sm font-medium">{holiday.user?.name}</p>
                      <p className="text-xs text-muted-foreground">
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
          <CardTitle>Upcoming Team Holidays</CardTitle>
          <CardDescription>Scheduled time off for your team</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : teamHolidays && teamHolidays.length > 0 ? (
            <div className="space-y-3">
              {teamHolidays
                .filter((holiday) => holiday.endDate >= new Date())
                .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
                .map((holiday) => (
                  <div
                    key={holiday.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{holiday.user?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(holiday.startDate, 'PPP')} - {format(holiday.endDate, 'PPP')}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {holiday.daysRequested} day{holiday.daysRequested !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No upcoming team holidays scheduled.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

