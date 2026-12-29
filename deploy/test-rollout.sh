#!/usr/bin/env bash
# Isolated command doubles. No Docker daemon, network, Caddy or host config.
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp "$(dirname "$0")/navii-deploy.sh" "$tmp/"
cd "$tmp"
export PATH="$tmp:$PATH"
export old_image=ghcr.io/uxderrick/navii-api:sha-1111111
export new_image=ghcr.io/uxderrick/navii-api:sha-2222222
printf '#!/bin/sh\nexit 0\n' > sleep
cp sleep flock
cat > docker <<'DOCKER'
#!/usr/bin/env bash
set -eu
case $1 in
  image) exit 0 ;;
  inspect) cat "$2"; exit ;;
  compose)
    [[ "$*" == *"up -d --no-deps --pull never --wait --wait-timeout 100 api" ]] || exit 2
    slot=navii-api
    if [[ "$*" == *"-p navii-standby -f standby.yml"* ]]; then slot=navii-api-standby; fi
    echo "$slot ${IMAGE##*:}" >> changes
    echo "$IMAGE" > "$slot"
    if [[ "$slot" == "$fault" && "$IMAGE" == "$new_image" ]]; then exit 1; fi ;;
  *) exit 2 ;;
esac
DOCKER
cat > curl <<'CURL'
#!/usr/bin/env bash
case "$*" in
  *2019*)
    echo '{"handler":"reverse_proxy","upstreams":[{"dial":"127.0.0.1:8787"},{"dial":"127.0.0.1:8788"}]}' |
      sed "s/8788/${backup_port}/" ;;
  *https://navii.dev/resources) if [[ $fault == public ]]; then echo 503; else echo 200; fi ;;
  *) echo 200 ;;
esac
CURL
chmod +x docker curl sleep flock
export fault backup_port
for fault in no_pool navii-api-standby navii-api public success; do
  echo "$old_image" > navii-api
  echo "$old_image" > navii-api-standby
  printf 'IMAGE=%s\nKEEP=unchanged\n' "$old_image" > .env
  : > changes
  backup_port=8788
  if [[ $fault == no_pool ]]; then backup_port=9999; fi
  result=0
  bash navii-deploy.sh "$new_image" || result=$?
  expected=$old_image
  if [[ $fault == success ]]; then
    test "$result" = 0
    expected=$new_image
  else
    test "$result" != 0
  fi
  case $fault in
    no_pool) test ! -s changes ;;
    navii-api-standby) ! grep -q '^navii-api ' changes || exit 1 ;;
    *) test "$(head -1 changes)" = 'navii-api-standby sha-2222222'
       test "$(sed -n 2p changes)" = 'navii-api sha-2222222' ;;
  esac
  grep -Fxq "IMAGE=$expected" .env
  grep -Fxq KEEP=unchanged .env
  test "$(cat navii-api)" = "$expected"
  test "$(cat navii-api-standby)" = "$expected"
  echo "$fault passed"
done
