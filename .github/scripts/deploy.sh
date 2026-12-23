#!/usr/bin/env bash
# Usage: deploy.sh <pm2 name> <target directory> <port>
set -euo pipefail

name=$1
target=$2
port=$3

# These files stay on the server and are never overwritten
for file in .env env/keys/jwtRS256.key env/keys/jwtRS256.key.pub; do
  if [ ! -f "$target/backend/$file" ]; then
    echo "Missing on the server: $target/backend/$file"
    exit 1
  fi
done

# The key in the repository has been public: anyone could forge tokens with it
if cmp -s backend/env/keys/jwtRS256.key "$target/backend/env/keys/jwtRS256.key"; then
  echo "The server still uses the JWT key of the repository, generate a new one"
  exit 1
fi

rsync -a --delete \
  --exclude=/.env --exclude=/node_modules --exclude='/env/keys/jwtRS256.*' \
  backend/ "$target/backend/"
rsync -a --delete dist/ "$target/dist/"

cd "$target/backend"
npm ci --omit=dev

# Without this, the runner kills the processes it started at the end of the job
export RUNNER_TRACKING_ID=""
pm2 delete "$name" > /dev/null 2>&1 || true
NODE_ENV=production PORT=$port pm2 start index.js --name "$name" --node-args="--env-file=.env"

# An unknown user gets a 400, only if the API and its database both answer
check() {
  curl -s -m 15 -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' \
    -d '{"email":"healthcheck@invalid","password":"x"}' "http://127.0.0.1:$port/api/auth"
}
for _ in $(seq 10); do
  if [ "$(check)" = 400 ] && curl -sf -o /dev/null "http://127.0.0.1:$port/"; then
    pm2 save
    echo "$name is up on port $port"
    exit 0
  fi
  sleep 2
done

pm2 logs "$name" --nostream --lines 50
echo "$name does not answer on port $port"
exit 1
