#!/bin/bash
# Puts the Snapfone accessories shop and its admin page on accessories.snapfone.pk.
# Safe to run again to update. Products and photos stay. It does not edit any other site's settings.
# To change the admin password:  bash /root/install.sh password
set -euo pipefail
HOST=accessories.snapfone.pk
MAIN=snapfone.pk
PORT=3100
NAME=snapfone-accessories
IMAGE=node:24-alpine
PACK=/root/shop.tar.gz
HOME_DIR=/opt/$NAME
APP=$HOME_DIR/app
DATA=$HOME_DIR/data
# "zz-" keeps this file last, so nginx does not make the shop its default site
CONF=/etc/nginx/sites-enabled/zz-$HOST.conf
stop() { echo "STOP: $1"; exit 1; }

start_shop() {
  docker rm -f $NAME >/dev/null 2>&1 || true
  docker run -d --name $NAME --restart unless-stopped --init --user 1000:1000 --read-only --cap-drop ALL \
    --security-opt no-new-privileges --memory 256m --log-opt max-size=5m --log-opt max-file=2 \
    -p 127.0.0.1:$PORT:$PORT -v "$APP:/app:ro" -v "$DATA:/data" \
    -e HOST=0.0.0.0 -e PORT=$PORT -e DATA=/data $IMAGE node /app/server/server.mjs >/dev/null
  for _ in $(seq 40); do curl -fsS -m 2 -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null && return 0; sleep .5; done
  docker logs --tail 20 $NAME || true
  return 1
}
set_password() {
  [ -t 0 ] || stop "run this with ssh -t so you can type a password."
  local one two
  while true; do
    read -rsp "Choose an admin password (10 letters or more, nothing shows as you type): " one; echo
    [ ${#one} -ge 10 ] || { echo "Too short."; continue; }
    read -rsp "Type it again: " two; echo
    [ "$one" = "$two" ] && break; echo "They do not match."
  done
  printf '%s' "$one" | docker run --rm -i --user 1000:1000 -v "$APP:/app:ro" -v "$DATA:/data" -e DATA=/data $IMAGE node /app/server/password.mjs
}

if [ "${1:-}" = password ]; then [ -d "$APP" ] || stop "install the shop first."; set_password; exit 0; fi

# Look before touching anything
[ -f "$PACK" ] || stop "$PACK is missing. Nothing was changed."
docker info >/dev/null 2>&1 || stop "Docker is not running. Nothing was changed."
nginx -t 2>/dev/null || { nginx -t || true; stop "nginx already has a problem. Nothing was changed."; }
grep -qs "sites-enabled" /etc/nginx/nginx.conf || stop "nginx does not use sites-enabled. Nothing was changed."
if ! docker ps --format '{{.Names}}' | grep -qx $NAME && ss -tln | grep -qE ":$PORT\s"; then stop "port $PORT is already in use. Nothing was changed."; fi
if [ ! -f "$CONF" ] && nginx -T 2>/dev/null | grep -E "^\s*server_name\s" | grep -qF "$HOST"; then
  grep -RlsF "$HOST" /etc/nginx || true; stop "$HOST is already set up in another nginx file. Nothing was changed."
fi
# Use the certificate the main site already uses
SRC=$(grep -RlsE "^\s*server_name\s([^;]*\s)?$MAIN(\s|;)" /etc/nginx/sites-enabled /etc/nginx/conf.d | xargs -r grep -lE "^\s*ssl_certificate\s" | head -1 || true)
[ -n "$SRC" ] || stop "could not find the certificate for $MAIN. Nothing was changed."
CERT=$(grep -m1 -E "^\s*ssl_certificate\s" "$SRC" | awk '{print $2}' | tr -d ';')
KEY=$(grep -m1 -E "^\s*ssl_certificate_key\s" "$SRC" | awk '{print $2}' | tr -d ';')
docker pull -q $IMAGE >/dev/null

# Unpack beside the running copy, then swap. The last copy stays in app.old
mkdir -p "$DATA"; chown 1000:1000 "$DATA"; chmod 700 "$DATA"
rm -rf "$APP.new"; mkdir -p "$APP.new"
tar -xzf "$PACK" -C "$APP.new" --no-same-owner
[ -f "$APP.new/server/server.mjs" ] || { rm -rf "$APP.new"; stop "the package is not complete."; }
chmod -R u=rwX,go=rX "$APP.new"
rm -rf "$APP.old"; [ ! -d "$APP" ] || mv "$APP" "$APP.old"
mv "$APP.new" "$APP"
[ -f "$DATA/auth.json" ] || set_password
if ! start_shop; then
  [ ! -d "$APP.old" ] || { rm -rf "$APP"; mv "$APP.old" "$APP"; start_shop || true; }
  stop "the new version did not start. The last version was put back if there was one. Other sites are untouched."
fi

[ ! -f "$CONF" ] || cp "$CONF" "$HOME_DIR/nginx.previous"
cat > "$CONF" <<NGINX
server {
    listen 80;
    listen [::]:80;
    listen 443 ssl;
    server_name $HOST;
    ssl_certificate $CERT;
    ssl_certificate_key $KEY;
    client_max_body_size 4m;
    gzip on;
    gzip_types text/css text/javascript application/json;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        # Keeps the preview out of Google. Remove this line when the shop opens.
        add_header X-Robots-Tag "noindex" always;
    }
}
NGINX
if ! nginx -t; then
  if [ -f "$HOME_DIR/nginx.previous" ]; then mv "$HOME_DIR/nginx.previous" "$CONF"; else rm -f "$CONF"; fi
  stop "nginx refused the new settings, so they were removed. Other sites are untouched."
fi
systemctl reload nginx

ok=no
for _ in $(seq 10); do curl -ksS -m 10 --resolve "$HOST:443:127.0.0.1" "https://$HOST/" | grep -q "home.js" && { ok=yes; break; }; sleep .5; done
echo "Main site answers with: $(curl -ksS -m 20 -o /dev/null -w '%{http_code}' --resolve "$MAIN:443:127.0.0.1" "https://$MAIN/")"
[ $ok = yes ] || stop "the shop is running but nginx does not show it yet. Send this output to Claude."
echo "DONE. Shop: https://$HOST   Admin: https://$HOST/admin"
