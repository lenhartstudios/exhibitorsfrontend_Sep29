#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

# 1. fetch latest from origin
git fetch origin main

# 2. compare local vs remote
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" = "$REMOTE" ]; then
  echo "$(date): no changes, skipping build/reload"
  exit 0
fi

echo "$(date): new commits detected, deploying…"

# 3. pull, rebuild, reload
git pull origin main
npm ci
npm run build
pm2 reload frontend

echo "$(date): deploy complete"

