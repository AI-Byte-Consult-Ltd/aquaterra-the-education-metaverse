#!/usr/bin/env bash
# Publishes the website: build, check, gh-pages, then open every page of the live site.
# A failed build stops everything (on 2026-12-31 a build without its last step took all pages but the first one down).
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=https://aquaterra.aibyteconsult.com
rm -rf dist
npm run build
for f in index.html 404.html sitemap.xml CNAME world/index.html login/index.html shop/index.html admin/index.html; do
  [ -s "dist/$f" ] || { echo "deploy: dist/$f is missing, nothing published" >&2; exit 1; }
done
npx gh-pages -d dist --nojekyll --dotfiles
app=$(grep -oE 'assets/index-[A-Za-z0-9_-]+\.js' dist/index.html | head -1)
for i in $(seq 30); do
  curl -sL "$SITE/?v=$i" | grep -q "$app" && break
  [ "$i" = 30 ] && { echo "deploy: the new version is not live yet" >&2; exit 1; }
  sleep 10
done
bad=$(cd dist && find . -name index.html | sed 's|^\./||; s|index.html$||' | xargs -P 8 -I{} curl -s -o /dev/null -w '%{http_code} %{url_effective}\n' "$SITE/{}" | grep -v '^200' || true)
[ -z "$bad" ] || { echo "deploy: pages that do not answer 200:"; echo "$bad"; exit 1; } >&2
echo "deploy: live, $app, $(find dist -name index.html | wc -l) pages answer 200"
