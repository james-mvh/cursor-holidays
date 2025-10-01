# Contributing to Meadowvale Staff Holidays

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Set up your `.env.local` file (see `.env.example`)
4. Run the development server: `npm run dev`

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── (dashboard)/       # Dashboard layout group
│   └── settings/          # Settings page (outside dashboard)
├── components/
│   ├── layout/            # Layout components (header, nav)
│   └── ui/                # shadcn/ui components
├── lib/
│   ├── context/           # React contexts (auth)
│   ├── data/              # Data access layer (Firestore operations)
│   ├── hooks/             # Custom React hooks
│   └── firebase.ts        # Firebase initialization
├── types/                 # TypeScript type definitions
└── scripts/               # Utility scripts
```

## Code Style

- **TypeScript**: Use TypeScript for all new files
- **Components**: Use functional components with hooks
- **Formatting**: The project uses ESLint and follows Next.js conventions
- **Naming**: 
  - Components: PascalCase (e.g., `UserProfile.tsx`)
  - Files: kebab-case (e.g., `user-profile.tsx`)
  - Functions: camelCase (e.g., `getUserData`)
  - Hooks: use prefix (e.g., `useUserData`)

## Component Guidelines

### UI Components
- Use shadcn/ui components from `components/ui/`
- Follow the established patterns for dialogs, forms, and tables
- Ensure all components are mobile-responsive

### Data Components
- Fetch data using custom hooks from `lib/hooks/`
- Keep data access logic in `lib/data/` files
- Use TypeScript types from `types/index.ts`

### Layout Components
- Use the dashboard layout for protected pages
- Follow the role-based access control pattern

## Adding New Features

### 1. New Pages

1. Create page file in `app/(dashboard)/your-page/page.tsx`
2. Add route to navigation in `components/layout/app-nav.tsx`
3. Set appropriate role restrictions

Example:
```tsx
// app/(dashboard)/my-feature/page.tsx
'use client';

export default function MyFeaturePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Feature</h1>
      {/* Your content */}
    </div>
  );
}
```

### 2. New Data Collections

1. Add TypeScript types in `types/index.ts`
2. Create data access functions in `lib/data/your-collection.ts`
3. Create custom hooks in `lib/hooks/use-your-collection.ts`

Example:
```tsx
// types/index.ts
export interface MyType {
  id: string;
  name: string;
  createdAt: Date;
}

// lib/data/my-collection.ts
export async function getMyData(): Promise<MyType[]> {
  // Firestore query
}

// lib/hooks/use-my-data.ts
export function useMyData() {
  const [data, setData] = useState<MyType[]>([]);
  // Hook logic
  return { data, isLoading, error, refetch };
}
```

### 3. New UI Components

Follow the shadcn/ui pattern:
1. Add component to `components/ui/`
2. Use Tailwind for styling
3. Export component for use elsewhere

## Testing Checklist

Before submitting a PR, ensure:

- [ ] Code builds without errors (`npm run build`)
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] All pages are mobile-responsive
- [ ] Role-based access control works correctly
- [ ] Data operations work with Firestore
- [ ] UI components follow the design system

## Pull Request Process

1. Create a new branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Test thoroughly
4. Commit with clear messages
5. Push to your fork
6. Create a Pull Request with:
   - Clear description of changes
   - Screenshots (for UI changes)
   - Testing notes
   - Any breaking changes

## Commit Messages

Use clear, descriptive commit messages:

- `feat: add team calendar view`
- `fix: resolve date calculation bug`
- `docs: update README with setup instructions`
- `style: improve mobile layout for requests page`
- `refactor: extract holiday calculation logic`

## Common Tasks

### Adding a New Role

1. Update `UserRole` type in `types/index.ts`
2. Update navigation visibility in `components/layout/app-nav.tsx`
3. Add role-specific screens if needed

### Adding New Holiday Types

1. Update `DayType` in `types/index.ts`
2. Update holiday request form in `app/(dashboard)/requests/page.tsx`
3. Update display logic in relevant calendar views

### Modifying the Data Model

1. Update types in `types/index.ts`
2. Update data access functions in `lib/data/`
3. Update hooks in `lib/hooks/`
4. Update UI components that use the data

## Questions?

If you have questions or need help:

1. Check the [README.md](./README.md) and [QUICK_START.md](./QUICK_START.md)
2. Look at existing code for patterns
3. Open an issue for discussion

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

