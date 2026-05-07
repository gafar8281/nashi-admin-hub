# Nashi Gold Jewellery — Admin Dashboard Plan

A modern, responsive admin app built with React + TypeScript on the existing TanStack Start stack. All data stored in-memory (React context + localStorage) per requirement — no backend.

## Design direction

- **Aesthetic**: Editorial luxury — gold accents on deep charcoal/cream. Inspired by high-end jewellery branding (not generic SaaS purple).
- **Palette** (oklch tokens in `src/styles.css`):
  - Background: warm cream `oklch(0.98 0.01 80)` / dark mode deep charcoal
  - Primary: rich gold `oklch(0.78 0.13 85)`
  - Accent: deep brown/onyx for contrast
- **Typography**: Display serif (Playfair Display) for headings + Inter for body.
- **Layout**: Fixed sidebar + top navbar, generous spacing, card-based modules.
- Dark mode toggle included.

## Routes (TanStack file-based)

```
src/routes/
  __root.tsx                    (providers: Auth, Data, Theme, Toaster)
  index.tsx                     (redirect: /login or /dashboard)
  login.tsx                     (public)
  _authenticated.tsx            (guard + sidebar/navbar layout)
  _authenticated/dashboard.tsx  (stats cards + charts)
  _authenticated/employees.tsx
  _authenticated/attendance.tsx
  _authenticated/announcements.tsx
```

Auth guard via `beforeLoad` redirecting to `/login`. Login uses hardcoded `admin / admin` (per spec) with clear note it's demo-only.

## Component structure

```
src/components/
  layout/        AppSidebar, AppNavbar, ThemeToggle
  auth/          LoginForm
  employees/     EmployeeTable, EmployeeFormModal, EmployeeFilter
  attendance/    AttendanceTable, AttendanceFilter
  announcements/ AnnouncementList, AnnouncementCard, AnnouncementModal
  shared/        ConfirmationModal, EmptyState, StatCard, PageHeader
```

Reuses existing shadcn/ui primitives (Button, Input, Table, Dialog, Card, Select, etc.).

## State management

- `AuthContext` — login/logout, persist session to localStorage.
- `DataContext` — employees, attendance, announcements with CRUD; seeded with realistic mock data (3 branches, ~8 employees, 30 days attendance, sample announcements). Persisted to localStorage.
- Forms validated with `zod` + `react-hook-form` (already available via shadcn form).
- Toasts via existing `sonner`.

## Modules

**1. Login** — Centered card, branded hero, validation errors, redirects to `/dashboard`.

**2. Dashboard** — 4 stat cards (Total Employees, Present Today, Branches, Avg Target Achievement), branch-wise sales target progress chart (recharts), recent announcements preview.

**3. Employees** — Searchable/filterable table; Add/Edit modals with full field validation; Delete confirmation. Fields: ID, Job Title, Name, Branch, Monthly Target, Email, Contact, Password (masked).

**4. Attendance** — Table with date range + employee + branch filters; status badges (Present/Absent/Late); export-to-CSV button.

**5. Announcements** — Card grid; Add/Edit modal; Delete confirmation.

## Technical notes

- All colors via semantic tokens in `src/styles.css` — no hardcoded color classes.
- Mobile/tablet responsive: sidebar collapses to icon-only via shadcn `Sidebar`.
- ConfirmationModal is a single reusable component used for all destructive/save actions.
- Type-safe entities defined in `src/types/index.ts`.
- Mock seed data in `src/data/seed.ts`.

## Out of scope (can add later)

PDF export, real backend (Lovable Cloud), per-employee detail pages, role-based access beyond single super admin.
