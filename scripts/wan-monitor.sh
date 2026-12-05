#!/bin/bash
# wan-monitor — WAN, trafic, port WAN, speedtest si VPN de pe gateway-ul UniFi, prin API-ul local.
# Ruleaza continuu (homelab-wan.service). Datele de acces: /opt/homelab-check/unifi.env (chmod 600):
#   UNIFI_HOST=192.168.0.1  UNIFI_SITE=default  UNIFI_USER=...  UNIFI_PASS=...
# Publica pe MQTT (HA le vede prin discovery):
#   homelab/wan/live   la WAN_LIVE_S (10 s): {"down":Mbps,"up":Mbps}       -> sensor.homelab_check_wan_download / _upload
#   homelab/wan/state  la WAN_STATE_S (60 s): stare + detalii (atribute)   -> sensor.homelab_check_wan
# Mai multe gateway-uri: o instanta pe fiecare, cu WAN_ID (ex. dobro) si UNIFI_ENV=/opt/homelab-check/unifi-dobro.env
# (homelab-wan@dobro.service) -> topicuri homelab/wan_dobro/... si senzori sensor.homelab_check_wan_dobro*.
# SITE_PING="Dobro=192.168.1.100 Alt=10.0.0.1" (in unifi.env): ping la fiecare WAN_STATE_S spre alte site-uri
# (ex. prin Site Magic); starea si latenta apar in atributul sites, iar caderile lor in istoricul de caderi.
# Consumul pe zi/luna e calculat din contorii portului WAN (tine cont de restartul gateway-ului).
# Caderile WAN se detecteaza din starea WAN la fiecare citire si se scriu in /var/log/homelab-check/wan-events.jsonl.
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
ENV=${UNIFI_ENV:-$DIR/unifi.env}
[[ -r $ENV ]] || { echo "lipseste $ENV"; exit 1; }
. "$ENV"
: "${UNIFI_HOST:?}" "${UNIFI_USER:?}" "${UNIFI_PASS:?}"
SITE=${UNIFI_SITE:-default}
WID=${WAN_ID:-}; SFX=${WID:+_$WID}; NAME=${WAN_NAME:-${WID^}}
LIVE_S=${WAN_LIVE_S:-10}; STATE_S=${WAN_STATE_S:-60}
STATE=/var/lib/homelab-check/wan$SFX.json
EVENTS=/var/log/homelab-check/wan$SFX-events.jsonl
B="https://$UNIFI_HOST"
RUN=$(mktemp -d); trap 'rm -rf "$RUN"; kill 0 2>/dev/null' EXIT
JAR=$RUN/jar; HDR=$RUN/hdr; CSRF=""
mkdir -p "$(dirname "$STATE")" "$(dirname "$EVENTS")"

log(){ echo "$(date -Is) $*" >&2; }

login(){
  local code
  code=$(jq -n --arg u "$UNIFI_USER" --arg p "$UNIFI_PASS" '{username:$u,password:$p}' | \
    curl -sk -m10 -c "$JAR" -D "$HDR" -o "$RUN/login" -w '%{http_code}' -H 'Content-Type: application/json' --data @- "$B/api/auth/login")
  if [[ $code != 200 ]]; then
    log "login esuat (HTTP $code: $(jq -r '.message // .code // empty' "$RUN/login" 2>/dev/null)); reincerc peste 5 minute"
    return 1
  fi
  CSRF=$(awk 'tolower($1)=="x-csrf-token:"{print $2}' "$HDR" | tr -d '\r')
  log "login ok"
}
api(){ # path -> JSON pe stdout; relogin la 401
  local code
  code=$(curl -sk -m15 -b "$JAR" -H "X-CSRF-Token: $CSRF" -o "$RUN/resp" -w '%{http_code}' "$B/proxy/network/api/s/$SITE/$1")
  if [[ $code == 401 ]]; then login || return 1
    code=$(curl -sk -m15 -b "$JAR" -H "X-CSRF-Token: $CSRF" -o "$RUN/resp" -w '%{http_code}' "$B/proxy/network/api/s/$SITE/$1"); fi
  [[ $code == 200 ]] || { log "API $1: HTTP $code"; return 1; }
  cat "$RUN/resp"
}

