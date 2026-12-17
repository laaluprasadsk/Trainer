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
  # Create the upload buckets (safe to re-run).
  if [ "${STORAGE_PROVIDER:-}" = "supabase" ]; then
    npx prisma db execute --file scripts/provision-supabase-storage.sql --url "$DIRECT_URL"
  fi
  # One-time admin bootstrap: runs only while ADMIN_* variables are set.
  if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
    node scripts/create-admin.mjs
  fi
fi
npm run build
