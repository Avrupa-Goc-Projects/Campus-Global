#!/bin/sh
# Switches `current` back to the previous release (or ./rollback.sh full 20261112-101500), restarts the
# app and reloads the web server. List releases: ./rollback.sh list
set -eu
cd "$(dirname "$0")"
PROFILE="${1:-full}"
if [ "$PROFILE" = "list" ]; then
  exec docker compose --profile tools run --rm ops node server/ops/rollback.mjs --list
fi
if [ -n "${2:-}" ]; then
  docker compose --profile tools run --rm ops node server/ops/rollback.mjs --to "$2"
else
  docker compose --profile tools run --rm ops node server/ops/rollback.mjs
fi
if [ "$PROFILE" = "full" ]; then
  docker compose --profile full restart app
  docker compose --profile full exec caddy caddy reload --config /etc/caddy/Caddyfile
else
  docker compose --profile app-only restart app-local
  echo "Now reload your web server, for example: sudo nginx -t && sudo systemctl reload nginx"
fi