discovery(){
  local dev='{"identifiers":["homelab_check"],"name":"Homelab check","manufacturer":"phateks"}'
  jq -nc --argjson d "$dev" --arg s "$SFX" --arg nm "$NAME" '{name:("WAN"+(if $nm != "" then " "+$nm else "" end)),unique_id:("homelab_wan"+$s),state_topic:("homelab/wan"+$s+"/state"),value_template:"{{ value_json.status }}",
    json_attributes_topic:("homelab/wan"+$s+"/state"),icon:"mdi:wan",device:$d}' | mqtt_run mosquitto_pub -r -t "homeassistant/sensor/homelab_wan$SFX/config" -s
  for x in download:down:mdi:download upload:up:mdi:upload; do IFS=: read -r n k i1 i2 <<<"$x"
    jq -nc --argjson d "$dev" --arg n "$n" --arg k "$k" --arg i "$i1:$i2" --arg s "$SFX" --arg nm "$NAME" '{name:("WAN "+(if $nm != "" then $nm+" " else "" end)+$n),unique_id:("homelab_wan"+$s+"_"+$n),state_topic:("homelab/wan"+$s+"/live"),
      value_template:("{{ value_json."+$k+" }}"),unit_of_measurement:"Mbit/s",device_class:"data_rate",state_class:"measurement",
      suggested_display_precision:1,icon:$i,expire_after:120,device:$d}' | mqtt_run mosquitto_pub -r -t "homeassistant/sensor/homelab_wan${SFX}_$n/config" -s
  done
  for x in today:"WAN azi" month:"WAN luna"; do n=${x%%:*}; t=${x#*:}
    jq -nc --argjson d "$dev" --arg n "$n" --arg t "$t" --arg s "$SFX" --arg nm "$NAME" '{name:(if $nm != "" then ($t | sub("^WAN ";"WAN "+$nm+" ")) else $t end),unique_id:("homelab_wan"+$s+"_"+$n),state_topic:("homelab/wan"+$s+"/state"),
      value_template:("{{ (value_json.usage."+$n+".rx + value_json.usage."+$n+".tx) | float(0) }}"),unit_of_measurement:"GB",device_class:"data_size",
      state_class:"total_increasing",suggested_display_precision:2,icon:"mdi:database-arrow-down",device:$d}' \
      | mqtt_run mosquitto_pub -r -t "homeassistant/sensor/homelab_wan${SFX}_$n/config" -s
  done
}

# ---------- stare persistenta ----------
[[ -s $STATE ]] || echo '{}' > "$STATE"
st(){ jq -c "$1" "$STATE"; }

