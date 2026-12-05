#!/bin/bash
# homelab-check — verificare zilnica a homelab-ului, fara AI.
# Scrie /var/log/homelab-check/AAAA-LL-ZZ.json (+ latest.json) si publica pe MQTT
# (retained) -> HA il vede prin MQTT discovery ca sensor.homelab_status.
# Parola MQTT se citeste din /opt/homelab-check/mqtt.pass (chmod 600). Fara ea, nu publica.
# Setarile (HA, Frigate, Zigbee2MQTT, broker MQTT, praguri) sunt in config.env.
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
mkdir -p "$OUT"

C=()
add(){ C+=("$(jq -nc --arg id "$1" --arg t "$2" --arg s "$3" --arg v "$4" --arg d "${5:-}" '{id:$id,title:$t,status:$s,value:$v,detail:$d}')"); }
lvl(){ if (( $1 >= CRIT_PCT )); then echo crit; elif (( $1 >= WARN_PCT )); then echo warn; else echo ok; fi; }
mqtt_pub(){ mqtt_run mosquitto_pub -r -t "$1" -s; }

# --- Guest-uri: oprit + onboot=1 => critic
for id in $(qm list | awk 'NR>1{print $1}'); do
  cfg=$(qm config "$id"); n=$(awk '/^name:/{print $2}' <<<"$cfg"); ob=$(awk '/^onboot:/{print $2}' <<<"$cfg")
  s=$(qm status "$id" | awk '{print $2}'); st=ok; [[ $s != running && ${ob:-0} == 1 ]] && st=crit
  add "guest_$id" "VM $id $n" "$st" "$s"
done
for id in $(pct list | awk 'NR>1{print $1}'); do
  cfg=$(pct config "$id"); n=$(awk '/^hostname:/{print $2}' <<<"$cfg"); ob=$(awk '/^onboot:/{print $2}' <<<"$cfg")
  s=$(pct status "$id" | awk '{print $2}'); st=ok; [[ $s != running && ${ob:-0} == 1 ]] && st=crit
  add "guest_$id" "LXC $id $n" "$st" "$s"
done

# --- Memorie host
read -r tot avail <<<"$(free -m | awk '/^Mem:/{print $2, $7}')"
up=$(( (tot-avail)*100/tot )); add mem "RAM host" "$(lvl $up)" "$up%" "$((avail/1024)) GB disponibil din $((tot/1024))"
read -r stot sused <<<"$(free -m | awk '/^Swap:/{print $2, $3}')"
sp=0; (( stot > 0 )) && sp=$(( sused*100/stot )); st=ok; (( sp >= 50 )) && st=warn; (( sp >= 90 )) && st=crit
add swap "Swap host" "$st" "$sp%" "${sused} MB folositi"

# --- OOM in ultimele 24h
oom=$(journalctl -k --since -24h --no-pager 2>/dev/null | grep -ci "out of memory")
st=ok; (( oom > 0 )) && st=crit
add oom "OOM kernel (24h)" "$st" "$oom" "$(journalctl -k --since -24h --no-pager 2>/dev/null | grep -i 'killed process' | tail -3 | sed 's/.*Killed/Killed/' | tr '\n' ';')"

# --- Storage-uri Proxmox + root
while read -r name type status total used avail pct; do
  if [[ $status != active ]]; then add "store_$name" "Storage $name" crit "$status"; continue; fi
  p=${pct%%.*}; p=${p%\%}; add "store_$name" "Storage $name" "$(lvl "$p")" "$p%" "$((avail/1024/1024)) GB liber"
done < <(pvesm status | awk 'NR>1')
rp=$(df --output=pcent / | tail -1 | tr -dc 0-9); add rootfs "Disk root host" "$(lvl "$rp")" "$rp%"

# --- SMART (doar discurile care raporteaza)
for d in $(lsblk -dno NAME,TYPE | awk '$2=="disk"{print $1}'); do
  h=$(smartctl -H "/dev/$d" 2>/dev/null)
  if grep -qE "PASSED|: OK" <<<"$h"; then add "smart_$d" "SMART $d" ok "ok"
  elif grep -qi "FAILED" <<<"$h"; then add "smart_$d" "SMART $d" crit "FAILED"
  fi
