/**
 * Sample Data Initialization Script
 * 
 * This script helps you set up initial sample data in Firestore.
 * Run this after setting up your Firebase project.
 * 
 * Note: You'll need to manually create a Firebase Admin SDK service account
 * and set the FIREBASE_ADMIN_* environment variables first.
 * 
 * To run: npm run init-data
 */

// Load environment variables from .env.local
import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(process.cwd(), '.env.local') });

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Validate required environment variables
const requiredEnvVars = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY,
};

const missingVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables in .env.local:');
  if (!requiredEnvVars.projectId) console.error('  - FIREBASE_ADMIN_PROJECT_ID');
  if (!requiredEnvVars.clientEmail) console.error('  - FIREBASE_ADMIN_CLIENT_EMAIL');
  if (!requiredEnvVars.privateKey) console.error('  - FIREBASE_ADMIN_PRIVATE_KEY');
  console.error('\nPlease add these to your .env.local file.');
  console.error('See README.md for instructions on getting a service account key.\n');
  process.exit(1);
}

// Initialize Firebase Admin
if (getApps().length === 0) {
  initializeApp({
    credential: cert({
      projectId: requiredEnvVars.projectId!,
      clientEmail: requiredEnvVars.clientEmail!,
      privateKey: requiredEnvVars.privateKey!.replace(/\\n/g, '\n'),
    }),
  });
}

// Use named database if specified
const databaseId = process.env.FIREBASE_DATABASE_ID || process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID;
const db = databaseId ? getFirestore(databaseId) : getFirestore();

async function initializeSampleData() {
  console.log('Starting sample data initialization...\n');

  try {
    // 1. Create Settings
    console.log('Creating settings...');
    await db.collection('settings').doc('global').set({
      defaultAnnualAllowance: 25,
    });
    console.log('✓ Settings created\n');

    // 2. Create Financial Years
    console.log('Creating financial years...');
    const fy2526Ref = await db.collection('financialYears').add({
      name: '2025/26',
      startDate: Timestamp.fromDate(new Date('2025-04-01T00:00:00Z')),
      endDate: Timestamp.fromDate(new Date('2026-03-31T23:59:59Z')),
      enabled: true,
    });
    const fy2627Ref = await db.collection('financialYears').add({
      name: '2026/27',
      startDate: Timestamp.fromDate(new Date('2026-04-01T00:00:00Z')),
      endDate: Timestamp.fromDate(new Date('2027-03-31T23:59:59Z')),
      enabled: false,
    });
    console.log('✓ Financial years created\n');

    // 3. Create Departments
    console.log('Creating departments...');
    const engDeptRef = await db.collection('departments').add({
      name: 'Engineering',
      createdAt: Timestamp.now(),
    });
    const marketingDeptRef = await db.collection('departments').add({
      name: 'Marketing',
      createdAt: Timestamp.now(),
    });
    const hrDeptRef = await db.collection('departments').add({
      name: 'Human Resources',
      createdAt: Timestamp.now(),
    });
    console.log('✓ Departments created\n');

    // 4. Create Users
    console.log('Creating users...');
    const adminRef = await db.collection('users').add({
      name: 'Admin User',
      email: 'admin@meadowvale.com',
      role: 'admin',
      departmentId: engDeptRef.id,
      createdAt: Timestamp.now(),
    });

    const managerRef = await db.collection('users').add({
      name: 'Department Manager',
      email: 'manager@meadowvale.com',
      role: 'department_manager',
      departmentId: engDeptRef.id,
      createdAt: Timestamp.now(),
    });

    const user1Ref = await db.collection('users').add({
      name: 'John Smith',
      email: 'john.smith@meadowvale.com',
      role: 'user',
      departmentId: engDeptRef.id,
      createdAt: Timestamp.now(),
    });

    const user2Ref = await db.collection('users').add({
      name: 'Sarah Johnson',
      email: 'sarah.johnson@meadowvale.com',
      role: 'user',
      departmentId: marketingDeptRef.id,
      createdAt: Timestamp.now(),
    });

    const user3Ref = await db.collection('users').add({
      name: 'Mike Davis',
      email: 'mike.davis@meadowvale.com',
      role: 'user',
      departmentId: hrDeptRef.id,
      createdAt: Timestamp.now(),
    });
    console.log('✓ Users created\n');

    // 5. Create User Allowances for 2025/26
    console.log('Creating user allowances for FY 2025/26...');
    const users = [adminRef.id, managerRef.id, user1Ref.id, user2Ref.id, user3Ref.id];
    
    for (const userId of users) {
      await db.collection('userAllowances').add({
        userId,
        financialYearId: fy2526Ref.id,
        totalAllowance: 25,
        remainingDays: 25,
      });
    }
    console.log('✓ User allowances created\n');

    // 6. Create Sample Holiday Request
    console.log('Creating sample holiday request...');
    await db.collection('holidayRequests').add({
      userId: user1Ref.id,
      financialYearId: fy2526Ref.id,
      startDate: Timestamp.fromDate(new Date('2025-05-01T00:00:00Z')),
      endDate: Timestamp.fromDate(new Date('2025-05-05T23:59:59Z')),
      startType: 'AM',
      endType: 'PM',
      daysRequested: 5,
      status: 'pending',
      createdAt: Timestamp.now(),
    });
    console.log('✓ Sample holiday request created\n');

    console.log('✅ Sample data initialization complete!\n');
    console.log('You can now:');
    console.log('1. Run "npm run dev" to start the development server');
    console.log('2. Go to Settings and select "Admin User" to sign in');
    console.log('3. Explore the application!\n');

  } catch (error) {
    console.error('❌ Error initializing sample data:', error);
    throw error;
  }
}

// Run the initialization
initializeSampleData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

