# AGENTS.md

# Backend Engineering Standards & Architecture

## 1. Project Overview

Build a production-grade, scalable, maintainable and extensible backend using:

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Cookie Management:** cookie-parser
- **Cross-Origin Requests:** cors
- **Password Hashing:** bcrypt
- **Validation:** Zod
- **Language:** TypeScript (preferred)

The backend must follow modern software engineering principles, modular architecture, separation of concerns, SOLID principles, DRY, dependency inversion and reusable service abstractions.

The implementation must be suitable for production deployment and future expansion.

### Primary requirements

1. Separate authentication systems for Employees and Super Admin.
2. Independent access and refresh tokens for both portals.
3. Secure HTTP-only cookie-based authentication.
4. Refresh token rotation and session management.
5. Role-based and permission-based authorization.
6. Reusable authentication middleware.
7. Secure password management.
8. Scalable MongoDB data models.
9. Centralized error handling.
10. Request validation and sanitization.
11. Secure API configuration.
12. Comprehensive automated testing.

---

# 2. Architectural Principles

Follow these principles throughout the codebase:

### Separation of concerns

Each layer must have a clearly defined responsibility.

- Routes: Define API endpoints.
- Controllers: Handle HTTP requests and responses.
- Services: Implement business logic.
- Repositories: Handle database operations.
- Models: Define MongoDB schemas.
- Middlewares: Handle authentication, error handling, async await error handling, authorization and request processing.
- Validators: Validate request payloads.
- Utilities: Provide reusable helper functions.
- Config: Manage environment and infrastructure configuration.

Controllers must not contain business logic or direct MongoDB queries.

Services must not depend on Express request or response objects.

Repositories must encapsulate Mongoose queries.

### SOLID principles

- Single Responsibility Principle.
- Open/Closed Principle.
- Liskov Substitution Principle.
- Interface Segregation Principle.
- Dependency Inversion Principle.

Prefer composition and dependency injection over tightly coupled implementations.

Avoid unnecessary abstractions. Introduce reusable abstractions when they solve actual duplication or improve maintainability.

---

# 3. Recommended Project Structure

Use a modular, feature-oriented architecture.

```text
backend/
│
├── src/
│   │
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   ├── env.config.ts
│   │   ├── database.config.ts
│   │   ├── cors.config.ts
│   │   ├── cookie.config.ts
│   │   └── jwt.config.ts
│   │
│   ├── common/
│   │   ├── constants/
│   │   ├── enums/
│   │   ├── interfaces/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   │   └── mongoose.connection.ts
│   │   │
│   │   ├── security/
│   │   │   ├── password.service.ts
│   │   │   └── token.service.ts
│   │   │
│   │   └── logging/
│   │       └── logger.ts
│   │
│   ├── modules/
│   │   │
│   │   ├── employee/
│   │   │   ├── employee.model.ts
│   │   │   ├── employee.routes.ts
│   │   │   ├── employee.controller.ts
│   │   │   ├── employee.service.ts
│   │   │   ├── employee.repository.ts
│   │   │   └── employee.validator.ts
│   │   │
│   │   ├── super-admin/
│   │   │   ├── super-admin.model.ts
│   │   │   ├── super-admin.routes.ts
│   │   │   ├── super-admin.controller.ts
│   │   │   ├── super-admin.service.ts
│   │   │   ├── super-admin.repository.ts
│   │   │   └── super-admin.validator.ts
│   │   │
│   │   ├── auth/
│   │   │   ├── employee/
│   │   │   │   ├── employee-auth.routes.ts
│   │   │   │   ├── employee-auth.controller.ts
│   │   │   │   ├── employee-auth.service.ts
│   │   │   │   └── employee-auth.validator.ts
│   │   │   │
│   │   │   ├── super-admin/
│   │   │   │   ├── super-admin-auth.routes.ts
│   │   │   │   ├── super-admin-auth.controller.ts
│   │   │   │   ├── super-admin-auth.service.ts
│   │   │   │   └── super-admin-auth.validator.ts
│   │   │   │
│   │   │   ├── session/
│   │   │   │   ├── session.model.ts
│   │   │   │   ├── session.repository.ts
│   │   │   │   └── session.service.ts
│   │   │   │
│   │   │   └── shared/
│   │   │       ├── auth.types.ts
│   │   │       └── auth.constants.ts
│   │   │
│   │   ├── role/
│   │   ├── permission/
│   │   └── audit-log/
│   │
│   ├── middlewares/
│   │   ├── authenticate-employee.ts
│   │   ├── authenticate-super-admin.ts
│   │   ├── authorize-permission.ts
│   │   ├── validate-request.ts
│   │   ├── error-handler.ts
│   │   ├── not-found.ts
│   │   └── request-id.ts
│   │
│   ├── routes/
│   │   └── index.ts
│   │
│   ├── shared/
│   │   ├── errors/
│   │   │   ├── app-error.ts
│   │   │   └── error-codes.ts
│   │   │
│   │   ├── responses/
│   │   │   └── api-response.ts
│   │   │
│   │   └── validators/
│   │
│
├── scripts/
│   └── create-super-admin.ts
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── AGENTS.md
```

