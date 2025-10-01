# Meadowvale Staff Holidays

A comprehensive holiday management system built with Next.js, Firebase Firestore, and Tailwind CSS.

## 📖 Documentation

- **[Quick Start Guide](./QUICK_START.md)** - Get up and running in minutes
- **[Feature Documentation](./FEATURES.md)** - Detailed feature breakdown
- **[Project Summary](./PROJECT_SUMMARY.md)** - Complete overview
- **[Contributing Guide](./CONTRIBUTING.md)** - How to contribute

## Features

- **Financial Year Management**: Track holidays across different financial years with year-specific allowances
- **Role-Based Access Control**: Three user roles (Admin, Department Manager, User) with different permissions
- **Holiday Request System**: Request holidays with full day, half day AM, or half day PM options
- **Approval Workflow**: Department managers and admins can approve or deny holiday requests
- **Calendar Views**: Visual calendar representation of personal and team holidays
- **Mock Authentication**: Easy user switching for prototyping (can be replaced with full Firebase Auth later)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: Firebase Firestore
- **Language**: TypeScript

## Getting Started

> **👉 For a step-by-step guide, see [QUICK_START.md](./QUICK_START.md)**

### Prerequisites

- Node.js 18+ installed
- Firebase project created

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd cursor-holidays
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable Firestore Database
4. Get your Firebase configuration from Project Settings

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Optional: Use a named database instead of (default)
# NEXT_PUBLIC_FIREBASE_DATABASE_ID=your-database-name
```

#### Using a Named Database

By default, the app uses the `(default)` Firestore database. To use a named database:

1. Create a named database in Firebase Console:
   - Go to Firestore Database
   - Click the database dropdown at the top
   - Click "Create database"
   - Enter your database name (e.g., `meadowvale-holidays`)

2. Add the database ID to your `.env.local`:
   ```env
   NEXT_PUBLIC_FIREBASE_DATABASE_ID=meadowvale-holidays
   ```

3. Restart your development server

### 5. Initialize Sample Data

You'll need to manually create some initial data in Firestore:

#### Settings Collection
Create a document in `settings` collection with ID `global`:
```json
{
  "defaultAnnualAllowance": 25
}
```

#### Financial Years
Create documents in `financialYears` collection:
```json
{
  "name": "2025/26",
  "startDate": "2025-04-01T00:00:00Z",
  "endDate": "2026-03-31T23:59:59Z",
  "enabled": true
}
```

```json
{
  "name": "2026/27",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2027-03-31T23:59:59Z",
  "enabled": false
}
```

#### Departments
Create some departments in the `departments` collection:
```json
{
  "name": "Engineering",
  "createdAt": "2025-01-01T00:00:00Z"
}
```

```json
{
  "name": "Marketing",
  "createdAt": "2025-01-01T00:00:00Z"
}
```

#### Users
Create some test users in the `users` collection (you can also do this through the UI after the first setup):
```json
{
  "name": "Admin User",
  "email": "admin@meadowvale.com",
  "role": "admin",
  "departmentId": "<engineering-department-id>",
  "createdAt": "2025-01-01T00:00:00Z"
}
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 7. Initial Login

1. Navigate to Settings (the app will redirect you there if no user is selected)
2. Select a user from the dropdown to "sign in" as that user
3. You'll be redirected to the My Holidays page

## Usage Guide

### For Admins

- **Users**: Manage all users, set allowances, assign roles and departments
- **Departments**: Create and edit departments
- **Authorization**: Approve or deny holiday requests from all departments
- **Settings**: Set the default annual allowance and switch between users

### For Department Managers

- **Authorization**: Approve or deny holiday requests for users in their department
- **Users**: View users in their department (read-only)
- Access to all standard user features

### For Users

- **My Holidays**: View approved holidays in a calendar format
- **Team Holidays**: See team members' holidays
- **My Profile**: View holiday statistics and personal information
- **Requests**: Create new holiday requests and view request history

## Project Structure

```
├── app/                      # Next.js app directory
│   ├── (dashboard)/         # Dashboard layout group
│   │   ├── authorization/   # Approval screen
│   │   ├── departments/     # Department management
│   │   ├── my-holidays/     # Personal calendar
│   │   ├── my-profile/      # User profile
│   │   ├── requests/        # Holiday requests
│   │   ├── team-holidays/   # Team calendar
│   │   └── users/           # User management
│   ├── settings/            # App settings
│   └── layout.tsx           # Root layout
├── components/
│   ├── layout/              # Layout components
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── context/             # React contexts
│   ├── data/                # Data access layer
│   └── hooks/               # Custom React hooks
└── types/                   # TypeScript type definitions
```

## Data Model

### Collections

- `settings`: Global settings (default allowance, current user)
- `financialYears`: Financial year definitions
- `departments`: Department information
- `users`: User accounts and roles
- `userAllowances`: Per-user, per-year holiday allowances
- `holidayRequests`: Holiday request records

## Features in Detail

### Financial Year Handling

- Each financial year is isolated with its own allowances
- Users can switch between enabled financial years
- When a year's enabled date passes, it becomes available for booking
- Allowances are tracked separately per year

### Holiday Request System

- Supports full day, half day AM, and half day PM bookings
- Multi-day requests with optional half days at start/end
- Automatic validation against available allowance
- Requests must be within the selected financial year

### Approval Workflow

1. User submits a holiday request
2. Request appears in Authorization screen for department manager/admin
3. Manager approves or denies
4. On approval, days are deducted from user's allowance
5. Approved holidays appear in calendars

## Mobile Responsive

The entire application is fully responsive and works seamlessly on mobile devices, tablets, and desktops.

## Future Enhancements

- Full Firebase Authentication implementation
- Email notifications for request approvals/denials
- Holiday conflict detection (team capacity management)
- Export reports (PDF, CSV)
- Public holidays integration
- Carry-over allowance from previous years
- Holiday cancellation workflow

## License

MIT

