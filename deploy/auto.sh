#!/bin/bash
# Run once on the VPS: lets GitHub update the shop after every push to main.
# It makes a key that can do one thing only: start the update. Run it again to replace the key.
set -euo pipefail
REPO=/root/snapfone-accessories
RUN=/usr/local/bin/snapfone-deploy
[ "$(id -u)" = 0 ] || { echo "STOP: log in as root first."; exit 1; }
[ -d "$REPO/.git" ] || { echo "STOP: $REPO is missing."; exit 1; }

cat > "$RUN" <<'RUNNER'
#!/bin/bash
# Pulls the newest version and installs it. Full output: /root/snapfone-deploy.log
set -euo pipefail
exec 9>/run/snapfone-deploy.lock
flock -w 600 9 || { echo "STOP: another update is still running."; exit 1; }
LOG=/root/snapfone-deploy.log
work() {
  cd /root/snapfone-accessories && git pull --ff-only && bash deploy/pack.sh && cp deploy/shop.tar.gz /root/shop.tar.gz && bash deploy/install.sh </dev/null
}
# GitHub's log is public, so it only gets the last word
if work >"$LOG" 2>&1; then grep '^DONE' "$LOG"; else grep '^STOP' "$LOG" || echo "STOP: the update failed. See $LOG on the VPS."; exit 1; fi
RUNNER
chmod 700 "$RUN"

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
ssh-keygen -q -t ed25519 -N "" -C snapfone-github -f "$tmp/key"
mkdir -p /root/.ssh; chmod 700 /root/.ssh; touch /root/.ssh/authorized_keys; chmod 600 /root/.ssh/authorized_keys
sed -i '/ snapfone-github$/d' /root/.ssh/authorized_keys
[ -z "$(tail -c1 /root/.ssh/authorized_keys)" ] || echo >> /root/.ssh/authorized_keys
echo "restrict,command=\"$RUN\" $(cat "$tmp/key.pub")" >> /root/.ssh/authorized_keys

read -r _ _ host port <<<"${SSH_CONNECTION:-}"
[ -n "${host:-}" ] || { host=$(ip -4 route get 1.1.1.1 | grep -oP 'src \K\S+'); port=22; }
secret=$({ echo "$host"; echo "$port"; cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub; cat "$tmp/key"; } | base64 -w0)
echo
echo "Copy the long line below into GitHub as a secret named DEPLOY. Do not send it to anyone."
echo
echo "$secret"
echo