The architecture must support adding new modules without modifying unrelated existing modules.

---

# 4. Authentication Architecture

## 4.1 Separate authentication systems

The application has two independent portals:

1. Employee Portal.
2. Super Admin Portal.

Each portal must have its own authentication configuration and token lifecycle.

Never use the same JWT secret, cookie names, refresh sessions or authentication middleware for both portals.

### Employee authentication

Use:

- Employee-specific JWT signing secret.
- Employee access token.
- Employee refresh token.
- Employee-specific cookies.
- Employee-specific session records.
- Employee authentication middleware.

### Super Admin authentication

Use:

- Super Admin-specific JWT signing secret.
- Super Admin access token.
- Super Admin refresh token.
- Super Admin-specific cookies.
- Super Admin-specific session records.
- Super Admin authentication middleware.

### Token separation

| Property | Employee | Super Admin |
|---|---|---|
| Access secret | EMPLOYEE_ACCESS_TOKEN_SECRET | ADMIN_ACCESS_TOKEN_SECRET |
| Refresh secret | EMPLOYEE_REFRESH_TOKEN_SECRET | ADMIN_REFRESH_TOKEN_SECRET |
| Access cookie | employee_access_token | admin_access_token |
| Refresh cookie | employee_refresh_token | admin_refresh_token |
| Access lifetime | 10 minutes | 5 minutes |
| Refresh lifetime | 7 days | 1–3 days |
| Issuer | employee-auth | admin-auth |
| Audience | employee-portal | admin-portal |
| Session namespace | employee | super-admin |

Token lifetimes are initial security recommendations and should be configurable.

## 4.2 Environment configuration

Never hardcode JWT secrets or token expiration values.

Example `.env.example`:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://localhost:27017/application

# Employee JWT
EMPLOYEE_ACCESS_TOKEN_SECRET=
EMPLOYEE_REFRESH_TOKEN_SECRET=

EMPLOYEE_ACCESS_TOKEN_EXPIRES_IN=10m
EMPLOYEE_REFRESH_TOKEN_EXPIRES_IN=7d

# Super Admin JWT
ADMIN_ACCESS_TOKEN_SECRET=
ADMIN_REFRESH_TOKEN_SECRET=

ADMIN_ACCESS_TOKEN_EXPIRES_IN=5m
ADMIN_REFRESH_TOKEN_EXPIRES_IN=1d

# Cookie configuration
COOKIE_DOMAIN=
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax

