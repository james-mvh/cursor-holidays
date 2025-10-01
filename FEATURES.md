# Feature Documentation

Complete feature list and implementation details for the Meadowvale Staff Holidays system.

## Core Features

### 1. Financial Year Management ✅

**Description**: Isolate holiday data and allowances by financial year.

**Features**:
- Multiple financial years can exist in the system
- Each year has a name, start date, end date, and enabled status
- Users can switch between enabled years via dropdown in header
- Allowances are tracked separately per year
- Holiday requests are scoped to a specific year

**Implementation**:
- Collection: `financialYears`
- Context: `AuthContext` manages current year selection
- UI: Year selector in app header (`AppHeader`)

**User Flow**:
1. Admin creates financial years
2. Users select year from dropdown
3. All holiday data/views update to show selected year
4. When new year is enabled, it becomes available for booking

---

### 2. User Management ✅

**Description**: Comprehensive user management with role-based access.

**User Roles**:
- **Admin**: Full system access
- **Department Manager**: Department-scoped management
- **User**: Standard employee access

**Features**:
- Create, edit users
- Assign roles and departments
- Set custom allowances per user
- Filter users by department (admin only)
- Department managers see only their department users

**Implementation**:
- Collection: `users`
- Page: `/users`
- Role-based filtering in navigation and data access

---

### 3. Department Management ✅

**Description**: Organize users into departments.

**Features**:
- Create and edit departments
- Cannot delete departments with relational data (future enhancement)
- All users must belong to a department
- Department managers manage their department

**Implementation**:
- Collection: `departments`
- Page: `/departments`
- Referenced in user records via `departmentId`

---

### 4. Holiday Request System ✅

**Description**: Request time off with flexible day types.

**Day Types**:
- Full day
- Half day AM (morning)
- Half day PM (afternoon)

**Request Types**:
- Single day (full or half)
- Multi-day with optional half days at start/end
  - Default: AM on start day, PM on end day
  - Customizable per request

**Validation**:
- Dates must be within selected financial year
- Cannot exceed available allowance
- End date must be after start date
- Real-time calculation of days requested

**Implementation**:
- Collection: `holidayRequests`
- Page: `/requests`
- Calculation: `calculateDaysRequested()` in `lib/data/holiday-requests.ts`

**User Flow**:
1. User clicks "Request Holiday"
2. Selects start and end dates
3. Chooses day types (AM/PM/Full)
4. Views calculated days
5. Submits request
6. Request goes to pending state

---

### 5. Authorization/Approval Workflow ✅

**Description**: Department managers and admins approve holiday requests.

**Features**:
- View all pending requests
- Filter by department (admin only)
- Approve or deny requests
- Automatic allowance deduction on approval
- Track reviewer and review date

**Access Control**:
- Department managers: See only their department's requests
- Admins: See all requests with department filter

**Implementation**:
- Page: `/authorization`
- On approval: Updates request status and deducts from allowance
- On denial: Updates request status only

**User Flow**:
1. Manager/admin views pending requests
2. Reviews request details
3. Approves or denies
4. System updates allowance (if approved)
5. Request status changes
6. User sees updated status in My Requests

---

### 6. Holiday Calendar Views ✅

**My Holidays**:
- Full-month calendar view
- Approved holidays highlighted
- Click date to see holiday details
- List of upcoming holidays
- Summary statistics

**Team Holidays**:
- Department-scoped calendar
- Shows all team members' holidays
- Each holiday tagged with user name
- Filter by selected date
- Team summary statistics

**Implementation**:
- Pages: `/my-holidays`, `/team-holidays`
- Uses react-day-picker calendar
- Custom date modifiers for highlighting
- Real-time filtering

---

### 7. User Profile & Statistics ✅

**Description**: Personal dashboard with holiday information.

**Statistics Shown**:
- Total allowance
- Days used (approved holidays)
- Days remaining
- Visual progress bar
- Percentage calculations

**Personal Info**:
- Name, email
- Role
- Department
- Account details

**Implementation**:
- Page: `/my-profile`
- Aggregates data from allowances and approved requests
- Visual charts and progress indicators

---

### 8. Mock Authentication ✅

**Description**: Simplified auth for prototyping.

**Features**:
- Select any user to "sign in" as
- User selection persisted in Firestore settings
- Easy switching between users for testing
- No password required

**Future**: Can be replaced with Firebase Authentication

**Implementation**:
- Settings page: `/settings`
- Context: `AuthContext`
- Current user stored in `settings.currentUserId`

