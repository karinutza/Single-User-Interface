# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (run from `backend/`)
```bash
npm run dev      # Start dev server with hot reload
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled output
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

| Entity | Key fields |
|--------|-----------|
| `User` | id, username, role (`'admin' \| 'user'`) |
| `Department` | id, name |
| `SubDepartment` | id, name, departmentId |
| `Category` | id, name, departmentId |
| `Entry` | id, name, link, departmentId, categoryId; optional logo, description, subDepartmentId |

## Environment Variables

**`backend/.env`** (never committed):
```
PORT=3000
DB_SERVER=localhost        # hostname of MSSQL server; localhost for Docker dev
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=...
DB_NAME=single_user_interface_db
JWT_SECRET=...
JWT_EXPIRES_IN=8h
```

**Root `.env`** (Docker Compose only):
```
MSSQL_SA_PASSWORD=...
```

Frontend: create `frontend/.env` with `VITE_API_URL=http://localhost:3000` for local dev.

## DB Connection Note

The MSSQL connection is fully env-var driven. Switching from Docker (dev) to a standalone MSSQL server (prod) requires only updating `backend/.env` — no code changes.