# Frontend origins
EMPLOYEE_PORTAL_URL=http://localhost:5173
ADMIN_PORTAL_URL=http://localhost:5174
```

Generate cryptographically random secrets using a secure random generator.

Validate all environment variables at application startup using Zod.

Fail application startup if required secrets are missing, too short, or improperly configured.

Do not use development secrets in production.

---

# 5. JWT Token Design

Use separate signing configurations for access and refresh tokens.

Do not use the same secret for both token types.

### Access token payload

```json
{
  "sub": "employee_id",
  "sid": "session_id",
  "jti": "unique_token_id",
  "typ": "access",
  "iss": "employee-auth",
  "aud": "employee-portal"
}
```

### Super Admin access token payload

```json
{
  "sub": "admin_id",
  "sid": "session_id",
  "jti": "unique_token_id",
  "typ": "access",
  "iss": "admin-auth",
  "aud": "admin-portal"
}
```

Use standard JWT claims such as:

- sub: Subject identifier.
- iss: Token issuer.
- aud: Intended audience.
- exp: Expiration.
- iat: Issued-at timestamp.
- jti: Unique token identifier.

Use an explicit algorithm allowlist, such as HS256, and validate issuer, audience, expiration and token purpose during verification.

Do not trust roles or permissions supplied by the frontend.

Load authorization information from trusted server-side data or use carefully managed token claims with appropriate revocation controls.

Avoid storing sensitive information inside JWT payloads because JWT payloads are encoded, not encrypted.

---

# 6. Access Token and Refresh Token Logic

Implement the following lifecycle for BOTH Employee and Super Admin authentication.

## 6.1 Login flow

1. Receive email and password.
2. Validate request payload.
3. Find the account using the appropriate repository.
4. Verify account status.
5. Verify password hash.
6. Generate a new session ID.
7. Generate an access JWT.
8. Generate a refresh JWT.
9. Persist the refresh session in MongoDB.
10. Store the tokens in their respective HTTP-only cookies.
11. Return user profile and authentication status.
12. Never return raw JWT tokens in JSON responses.

Employee login and Super Admin login must use different services and token configurations.

## 6.2 Refresh token flow

Example endpoints:

```http
POST /api/v1/auth/employee/refresh
POST /api/v1/auth/super-admin/refresh
```

Implementation sequence:

1. Read the appropriate refresh token from the HTTP-only cookie.
2. Verify the JWT signature.
3. Validate issuer, audience, expiration and token type.
4. Find the matching server-side session.
5. Verify that the session is active and belongs to the correct account.
6. Check refresh token identifier against the stored session state.
7. Detect refresh token reuse.
8. Rotate the refresh token.
9. Generate a new access token.
10. Update the session atomically.
11. Set new cookies.
12. Return success.

Refresh token rotation is mandatory.

Every successful refresh must invalidate the previous refresh token.

If an already-rotated refresh token is reused, revoke the associated token family/session and require the user to authenticate again.

## 6.3 Refresh token storage

Never store raw refresh tokens in MongoDB.

Store a cryptographic hash of the refresh token or a securely derived token identifier.

Recommended session model:

```typescript
interface AuthSession {
  userId: Types.ObjectId;
  userType: "employee" | "super-admin";

  sessionId: string;

  refreshTokenHash: string;

  tokenFamily: string;

  isRevoked: boolean;

  expiresAt: Date;
  lastUsedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}
```

Use separate session collections or a properly discriminated shared session collection with strict ownership and namespace validation.

Use MongoDB TTL indexes for expired session cleanup.

TTL deletion is asynchronous; always check expiration and revocation in application logic.

## 6.4 Refresh rotation concurrency

Protect refresh operations against simultaneous requests.

Use an atomic MongoDB update or transaction to ensure only one request can successfully rotate a given refresh token.

Use conditional updates based on the expected previous token hash or token identifier.

Do not implement rotation as an unprotected read-then-save operation.

Consider the frontend's concurrent API refresh behavior. Use a single-flight refresh mechanism so multiple simultaneous 401 responses do not independently rotate the same refresh token.

## 6.5 Logout flow

Endpoints:

```http
POST /api/v1/auth/employee/logout
POST /api/v1/auth/super-admin/logout
```

Steps:

1. Identify the active session.
2. Revoke its refresh session.
3. Clear the corresponding access cookie.
4. Clear the corresponding refresh cookie.
5. Return a success response.

Never allow employee logout to revoke Super Admin sessions or vice versa.

## 6.6 Logout from all devices

Provide:

```http
POST /api/v1/auth/employee/logout-all
POST /api/v1/auth/super-admin/logout-all
```

Revoke all active sessions belonging to the authenticated account.

Access tokens are short-lived, but revoking a refresh session alone does not immediately invalidate an already-issued stateless access JWT.

For immediate access-token revocation, check session status during authentication or maintain a revocation mechanism. Balance this requirement against database lookup costs.

---

# 7. Cookie-Based Authentication

After successful login, send access and refresh tokens as cookies.

Never store authentication tokens in:

- localStorage.
- sessionStorage.
- Browser-accessible JavaScript variables for persistent authentication.
- Frontend-managed persistent storage.

Use HTTP-only cookies.

## 7.1 Cookie configuration

Employee cookies:

```text
employee_access_token
employee_refresh_token
```

Super Admin cookies:

```text
admin_access_token
admin_refresh_token
```

Cookie options:

```typescript
{
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
}
```

Production cookie configuration must use HTTPS.

Use the same cookie attributes when clearing cookies as when setting them.

Set the refresh cookie's path to its refresh endpoint where practical, for example:

```text
/api/v1/auth/employee/refresh
```

and:

```text
/api/v1/auth/super-admin/refresh
```

This reduces unnecessary transmission of refresh credentials.

Configure cookie expiration to match the corresponding token expiration.

## 7.2 Cross-origin configuration

Configure CORS using explicit trusted origins.

```typescript
import cors from "cors";

