#!/bin/bash
set -uo pipefail
# Only the fixed log reader needs docker access. Parse untrusted input as nobody.
case "$1" in
  gateway) exec /usr/bin/tail -n0 -F /var/log/caddy/api.log ;;
  navii-api|navii-api-standby) exec /usr/bin/docker logs --tail 0 -f "$1" 2>&1 ;;
  *) exit 1 ;;
esac | /usr/bin/setpriv --reuid=nobody --regid=nogroup --clear-groups \
  /usr/bin/node /etc/navii-sentry/monitor.mjs "$1"
