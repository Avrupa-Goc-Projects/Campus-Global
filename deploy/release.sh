#!/bin/sh
# Builds a new release with Docker, switches `current`, restarts the app and reloads the web server.
#   ./release.sh            profile full (Caddy + app)
#   ./release.sh app-only   profile app-only (then reload your own nginx/Apache)
# A failed build leaves the live release untouched (see the FAIL line). With the panel's builder service running,
# prefer the panel's "Şimdi yeniden derle" (Yayınlar): it waits for a running panel job instead of building next to it.
set -eu
cd "$(dirname "$0")"
PROFILE="${1:-full}"
docker compose --profile tools run --rm build-once
if [ "$PROFILE" = "full" ]; then
  docker compose --profile full up -d --build
  docker compose --profile full restart app
  docker compose --profile full exec caddy caddy reload --config /etc/caddy/Caddyfile
else
  docker compose --profile app-only up -d --build
  docker compose --profile app-only restart app-local
  echo "Now reload your web server, for example: sudo nginx -t && sudo systemctl reload nginx"
fi
echo "Done. Check: docker compose --profile tools run --rm ops node server/ops/install-smoke.mjs --env /repo/deploy/.env"