const allowedOrigins = [
  process.env.EMPLOYEE_PORTAL_URL,
  process.env.ADMIN_PORTAL_URL,
];

export const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error("Origin not allowed by CORS")
    );
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-CSRF-Token",
    "X-Request-ID",
  ],
};
```

Frontend requests must use credentials:

```typescript
fetch(API_URL, {
  method: "POST",
  credentials: "include",
});
```

Or Axios:

```typescript
axios.create({
  baseURL: API_URL,
  withCredentials: true,
});
```

Never use `Access-Control-Allow-Origin: *` together with credentialed requests.

If the portals are cross-site, configure `SameSite=None` and `Secure=true`, and implement CSRF protection.

## 7.3 CSRF protection

HTTP-only cookies protect token confidentiality from JavaScript, but they do not prevent CSRF.

Implement CSRF protection for state-changing authenticated operations.

Use a synchronizer-token or properly implemented double-submit-cookie approach.

Validate the CSRF token on POST, PUT, PATCH and DELETE requests.

Also validate Origin or Referer against trusted portal origins as an additional defense.

Do not treat CORS alone as CSRF protection.

---

# 8. Authentication Middleware

Implement independent authentication middleware.

### Employee middleware

```typescript
authenticateEmployee
```

Responsibilities:

1. Read employee access cookie.
2. Verify JWT using employee access secret.
3. Validate employee issuer and audience.
4. Validate token type.
5. Validate session ID and expiration.
6. Load employee identity.
7. Check account status.
8. Attach authenticated employee context to request.

### Super Admin middleware

```typescript
authenticateSuperAdmin
```

Responsibilities:

1. Read admin access cookie.
2. Verify JWT using admin access secret.
3. Validate admin issuer and audience.
4. Validate token type.
5. Validate session ID and expiration.
6. Load administrator identity.
7. Check account status.
8. Attach administrator context to request.

Never allow an employee token to authenticate against Super Admin endpoints.

Never allow a Super Admin token to authenticate against Employee endpoints.

Never silently fall back from one authentication system to another.

Return appropriate HTTP errors:

- 401: Missing or invalid authentication.
- 403: Authenticated but insufficient permissions.
- 429: Rate limit exceeded.

---

# 9. Role-Based Access Control

Implement RBAC and permission-based authorization.

Employees may have roles such as:

- Employee.
- Manager.
- Department Head.

Super Admin must have a separate administrative identity and permissions model.

Do not allow ordinary employees to assign themselves Super Admin privileges.

Example middleware:

```typescript
authorizePermission("employee:read")
authorizePermission("employee:create")
authorizePermission("employee:update")
authorizePermission("employee:delete")
```

For Super Admin:

```typescript
authorizePermission("admin:manage")
authorizePermission("admin:manage-employees")
authorizePermission("admin:manage-roles")
```

Use centralized role and permission definitions.

Enforce authorization on the backend, never only through frontend route protection.

---

# 10. API Route Organization

Use versioned API endpoints.

## Employee authentication

```http
POST /api/v1/auth/employee/login
POST /api/v1/auth/employee/refresh
POST /api/v1/auth/employee/logout
POST /api/v1/auth/employee/logout-all
GET  /api/v1/auth/employee/me
```

## Super Admin authentication

```http
POST /api/v1/auth/super-admin/login
POST /api/v1/auth/super-admin/refresh
POST /api/v1/auth/super-admin/logout
POST /api/v1/auth/super-admin/logout-all
GET  /api/v1/auth/super-admin/me
```

## Employee management

```http
GET    /api/v1/employees
GET    /api/v1/employees/:id
POST   /api/v1/employees
PATCH  /api/v1/employees/:id
DELETE /api/v1/employees/:id
```

Protect each endpoint using the appropriate authentication and permission middleware.

Do not expose Super Admin management operations through employee authentication.

---

# 11. Password Security

Use Argon2id preferably, or bcrypt with an appropriately configured work factor.

Requirements:

- Never store plaintext passwords.
- Never log passwords.
- Validate password strength.
- Use secure password comparison.
- Implement account lockout or progressive throttling for repeated login failures.
- Avoid revealing whether an email address exists.
- Implement secure password reset flows.
- Revoke active sessions after password reset or credential compromise.
- Require MFA for Super Admin accounts.

Use generic authentication failure messages.

Do not implement reversible password encryption.

---

# 12. MongoDB and Mongoose Standards

Follow these rules:

1. Define strict schemas.
2. Use appropriate indexes.
3. Add timestamps to business entities.
4. Define unique constraints where required.
5. Use schema validation.
6. Avoid unbounded arrays in documents.
7. Use pagination for collection queries.
8. Use projections to exclude sensitive fields.
9. Use lean queries for read-only operations where appropriate.
10. Handle MongoDB duplicate-key errors centrally.
11. Use transactions for multi-document security-sensitive operations when required and supported by the deployment topology.
12. Avoid unnecessary populate operations.
13. Add indexes based on actual query patterns.

Use transactions for refresh rotation and other operations that require multiple documents to remain consistent.

Ensure production MongoDB is deployed as a replica set if transactions are required.

Never expose password hashes, refresh token hashes or internal security metadata through API responses.

---

# 13. Validation and Error Handling

Use Zod for request validation.

Validate:

- Request body.
- Query parameters.
- Route parameters.
- Authentication payloads.
- Configuration variables.

Reject unknown fields where appropriate.

Implement centralized error handling.

Create reusable error classes:

```typescript
AppError
ValidationError
AuthenticationError
AuthorizationError
NotFoundError
ConflictError
RateLimitError
```

Never expose:

- Stack traces in production.
- Database connection strings.
- JWT secrets.
- Internal implementation details.
- Sensitive database errors.

Use consistent response formats.

Example success:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "employee@example.com"
    }
  }
}
```

