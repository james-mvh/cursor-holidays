'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/context/auth-context';
import { useHolidayRequestsWithUsers } from '@/lib/hooks/use-holiday-requests';
import { useDepartments } from '@/lib/hooks/use-departments';
import { updateHolidayRequestStatus } from '@/lib/data/holiday-requests';
import { getUserAllowance, updateUserAllowance } from '@/lib/data/user-allowances';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';
import { HolidayRequestWithUser } from '@/types';

export default function AuthorizationPage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: departments } = useDepartments();
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const { toast } = useToast();

  // For department managers, filter by their department
  const departmentFilter = currentUser?.role === 'department_manager' 
    ? currentUser.departmentId 
    : selectedDepartment;

  const { data: allRequests, isLoading, refetch } = useHolidayRequestsWithUsers(
    undefined,
    currentFinancialYear?.id,
    'pending'
  );

  // Filter requests by department
  const requests = departmentFilter
    ? allRequests?.filter(r => r.user?.departmentId === departmentFilter)
    : allRequests;

  const handleApprove = async (request: HolidayRequestWithUser) => {
    if (!currentUser) return;

    try {
      // Update request status
      await updateHolidayRequestStatus(request.id, 'approved', currentUser.id);

      // Deduct days from user's allowance
      const allowance = await getUserAllowance(request.userId, request.financialYearId);
      if (allowance) {
        await updateUserAllowance(allowance.id, {
          remainingDays: allowance.remainingDays - request.daysRequested,
        });
      }

      toast({
        title: 'Success',
        description: `Holiday request approved for ${request.user?.name}`,
      });

      await refetch();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to approve request',
        variant: 'destructive',
      });
    }
  };

  const handleDeny = async (request: HolidayRequestWithUser) => {
    if (!currentUser) return;

    try {
      await updateHolidayRequestStatus(request.id, 'denied', currentUser.id);

      toast({
        title: 'Success',
        description: `Holiday request denied for ${request.user?.name}`,
      });

      await refetch();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to deny request',
        variant: 'destructive',
      });
    }
  };

  const formatDayType = (type: string) => {
    if (type === 'full') return '';
    return ` (${type})`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Authorization</h1>
        <p className="text-muted-foreground">Review and approve holiday requests</p>
      </div>

      {currentUser?.role === 'admin' && departments && departments.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Label>Filter by Department:</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedDepartment && (
                <Button variant="outline" onClick={() => setSelectedDepartment('')}>
                  Clear Filter
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
          <CardDescription>Holiday requests awaiting approval</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : requests && requests.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.user?.name}</TableCell>
                      <TableCell>{request.user?.department?.name}</TableCell>
                      <TableCell>
                        {format(request.startDate, 'PP')}
                        {formatDayType(request.startType)}
                      </TableCell>
                      <TableCell>
                        {format(request.endDate, 'PP')}
                        {formatDayType(request.endType)}
                      </TableCell>
                      <TableCell>{request.daysRequested}</TableCell>
                      <TableCell>{format(request.createdAt, 'PP')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleApprove(request)}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeny(request)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Deny
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No pending requests at this time.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

