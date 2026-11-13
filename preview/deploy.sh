#!/bin/zsh
# Review preview on Cloudflare Workers (static assets + /api/lead): https://campusglobal.kadiray.com
# Layout (plan D8): the Astro site at /, the mock review hub at /mocks/, the four mock directions keep
# their own prefixes (/a-net-rota/, /b-kup/, /c-hikaye/, /d-rehber/). Everything is noindex.
set -e
cd "$(dirname "$0")"
ROOT=..
MOCKS=$ROOT/_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/mockups/site
wr() { npx --yes wrangler@4.151.1 "$@"; }

# 1. Astro preview build (DEPLOY_ENV defaults to preview) + every gate, into the repo dist/.
(cd $ROOT && npm run check && npm run test && npm run test:scripts && npm run build && npm run check:seo)

# 2. Assemble the deploy tree.
rm -rf dist && mkdir dist
rsync -a --exclude '.DS_Store' --exclude '_redirects-report.md' --exclude '_seo-report.json' --exclude '_gaps.json' $ROOT/dist/ dist/
for d in a-net-rota b-kup c-hikaye d-rehber; do
  [[ -e dist/$d ]] && { echo "route collision: /$d/ exists in the Astro build"; exit 1; }
  rsync -a --exclude '.DS_Store' $MOCKS/$d/ dist/$d/
done
mkdir -p dist/mocks
cp $MOCKS/index.html dist/mocks/index.html
rsync -a $MOCKS/thumbs/ dist/mocks/thumbs/
[[ -d $MOCKS/oneri ]] && rsync -a --exclude '.DS_Store' $MOCKS/oneri/ dist/mocks/oneri/
# The mock root 404.html is intentionally not copied: the Astro 404 serves unknown URLs.

# 3. Preview-only headers: the Astro file plus a site-wide noindex. robots.txt from the build already
#    disallows everything on preview.
printf '\n# preview only (deploy.sh)\n/*\n  X-Robots-Tag: noindex, nofollow\n' >> dist/_headers
grep -q '^Disallow: /$' dist/robots.txt || { echo "preview robots.txt must disallow /"; exit 1; }

# 4. No em-dash anywhere in what we publish (text files only).
EMDASH=$(printf '\xe2\x80\x94')
if grep -rIl "$EMDASH" dist >/dev/null; then grep -rIl "$EMDASH" dist | head; echo "em-dash found"; exit 1; fi

if [[ -n "$DRY" ]]; then wr deploy --dry-run --outdir /tmp/cg-dry; else wr deploy; fi
