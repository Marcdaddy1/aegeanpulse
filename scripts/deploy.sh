#!/usr/bin/env bash
# Deploys aegeanpulse.com with no visible downtime. Runs on the VPS:
#   bash /var/lib/docker/volumes/aegeanpulse_app_data/_data/scripts/deploy.sh
#
# 1. The new version is installed, built and tested in a separate folder, on port
#    3011, while the live site (port 3001) keeps running.
# 2. Caddy is pointed at 3011, so visitors are on the new version already.
# 3. The live container is updated and restarted with nobody on it, then Caddy is
#    pointed back at 3001.
# A failed build changes nothing. If the updated live container doesn't answer,
# the previous version is put back.
#
# The Tuesday cron runs this too: date-gated articles need a weekly rebuild.
set -euo pipefail

LIVE=/var/lib/docker/volumes/aegeanpulse_app_data/_data
BASE=/opt/aegeanpulse-build
STAGE=$BASE/app
PREV=$BASE/previous
NEXT=$BASE/incoming
UPSTREAM=/etc/caddy/aegeanpulse-upstream.caddy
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

stop_test() { docker stop -t 20 "$TEST" >/dev/null 2>&1 || true; }

# Points Caddy at a port. A reload is graceful: requests in progress finish.
route() {
  sed -i -E "s/127\.0\.0\.1:[0-9]+/127.0.0.1:$1/" "$UPSTREAM"
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1
  systemctl reload caddy
  log "visitors are on port $1"
}

# If the script dies halfway through the swap, visitors stay on the new version
# until the live container is back.
swapping=0
cleanup() {
  if [ "$swapping" = 1 ]; then
    log "interrupted during the swap, bringing the live container back"
    local d
    for d in .next node_modules; do
      [ -d "$LIVE/$d" ] || mv "$PREV/$d" "$LIVE/$d" || true
    done
    docker start "$APP" >/dev/null || true
    if ! healthy 3001; then
      log "port 3001 is not answering, so $TEST on 3011 keeps serving visitors"
      return 0
    fi
    route 3001 || return 0
  fi
  stop_test
}

# Everything is inside main() so that the git pull below can replace this file
# while it runs: bash has already read the whole function.
main() {
  exec 9>/var/lock/aegeanpulse-deploy.lock
  flock -n 9 || { log "another deploy is already running"; exit 1; }
  trap cleanup EXIT
  trap 'exit 1' HUP INT TERM

  # Left over from an interrupted deploy: get visitors off the test container first.
  if grep -q ':3011' "$UPSTREAM"; then
    healthy 3001 || { log "visitors are on $TEST and port 3001 is down: fix that first"; trap - EXIT; exit 1; }
    route 3001
  fi
  stop_test

  git -C "$LIVE" pull --ff-only
  log "deploying $(git -C "$LIVE" log --oneline -1)"

  # Copy the working folder, not a clean checkout: it holds .env.local and
  # article drafts that aren't in git.
  mkdir -p "$STAGE" "$PREV" "$BASE/npm-cache"
  chmod 700 "$BASE"
  rsync -a --delete --exclude=/node_modules --exclude=/.next --exclude=/.git "$LIVE/" "$STAGE/"

  # The last deploy hard-linked these into the live folder, so never build over them.
  rm -rf "$STAGE/.next" "$STAGE/node_modules"

  log "installing and building (the live site is untouched)"
  docker run --rm --cpu-shares 256 -v "$STAGE:/app" -v "$BASE/npm-cache:/root/.npm" -w /app "$IMAGE" \
    sh -lc "npm ci --no-audit --no-fund && npm run build"

  log "testing the new build"
  docker run -d --rm --name "$TEST" -v "$STAGE:/app" -w /app -p 127.0.0.1:3011:3000 "$IMAGE" \
    node_modules/.bin/next start --hostname 0.0.0.0 --port 3000 >/dev/null
  healthy 3011 || { docker logs --tail 30 "$TEST" || true; log "FAILED: new build is broken, live site unchanged"; exit 1; }

  log "swapping it in"
  # Only build output is cleared here. Hard links, so the copy is instant.
  rm -rf "$PREV/.next" "$PREV/node_modules" "$NEXT/.next" "$NEXT/node_modules"
  mkdir -p "$NEXT"
  cp -al "$STAGE/.next" "$STAGE/node_modules" "$NEXT/"

  swapping=1
  route 3011
  docker stop -t 20 "$APP" >/dev/null
  mv "$LIVE/.next" "$LIVE/node_modules" "$PREV/"
  mv "$NEXT/.next" "$NEXT/node_modules" "$LIVE/"
  docker start "$APP" >/dev/null

  if ! healthy 3001; then
    log "the live container is not answering, putting the previous version back"
    docker logs --tail 30 "$APP" || true
    docker stop -t 5 "$APP" >/dev/null || true
    mv "$LIVE/.next" "$LIVE/node_modules" "$NEXT/"
    mv "$PREV/.next" "$PREV/node_modules" "$LIVE/"
    log "FAILED: this deploy was undone"
    exit 1 # cleanup starts the previous version and moves visitors to it
  fi
  route 3001
  swapping=0
  log "live"
  exit 0
}

main "$@"
