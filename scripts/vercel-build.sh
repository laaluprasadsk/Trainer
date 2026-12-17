#!/usr/bin/env bash
# Vercel build: prefer the Supabase integration's variables, apply migrations, build.
set -euo pipefail
export DATABASE_URL="${POSTGRES_PRISMA_URL:-${DATABASE_URL:-}}"
export DIRECT_URL="${POSTGRES_URL_NON_POOLING:-${DIRECT_URL:-$DATABASE_URL}}"
npm run lint
npm run typecheck
npm test
# Apply migrations only where the Supabase integration is connected.
if [ -n "${POSTGRES_URL_NON_POOLING:-}" ]; then
  npx prisma migrate deploy
fi
npm run build