---

### 9. Allowance Management ✅

**Description**: Track and manage holiday allowances.

**Features**:
- Default allowance set globally
- Custom allowances per user
- Per-financial-year tracking
- Automatic deduction on approval
- Real-time remaining days calculation

**Allowance Lifecycle**:
1. User created → initialized with default allowance
2. Request approved → days deducted from remaining
3. Year changes → new allowance for new year
4. Admin can adjust allowances anytime

**Implementation**:
- Collection: `userAllowances`
- Links: `userId` + `financialYearId`
- Fields: `totalAllowance`, `remainingDays`

---

## UI/UX Features

### Responsive Design ✅
- Mobile-first approach
- Works on phones, tablets, desktops
- Touch-friendly controls
- Adaptive layouts

### Navigation ✅
- Role-based menu items
- Active page highlighting
- Sidebar navigation
- Mobile-responsive

### Forms ✅
- Modal dialogs
- Client-side validation
- Error messaging
- Loading states
- Success notifications

### Tables ✅
- Sortable columns
- Responsive overflow
- Action buttons
- Pagination-ready structure

### Calendars ✅
- Interactive date selection
- Visual highlighting
- Date range support
- Month navigation

---

## Technical Features

### Data Layer ✅
- Firestore integration
- Typed data access functions
- Separated by collection
- Error handling

### Custom Hooks ✅
- Data fetching with loading states
- Refetch capabilities
- Error states
- TypeScript typed

### Type Safety ✅
- Full TypeScript coverage
- Interface definitions
- Type inference
- Compile-time checks

### Component Architecture ✅
- Reusable UI components
- Single responsibility principle
- Props-based customization
- shadcn/ui integration

---

## Future Enhancements

### Planned Features

1. **Email Notifications**
   - Request submitted
   - Request approved/denied
   - Upcoming holiday reminders

2. **Full Authentication**
   - Firebase Auth integration
   - Password management
   - Email verification

3. **Conflict Detection**
   - Team capacity warnings
   - Overlapping request alerts
   - Department coverage checks

4. **Public Holidays**
   - Integration with public holiday API
   - Auto-exclude from requests
   - Calendar highlighting

5. **Reporting**
   - Export to PDF/CSV
   - Holiday usage reports
   - Department statistics
   - Year-end summaries

6. **Carry-Over**
   - Unused days from previous year
   - Configurable carry-over limits
   - Expiry dates

7. **Cancellation Workflow**
   - Cancel approved holidays
   - Allowance restoration
   - Manager notification

8. **Advanced Permissions**
   - Custom role creation
   - Granular permissions
   - Multi-department managers

9. **Holiday Types**
   - Sick leave
   - Personal days
   - Unpaid leave
   - Separate allowances per type

10. **Audit Trail**
    - Track all changes
    - Who approved what
    - Historical data
    - Compliance reporting

---

## Implementation Status

| Feature | Status | Notes |
|---------|--------|-------|
| Financial Years | ✅ Complete | Fully implemented |
| User Management | ✅ Complete | All roles supported |
| Departments | ✅ Complete | CRUD operations |
| Holiday Requests | ✅ Complete | Full/half day support |
| Authorization | ✅ Complete | Approval workflow |
| Calendars | ✅ Complete | My & Team views |
| Profile | ✅ Complete | Statistics dashboard |
| Mock Auth | ✅ Complete | User selection |
| Allowances | ✅ Complete | Per-year tracking |
| Mobile Responsive | ✅ Complete | All screens |
| Email Notifications | ❌ Planned | Future enhancement |
| Full Auth | ❌ Planned | Replace mock auth |
| Conflict Detection | ❌ Planned | Team capacity |
| Public Holidays | ❌ Planned | API integration |
| Reporting | ❌ Planned | PDF/CSV export |

---

## Performance Considerations

### Current Optimizations
- Client-side data caching via React state
- Firestore query optimization
- Lazy loading of components
- Minimal re-renders

### Future Optimizations
- Server-side rendering for public pages
- React Query for data caching
- Firestore query pagination
- Image optimization
- Code splitting

---

## Security Considerations

### Current State
- Mock authentication (development only)
- Open Firestore rules (development only)
- Client-side validation

### Production Requirements
- Implement Firebase Authentication
- Firestore security rules based on user roles
- Server-side validation
- API rate limiting
- HTTPS only
- Environment variable protection

---

This documentation is maintained alongside the codebase and should be updated as features are added or modified.

