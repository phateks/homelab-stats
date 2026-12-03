# homelab-check: shared settings and helpers, sourced by every script.
# Settings live in /opt/homelab-check/config.env (see config.env.example).
# Every setting has a default here; an empty value turns that check or action off.

DIR=${DIR:-/opt/homelab-check}
OUT=${OUT:-/var/log/homelab-check}
NODE=$(hostname)

# ---- defaults (generic) ----
MQTT_CT=""                 # LXC that runs the Mosquitto broker (commands run inside it with pct exec)
MQTT_HOST=127.0.0.1        # broker address: inside MQTT_CT, or from the host when MQTT_CT is empty
MQTT_PORT=1883
HA_URL=""                  # e.g. http://192.168.1.10:8123  (empty = no Home Assistant check)
HA_GUEST=""                # VM/LXC id that runs Home Assistant (root-cause grouping)
FRIGATE_URL=""             # e.g. http://192.168.1.20:5000  (empty = no Frigate checks)
FRIGATE_GUEST=""
Z2M_TOPIC=""               # e.g. zigbee2mqtt  (empty = no Zigbee2MQTT check)
Z2M_GUEST=""               # LXC with Zigbee2MQTT (enables the restart_z2m action)
Z2M_SERVICE=zigbee2mqtt
MQTT_SERVICE=mosquitto
PING_HOST=1.1.1.1
THIN_POOL=pve/data
WARN_PCT=85
CRIT_PCT=95
CPU_TEMP_WARN=74
CPU_TEMP_CRIT=80
AGY_CT=""                  # LXC with the agy CLI (empty = no agy analysis)
AGY_MODEL=gemini-4-hydrogen-medium
HOMELAB_DESC="un homelab Proxmox VE"
UPDATE_COMPONENTS=""       # explicit update rules; everything else is discovered
UPDATES_EXCLUDE=""         # guest ids to leave out of updates
NO_SNAPSHOT=""             # containers updated without a snapshot (host bind mounts)
UPDATES_DISCOVER=1         # 1 = add running LXCs that have no explicit rule

[[ -r $DIR/config.env ]] && . "$DIR/config.env"

MQTT_U=$(cat "$DIR/mqtt.user" 2>/dev/null || echo homelab)
MQTT_P=$(cat "$DIR/mqtt.pass" 2>/dev/null)

# mqtt_run <mosquitto_pub|mosquitto_sub> args... : runs the client inside MQTT_CT, or on the host.
mqtt_run(){
  local bin=$1; shift
  if [[ -n $MQTT_CT ]]; then pct exec "$MQTT_CT" -- "$bin" -h "$MQTT_HOST" -p "$MQTT_PORT" -u "$MQTT_U" -P "$MQTT_P" "$@"
  else "$bin" -h "$MQTT_HOST" -p "$MQTT_PORT" -u "$MQTT_U" -P "$MQTT_P" "$@"; fi
}
