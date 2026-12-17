#!/usr/bin/env bash
# Vercel build: prefer the Supabase integration's variables, apply migrations, build.
set -euo pipefail
export DATABASE_URL="${POSTGRES_PRISMA_URL:-${DATABASE_URL:-}}"
export DIRECT_URL="${POSTGRES_URL_NON_POOLING:-${DIRECT_URL:-$DATABASE_URL}}"
if [ -z "$DATABASE_URL" ]; then
  echo "No database configured: connect Supabase in Vercel Storage." >&2
  exit 1
fi
npm run lint
npm run typecheck
npm test
npx prisma migrate deploy
npm run build
