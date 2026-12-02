#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "[CIVORA] Building Go API..."
cd "$ROOT_DIR/apps/api"
go build -o bin/civora-api ./cmd/server

echo "[CIVORA] Starting Go API on :8080 (SQLite local database at apps/api/data/civora.db)..."
PORT=8080 ./bin/civora-api &
API_PID=$!

cleanup() {
  echo ""
  echo "[CIVORA] Stopping local services..."
  kill "$API_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8080/healthz >/dev/null 2>&1; then
    break
  fi
  sleep 0.3
done

echo "[CIVORA] Starting Next.js frontend on http://localhost:3000..."
cd "$ROOT_DIR/apps/web"
API_INTERNAL_URL="http://127.0.0.1:8080" npm run dev
