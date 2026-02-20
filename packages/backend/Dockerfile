# ─── Base stage ──────────────────────────────────────
FROM node:20-alpine AS base
RUN npm install -g pnpm@9
WORKDIR /app

# ─── Dependencies ────────────────────────────────────
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/backend/package.json ./packages/backend/
RUN pnpm install --frozen-lockfile --filter @cipher-kings/backend... --filter @cipher-kings/shared

# ─── Build ───────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=deps /app/packages/backend/node_modules ./packages/backend/node_modules
COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend
RUN pnpm --filter @cipher-kings/shared build
RUN pnpm --filter @cipher-kings/backend build

# ─── Runner ──────────────────────────────────────────
FROM node:20-alpine AS runner
RUN npm install -g pnpm@9
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/packages/backend/dist ./dist
COPY --from=builder /app/packages/backend/prisma ./prisma
COPY --from=builder /app/packages/shared/dist ./node_modules/@cipher-kings/shared/dist
COPY --from=deps /app/packages/backend/node_modules ./node_modules

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 expressjs
USER expressjs

EXPOSE 3001
CMD ["node", "dist/server.js"]