done

# --- Temperatura CPU
t=$(sensors 2>/dev/null | awk '/^Package id 0/{gsub(/[+°C]/,"",$4); print int($4)}')
if [[ -n $t ]]; then st=ok; (( t >= CPU_TEMP_WARN )) && st=warn; (( t >= CPU_TEMP_CRIT )) && st=crit; add cpu_temp "Temperatura CPU" "$st" "${t}°C"; fi

# --- Unitati systemd cazute
f=$(systemctl --failed --no-legend --plain | awk '{print $1}' | tr '\n' ' ' | sed 's/ $//')
st=ok; [[ -n $f ]] && st=warn; add systemd "Servicii systemd host" "$st" "$(wc -w <<<"$f") cazute" "$f"

# --- Ultimul backup vzdump
# istoricul complet al nodului (lista /cluster/tasks tine doar ultimele ~25 de task-uri)
vz=$(pvesh get "/nodes/$(hostname)/tasks" --typefilter vzdump --limit 1 --output-format json 2>/dev/null | jq -c '.[0] // empty')
if [[ -n $vz && $vz != null ]]; then
  # zile calendaristice (ieri 04:00 = "ieri", nu "azi")
  age=$(( ( $(date -d "$(date +%F)" +%s) - $(date -d "$(date -d "@$(jq -r .starttime <<<"$vz")" +%F)" +%s) ) / 86400 )); vst=$(jq -r .status <<<"$vz")
  st=ok; (( age > 8 )) && st=warn; [[ $vst == WARNINGS* ]] && st=warn; [[ $vst != OK && $vst != WARNINGS* ]] && st=crit
  case $age in 0) when=azi;; 1) when=ieri;; *) when="acum ${age} zile";; esac
  add vzdump "Ultimul backup" "$st" "$when" "status $vst"
else add vzdump "Ultimul backup" warn "niciunul"; fi

# --- Internet
pg=$(ping -c3 -W2 -q "$PING_HOST" 2>/dev/null | awk -F/ '/rtt/{print int($5)}')
if [[ -z $pg ]]; then add internet "Internet" crit "offline"
else st=ok; (( pg > 100 )) && st=warn; add internet "Internet" "$st" "${pg} ms"; fi

