'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/context/auth-context';
import { useHolidayRequests } from '@/lib/hooks/use-holiday-requests';
import { useUserAllowance } from '@/lib/hooks/use-user-allowance';
import { createHolidayRequest, calculateDaysRequested } from '@/lib/data/holiday-requests';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { DayType } from '@/types';
import { Calendar } from '@/components/ui/calendar';

export default function RequestsPage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: requests, isLoading, refetch } = useHolidayRequests(
    currentUser?.id,
    currentFinancialYear?.id
  );
  const { data: allowance } = useUserAllowance(currentUser?.id, currentFinancialYear?.id);
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [startType, setStartType] = useState<DayType>('AM');
  const [endType, setEndType] = useState<DayType>('PM');

  const handleOpenDialog = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    setStartType('AM');
    setEndType('PM');
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
  };

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    return calculateDaysRequested(startDate, endDate, startType, endType);
  };

  const handleSubmit = async () => {
    if (!currentUser || !currentFinancialYear || !startDate || !endDate) {
      toast({
        title: 'Error',
        description: 'Please select both start and end dates',
        variant: 'destructive',
      });
      return;
    }

    if (endDate < startDate) {
      toast({
        title: 'Error',
        description: 'End date must be after start date',
        variant: 'destructive',
      });
      return;
    }

    // Check if dates are within financial year
    if (startDate < currentFinancialYear.startDate || endDate > currentFinancialYear.endDate) {
      toast({
        title: 'Error',
        description: 'Dates must be within the selected financial year',
        variant: 'destructive',
      });
      return;
    }

    const daysRequested = calculateDays();

    if (daysRequested <= 0) {
      toast({
        title: 'Error',
        description: 'Invalid date selection',
        variant: 'destructive',
      });
      return;
    }

    if (allowance && daysRequested > allowance.remainingDays) {
      toast({
        title: 'Error',
        description: `Insufficient allowance. You have ${allowance.remainingDays} days remaining.`,
        variant: 'destructive',
      });
      return;
    }

    try {
      await createHolidayRequest({
        userId: currentUser.id,
        financialYearId: currentFinancialYear.id,
        startDate,
        endDate,
        startType,
        endType,
        daysRequested,
      });

      toast({
        title: 'Success',
        description: 'Holiday request submitted successfully',
      });

      await refetch();
      handleCloseDialog();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit request',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500">Approved</Badge>;
      case 'denied':
        return <Badge variant="destructive">Denied</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const formatDayType = (type: string) => {
    if (type === 'full') return '';
    return ` (${type})`;
  };

  const isSingleDay = startDate && endDate && startDate.toDateString() === endDate.toDateString();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Requests</h1>
          <p className="text-muted-foreground">View and manage your holiday requests</p>
        </div>
        <Button onClick={handleOpenDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Request Holiday
        </Button>
      </div>

      {allowance && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-8">
              <div>
                <p className="text-sm text-muted-foreground">Days Remaining</p>
                <p className="text-2xl font-bold">{allowance.remainingDays}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Allowance</p>
                <p className="text-2xl font-bold">{allowance.totalAllowance}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Days Used</p>
                <p className="text-2xl font-bold">
                  {allowance.totalAllowance - allowance.remainingDays}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
          <CardDescription>Your holiday request history</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : requests && requests.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        {format(request.startDate, 'PP')}
                        {formatDayType(request.startType)}
                      </TableCell>
                      <TableCell>
                        {format(request.endDate, 'PP')}
                        {formatDayType(request.endType)}
                      </TableCell>
                      <TableCell>{request.daysRequested}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>{format(request.createdAt, 'PP')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No requests yet. Click "Request Holiday" to create one.
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Request Holiday</DialogTitle>
            <DialogDescription>
              Select your holiday dates and time preferences
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  disabled={(date) => {
                    if (!currentFinancialYear) return true;
                    return date < currentFinancialYear.startDate || date > currentFinancialYear.endDate;
                  }}
                  className="border rounded-md"
                />
                {!isSingleDay && (
                  <div className="space-y-2 mt-4">
                    <Label htmlFor="startType">Start Day Type</Label>
                    <Select value={startType} onValueChange={(value: DayType) => setStartType(value)}>
                      <SelectTrigger id="startType">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AM">AM (Half Day)</SelectItem>
                        <SelectItem value="PM">PM (Half Day)</SelectItem>
                        <SelectItem value="full">Full Day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={setEndDate}
                  disabled={(date) => {
                    if (!currentFinancialYear) return true;
                    return date < currentFinancialYear.startDate || date > currentFinancialYear.endDate;
                  }}
                  className="border rounded-md"
                />
                {!isSingleDay && (
                  <div className="space-y-2 mt-4">
                    <Label htmlFor="endType">End Day Type</Label>
                    <Select value={endType} onValueChange={(value: DayType) => setEndType(value)}>
                      <SelectTrigger id="endType">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AM">AM (Half Day)</SelectItem>
                        <SelectItem value="PM">PM (Half Day)</SelectItem>
                        <SelectItem value="full">Full Day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>

            {isSingleDay && (
              <div className="space-y-2">
                <Label htmlFor="singleDayType">Day Type</Label>
                <Select value={startType} onValueChange={(value: DayType) => {
                  setStartType(value);
                  setEndType(value);
                }}>
                  <SelectTrigger id="singleDayType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AM">AM (Half Day)</SelectItem>
                    <SelectItem value="PM">PM (Half Day)</SelectItem>
                    <SelectItem value="full">Full Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {startDate && endDate && (
              <div className="p-4 bg-muted rounded-md">
                <p className="text-sm">
                  <span className="font-medium">Days requested:</span> {calculateDays()}
                </p>
                {allowance && (
                  <p className="text-sm mt-1">
                    <span className="font-medium">Remaining after request:</span>{' '}
                    {allowance.remainingDays - calculateDays()}
                  </p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

