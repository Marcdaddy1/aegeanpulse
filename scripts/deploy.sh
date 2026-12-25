#!/usr/bin/env bash
# Deploys aegeanpulse.com with no visible downtime. Runs on the VPS:
#   bash /var/lib/docker/volumes/aegeanpulse_app_data/_data/scripts/deploy.sh
#
# The new version is installed, built and tested in a separate folder while the
# live site keeps running. Only then is it swapped in, which stops the site for a
# second or two; Caddy (lb_try_duration) holds requests during that gap. If the
# new version doesn't answer after the swap, the previous one is put back.
#
# The Tuesday cron runs this too: date-gated articles need a weekly rebuild.
set -euo pipefail

LIVE=/var/lib/docker/volumes/aegeanpulse_app_data/_data
BASE=/opt/aegeanpulse-build
STAGE=$BASE/app
PREV=$BASE/previous
IMAGE=node:22-alpine
APP=aegeanpulse-app-1
TEST=aegeanpulse-staging
PAGES="/ /services /pricing /contact /ai-news /sitemap.xml"

log() { echo "[$(date -u '+%F %T')] $*"; }

# Waits up to 60 s for the port to answer, then requires a 200 from every page.
healthy() {
  local port=$1 code page
  for _ in $(seq 1 120); do
    code=$(curl -s -m 3 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/" || true)
    [ "$code" = 200 ] && break
    sleep 0.5
  done
  for page in $PAGES; do
    code=$(curl -s -m 10 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$page" || true)
    [ "$code" = 200 ] || { log "port $port $page returned $code"; return 1; }
  done
}

stop_test() { docker stop -t 2 "$TEST" >/dev/null 2>&1 || true; }

# If the script dies halfway through the swap, never leave the site stopped:
# fill any gap from the previous version and start it again.
swapping=0
cleanup() {
  stop_test
  [ "$swapping" = 1 ] || return 0
  log "interrupted during the swap, bringing the site back"
  local d
  for d in .next node_modules; do
    [ -d "$LIVE/$d" ] || mv "$PREV/$d" "$LIVE/$d" || true
  done
  docker start "$APP" >/dev/null || true
}

# Everything is inside main() so that the git pull below can replace this file
# while it runs: bash has already read the whole function.
main() {
  exec 9>/var/lock/aegeanpulse-deploy.lock
  flock -n 9 || { log "another deploy is already running"; exit 1; }
  trap cleanup EXIT
  trap 'exit 1' HUP INT TERM

  git -C "$LIVE" pull --ff-only
  log "deploying $(git -C "$LIVE" log --oneline -1)"

  # Copy the working folder, not a clean checkout: it holds .env.local and
  # article drafts that aren't in git.
  mkdir -p "$STAGE" "$PREV" "$BASE/npm-cache"
  chmod 700 "$BASE"
  rsync -a --delete --exclude=/node_modules --exclude=/.next --exclude=/.git "$LIVE/" "$STAGE/"

  log "installing and building (the live site is untouched)"
  docker run --rm -v "$STAGE:/app" -v "$BASE/npm-cache:/root/.npm" -w /app "$IMAGE" \
    sh -lc "npm ci --no-audit --no-fund && npm run build"

  log "testing the new build"
  stop_test
  docker run -d --rm --name "$TEST" -v "$STAGE:/app" -w /app -p 127.0.0.1:3011:3000 "$IMAGE" \
    node_modules/.bin/next start --hostname 0.0.0.0 --port 3000 >/dev/null
  healthy 3011 || { docker logs --tail 30 "$TEST" || true; log "FAILED: new build is broken, live site unchanged"; exit 1; }
  stop_test

  log "swapping it in"
  # Only the build output of the version before last is cleared.
  rm -rf "$PREV/.next" "$PREV/node_modules"
  local start
  start=$(date +%s%N)
  swapping=1
  docker stop -t 5 "$APP" >/dev/null
  mv "$LIVE/.next" "$LIVE/node_modules" "$PREV/"
  mv "$STAGE/.next" "$STAGE/node_modules" "$LIVE/"
  docker start "$APP" >/dev/null
  swapping=0

  if ! healthy 3001; then
    log "new version is not answering, putting the previous one back"
    docker logs --tail 30 "$APP" || true
    swapping=1
    docker stop -t 5 "$APP" >/dev/null || true
    mv "$LIVE/.next" "$LIVE/node_modules" "$STAGE/"
    mv "$PREV/.next" "$PREV/node_modules" "$LIVE/"
    docker start "$APP" >/dev/null
    swapping=0
    if healthy 3001; then
      log "FAILED: the previous version is back online"
    else
      log "FAILED: the previous version is not answering either"
    fi
    exit 1
  fi
  log "live; swap and checks took $((($(date +%s%N) - start) / 1000000)) ms"
  exit 0
}

main "$@"
