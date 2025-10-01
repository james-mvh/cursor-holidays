'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/context/auth-context';
import { useUserWithDepartment } from '@/lib/hooks/use-users';
import { useUserAllowance } from '@/lib/hooks/use-user-allowance';
import { useHolidayRequests } from '@/lib/hooks/use-holiday-requests';
import { Calendar, Users, Building2, Mail, UserCircle } from 'lucide-react';

export default function MyProfilePage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: userWithDept } = useUserWithDepartment(currentUser?.id);
  const { data: allowance } = useUserAllowance(currentUser?.id, currentFinancialYear?.id);
  const { data: approvedRequests } = useHolidayRequests(
    currentUser?.id,
    currentFinancialYear?.id,
    'approved'
  );
  console.log({currentUser, currentFinancialYear});

  const approvedDays = approvedRequests?.reduce((sum, req) => sum + req.daysRequested, 0) || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">View your profile and holiday statistics</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <UserCircle className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Name</p>
                <p className="text-sm text-muted-foreground">{userWithDept?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{userWithDept?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Role</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {userWithDept?.role.replace('_', ' ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Department</p>
                <p className="text-sm text-muted-foreground">
                  {userWithDept?.department?.name || '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Holiday Statistics</CardTitle>
            <CardDescription>
              For financial year: {currentFinancialYear?.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Total Allowance</p>
                <p className="text-2xl font-bold">{allowance?.totalAllowance || 0} days</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">Approved Holidays</p>
                <p className="text-2xl font-bold text-green-600">{approvedDays} days</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">Days Remaining</p>
                <p className="text-2xl font-bold text-blue-600">
                  {allowance?.remainingDays || 0} days
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Holiday Breakdown</CardTitle>
          <CardDescription>Visual representation of your holiday usage</CardDescription>
        </CardHeader>
        <CardContent>
          {allowance && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Used: {approvedDays} days</span>
                  <span>Remaining: {allowance.remainingDays} days</span>
                </div>
                <div className="w-full h-8 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all"
                    style={{
                      width: `${(approvedDays / allowance.totalAllowance) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">
                    {Math.round((approvedDays / allowance.totalAllowance) * 100)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Used</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">
                    {Math.round((allowance.remainingDays / allowance.totalAllowance) * 100)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Available</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-600">{allowance.totalAllowance}</p>
                  <p className="text-sm text-muted-foreground">Total Days</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

