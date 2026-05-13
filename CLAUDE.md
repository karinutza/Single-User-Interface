# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (run from `backend/`)

```bash
npm run dev      # Start dev server with hot reload
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled output
npm test         # Run Jest unit tests (no DB required)
```

### Frontend (run from `frontend/`)

```bash
npm run dev      # Start Vite dev server
npm run build    # Type-check + build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

### Database

```bash
docker compose up -d   # Start MSSQL on port 1433 (uses root .env for SA password)
docker compose down    # Stop container (data persists in mssql_data volume)
```

## Architecture

Monorepo with separate `backend/` and `frontend/` directories. No shared packages.

### Backend (Express 5 + TypeScript + MSSQL)

Request flow: `routes → controller → service → repository → MSSQL`

- **`config/env.ts`** — validates and exports all env vars at startup; import from here instead of `process.env`
- **`config/db.ts`** — singleton MSSQL `ConnectionPool`; call `getPool()` in every repository
- **`utils/ApiError.ts`** — `throw new ApiError(statusCode, message)` for expected HTTP errors
- **`utils/asyncHandler.ts`** — wraps async controllers so errors propagate to `errorHandler`
- **`middlewares/errorHandler.ts`** — converts `ApiError` to JSON; logs and 500s unknown errors
- **`middlewares/requireAuth.ts`** — verifies Bearer JWT, attaches `req.user = { id, role }` to request
- **`middlewares/requireAdmin.ts`** — rejects non-admin with 403; always use after `requireAuth`

Each module under `modules/` follows the same four-file pattern:
| File | Responsibility |
|------|---------------|
| `.routes.ts` | Express Router, applies auth middleware, delegates to controller |
| `.controller.ts` | Parses request, calls service, sends response (via `asyncHandler`) |
| `.service.ts` | Business logic |
| `.repository.ts` | SQL queries via `getPool()` |

### Frontend (React 19 + React Router v7 + TypeScript)

- **`lib/apiClient.ts`** — single `fetch` wrapper; reads Bearer token from `localStorage`, prefixes all paths with `${VITE_API_URL}/api`; all feature API files must use this
- **`features/*/api.ts`** — feature-scoped API functions; call `apiClient` directly
- **`features/*/types.ts`** — TypeScript interfaces matching the backend domain model
- **`features/auth/hooks.ts`** — `useAuth()` provides `{ user, isAuthenticated }`; consumed by `ProtectedRoute`
- **`components/ProtectedRoute.tsx`** — redirects to `/login` if `isAuthenticated` is false

No state management library — auth state lives in `useAuth()`.

## Domain Model

| Entity               | Key fields                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `AppUser`            | Id, Email, PasswordHash, FirstName, LastName, UserRole (`'admin' \| 'user'`), IsActive, EmailVerified, LastLoginAt |
| `RefreshToken`       | Id, UserId, TokenHash (SHA-256), ExpiresAt, RevokedAt                                                              |
| `PasswordResetToken` | Id, UserId, TokenHash (SHA-256), ExpiresAt, UsedAt                                                                 |
| `Department`         | id, name                                                                                                           |
| `SubDepartment`      | id, name, departmentId                                                                                             |
| `Category`           | id, name, departmentId                                                                                             |
| `Entry`              | id, name, link, departmentId, categoryId; optional logo, description, subDepartmentId                              |

## Auth Flow

Login is email-based. Users are managed by admins only (no self-registration).

| Endpoint                         | Auth   | Description                                             |
| -------------------------------- | ------ | ------------------------------------------------------- |
| `POST /api/auth/login`           | Public | `{ email, password }` → `{ accessToken, refreshToken }` |
| `POST /api/auth/refresh`         | Public | `{ refreshToken }` → `{ accessToken }`                  |
| `POST /api/auth/logout`          | Public | `{ refreshToken }` — revokes token, idempotent          |
| `POST /api/auth/forgot-password` | Admin  | `{ email }` → `{ resetToken }` (1h expiry)              |
| `POST /api/auth/reset-password`  | Admin  | `{ token, newPassword }` → 204                          |

- Access tokens are short-lived JWTs (`JWT_EXPIRES_IN`, default 8h)
- Refresh tokens are random bytes stored as SHA-256 hashes in `RefreshTokens`
- Password reset tokens are stored as SHA-256 hashes in `PasswordResetTokens`
- `hashToken()` in `auth.repository.ts` is the single hashing utility — use it for all token storage

## Users CRUD

| Endpoint                | Auth         | Description                                                 |
| ----------------------- | ------------ | ----------------------------------------------------------- |
| `GET /api/users`        | requireAuth  | List all users                                              |
| `GET /api/users/:id`    | requireAuth  | Get user by id                                              |
| `POST /api/users`       | requireAdmin | Create user → 201                                           |
| `PUT /api/users/:id`    | requireAdmin | Partial update (email, firstName, lastName, role, isActive) |
| `DELETE /api/users/:id` | requireAdmin | Deactivate user (sets `IsActive=0`) → 204                   |

DELETE is a soft-delete. Deactivated users cannot log in but their data is preserved.

## Testing

Jest + ts-jest. Tests live in `backend/src/__tests__/` mirroring the source tree. All tests mock the repository layer — no database connection required.

```
src/__tests__/
  middlewares/
    requireAuth.test.ts
    requireAdmin.test.ts
  modules/
    auth/auth.service.test.ts
    users/users.service.test.ts
```

Run with `npm test` from `backend/`. Currently 31 tests, all passing.

## Environment Variables

**`backend/.env`** (never committed):

```
PORT=3000
DB_SERVER=localhost              # hostname of MSSQL server; localhost for Docker dev
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=...
DB_NAME=single_user_interface_db
JWT_SECRET=...
JWT_EXPIRES_IN=8h                # access token lifetime
REFRESH_TOKEN_EXPIRES_IN=7d      # refresh token lifetime (supports: Nd, Nh, Nm, Ns)
```

**Root `.env`** (Docker Compose only):

```
MSSQL_SA_PASSWORD=...
```

Frontend: create `frontend/.env` with `VITE_API_URL=http://localhost:3000` for local dev.

## DB Connection Note

The MSSQL connection is fully env-var driven. Switching from Docker (dev) to a standalone MSSQL server (prod) requires only updating `backend/.env` — no code changes.

## TODO

### Before production

- [ ] **Input validation** — no request body validation exists yet. Add `zod` (or `express-validator`) schemas in controllers for all auth and user endpoints. Missing/malformed fields currently reach the service layer unchecked.
- [ ] **Email delivery for password reset** — `POST /api/auth/forgot-password` currently returns the raw reset token in the response body. In production the token must be emailed and never returned over the wire.
- [ ] **Rate limiting on login** — `POST /api/auth/login` has no brute-force protection. Add `express-rate-limit` (or similar) scoped to auth routes.

### Nice to have

- [ ] **Refresh token rotation** — on every `POST /api/auth/refresh`, issue a new refresh token and revoke the old one. This limits the window if a refresh token is stolen.
- [ ] **Email verification** — `EmailVerified` column exists in `AppUsers` but is never set. Wire up a verification flow if needed.
- [ ] **Implement remaining modules** — `categories` and `entries` route files are empty placeholders. Controllers/services/repositories need to be built out.
- [ ] **Frontend auth wiring** — `features/auth/api.ts` and `features/auth/hooks.ts` are stubs returning mock data. Wire them to the real backend endpoints.
