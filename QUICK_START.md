# Quick Start Guide

Get the Meadowvale Holiday Management System up and running in minutes!

## Prerequisites

- Node.js 18 or higher
- A Firebase project ([Create one here](https://console.firebase.google.com/))

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Firebase

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use an existing one)
3. Click on "Web" to add a web app
4. Enable **Firestore Database**:
   - Click "Firestore Database" in the left sidebar
   - Click "Create database"
   - Start in **production mode**
   - Choose your location

5. Get your Firebase config:
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Copy the firebaseConfig object

## Step 3: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Optional: Use a named database instead of (default)
# NEXT_PUBLIC_FIREBASE_DATABASE_ID=your-database-name
```

Replace the values with your actual Firebase config values.

**Using a Named Database (Optional):**
If you want to use a named database instead of `(default)`:
1. In Firebase Console → Firestore Database → Click database dropdown → Create database
2. Enter a name (e.g., `meadowvale-holidays`)
3. Uncomment and set `NEXT_PUBLIC_FIREBASE_DATABASE_ID` above

## Step 4: Set Up Firestore Rules (Important!)

Go to Firestore Database → Rules and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Note**: These rules allow all reads and writes. For production, implement proper security rules!

## Step 5: Add Sample Data

You have two options:

### Option A: Manual Setup (Recommended for first-time users)

1. Start the dev server:
```bash
npm run dev
```

2. Open http://localhost:3000

3. The app will redirect you to Settings

4. You'll see empty dropdowns - this is expected!

5. Open Firestore in Firebase Console and manually create:

**a) Settings collection:**
- Collection: `settings`
- Document ID: `global`
- Fields:
  ```
  defaultAnnualAllowance: 25 (number)
  ```

**b) Financial Years:**
- Collection: `financialYears`
- Add document (auto-ID):
  ```
  name: "2025/26" (string)
  startDate: April 1, 2025 (timestamp)
  endDate: March 31, 2026 (timestamp)
  enabled: true (boolean)
  ```

**c) Departments:**
- Collection: `departments`
- Add document (auto-ID):
  ```
  name: "Engineering" (string)
  createdAt: (current timestamp)
  ```

**d) Users:**
- Collection: `users`
- Add document (auto-ID):
  ```
  name: "Admin User" (string)
  email: "admin@meadowvale.com" (string)
  role: "admin" (string)
  departmentId: "<your-engineering-dept-id>" (string)
  createdAt: (current timestamp)
  ```

6. Refresh the app and select the admin user in Settings!

### Option B: Automated Script (Advanced)

If you have Firebase Admin SDK set up:

1. Get a service account key from Firebase Console
2. Add to `.env.local`:
```env
FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_ADMIN_CLIENT_EMAIL=your_service_account_email
FIREBASE_ADMIN_PRIVATE_KEY="your_private_key"
```

3. Run:
```bash
npm run init-data
```

## Step 6: Sign In and Explore!

1. Go to Settings (http://localhost:3000/settings)
2. Select a user from the dropdown
3. Click "Sign In As This User"
4. You'll be redirected to My Holidays
5. Start exploring!

## Common Issues

### "No users found" in Settings
- Make sure you've created at least one user in Firestore
- Check that your `.env.local` has the correct Firebase credentials
- Verify Firestore rules allow reads

### "Cannot read financial year"
- Create at least one financial year in Firestore
- Make sure `enabled` is set to `true`
- Check the date format is a Firestore timestamp

### App shows loading forever
- Check browser console for errors
- Verify Firebase credentials in `.env.local`
- Make sure Firestore is enabled in Firebase Console

## What's Next?

Once you're signed in, try these features:

1. **As Admin**:
   - Go to Departments → Add a few departments
   - Go to Users → Create users with different roles
   - Go to Settings → Adjust the default allowance

2. **As User**:
   - Go to Requests → Request a holiday
   - Go to My Holidays → View your calendar
   - Go to Team Holidays → See your team's time off

3. **As Manager**:
   - Go to Authorization → Approve/deny requests
   - View your team's requests

## Need Help?

Check the main README.md for detailed documentation or open an issue on GitHub!

---

**Happy Holiday Planning! 🎉**

