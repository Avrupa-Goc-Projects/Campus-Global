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
# Record what was just released, so the panel's next edit starts from a clean repo (it refuses or sync-commits
# otherwise). Runs as the repo owner: a root-owned object in .git would break the panel's later commits.
REPO="$(cd .. && pwd)"
OWNER="$(stat -c %u "$REPO/.git" 2>/dev/null || stat -f %u "$REPO/.git")"
rgit() {
  if [ "$(id -u)" = 0 ] && [ "$OWNER" != 0 ] && command -v setpriv >/dev/null; then
    setpriv --reuid="$OWNER" --regid="$(stat -c %g "$REPO/.git")" --init-groups env HOME=/tmp git -C "$REPO" -c safe.directory="$REPO" "$@"
  else
    git -C "$REPO" -c safe.directory="$REPO" "$@"
  fi
}
if [ -d "$REPO/.git" ] && [ -n "$(rgit status --porcelain)" ]; then
  rgit add -A
  rgit -c user.name="Campus Global release" -c user.email="panel@campusglobal.local" commit -q -m "Record release $(date +%Y%m%d-%H%M%S) (files copied onto the server)" \
    && echo "Recorded the released files in git: $(rgit log -1 --format=%h)" \
    || echo "WARN could not commit the released files; the panel will sync-commit them on its next job"
fi
echo "Done. Check: docker compose --profile tools run --rm ops node server/ops/install-smoke.mjs --env /repo/deploy/.env"
