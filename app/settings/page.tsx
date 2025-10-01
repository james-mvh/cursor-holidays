'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettings } from '@/lib/hooks/use-settings';
import { useUsers } from '@/lib/hooks/use-users';
import { updateSettings, setCurrentUser } from '@/lib/data/settings';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { data: settings, refetch: refetchSettings } = useSettings();
  const { data: users } = useUsers();
  const { toast } = useToast();
  const router = useRouter();
  const [defaultAllowance, setDefaultAllowance] = useState<number | ''>('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');

  const handleSaveDefaultAllowance = async () => {
    if (!defaultAllowance || defaultAllowance <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid allowance',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateSettings({ defaultAnnualAllowance: Number(defaultAllowance) });
      await refetchSettings();
      toast({
        title: 'Success',
        description: 'Default allowance updated successfully',
      });
      setDefaultAllowance('');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update settings',
        variant: 'destructive',
      });
    }
  };

  const handleSetCurrentUser = async () => {
    if (!selectedUserId) {
      toast({
        title: 'Error',
        description: 'Please select a user',
        variant: 'destructive',
      });
      return;
    }

    try {
      await setCurrentUser(selectedUserId);
      await refetchSettings();
      toast({
        title: 'Success',
        description: 'Current user set successfully',
      });
      setSelectedUserId('');
      router.push('/my-holidays');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to set current user',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage system settings</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Default Annual Allowance</CardTitle>
            <CardDescription>
              Current default: {settings?.defaultAnnualAllowance || 25} days
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="allowance">New Default Allowance (days)</Label>
              <Input
                id="allowance"
                type="number"
                min="1"
                value={defaultAllowance}
                onChange={(e) => setDefaultAllowance(e.target.value ? Number(e.target.value) : '')}
                placeholder={`Current: ${settings?.defaultAnnualAllowance || 25}`}
              />
            </div>
            <Button onClick={handleSaveDefaultAllowance}>Update Default Allowance</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mock Authentication</CardTitle>
            <CardDescription>
              Select a user to sign in as (for prototyping)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="user">Select User</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger id="user">
                  <SelectValue placeholder="Choose a user..." />
                </SelectTrigger>
                <SelectContent>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({user.email}) - {user.role.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSetCurrentUser}>Sign In As This User</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

