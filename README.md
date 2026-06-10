# Single User Interface

A full-stack internal portal where admins manage a catalog of links/tools ("entries"), organized by department and category, and users browse, favorite, and open them. Includes email-based auth, role-based access, usage analytics, and audit logging.

## Tech Stack

| Layer    | Stack                                                        |
| -------- | ----------------------------------------------------------- |
| Backend  | Node.js, Express 5, TypeScript, MSSQL (`mssql`), zod, JWT    |
| Frontend | React 19, TanStack Router, Vite, TypeScript                 |
| Database | Microsoft SQL Server 2022 (Docker Compose is one option for local dev, but any MSSQL instance works) |

Monorepo layout — `backend/` and `frontend/` are independent npm projects with no shared packages.

## Prerequisites

- **Node.js** 20+ and npm
- **A Microsoft SQL Server instance.** Docker + Docker Compose is the easiest way to get one locally (see below), but it is **not required** — any reachable MSSQL Server works (a locally installed SQL Server, SQL Server Express, an existing dev/prod server, or a managed instance). The connection is fully env-var driven, so you only need to point `backend/.env` at it.

## Quick Start

From a fresh clone, you'll set up three things: the database, the backend, and the frontend.

### 1. Database (MSSQL)

You need a running MSSQL Server. Use Docker (option A) or any existing/standalone MSSQL instance (option B) — the rest of the setup is identical either way.

#### Option A — Docker Compose (easiest local setup)

Create a root `.env` with the SA password:

```bash
# .env (repo root)
MSSQL_SA_PASSWORD=Your_Strong_Password123
```

Start the container:

```bash
docker compose up -d   # MSSQL on localhost:1433, data persists in the mssql_data volume
```

#### Option B — Use your own MSSQL server (no Docker)

Skip the root `.env` and `docker compose` entirely. Make sure you have an MSSQL Server reachable from your machine — for example:

- SQL Server / SQL Server Express installed locally (Windows or Linux)
- An existing shared dev or production SQL Server
- A managed instance (e.g. Azure SQL)

You just need a host, port, and a login that can create a database. Set those in `backend/.env` in the next step (`DB_SERVER`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`). The schema is created by `npm run init:db` below — no manual SQL needed. Switching between Docker and a standalone server is purely a `backend/.env` change; no code changes are required.

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` (the required vars are `DB_SERVER`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`):

```bash
PORT=3000
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa                            # any login that can create the database
DB_PASSWORD=Your_Strong_Password123   # for Docker (option A) this must match MSSQL_SA_PASSWORD
DB_NAME=single_user_interface_db
JWT_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=8h
REFRESH_TOKEN_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
# SMTP is optional for local dev — leave blank to disable password-reset emails
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=noreply@localhost
```

Initialize the schema and seed the first admin:

```bash
npm run init:db                     # create tables + seed data from ../db-init.sql
npx ts-node scripts/seed-admin.ts   # create the first admin user
```

This creates an admin login:

- **Email:** `admin@example.com`
- **Password:** `ChangeMe123!`

> ⚠️ Change this password immediately after first login.

Run the backend:

```bash
npm run dev   # http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```bash
VITE_API_URL=http://localhost:3000
```

Run it:

```bash
npm run dev   # http://localhost:5173
```

Open http://localhost:5173 and log in with the seeded admin.

## Common Commands

**Backend** (`cd backend`):

```bash
npm run dev      # dev server with hot reload (ts-node-dev)
npm run build    # compile TypeScript to dist/
npm start        # run compiled output
npm test         # Jest unit tests (no DB needed — repository layer is mocked)
npm run init:db  # (re)create schema from ../db-init.sql
```

**Frontend** (`cd frontend`):

```bash
npm run dev      # Vite dev server
npm run build    # type-check + production build
npm run lint     # ESLint
npm run preview  # preview the production build
```

**Database** (repo root):

```bash
docker compose up -d   # start MSSQL
docker compose down    # stop (data persists in the mssql_data volume)
```

## Environment Variables

| File             | Vars                                                                                                                                  | Notes                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `backend/.env`   | `DB_SERVER`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` (required); `PORT`, `DB_PORT`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN`, `FRONTEND_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (optional) | `config/env.ts` is the source of truth |
| Root `.env`      | `MSSQL_SA_PASSWORD`                                                                                                                    | Docker Compose only                    |
| `frontend/.env`  | `VITE_API_URL`                                                                                                                         | Backend base URL                       |

> ⚠️ The checked-in `.env.example` files are out of date — `frontend/.env.example` is missing and `backend/.env.example` omits `REFRESH_TOKEN_EXPIRES_IN`, `FRONTEND_URL`, and `SMTP_*`. Use the tables above (and `backend/src/config/env.ts`) rather than copying the examples.

## Project Structure

```
.
├── backend/            # Express 5 + TypeScript API
│   ├── src/
│   │   ├── config/     # env validation, MSSQL connection pool
│   │   ├── middlewares/# auth, admin, optionalAuth, error handler
│   │   ├── modules/    # auth, users, departments, categories, entries,
│   │   │               #   favorites, entryUsageLogs, auditLogs
│   │   │               #   (each: .routes/.controller/.service/.repository/.schemas)
│   │   ├── utils/      # ApiError, asyncHandler, validate, mailer, schemas
│   │   └── __tests__/  # Jest tests (mock the repository layer)
│   └── scripts/        # init-db.ts, seed-admin.ts
├── frontend/           # React 19 + TanStack Router + Vite
│   └── src/
│       ├── routes/     # file-based routes (_authenticated/ guards protected pages)
│       ├── features/   # api.ts + types.ts per domain feature
│       ├── lib/        # apiClient, cookie utils
│       ├── components/ # shared UI
│       └── pages/      # page components
├── db-init.sql         # schema + seed data (source of truth for the DB)
└── docker-compose.yml  # local MSSQL
```

## Authentication

Login is email-based; there is no self-registration — admins create users. The API issues a short-lived JWT access token plus a refresh token (stored hashed in the DB). The frontend keeps both in cookies. Admin-only endpoints require the `admin` role. See [CLAUDE.md](./CLAUDE.md) for the full endpoint reference.

## Further Reading

[**CLAUDE.md**](./CLAUDE.md) is the detailed architecture and API reference: request flow, module conventions, the full domain model, every endpoint, the auth flow, and the production TODO list.
