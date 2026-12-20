#!/bin/bash
# Quick check before a new version goes live: the code reads, the shop starts, and private files stay private.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in *.js server/*.mjs; do node --check "$f"; done
for f in deploy/*.sh; do bash -n "$f"; done
DATA=$(mktemp -d); export DATA PORT=${PORT:-5596}
node server/server.mjs & pid=$!
trap 'kill $pid 2>/dev/null || true; rm -rf "$DATA"' EXIT
at() { curl -s -m 10 -o /dev/null -w '%{http_code}' "http://localhost:$PORT$1"; }
for _ in $(seq 50); do [ "$(at /)" = 200 ] && break; sleep .2; done
bad=0
want() { local got; got=$(at "$2"); [ "$got" = "$1" ] || { echo "FAIL $2 gave $got, not $1"; bad=1; }; }
for p in / /shop.html /testimonial.html /privacy.html /terms.html /admin /catalog /styles.css /app.js /photos/seal.webp; do want 200 $p; done
for p in /server/server.mjs /data/auth.json /deploy/install.sh /.git/config; do want 404 $p; done
for p in /api/products /api/stats /api/reviews; do want 401 $p; done
[ $bad = 0 ] && echo "All good"
exit $bad
