# AGENTS.md — ERP Application Development Guidelines

## 1. Project Overview

Build a secure, scalable, maintainable, and production-ready ERP application with two independent portals:

1. **Super Admin Portal**
2. **Employee Portal**

The application must follow a feature-based architecture, reusable component design, strict TypeScript conventions, and separation of concerns.

The AI coding agent must follow these guidelines throughout the development process. Do not introduce architectural changes, dependencies, or implementation patterns without a valid reason.

---

## 2. Core Technology Stack

### Frontend
- React.js
- Vite
- TypeScript
- Tailwind CSS v4
- React Router DOM for routing
- React Hook Form for form management
- Zod for schema validation
- Redux Toolkit for global state management
- Axios for REST API communication
- Lucide React for icons
- Implement the pagination and data fetching for react tanstack query

### Development Standards
- Use functional components and React Hooks.
- Enable strict TypeScript configuration.
- Avoid unnecessary dependencies.
- Prefer reusable and composable components.
- Follow modern React development practices.
- Use semantic HTML and accessible UI patterns.

---

## 3. Application Portals and Functional Requirements

### 3.1 Super Admin Portal

The Super Admin portal is exclusively accessible to authorized administrators.

#### Authentication
- Super Admin login using email and password.
- Validate login credentials.
- Maintain authenticated session securely.
- Redirect authenticated administrators to the Super Admin dashboard.
- Prevent employees from accessing Super Admin routes.
- Provide logout functionality.

#### Employee Management

The Super Admin must be able to:

- Create new employee records using an email address.
- View all registered and invited employees with pagination.
- View employee registration status.
- Search and filter employees.
- View individual employee details.
- Edit or delete created employees

#### Employee Registration Invitation Workflow

1. Super Admin enters an employee's email address.
2. The backend validates the email and checks for existing records.
3. The system creates an employee invitation or pending employee record.
4. The employee email becomes eligible for initial registration.
5. The employee opens the registration page.
6. The employee enters:
   - Email address
   - Password
   - Confirm password
7. The frontend validates the registration form using React Hook Form and Zod.
8. The backend verifies that the email was authorized by the Super Admin.
9. The backend securely creates or activates the employee account.
10. The employee can subsequently log in using the registered email and password.

**Important security requirements:**
- Employees must not be able to register using arbitrary email addresses.
- The backend must verify the administrator-created invitation.
- Prevent duplicate employee registration.
- Never trust frontend validation alone.
- Passwords must be securely hashed by the backend.
- Prevent unauthorized employee account activation.

### 3.2 Employee Portal

Employees must have a separate portal with independent route protection.

#### Authentication
- Employee registration using an administrator-authorized email.
- Employee login using registered email and password.
- Password and confirm-password validation during registration.
- Secure authenticated session management.
- Logout functionality.
- Redirect authenticated employees to their dashboard.
- Prevent employees from accessing Super Admin routes.

#### Employee Dashboard
- Display employee-specific information.

---

## 4. Authentication and Authorization Architecture

Authentication and authorization must be implemented centrally and consistently.

### Route Protection

Create two independent protected route components:

1. `SuperAdminProtectedRoute`
2. `EmployeeProtectedRoute`

Responsibilities:

- Verify authentication status.
- Verify the authenticated user's role.
- Prevent unauthorized access.
- Redirect unauthenticated users to the appropriate login page.
- Prevent employees from accessing Super Admin routes.
- Prevent Super Admin users from accessing employee-only routes where role separation is required.
- Display loading states while authentication status is being restored.

### Authentication State

Use Redux Toolkit for managing global authentication state.

The authentication state should contain:

- Authenticated user information.
- User role.
- Authentication status.
- Loading status.
- Authentication initialization status.

Do not store passwords, access tokens, or other sensitive credentials in Redux persisted storage.

### Session Management

- Prefer secure, HttpOnly, Secure, SameSite cookies when supported by the backend architecture.
- Do not store sensitive authentication credentials in localStorage.
- Configure Axios to send credentials when cookie-based authentication is used.
- Implement centralized handling for unauthorized API responses.
- Handle expired sessions and logout consistently.
- Do not rely on frontend route protection as the only authorization mechanism.

**Important:** The backend must enforce role-based authorization for every protected endpoint.

---

## 5. Project Architecture

Follow a feature-based architecture.

Each feature must encapsulate its components, pages, hooks, services, schemas, types, and feature-specific logic.

### Recommended Folder Structure

```text
src/
│
├── app/
│   ├── App.tsx
│   ├── router/
│   │   ├── index.tsx
│   │   ├── routes.ts
│   │   └── route-paths.ts
│   │
│   ├── providers/
│   │   └── AppProviders.tsx
│   │
│   └── store/
│       ├── index.ts
│       ├── root-reducer.ts
│       └── hooks.ts
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── components/
│   ├── ui/
│   ├── common/
│   ├── feedback/
│   └── layouts/
│
├── features/
│   │
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── schemas/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── store/
│   │   └── index.ts
│   │
│   ├── super-admin/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── constants/
│   │   └── index.ts
│   │
│   └── employees/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       ├── schemas/
│       ├── types/
│       ├── constants/
│       └── index.ts
│
├── hooks/
│   └── shared/
│
├── lib/
│   ├── axios/
│   │   └── axios-instance.ts
│   └── utils/
│
├── services/
│   └── api/
│
├── types/
│   ├── api/
│   ├── auth/
│   └── common/
│
├── constants/
│   ├── app.constants.ts
│   ├── api.constants.ts
│   └── route.constants.ts
│
├── utils/
│
├── styles/
│   └── index.css
│
└── main.tsx
```