# contori portului WAN -> totaluri monotone (adauga offset cand gateway-ul s-a repornit)
usage(){ # rx_bytes tx_bytes -> actualizeaza $STATE, scoate {today,month,days}
  local rx=$1 tx=$2 d m
  d=$(date +%F); m=$(date +%Y-%m)
  jq -c --argjson rx "$rx" --argjson tx "$tx" --arg d "$d" --arg m "$m" '
    def gb: (. / 1e9 * 100 | round) / 100;
    .c //= {} | .c as $c
    | (if ($c.last_rx // 0) > $rx then (.c.off_rx = (($c.off_rx // 0) + $c.last_rx)) else . end)
    | (if ($c.last_tx // 0) > $tx then (.c.off_tx = ((.c.off_tx // 0) + $c.last_tx)) else . end)
    | .c.last_rx = $rx | .c.last_tx = $tx
    | ((.c.off_rx // 0) + $rx) as $RX | ((.c.off_tx // 0) + $tx) as $TX
    | (if .c.day != $d then
         (if .c.day then .days = ((.days // []) + [{d:.c.day, rx:(($RX - .c.day_rx)|gb), tx:(($TX - .c.day_tx)|gb)}])[-35:] else . end)
         | .c.day = $d | .c.day_rx = $RX | .c.day_tx = $TX
       else . end)
    | (if .c.month != $m then .c.month = $m | .c.month_rx = $RX | .c.month_tx = $TX else . end)
    | .usage = {today:{rx:(($RX - .c.day_rx)|gb), tx:(($TX - .c.day_tx)|gb)},
                month:{rx:(($RX - .c.month_rx)|gb), tx:(($TX - .c.month_tx)|gb)}}' "$STATE" > "$STATE.tmp" && mv "$STATE.tmp" "$STATE"
}

# varfuri pe 24h in grupuri de 5 minute
peaks(){ # down up (Mbps)
  local b=$(( $(date +%s) / 300 * 300 ))
  jq -c --argjson b "$b" --argjson dn "$1" --argjson up "$2" --argjson cut "$(( $(date +%s) - 86400 ))" '
    .p = ([(.p // [])[] | select(.[0] >= $cut)] | if (length > 0 and .[-1][0] == $b)
          then .[-1] = [$b, ([.[-1][1], $dn] | max), ([.[-1][2], $up] | max)] else . + [[$b, $dn, $up]] end)' \
    "$STATE" > "$STATE.tmp" && mv "$STATE.tmp" "$STATE"
}

outage(){ # status curent (ok/down) -> eveniment la schimbare
  local now prev since
  now=$(date +%s); prev=$(jq -r '.wan_status // "ok"' "$STATE"); since=$(jq -r '.wan_since // 0' "$STATE")
  if [[ $1 != "$prev" ]]; then
    if [[ $1 == down ]]; then log "WAN cazut"
    else
      jq -nc --arg ts "$(date -Is -d "@$since")" --argjson t "$since" --argjson s "$(( now - since ))" '{ts:$ts,t:$t,event:"offline",duration_s:$s}' >> "$EVENTS"
      log "WAN revenit dupa $(( now - since )) s"
    fi
    jq -c --arg s "$1" --argjson t "$now" '.wan_status=$s | .wan_since=$t' "$STATE" > "$STATE.tmp" && mv "$STATE.tmp" "$STATE"
  fi
}

# alte site-uri (SITE_PING="Nume=host ..."): ping la fiecare citire de stare, cu cadere/revenire in istoric
sites(){
  local spec n hst out loss avg up now prev since items=()
  now=$(date +%s)
  for spec in ${SITE_PING:-}; do
    n=${spec%%=*}; hst=${spec#*=}; [[ -n $n && -n $hst ]] || continue
    out=$(ping -c3 -W2 -q "$hst" 2>/dev/null)
    loss=$(grep -oE '[0-9.]+% packet loss' <<<"$out" | cut -d% -f1); avg=$(awk -F/ '/^rtt/{printf "%.0f", $5}' <<<"$out")
    up=false; [[ -n $avg ]] && up=true
    prev=$(jq -r --arg n "$n" '.site_up[$n] // "true"' "$STATE"); since=$(jq -r --arg n "$n" '.site_since[$n] // 0' "$STATE")
    if [[ $up != "$prev" ]]; then
      if [[ $up == true && $since != 0 ]]; then
        jq -nc --arg ts "$(date -Is -d "@$since")" --argjson t "$since" --argjson s "$(( now - since ))" --arg n "$n" '{ts:$ts,t:$t,event:"site_offline",site:$n,duration_s:$s}' >> "$EVENTS"
        log "$n revenit dupa $(( now - since )) s"
      else log "$n nu raspunde"; fi
      jq -c --arg n "$n" --argjson u "$up" --argjson t "$now" '.site_up[$n]=$u | .site_since[$n]=$t' "$STATE" > "$STATE.tmp" && mv "$STATE.tmp" "$STATE"
      since=$now
    fi
    items+=("$(jq -nc --arg n "$n" --arg h "$hst" --argjson u "$up" --arg l "${avg:-}" --arg p "${loss:-100}" --argjson s "$since" \
      '{name:$n,host:$h,up:$u,latency:($l|tonumber? // null),loss:($p|tonumber? // 100),since:(if $s > 0 then $s else null end)}')")
  done
  printf '%s\n' "${items[@]}" | jq -sc 'map(select(. != null))'
}

state_json(){ # health device netconf vpnusers -> JSON pentru homelab/wan/state
  local cut; cut=$(date -d '-7 days' +%s)
  jq -nc --slurpfile h "$RUN/health" --slurpfile dv "$RUN/device" --slurpfile nc "$RUN/netconf" --slurpfile vu "$RUN/vpnusers" --slurpfile si "$RUN/sites" \
    --slurpfile s "$STATE" --slurpfile ev <(tail -n 200 "$EVENTS" 2>/dev/null | jq -s . 2>/dev/null || echo '[]') --argjson cut "$cut" '
    def mbps: ((. // 0) * 8 / 1e6 * 10 | round) / 10;
    def sub($n): ($h[0].data // [] | map(select(.subsystem == $n)) | .[0] // {});
    (sub("wan")) as $w | (sub("www")) as $x | (sub("vpn")) as $v
    | ($dv[0].data // [] | map(select(.type == "udm" or .type == "ugw" or .type == "uxg")) | .[0] // {}) as $g
    | ($g.wan1 // {}) as $p | ($w.uptime_stats.WAN // {}) as $u | $s[0] as $S
    | ([$ev[0][]? | select((.t // 0) >= $cut)] | reverse) as $events
    | {
        ts: (now | todate),
        status: (if $S.wan_status == "down" then "offline" elif ($w.status // "") != "ok" then "degradat" else "online" end),
        isp: ($w.isp_name // null), ip: ($p.ip // $w.wan_ip // null), type: (if ($p.uplink_ifname // "") | startswith("ppp") then "PPPoE" else ($p.type // null) end),
        uptime_s: ($u.uptime // null), availability: ($u.availability // $p.availability // null), latency: ($u.latency_average // $p.latency // null),
        monitors: [($u.monitors // [])[] | {target, latency: .latency_average, availability}],
        down: ($p["rx_bytes-r"] // $w["rx_bytes-r"] | mbps), up: ($p["tx_bytes-r"] // $w["tx_bytes-r"] | mbps),
        peak24: {down: ([($S.p // [])[][1]] | max // 0), up: ([($S.p // [])[][2]] | max // 0)},
        spark: [($S.p // [])[-48:][] | .[1]],
        usage: ($S.usage // {}), days: (($S.days // [])[-31:]),
        port: {idx: $p.port_idx, name: $p.name, speed: $p.speed, full_duplex: $p.full_duplex, media: $p.media, up: $p.up,
               rx_errors: $p.rx_errors, tx_errors: $p.tx_errors, rx_dropped: $p.rx_dropped, tx_dropped: $p.tx_dropped},
        speedtest: (if ($x.speedtest_lastrun // 0) > 0 then {down: $x.xput_down, up: $x.xput_up, ping: $x.speedtest_ping,
               at: ($x.speedtest_lastrun | todate), status: $x.speedtest_status} else null end),
        outages: $events[:10], outages_24h: ([$events[] | select((.site | not) and (.t // 0) >= (now - 86400))] | length),
        sites: ($si[0] // []),
        vpn: {
          openvpn: [($nc[0].data // [])[] | select(.vpn_type == "openvpn-server") | {name, enabled}],
          active: ($v.remote_user_num_active // 0), rx_bytes: $v.remote_user_rx_bytes, tx_bytes: $v.remote_user_tx_bytes,
          clients: [($vu[0].data // [])[] | {name: (.name // .username // .user_name // .client_name // "?"),
                     ip: (.ip // .assigned_ip // .local_ip // .ip_address // null), since: (.connected_at // .assoc_time // .start // null),
                     uptime: (.uptime // null), rx: (.rx_bytes // null), tx: (.tx_bytes // null)}],
          site_to_site: {active: ($v.site_to_site_num_active // 0), inactive: ($v.site_to_site_num_inactive // 0)}
        }
      }'
}

# ---------- bucla ----------
until login; do sleep 300; done
discovery
exec 5> >(mqtt_run mosquitto_pub -l -t "homelab/wan$SFX/live")
next_state=0
while :; do
  t0=$(date +%s)
  if api stat/health > "$RUN/health"; then
    wst=$(jq -r '.data[] | select(.subsystem=="wan") | .status' "$RUN/health")
    dn=$(jq '[.data[] | select(.subsystem=="wan") | .["rx_bytes-r"] // 0][0] * 8 / 1e6 * 10 | round / 10' "$RUN/health")
    up=$(jq '[.data[] | select(.subsystem=="wan") | .["tx_bytes-r"] // 0][0] * 8 / 1e6 * 10 | round / 10' "$RUN/health")
    if [[ $wst == ok ]]; then outage ok; else outage down; fi
    echo "{\"down\":$dn,\"up\":$up}" >&5
    peaks "$dn" "$up"
    if (( t0 >= next_state )); then
      api stat/device > "$RUN/device" || echo '{}' > "$RUN/device"
      api rest/networkconf > "$RUN/netconf" || echo '{}' > "$RUN/netconf"
      api stat/remoteuservpn > "$RUN/vpnusers" || echo '{}' > "$RUN/vpnusers"
      sites > "$RUN/sites" 2>/dev/null || echo '[]' > "$RUN/sites"
      read -r rx tx < <(jq -r '[.data[] | select(.type=="udm" or .type=="ugw" or .type=="uxg")][0].wan1 | "\(.rx_bytes // 0) \(.tx_bytes // 0)"' "$RUN/device")
      [[ ${rx:-0} != 0 ]] && usage "$rx" "$tx"
      state_json > "$RUN/state.json" && cp "$RUN/state.json" "${STATE%.json}-last.json"
      mqtt_run mosquitto_pub -r -t "homelab/wan$SFX/state" -s < "$RUN/state.json"
      next_state=$(( t0 + STATE_S ))
    fi
  else
    : # API indisponibil: nu e neaparat o cadere WAN, nu schimb starea
  fi
  sleep $(( LIVE_S - ($(date +%s) - t0) > 1 ? LIVE_S - ($(date +%s) - t0) : 1 ))
done
