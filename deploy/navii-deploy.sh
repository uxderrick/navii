#!/usr/bin/env bash
# Run from the installed copy beside docker-compose.yml. Pre-pull the pinned image.
set -euo pipefail
cd "$(dirname "$0")"
exec 9>.navii-deploy.lock
flock -n 9 || { echo "Another rollout is running" >&2; exit 1; }
target=${1:?Usage: navii-deploy.sh ghcr.io/uxderrick/navii-api:sha-REVISION}
[[ $target =~ ^ghcr\.io/uxderrick/navii-api:sha-[a-f0-9]{7,40}$ ]] || exit 2
old=$(docker inspect navii-api --format '{{.Config.Image}}')
[[ $old =~ ^ghcr\.io/uxderrick/navii-api:sha-[a-f0-9]{7,40}$ ]] || exit 2
[[ $(grep -c '^IMAGE=' .env) == 1 ]] && grep -Fxq "IMAGE=$old" .env || {
  echo "Running API and .env must agree before deployment" >&2
  exit 1
}
docker image inspect "$target" "$old" >/dev/null

# A stale single-upstream proxy would drop traffic during primary replacement.
curl -fsS --max-time 5 http://127.0.0.1:2019/config/apps/http/servers/ | python3 -c '
import json, sys
def pools(value):
    if isinstance(value, dict):
        if value.get("handler") == "reverse_proxy":
            yield [u.get("dial") for u in value.get("upstreams", [])]
        for v in value.values():
            yield from pools(v)
    elif isinstance(value, list):
        for v in value:
            yield from pools(v)
expected = ["127.0.0.1:8787", "127.0.0.1:8788"]
active = [p for p in pools(json.load(sys.stdin)) if expected[0] in p]
if not active or any(p != expected for p in active):
    sys.exit("Install and reload the Navii Caddy pool first")
'

probe() {
  local base=$1 route
  for route in healthz integrations resources; do
    [[ $(curl -sS --max-time 6 -o /dev/null -w '%{http_code}' "$base/$route") == 200 ]] || return 1
  done
}

replace() {
  local slot=$1 image=$2 port=8787 name=navii-api
  local args=(-f docker-compose.yml)
  if [[ $slot == standby ]]; then
    args+=(-p navii-standby -f standby.yml)
    port=8788
    name=navii-api-standby
  fi
  IMAGE="$image" docker compose "${args[@]}" up -d --no-deps --pull never --wait --wait-timeout 100 api || return 1
  [[ $(docker inspect "$name" --format '{{.Config.Image}}') == "$image" ]] || return 1
  probe "http://127.0.0.1:$port"
}

probe http://127.0.0.1:8787
primary_started=false
pin=
rollback() {
  trap - EXIT INT TERM HUP
  if [[ -n ${pin:-} ]]; then rm -f "$pin"; fi
  echo "Rolling back to $old" >&2
  if [[ $primary_started == true ]]; then
    replace primary "$old" || { echo "Primary recovery failed. Leaving standby online." >&2; exit 1; }
  fi
  replace standby "$old"
  exit 1
}
trap rollback EXIT
trap "exit 1" INT TERM HUP
replace standby "$target"
# Allow the proxy to observe the healthy standby before rotating the primary.
sleep 3
probe http://127.0.0.1:8788
primary_started=true
replace primary "$target"
probe https://navii.dev
probe https://api.navii.dev
# Commit the pin only after the release passes the public probes.
umask 077
pin=$(mktemp .env.deploy.XXXXXX)
sed "s|^IMAGE=.*|IMAGE=$target|" .env > "$pin"
trap '' INT TERM HUP
mv "$pin" .env
trap - EXIT INT TERM HUP
echo "Both Navii containers are healthy on $target"
