#!/usr/bin/env bash
set -euo pipefail

# Ensure we're in the correct directory
cd "$(dirname "$0")"

# 1. fetch & compare
git fetch origin main
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" = "$REMOTE" ]; then
    echo "$(date): no changes, skipping build/reload"
    exit 0
fi

echo "$(date): new commits detected, deploying…"

# 2. pull, install, build
git pull origin main
npm ci
npm run build

# 3. reload your process
pm2 reload frontend

