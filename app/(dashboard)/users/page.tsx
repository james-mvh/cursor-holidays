'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUsersWithDepartments } from '@/lib/hooks/use-users';
import { useDepartments } from '@/lib/hooks/use-departments';
import { useSettings } from '@/lib/hooks/use-settings';
import { useAuth } from '@/lib/context/auth-context';
import { createUser, updateUser } from '@/lib/data/users';
import { initializeUserAllowance, getUserAllowance, updateUserAllowance } from '@/lib/data/user-allowances';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { Plus, Pencil } from 'lucide-react';
import { UserRole, UserWithDepartment } from '@/types';

export default function UsersPage() {
  const { currentUser, currentFinancialYear } = useAuth();
  const { data: users, isLoading, refetch } = useUsersWithDepartments(
    currentUser?.role === 'department_manager' ? currentUser.departmentId : undefined
  );
  const { data: departments } = useDepartments();
  const { data: settings } = useSettings();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithDepartment | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user' as UserRole,
    departmentId: '',
    allowance: '',
  });
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');

  const filteredUsers = selectedDepartment 
    ? users?.filter(u => u.departmentId === selectedDepartment)
    : users;

  const handleOpenDialog = async (user?: UserWithDepartment) => {
    if (user) {
      setEditingUser(user);
      
      // Get current allowance for this user
      let allowance = settings?.defaultAnnualAllowance || 25;
      if (currentFinancialYear) {
        const userAllowance = await getUserAllowance(user.id, currentFinancialYear.id);
        if (userAllowance) {
          allowance = userAllowance.totalAllowance;
        }
      }
      
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId,
        allowance: allowance.toString(),
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'user',
        departmentId: '',
        allowance: settings?.defaultAnnualAllowance?.toString() || '25',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingUser(null);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.departmentId) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const allowance = Number(formData.allowance);
    if (!allowance || allowance <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid allowance',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingUser) {
        // Update user
        await updateUser(editingUser.id, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          departmentId: formData.departmentId,
        });
        
        // Update allowance for current financial year
        if (currentFinancialYear) {
          const existingAllowance = await getUserAllowance(editingUser.id, currentFinancialYear.id);
          if (existingAllowance) {
            // Calculate the difference and adjust remaining days
            const difference = allowance - existingAllowance.totalAllowance;
            await updateUserAllowance(existingAllowance.id, {
              totalAllowance: allowance,
              remainingDays: existingAllowance.remainingDays + difference,
            });
          } else {
            await initializeUserAllowance(editingUser.id, currentFinancialYear.id, allowance);
          }
        }
        
        toast({
          title: 'Success',
          description: 'User updated successfully',
        });
      } else {
        // Create user
        const userId = await createUser({
          name: formData.name,
          email: formData.email,
          role: formData.role,
          departmentId: formData.departmentId,
        });
        
        // Initialize allowance for current financial year
        if (currentFinancialYear) {
          await initializeUserAllowance(userId, currentFinancialYear.id, allowance);
        }
        
        toast({
          title: 'Success',
          description: 'User created successfully',
        });
      }
      
      await refetch();
      handleCloseDialog();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save user',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground">Manage users and their holiday allowances</p>
        </div>
        {currentUser?.role === 'admin' && (
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        )}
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
          <CardTitle>All Users</CardTitle>
          <CardDescription>View and manage all users</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : filteredUsers && filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="capitalize">{user.role.replace('_', ' ')}</TableCell>
                      <TableCell>{user.department?.name || '-'}</TableCell>
                      <TableCell>{format(user.createdAt, 'PPP')}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No users found.
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Edit User' : 'Add User'}</DialogTitle>
            <DialogDescription>
              {editingUser ? 'Update user details.' : 'Create a new user.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select 
                value={formData.role} 
                onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="department_manager">Department Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select 
                value={formData.departmentId} 
                onValueChange={(value) => setFormData({ ...formData, departmentId: value })}
              >
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments?.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="allowance">Annual Allowance (days)</Label>
              <Input
                id="allowance"
                type="number"
                min="1"
                value={formData.allowance}
                onChange={(e) => setFormData({ ...formData, allowance: e.target.value })}
                placeholder="Enter allowance"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingUser ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

