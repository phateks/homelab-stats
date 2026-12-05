#!/bin/bash
# install.sh — installs (or updates) homelab-check on a Proxmox VE host.
#
#   bash install.sh                         # from a clone of the repo: scripts/install.sh
#   bash install.sh --mqtt-user homelab --mqtt-pass '...'
#   bash install.sh --mqtt-host 192.168.1.10 --mqtt-user homelab --mqtt-pass '...'
#        (broker outside the Proxmox containers, e.g. the Mosquitto app in Home Assistant)
#
# What it does:
#   1. copies the scripts to /opt/homelab-check (the previous ones are kept as *.bak-<date>);
#   2. creates config.env on the first install, filling in what it can detect
#      (the LXC running Mosquitto, Home Assistant and Zigbee2MQTT containers);
#      an existing config.env is never touched;
#   3. stores the MQTT credentials if given (mqtt.user / mqtt.pass, chmod 600);
#   4. installs the systemd units: daily check at 08:00 (+5 min after boot) and the
#      listener for approvals from the card / phone;
#   5. runs the first check and prints the result.
set -euo pipefail
SRC=$(cd "$(dirname "$0")" && pwd)
DIR=/opt/homelab-check
TS=$(date +%Y%m%d-%H%M%S)
MQ_USER="" MQ_PASS="" MQ_HOST="" START=1
while [[ $# -gt 0 ]]; do case $1 in
  --mqtt-user) MQ_USER=$2; shift 2 ;;
  --mqtt-pass) MQ_PASS=$2; shift 2 ;;
  --mqtt-host) MQ_HOST=$2; shift 2 ;;
  --no-start)  START=0; shift ;;
  *) echo "unknown option: $1" >&2; exit 2 ;;
esac; done

say(){ printf '\033[1;36m==>\033[0m %s\n' "$*"; }
warn(){ printf '\033[1;33m!!\033[0m %s\n' "$*"; }

[[ $EUID -eq 0 ]] || { echo "run as root on the Proxmox host" >&2; exit 1; }
command -v pveversion >/dev/null || { echo "this is not a Proxmox VE host (pveversion missing)" >&2; exit 1; }

