#!/bin/sh
set -e

echo "[entrypoint] Ensuring data directories exist..."
mkdir -p /app/data /app/uploads

echo "[entrypoint] Running database migrations..."
npx prisma migrate deploy --schema=./prisma/schema.prisma

echo "[entrypoint] Seeding database..."
npx prisma db seed

CHROMA="${CHROMA_URL:-http://chromadb:8000}"
echo "[entrypoint] Waiting for ChromaDB at ${CHROMA}..."
MAX_RETRIES=30
RETRY=0
until node -e "fetch('${CHROMA}/api/v2/heartbeat').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"; do
  RETRY=$((RETRY + 1))
  if [ "$RETRY" -ge "$MAX_RETRIES" ]; then
    echo "[entrypoint] ERROR: ChromaDB not reachable after ${MAX_RETRIES} attempts"
    exit 1
  fi
  echo "[entrypoint] ChromaDB not ready, retrying in 2s... (${RETRY}/${MAX_RETRIES})"
  sleep 2
done
echo "[entrypoint] ChromaDB is ready."

echo "[entrypoint] Starting Next.js server..."
exec node server.js