Example error:

```json
{
  "success": false,
  "message": "Invalid credentials",
  "code": "INVALID_CREDENTIALS"
}
```

Authentication tokens must not appear in the JSON response.

---

# 14. Security Standards

Implement:

- Helmet security headers.
- Strict CORS configuration.
- HTTP-only secure cookies.
- CSRF protection.
- Input validation.
- NoSQL injection prevention.
- Login rate limiting.
- Authentication endpoint rate limiting.
- Secure password hashing.
- JWT issuer and audience validation.
- JWT algorithm restrictions.
- Refresh token rotation.
- Session revocation.
- Audit logging.
- Secure environment management.
- HTTPS in production.
- Request size limits.
- Dependency vulnerability checks.

Never trust:

- User-supplied role values.
- User-supplied account IDs for authorization.
- Unverified JWT claims.
- Forwarded IP headers from untrusted proxies.
- Frontend-only authentication state.

Use least-privilege MongoDB credentials.

Do not commit `.env` files or production credentials.

---

# 15. Logging and Audit Trail

Use structured logging.

Log:

- Request ID.
- HTTP method.
- Route.
- Status code.
- Execution duration.
- Authentication success/failure events.
- Session creation.
- Session revocation.
- Refresh token reuse detection.
- Password reset.
- Super Admin security operations.

Never log:

- Passwords.
- Raw JWT tokens.
- Cookie values.
- Refresh tokens.
- Authorization headers.
- Sensitive personal data.

Maintain immutable or appropriately protected audit records for important Super Admin operations.

---

# 16. Testing Requirements

Use:

- Vitest or Jest.
- Supertest.
- MongoDB Memory Server for suitable isolated tests.
- Integration tests against a real MongoDB replica set for transaction-sensitive behavior.

### Authentication tests

- Employee login success.
- Employee login failure.
- Super Admin login success.
- Super Admin login failure.
- Employee token rejected by Super Admin endpoints.
- Super Admin token rejected by Employee endpoints.
- Expired access token.
- Expired refresh token.
- Missing authentication cookie.
- Refresh token rotation.
- Old refresh token reuse.
- Concurrent refresh requests.
- Logout.
- Logout all devices.
- Revoked session.
- Disabled account.
- Password reset session revocation.

### Cookie tests

- Access token cookie is HTTP-only.
- Refresh token cookie is HTTP-only.
- Secure attribute