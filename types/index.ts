export type UserRole = 'admin' | 'department_manager' | 'user';

export type HolidayRequestStatus = 'pending' | 'approved' | 'denied';

export type DayType = 'full' | 'AM' | 'PM';

export interface Department {
  id: string;
  name: string;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  createdAt: Date;
}

export interface FinancialYear {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  enabled: boolean;
}

export interface UserAllowance {
  id: string;
  userId: string;
  financialYearId: string;
  totalAllowance: number;
  remainingDays: number;
}

export interface HolidayRequest {
  id: string;
  userId: string;
  financialYearId: string;
  startDate: Date;
  endDate: Date;
  startType: DayType;
  endType: DayType;
  daysRequested: number;
  status: HolidayRequestStatus;
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
}

export interface Settings {
  id: string;
  defaultAnnualAllowance: number;
  currentUserId?: string;
}

export interface UserWithDepartment extends User {
  department?: Department;
}

export interface HolidayRequestWithUser extends HolidayRequest {
  user?: UserWithDepartment;
}

