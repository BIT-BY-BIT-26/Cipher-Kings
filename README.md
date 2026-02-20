# Cipher Kings

Production-ready monorepo powered by **pnpm + Turborepo**.

## Stack

| Layer    | Technology                                                   |
| -------- | ------------------------------------------------------------ |
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend  | Node.js, Express, TypeScript                                 |
| Database | PostgreSQL + Prisma ORM                                      |
| Auth     | JWT (access + refresh) — OAuth-ready                         |
| Queue    | BullMQ + Redis                                               |
| Tooling  | pnpm workspaces, Turborepo, ESLint, Prettier                 |
| Infra    | Docker, docker-compose                                       |

---

## Repository Structure

```
cipher-kings/
├── packages/
│   ├── frontend/          # Next.js web app
│   │   └── src/
│   │       ├── app/           # App Router pages & layouts
│   │       │   ├── (auth)/    # Login / Register route group
│   │       │   └── (dashboard)/
│   │       ├── components/    # Reusable UI (shadcn/ui base)
│   │       ├── features/      # Feature-based modules (auth, ...)
│   │       ├── hooks/         # Custom React hooks
│   │       ├── lib/           # utils, api-client
│   │       ├── providers/     # ThemeProvider, etc.
│   │       └── config/        # Site-level constants
│   │
│   ├── backend/           # Express REST API
│   │   ├── prisma/        # Schema & migrations
│   │   └── src/
│   │       ├── config/        # Zod-validated env
│   │       ├── database/      # Prisma client + seed
│   │       ├── infrastructure/# Logger (Winston)
│   │       ├── middleware/    # Auth, error handler, rate limiter
│   │       └── modules/       # Feature modules (auth, users, health)
│   │
│   ├── worker/            # Background job processor (BullMQ)
│   │   └── src/
│   │       ├── config/        # Env config
│   │       ├── infrastructure/# Logger, queue registry
│   │       └── queues/        # email, cleanup workers
│   │
│   └── shared/            # Compiled TypeScript package
│       └── src/
│           ├── types/         # api, auth, user, common
│           ├── utils/         # api, string, object, array, date, number
│           └── constants/     # http, auth, pagination, queues, events, regex
│
├── docker-compose.yml     # Full production stack
├── docker-compose.dev.yml # Dev infra only (postgres + redis)
├── turbo.json             # Turborepo pipeline
├── pnpm-workspace.yaml
└── tsconfig.base.json     # Root TypeScript base
```

---

## Prerequisites

- **Node.js** ≥ 20
- **pnpm** ≥ 9 — `npm install -g pnpm@9`
- **Docker + Docker Compose** (for local infra)

---

## Quick Start

### 1. Clone & install

```bash
git clone <repo-url> cipher-kings
cd cipher-kings
pnpm install
```

### 2. Configure environment

```bash
# Copy root env (edit as needed)
cp .env.example .env

# Copy per-package envs
cp packages/backend/.env.example packages/backend/.env
cp packages/frontend/.env.example packages/frontend/.env
cp packages/worker/.env.example packages/worker/.env
```

### 3. Start local infrastructure (Postgres + Redis)

```bash
docker compose -f docker-compose.dev.yml up -d
```

### 4. Set up the database

```bash
pnpm db:generate   # Generate Prisma client
pnpm db:push       # Push schema to DB (dev)
pnpm db:migrate    # Or run migrations
pnpm --filter backend db:seed  # Seed demo data
```

### 5. Run all packages in dev mode

```bash
pnpm dev
```

| Service  | URL                                 |
| -------- | ----------------------------------- |
| Frontend | http://localhost:3000               |
| Backend  | http://localhost:3001/api/v1        |
| Health   | http://localhost:3001/api/v1/health |

---

## Available Scripts

### Root (runs across all packages via Turborepo)

| Script             | Description                          |
| ------------------ | ------------------------------------ |
| `pnpm dev`         | Start all packages in watch mode     |
| `pnpm build`       | Build all packages (respects deps)   |
| `pnpm lint`        | Lint all packages                    |
| `pnpm lint:fix`    | Auto-fix lint errors                 |
| `pnpm format`      | Prettier format all files            |
| `pnpm type-check`  | TypeScript check across all packages |
| `pnpm clean`       | Remove all build artifacts           |
| `pnpm db:generate` | Prisma generate                      |
| `pnpm db:migrate`  | Prisma migrate dev                   |
| `pnpm db:push`     | Prisma db push                       |
| `pnpm db:studio`   | Open Prisma Studio                   |

### Per-package filter

```bash
pnpm --filter frontend dev
pnpm --filter backend dev
pnpm --filter worker dev
pnpm --filter shared build
```

---

## Docker

### Dev (infra only)

```bash
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml down
```

### Production (full stack)

```bash
docker compose up --build -d
docker compose down
```

---

## Architecture

### Request Lifecycle

```
Browser → Next.js (frontend :3000)
            ↓ fetch
        Express API (backend :3001)
            ↓ Prisma
         PostgreSQL
            ↓ BullMQ
          Redis → Worker process
```

### Auth Flow

1. `POST /api/v1/auth/register` — creates user, returns `{ accessToken, refreshToken }`
2. `POST /api/v1/auth/login` — validates password, returns tokens
3. Subsequent requests: `Authorization: Bearer <accessToken>` header
4. `POST /api/v1/auth/refresh` — swap refresh token for new token pair
5. `POST /api/v1/auth/logout` — revokes refresh token in DB

### Turborepo Pipeline

```
shared (build) ──→ backend (build, dev, lint)
               └─→ frontend (build, dev, lint)
               └─→ worker (build, dev, lint)
```

Turborepo caches outputs so subsequent builds only rebuild what changed.

---

## Seeded Users (dev)

| Email                 | Password  | Role  |
| --------------------- | --------- | ----- |
| admin@cipherkings.dev | Admin123! | ADMIN |
| user@cipherkings.dev  | User1234! | USER  |

---

## Environment Variables Reference

See `.env.example` at the root and inside each package for all required variables.

---

## Adding a New Feature

1. Create `packages/backend/src/modules/<feature>/` with `service`, `controller`, `router`
2. Register router in `packages/backend/src/app.ts`
3. Add shared types to `packages/shared/src/types/`
4. Build the UI in `packages/frontend/src/features/<feature>/`
5. Run `pnpm build` — Turborepo handles build order automatically

---

## License

MIT
