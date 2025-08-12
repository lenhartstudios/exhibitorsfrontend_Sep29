#!/usr/bin/env bash
#
# deploy.sh — deploy the main branch under cron, bootstrapping npm via nvm
#
set -eo pipefail   # (leave nounset off; nvm trips on unbound vars)

# Ensure HOME and load your login profile (cron has a sparse env)
export HOME=${HOME:-/root}
if [ -f "$HOME/.bash_profile" ]; then
  . "$HOME/.bash_profile"
elif [ -f "$HOME/.bashrc" ]; then
  . "$HOME/.bashrc"
fi

# NVM bootstrap (only if npm isn't already on PATH)
export NVM_DIR=${NVM_DIR:-"$HOME/.nvm"}
if ! command -v npm >/dev/null 2>&1; then
  # nvm.sh can reference unbound vars; don't use `set -u`
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
  nvm use --silent || nvm install --lts
fi

# Repo root (this script lives in the repo)
cd "$(dirname "$0")"

BRANCH=main

# Fetch & compare
git fetch origin "$BRANCH"
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse "origin/$BRANCH")

if [ "$LOCAL" = "$REMOTE" ]; then
  echo "$(date): no changes on $BRANCH, skipping deploy"
  exit 0
fi

echo "$(date): new commits on $BRANCH, deploying…"

git pull origin "$BRANCH"
npm ci
npm run build

# Reload your process (adjust name if needed)
pm2 reload frontend || pm2 restart frontend

echo "$(date): deploy complete"
