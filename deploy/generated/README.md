# Generated files (read only)

Made by scripts/release.mjs from commit ab7f72b4dfde83daadb9e336b2dabc5c4ea7c8a2 on 2026-11-13. The server makes its own copies in
every release (`<CG_HOME>/web/current/config/` and `app/`) with server/ops/build-site.mjs; these are
here so the web-server configs can be read before the first build.

- caddy-site.caddy: imported by deploy/Caddyfile (profile full)
- nginx-site.conf, apache-site.conf: for a server that already runs nginx or Apache (profile app-only)
- app.mjs: the bundled Node app (lead endpoint and panel)
- _redirects, _redirects-report.md: the 301 map of the production build
