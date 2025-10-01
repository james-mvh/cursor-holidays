'use client';

import { AppHeader } from '@/components/layout/app-header';
import { AppNav } from '@/components/layout/app-nav';
import { useAuth } from '@/lib/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser, currentFinancialYear, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !currentUser) {
      router.push('/settings');
    }
  }, [currentUser, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  // Show setup message if no financial year exists
  if (!isLoading && !currentFinancialYear) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="h-8 w-8 text-orange-500" />
              <div>
                <CardTitle>Setup Required</CardTitle>
                <CardDescription>No financial year found</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Before you can use the holiday system, you need to create at least one financial year.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="font-medium text-blue-900">Quick Setup Options:</p>
              
              <div className="space-y-3 mt-3">
                <div>
                  <p className="text-sm font-medium text-blue-900">Option 1: Use the initialization script</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Run <code className="bg-blue-100 px-2 py-0.5 rounded">npm run init-data</code> in your terminal
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    (Requires Firebase Admin SDK credentials in .env.local)
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-blue-900">Option 2: Create manually in Firebase Console</p>
                  <ol className="text-sm text-blue-700 mt-1 ml-4 list-decimal space-y-1">
                    <li>Open Firebase Console → Firestore Database</li>
                    <li>Create a collection called <code className="bg-blue-100 px-1 rounded">financialYears</code></li>
                    <li>Add a document with these fields:
                      <ul className="ml-4 mt-1 text-xs space-y-0.5">
                        <li><code className="bg-blue-100 px-1 rounded">name</code>: "2025/26" (string)</li>
                        <li><code className="bg-blue-100 px-1 rounded">startDate</code>: April 1, 2025 (timestamp)</li>
                        <li><code className="bg-blue-100 px-1 rounded">endDate</code>: March 31, 2026 (timestamp)</li>
                        <li><code className="bg-blue-100 px-1 rounded">enabled</code>: true (boolean)</li>
                      </ul>
                    </li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Link href="/settings" className="flex-1">
                <Button variant="outline" className="w-full">
                  Go to Settings
                </Button>
              </Link>
              <Button onClick={() => window.location.reload()} className="flex-1">
                Refresh Page
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Need help? Check the <strong>QUICK_START.md</strong> file for detailed setup instructions.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader />
      <div className="flex">
        <AppNav />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

