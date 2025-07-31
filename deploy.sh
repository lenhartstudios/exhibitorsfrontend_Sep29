#!/usr/bin/env bash
set -euo pipefail

# — ensure npm is on PATH, fallback to nvm if not
if ! command -v npm &>/dev/null; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
  # try to use the default or install LTS
  nvm use --silent || nvm install --lts
fi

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

echo "$(date): deploy complete"