say "Dependencies"
need=()
for b in jq curl perl smartctl:smartmontools sensors:lm-sensors; do
  cmd=${b%%:*}; pkg=${b#*:}; command -v "$cmd" >/dev/null || need+=("$pkg")
done
if ((${#need[@]})); then apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${need[@]}"; fi

say "Scripts -> $DIR"
mkdir -p "$DIR" /var/log/homelab-check /var/lib/homelab-check/pending
for f in lib.sh check.sh runbook.sh updates.sh agy-analyze.sh cleanup.sh weekly.sh frigate.sh wan-monitor.sh; do
  [[ -f $DIR/$f ]] && ! cmp -s "$SRC/$f" "$DIR/$f" && cp -p "$DIR/$f" "$DIR/$f.bak-$TS"
  install -m 0755 "$SRC/$f" "$DIR/$f"
done
install -m 0644 "$SRC/config.env.example" "$DIR/config.env.example"
install -m 0644 "$SRC/unifi.env.example" "$DIR/unifi.env.example"

set_cfg(){ sed -i "s|^$1=.*|$1=\"$2\"|" "$DIR/config.env"; }
if [[ ! -f $DIR/config.env ]]; then
  say "config.env (first install): detecting containers"
  cp "$DIR/config.env.example" "$DIR/config.env"
  chmod 600 "$DIR/config.env"
  for id in $(pct list | awk 'NR>1 && $2=="running"{print $1}'); do
    has(){ pct exec "$id" -- sh -c "command -v $1 >/dev/null 2>&1 || systemctl list-unit-files 2>/dev/null | grep -q '^$1'" 2>/dev/null; }
    if [[ -z $MQ_HOST ]] && has mosquitto && ! grep -q '^MQTT_CT="[0-9]' "$DIR/config.env"; then set_cfg MQTT_CT "$id"; echo "   MQTT broker: LXC $id"; fi
    if pct exec "$id" -- test -d /opt/zigbee2mqtt 2>/dev/null && ! grep -q '^Z2M_GUEST="[0-9]' "$DIR/config.env"; then
      set_cfg Z2M_GUEST "$id"; set_cfg Z2M_TOPIC zigbee2mqtt; echo "   Zigbee2MQTT: LXC $id"
    fi
    if pct config "$id" | grep -qE '^mp[0-9]+: /'; then
      cur=$(awk -F'"' '/^NO_SNAPSHOT=/{print $2}' "$DIR/config.env"); set_cfg NO_SNAPSHOT "${cur:+$cur }$id"
    fi
  done
  for id in $(qm list | awk 'NR>1{print $1}'); do
    if qm config "$id" | grep -qiE '^(name|description):.*(haos|home.?assistant)'; then set_cfg HA_GUEST "$id"; echo "   Home Assistant: VM $id (set HA_URL in config.env)"; fi
  done
  if [[ -n $MQ_HOST ]]; then set_cfg MQTT_CT ""; set_cfg MQTT_HOST "$MQ_HOST"; echo "   MQTT broker: $MQ_HOST"; fi
else
  say "config.env exists: left unchanged"
fi
# Broker not in a local container: the MQTT clients run on the host.
if ! grep -q '^MQTT_CT="\?[0-9]' "$DIR/config.env" && ! command -v mosquitto_pub >/dev/null; then
  say "Installing mosquitto-clients on the host (broker is not in a local container)"
  apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq mosquitto-clients
fi

if [[ -n $MQ_USER ]]; then echo -n "$MQ_USER" > "$DIR/mqtt.user"; chmod 600 "$DIR/mqtt.user"; fi
if [[ -n $MQ_PASS ]]; then echo -n "$MQ_PASS" > "$DIR/mqtt.pass"; chmod 600 "$DIR/mqtt.pass"; fi

say "systemd units"
for u in homelab-check.service homelab-check.timer homelab-actions.service homelab-wan.service homelab-wan@.service; do
  [[ -f /etc/systemd/system/$u ]] && ! cmp -s "$SRC/$u" "/etc/systemd/system/$u" && cp -p "/etc/systemd/system/$u" "/etc/systemd/system/$u.bak-$TS"
  install -m 0644 "$SRC/$u" "/etc/systemd/system/$u"
done
systemctl daemon-reload
systemctl enable -q homelab-check.timer homelab-actions.service
# WAN monitor: only with the UniFi gateway credentials (unifi.env); without them it stays off.
if [[ -s $DIR/unifi.env ]]; then systemctl enable -q homelab-wan.service; WAN_ON=1
else WAN_ON=0; echo "   WAN monitor off: copy $DIR/unifi.env.example to $DIR/unifi.env (chmod 600) and fill it in to turn it on"; fi
# one more instance per extra site: unifi-<site>.env -> homelab-wan@<site>.service
WAN_SITES=()
for f in "$DIR"/unifi-*.env; do [[ -s $f ]] || continue; x=$(basename "$f" .env); x=${x#unifi-}; WAN_SITES+=("$x"); systemctl enable -q "homelab-wan@$x.service"; done

if [[ ! -s $DIR/mqtt.pass ]]; then
  warn "No MQTT password yet. Create a user in your broker, then:"
  warn "  echo -n <user> > $DIR/mqtt.user; echo -n <password> > $DIR/mqtt.pass; chmod 600 $DIR/mqtt.*"
  warn "  (or run install.sh again with --mqtt-user / --mqtt-pass). Until then nothing reaches Home Assistant."
fi

if (( START )); then
  systemctl restart homelab-check.timer homelab-actions.service
  (( WAN_ON )) && systemctl restart homelab-wan.service
  for x in "${WAN_SITES[@]}"; do systemctl restart "homelab-wan@$x.service"; done
  say "First check"
  "$DIR/check.sh" || true
  say "Update candidates"
  "$DIR/updates.sh" ids | tr '\n' ' '; echo
fi

cat <<EOF

Done. Next:
  - review $DIR/config.env (HA_URL, FRIGATE_URL, UPDATES_EXCLUDE, ...) and run $DIR/check.sh again;
  - in Home Assistant, sensor.homelab_check_homelab_status appears through MQTT discovery;
  - add the card (custom:homelab-stats-card) and, for phone alerts and approvals,
    the automations in examples/ (change notify.mobile_app_... to your phone).
EOF