# --- WAN (homelab-wan.service / homelab-wan@<site>.service: API-ul gateway-urilor UniFi) — doar daca e configurat (unifi*.env)
for envf in "$DIR"/unifi.env "$DIR"/unifi-*.env; do
  [[ -r $envf ]] || continue
  site=$(basename "$envf" .env); site=${site#unifi}; site=${site#-}          # "" pentru gateway-ul principal, "dobro" etc.
  sx=${site:+_$site}; lbl=${site:+ ${site^}}
  unit=homelab-wan.service; [[ -n $site ]] && unit="homelab-wan@$site.service"
  W=/var/lib/homelab-check/wan$sx-last.json
  if ! systemctl is-active --quiet "$unit"; then add "wan${sx}_monitor" "Monitor WAN$lbl" warn "oprit" "$unit nu ruleaza (verifica $(basename "$envf") si journalctl -u $unit)"; continue; fi
  if [[ ! -s $W ]] || (( $(date +%s) - $(stat -c %Y "$W") > 600 )); then add "wan${sx}_monitor" "Monitor WAN$lbl" warn "fara date" "nu a mai citit gateway-ul de peste 10 minute"; continue; fi
  n=$(jq -r '.outages_24h // 0' "$W"); secs=$(jq -r '[.outages[]? | select((.site | not) and (.t // 0) >= (now - 86400)) | .duration_s] | add // 0' "$W")
  st=ok; (( n > 0 )) && st=warn; (( n >= 5 || secs >= 1800 )) && st=crit
  add "wan${sx}_outages" "Caderi WAN$lbl (24h)" "$st" "$n" "$( (( n > 0 )) && echo "offline in total $((secs/60)) min $((secs%60)) s; ultima: $(jq -r '[.outages[] | select(.site | not)][0].ts' "$W")")"
  E=/var/lib/homelab-check/wan$sx-port-errors; cur=$(jq -r '[.port.rx_errors,.port.tx_errors,.port.rx_dropped,.port.tx_dropped] | map(. // 0) | add' "$W")
  prev=$(cat "$E" 2>/dev/null || echo "$cur"); echo "$cur" > "$E"
  d=$(( cur > prev ? cur - prev : 0 )); st=ok; (( d > 0 )) && st=warn; (( d > 1000 )) && st=crit
  add "wan${sx}_port" "Port WAN$lbl" "$st" "$(jq -r '"\(.port.speed // "?") Mbps\(if .port.full_duplex then " FD" else "" end)"' "$W")" "$( (( d > 0 )) && echo "$d erori/pierderi noi de la verificarea anterioara")"
  for row in $(jq -r '.sites[]? | "\(.name)|\(.up)|\(.latency // "")|\(.loss // 0)"' "$W"); do
    IFS='|' read -r sn su sl sp <<<"$row"
    if [[ $su == true ]]; then st=ok; (( ${sp%.*} > 0 )) && st=warn; add "wan_site_${sn,,}" "Legatura $sn" "$st" "${sl} ms" "$( (( ${sp%.*} > 0 )) && echo "${sp}% pierderi la ping")"
    else add "wan_site_${sn,,}" "Legatura $sn" crit "offline" "nu raspunde la ping ($(jq -r --arg n "$sn" '.sites[] | select(.name==$n) | .host' "$W"))"; fi
  done
done

# --- Home Assistant
if [[ -n $HA_URL ]]; then
  hc=$(curl -s -o /dev/null -w '%{http_code}' -m5 "$HA_URL/manifest.json")
  st=ok; [[ $hc != 200 ]] && st=crit; add ha "Home Assistant" "$st" "HTTP $hc"
fi

# --- Zigbee2MQTT (prin broker)
if [[ -n $MQTT_P && -n $Z2M_TOPIC ]]; then
  z=$(mqtt_run mosquitto_sub -C 1 -W 4 -t "$Z2M_TOPIC/bridge/state" 2>/dev/null)
  if [[ -z $z ]]; then add z2m "Zigbee2MQTT" crit "fara raspuns" "broker sau bridge indisponibil"
  else zs=$(jq -r '.state? // .' <<<"$z" 2>/dev/null); st=ok; [[ $zs != online ]] && st=crit; add z2m "Zigbee2MQTT" "$st" "$zs"; fi
fi

# --- Frigate
fs=""; [[ -n $FRIGATE_URL ]] && fs=$(curl -s -m5 "$FRIGATE_URL/api/stats")
if [[ -z $FRIGATE_URL ]]; then :
elif [[ -z $fs ]]; then add frigate "Frigate" crit "nu raspunde"
else
  add frigate "Frigate" ok "online"
  while read -r cam fps; do
    st=ok; awk "BEGIN{exit !($fps < 1)}" && st=crit; add "cam_$cam" "Camera $cam" "$st" "$fps fps"
  done < <(jq -r '.cameras|to_entries[]|"\(.key) \(.value.camera_fps)"' <<<"$fs")
  while read -r det ms; do
    st=ok; awk "BEGIN{exit !($ms > 100)}" && st=warn; add "det_$det" "Detector $det" "$st" "$ms ms"
  done < <(jq -r '.detectors|to_entries[]|"\(.key) \(.value.inference_speed)"' <<<"$fs")
  rec=$(jq -r '.service.storage["/media/frigate/recordings"]|(.used*100/.total|floor)' <<<"$fs")
  add frigate_disk "Disk inregistrari" ok "$rec%" "Frigate sterge singur inregistrarile vechi"
fi

# --- LVM thin pool (unde stau discurile si snapshot-urile)
tp=""; [[ -n $THIN_POOL ]] && tp=$(lvs --noheadings -o data_percent "$THIN_POOL" 2>/dev/null | tr -d ' ' | cut -d. -f1)
if [[ -n $tp ]]; then add lvm_thin "Thin pool ${THIN_POOL#*/}" "$(lvl "$tp")" "$tp%" "discuri + snapshot-uri"; fi

# --- Update-uri (informativ, nu intra in probleme)
UPD=$("$DIR/updates.sh" check 2>/dev/null)
[[ -n $UPD ]] || UPD='[]'

# --- Asamblare raport
# Grupare dupa cauza: o problema are "parent" daca ceva de care depinde e si el cazut
# (ex. camerele depind de Frigate, Frigate de VM 111). Cardul si notificarea arata doar
# cauzele, cu efectele dedesubt; n_crit/n_warn numara doar cauzele.
g(){ [[ -n $1 ]] && echo "guest_$1"; }
J=$(printf '%s\n' "${C[@]}" | jq -sc --arg ts "$(date -Is)" \
  --arg fg "$(g "$FRIGATE_GUEST")" --arg zg "$(g "$Z2M_GUEST")" --arg mg "$(g "$MQTT_CT")" --arg hg "$(g "$HA_GUEST")" '
  def deps($id):
    (if ($id|startswith("cam_")) or ($id|startswith("det_")) or $id=="frigate_disk" then ["frigate",$fg]
    elif $id=="frigate" then [$fg]
    elif $id=="z2m" then [$zg,$mg]
    elif $id=="ha" then [$hg]
    else [] end) | map(select(. != ""));
  (map({key:.id,value:.status})|from_entries) as $st
  | def parent($id): [deps($id)[] | select(($st[.] // "ok") != "ok")][0];
    def root($id): parent($id) as $p | if $p == null then $id else root($p) end;
  map(if .status != "ok" and parent(.id) != null then . + {parent: root(.id)} else . end) as $checks
  | [$checks[] | select(.status != "ok")] as $bad
  | [$bad[] | select(.parent == null)
      | . as $r | . + {effects: [$bad[] | select(.parent == $r.id) | "\(.title): \(.value)"]}] as $roots
  | {
      ts: $ts,
      overall: (if any($bad[]; .status=="crit") then "crit" elif ($bad|length) > 0 then "warn" else "ok" end),
      n_crit: ([$roots[] | select(.status=="crit")] | length),
      n_warn: ([$roots[] | select(.status=="warn")] | length),
      problems: $roots,
      checks: $checks
    }')
D=$(date +%F)
echo "$J" > "$OUT/$D.json"; ln -sf "$D.json" "$OUT/latest.json"
find "$OUT" -name '20*.json' -mtime +30 -delete
# Istoric: ultimele 7 rapoarte zilnice (rezumat), pentru cardul din HA.
H=$(ls "$OUT"/20*.json 2>/dev/null | sort | tail -7 | xargs -r -n1 jq -c '{date:(.ts[0:10]),overall,n_crit,n_warn,titles:[.problems[]?.title]}' | jq -sc .)
J=$(jq -c --argjson h "${H:-[]}" --argjson u "$UPD" '.history = $h | .updates = $u' <<<"$J")
echo "$J" > "$OUT/$D.json"

# --- MQTT discovery + stare (retained)
if [[ -n $MQTT_P ]]; then
  jq -nc '{name:"Homelab status",unique_id:"homelab_check_status",object_id:"homelab_status",
    state_topic:"homelab/check/state",value_template:"{{ value_json.overall }}",
    json_attributes_topic:"homelab/check/state",icon:"mdi:server",
    device:{identifiers:["homelab_check"],name:"Homelab check",manufacturer:"phateks"}}' \
    | mqtt_pub homeassistant/sensor/homelab_check/config
  echo "$J" | mqtt_pub homelab/check/state
else
  echo "mqtt.pass lipseste: raportul NU a fost publicat in HA" >&2
fi
echo "$J" | jq -r '"\(.ts) overall=\(.overall) crit=\(.n_crit) warn=\(.n_warn)"'