Adjust the structure only when necessary. Do not create empty folders or unnecessary abstractions.

---

## 6. Page and Component Separation Rules

**CRITICAL: Pages must not contain business logic, complex JSX, or API integration logic.**

Pages should only compose and return the main feature-level component.

Example:

```tsx
// features/super-admin/pages/DashboardPage.tsx

import { DashboardView } from "../components/DashboardView";

export function DashboardPage() {
  return <DashboardView />;
}
```

The actual UI, hooks, state handling, and feature logic belong in their respective feature components and hooks.

### Component Responsibilities

- `pages/`: Route-level entry points. Only import and return feature-level components.
- `components/`: Feature-specific UI components.
- `hooks/`: Reusable feature-specific React Hooks.
- `services/`: API communication and backend integration.
- `schemas/`: Zod validation schemas.
- `types/`: Feature-specific TypeScript types.
- `utils/`: Feature-specific helper functions.
- `constants/`: Feature-specific constant values.
- `store/`: Feature-specific Redux slices when needed.

### Shared Components

Place reusable application-wide components inside `src/components/`.

Examples:

- Button
- Input
- PasswordInput
- Select
- Modal
- Dialog
- DataTable
- Pagination
- Dropdown
- Sidebar
- Header
- LoadingSpinner
- ErrorMessage
- EmptyState
- ProtectedRoute-related shared UI

Do not duplicate components across features when a genuinely reusable shared component is appropriate.

Avoid creating shared abstractions for components that are only used once without a clear reuse requirement.

---

## 7. Routing Architecture

Use React Router DOM.

Maintain centralized route definitions.

Separate route groups for:

- Public routes
- Super Admin routes
- Employee routes

Example:

```text
/
├── /super-admin
│   ├── /login
│   └── /dashboard
│       └── /employees
│
└── /employee
    ├── /login
    ├── /register
    └── /dashboard
```

Registration must be accessible only to employees with an administrator-authorized email.

### Routing Rules

- Do not hardcode route strings throughout components.
- Use centralized route constants.
- Use separate protected route components for each portal.
- Implement appropriate fallback routes.
- Implement a not-found page.
- Preserve intended redirect destinations when appropriate.
- Do not expose protected pages before authentication initialization is complete.

---

## 8. Form Management and Validation

Use React Hook Form with Zod.

All forms must have centralized validation schemas.

### Rules

- Define Zod schemas separately from UI components.
- Use `zodResolver` to connect Zod with React Hook Form.
- Avoid duplicating validation logic.
- Provide field-level validation messages.
- Display API validation errors appropriately.
- Disable submission while requests are processing.
- Prevent duplicate form submissions.
- Normalize and trim email inputs.
- Ensure password and confirm-password fields match.

Example:

```tsx
import { z } from "zod";

export const employeeRegistrationSchema = z
  .object({
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(8, "Minimum 8 characters"),
    confirmPassword: z.string(),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );
```

Frontend validation is for user experience. All security-sensitive validation must also happen on the backend.

---

## 9. State Management

Use Redux Toolkit for application-wide state.

### Global State Responsibilities

Use Redux for:

- Authentication state.
- Authenticated user information.
- User role.
- Shared application state.
- Cross-feature state that genuinely needs global access.

### Local State Responsibilities

Use React component state for:

- Modal visibility.
- Dropdown visibility.
- Temporary form interactions.
- Local UI toggles.
- Component-specific state.

### Rules

- Avoid unnecessary global state.
- Use typed Redux hooks.
- Use Redux selectors for reading state.
- Keep reducers predictable.
- Avoid storing API responses globally unless multiple components need them.
- Consider RTK Query only if explicitly approved as an alternative API-state strategy.

---

## 10. API Integration

Use Axios for REST API communication.

Create a centralized Axios instance.

Example responsibilities:

- Base URL configuration.
- Request interceptors.
- Response interceptors.
- Cookie credentials configuration.
- Common error handling.
- Authentication-related error handling.
- Request timeout configuration.

### API Architecture

Keep API functions inside their respective feature services.

Example:

```text
features/
└── employees/
    └── services/
        └── employee.service.ts
```

Do not write Axios requests directly inside pages or UI components.

### API Rules

- Use environment variables for API URLs.
- Never hardcode backend URLs.
- Define request and response types.
- Handle loading, success and error states.
- Handle network failures.
- Handle unauthorized responses consistently.
- Avoid duplicate API calls.
- Do not expose sensitive backend errors to end users.

---

## 11. Tailwind CSS v4 and UI Standards

Use Tailwind CSS v4.

### Styling Rules

- Use utility classes for styling.
- Maintain consistent spacing, colors and typography.
- Build reusable UI components.
- Avoid unnecessary inline styles.
- Use responsive design principles.
- Ensure keyboard accessibility.
- Provide visible focus states.
- Use semantic HTML.
- Use Light Theme
- Support loading, empty, success and error states.

### Design Principles

The ERP application should have:

- Clean and professional dashboard interfaces.
- Consistent sidebar navigation.
- Responsive layouts.
- Reusable forms and tables.
- Consistent typography.
- Clear visual hierarchy.
- Accessible colors and controls.

Avoid excessive animations and unnecessary visual complexity.

---

## 12. TypeScript Standards

- Enable strict mode.
- Avoid `any`.
- Prefer explicit interfaces and types.
- Use type inference where appropriate.
- Define API request and response types.
- Re