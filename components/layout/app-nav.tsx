'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/auth-context';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Users,
  FileText,
  User,
  Settings,
  Building2,
  CheckSquare,
  UsersRound,
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    href: '/my-holidays',
    label: 'My Holidays',
    icon: <Calendar className="h-4 w-4" />,
    roles: ['user', 'department_manager', 'admin'],
  },
  {
    href: '/team-holidays',
    label: 'Team Holidays',
    icon: <UsersRound className="h-4 w-4" />,
    roles: ['user', 'department_manager', 'admin'],
  },
  {
    href: '/my-profile',
    label: 'My Profile',
    icon: <User className="h-4 w-4" />,
    roles: ['user', 'department_manager', 'admin'],
  },
  {
    href: '/requests',
    label: 'Requests',
    icon: <FileText className="h-4 w-4" />,
    roles: ['user', 'department_manager', 'admin'],
  },
  {
    href: '/authorization',
    label: 'Authorization',
    icon: <CheckSquare className="h-4 w-4" />,
    roles: ['department_manager', 'admin'],
  },
  {
    href: '/users',
    label: 'Users',
    icon: <Users className="h-4 w-4" />,
    roles: ['admin'],
  },
  {
    href: '/departments',
    label: 'Departments',
    icon: <Building2 className="h-4 w-4" />,
    roles: ['admin'],
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: <Settings className="h-4 w-4" />,
    roles: ['admin'],
  },
];

export function AppNav() {
  const pathname = usePathname();
  const { currentUser } = useAuth();

  if (!currentUser) {
    return null;
  }

  const visibleItems = navItems.filter((item) =>
    item.roles.includes(currentUser.role)
  );

  return (
    <nav className="w-64 bg-white border-r min-h-screen p-4">
      <div className="space-y-1">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

