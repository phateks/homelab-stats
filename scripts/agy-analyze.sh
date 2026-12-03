#!/bin/bash
# agy-analyze — dupa verificarea de la 08:00, daca raportul are probleme, strange contextul
# relevant (loguri, stari), il curata de secrete si il da lui agy (LXC-ul din AGY_CT) sa-l analizeze.
#
# agy NU are acces la Proxmox, la HA sau la retea interna: primeste totul in prompt, ruleaza
# cu --sandbox --mode plan, fara permisiuni la unelte, si trebuie sa raspunda intr-un JSON fix.
# Propunerea lui merge prin runbook.sh cu --by agy, deci cere MEREU aprobarea ta.
#
# Utilizare:
#   agy-analyze.sh                     # dupa check.sh; nu face nimic daca totul e ok
#   agy-analyze.sh --force             # analizeaza si cand e ok
#   agy-analyze.sh --report fisier     # foloseste alt raport (test)
#   agy-analyze.sh --dry-run           # arata doar ce primeste agy, nu ruleaza agy
#   agy-analyze.sh --weekly            # raportul saptamanal (automat in WEEKLY_DAYS, implicit luni si vineri)
#   agy-analyze.sh --no-weekly         # doar analiza problemelor, chiar daca e luni/vineri
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
AOUT=$OUT/agy
MODEL=$AGY_MODEL
MAX_CONTEXT=40000
# Fara AGY_CT in config.env, analiza agy e oprita.
[[ -n $AGY_CT ]] || { echo "agy nu e configurat (AGY_CT gol in config.env)"; exit 0; }
mkdir -p "$AOUT"

REPORT=$OUT/latest.json FORCE=0 DRY=0 WEEKLY=0 AUTO=1
while [[ $# -gt 0 ]]; do case $1 in
  --force) FORCE=1; shift ;; --dry-run) DRY=1; shift ;; --report) REPORT=$2; AUTO=0; shift 2 ;;
  --weekly) WEEKLY=1; shift ;; --no-weekly) AUTO=0; shift ;;
  *) echo "optiune necunoscuta: $1" >&2; exit 2 ;;
esac; done

mqtt_pub(){ [[ -n $MQTT_P ]] || return 0; local r=(); [[ ${2:-0} == 1 ]] && r=(-r)
  mqtt_run mosquitto_pub "${r[@]}" -t "$1" -s; }

overall=$(jq -r .overall "$REPORT")
. "$DIR/weekly.sh"
if (( !WEEKLY && AUTO )) && weekly_due; then WEEKLY=1; echo "azi e zi de raport saptamanal"; fi
if [[ $overall == ok && $FORCE == 0 && $WEEKLY == 0 ]]; then echo "raport ok, agy nu ruleaza"; exit 0; fi

# ---------- context ----------
sec(){ echo; echo "### $1"; }
ctx_guest(){ local id=$1 kind cfg
  if qm config "$id" >/dev/null 2>&1; then kind=qm; else kind=pct; fi
  sec "Guest $id ($kind)"
  $kind status "$id"
  $kind config "$id" | grep -E '^(name|hostname|memory|cores|onboot|balloon|swap):'
  echo "-- ultimele task-uri:"
  pvesh get "/nodes/$NODE/tasks" --vmid "$id" --limit 6 --output-format json 2>/dev/null \
    | jq -r '.[] | "\(.starttime|todate) \(.type) \(.status // "running")"'
  echo "-- jurnal 24h:"
  journalctl --since -24h --no-pager 2>/dev/null | grep -E "(VM|CT) $id |qmeventd.*$id|pve-container@$id|qemu-server.*$id" | tail -n 15
}
build_context(){
  sec "Host"
  uptime; free -m
  echo "-- guest-uri (memorie / CPU):"
  pvesh get /cluster/resources --type vm --output-format json 2>/dev/null \
    | jq -r 'sort_by(-.mem)[] | "\(.vmid) \(.name) \(.status) mem=\((.mem//0)/1048576|floor)/\((.maxmem//0)/1048576|floor)MB cpu=\(((.cpu//0)*100)|floor)%"'
  sec "Kernel OOM 24h"
  journalctl -k --since -24h --no-pager 2>/dev/null | grep -iE "out of memory|oom-kill|killed process" | tail -n 12

  local ids; ids=$(jq -r '.problems[]?.id, (.checks[]? | select(.status!="ok") | .id)' "$REPORT" | sort -u)
  local done_store=0 done_frig=0
  for id in $ids; do
    case $id in
      guest_*) ctx_guest "${id#guest_}" ;;
      store_*|rootfs|frigate_disk)
        (( done_store )) && continue; done_store=1
        sec "Stocare"; pvesm status; df -h -x tmpfs -x devtmpfs | head -n 20 ;;
      smart_*) sec "SMART ${id#smart_}"; smartctl -H -A "/dev/${id#smart_}" 2>&1 | head -n 40 ;;
      z2m) [[ -n $Z2M_GUEST ]] && { sec "Zigbee2MQTT (LXC $Z2M_GUEST)"; pct exec "$Z2M_GUEST" -- journalctl -u "$Z2M_SERVICE" -n 40 --no-pager 2>&1; } ;;
      frigate|cam_*|det_*)
        (( done_frig )) && continue; done_frig=1
        sec "Frigate"; [[ -n $FRIGATE_GUEST ]] && { qm status "$FRIGATE_GUEST" 2>/dev/null || pct status "$FRIGATE_GUEST"; }
        [[ -n $FRIGATE_URL ]] && curl -s -m 8 "$FRIGATE_URL/api/logs/frigate" | jq -r '(.lines // [])[-40:][]' 2>/dev/null ;;
      systemd)
        sec "Unitati systemd cazute"; systemctl --failed --no-legend --plain
        for u in $(systemctl --failed --no-legend --plain | awk '{print $1}'); do echo "-- $u"; journalctl -u "$u" -n 15 --no-pager; done ;;
      vzdump)
        sec "Ultimul backup"
        upid=$(pvesh get "/nodes/$NODE/tasks" --typefilter vzdump --limit 1 --output-format json 2>/dev/null | jq -r '.[0].upid // empty')
        [[ -n $upid ]] && pvesh get "/nodes/$NODE/tasks/$upid/log" --limit 60 --output-format json 2>/dev/null | jq -r '.[].t' | tail -n 30 ;;
      internet) sec "Internet"; ping -c3 -W2 "$PING_HOST" 2>&1 | tail -n 3; ip route | head -n 5 ;;
      ha) sec "Home Assistant${HA_GUEST:+ (guest $HA_GUEST)}"; [[ -n $HA_GUEST ]] && { qm status "$HA_GUEST" 2>/dev/null || pct status "$HA_GUEST"; }
          [[ -n $HA_URL ]] && curl -s -o /dev/null -w 'HTTP %{http_code}\n' -m5 "$HA_URL/manifest.json" ;;
      cpu_temp) sec "Temperaturi"; sensors 2>/dev/null | head -n 30 ;;
      swap|mem|oom) : ;;   # deja in sectiunile Host / OOM
    esac
  done
}

# Scoate secretele si IP-urile publice inainte ca textul sa plece spre agy (Google).
redact(){
  local mp=${MQTT_P:-__nimic__}
  perl -pe '
    BEGIN { $mp = shift @ARGV }
    s/\Q$mp\E/[redactat]/g if length($mp) > 3;
    s/((?:pass(?:word|wd)?|token|secret|api[_-]?key|authorization|auth)["'"'"' ]*[:=]\s*["'"'"']?)[^"'"'"'\s,;}]+/$1\[redactat]/gi;
    s/Bearer\s+[A-Za-z0-9._~+\/-]+=*/Bearer [redactat]/g;
    s/\b[A-Za-z0-9+\/_-]{40,}={0,2}/[redactat]/g;
    s{\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b}{ ($1==10||$1==127||($1==192&&$2==168)||($1==172&&$2>=16&&$2<=31)||($1==1&&$2==1)) ? "$1.$2.$3.$4" : "x.x.x.x" }ge;
  ' "$mp"
}

D=$(date +%F)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

jq '{ts, overall, problems: [.problems[]? | {id,title,status,value,detail,effects}], not_ok: [.checks[]? | select(.status!="ok") | {id,title,status,value,detail,parent}]}' "$REPORT" > "$WORK/report.json"
build_context 2>&1 | redact | head -c $MAX_CONTEXT > "$WORK/context.txt"
(( WEEKLY )) && build_weekly 2>&1 | redact | head -c $WEEKLY_MAX_CONTEXT > "$WORK/weekly.txt"
ACTIONS=$("$DIR/runbook.sh" list)

cat > "$WORK/prompt.txt" <<EOF
Esti analistul unui homelab ($HOMELAB_DESC). Mai jos ai raportul verificarii de dimineata si contextul
strans automat de pe host.

REGULI:
- NU folosi niciun tool, nu rula comenzi, nu citi fisiere. Tot ce ai e mai jos. Raspunde direct.
- Raspunde doar cu JSON-ul cerut, in romana, concis.
- Pentru fiecare problema: cauza probabila si daca e normala / se rezolva singura.
- Poti propune CEL MULT O actiune, doar din lista de mai jos, sau "none". O actiune care nu
  rezolva cauza (ex. pornesti un VM oprit de OOM cand RAM-ul e tot plin) => "none" si explici.
- Propunerea ta nu se executa automat: omul o aproba de pe telefon.

ACTIUNI PERMISE (actiune / politica / argument / descriere):
$ACTIONS

RAPORT:
$(cat "$WORK/report.json")

CONTEXT:
$(cat "$WORK/context.txt")
EOF

(( WEEKLY )) && weekly_prompt "$WORK/prompt.txt" "$WORK/weekly.txt"

cat > "$WORK/schema.json" <<'EOF'
{"type":"object","additionalProperties":false,
 "properties":{
  "summary":{"type":"string","description":"1-2 propozitii pentru notificarea de pe telefon"},
  "findings":{"type":"array","items":{"type":"object","additionalProperties":false,
     "properties":{"problem":{"type":"string"},"cause":{"type":"string"},"normal":{"type":"boolean"}},
     "required":["problem","cause","normal"]}},
  "proposal":{"type":"object","additionalProperties":false,
     "properties":{"action":{"type":"string","enum":["none","start_guest","restart_guest","restart_z2m","restart_mqtt","cleanup"]},
                   "arg":{"type":"string","description":"VMID pentru *_guest; all, host sau un VMID de LXC pentru cleanup; altfel gol"},
                   "reason":{"type":"string"}},
     "required":["action","arg","reason"]},
  "confidence":{"type":"string","enum":["low","medium","high"]}},
 "required":["summary","findings","proposal","confidence"]}
EOF

if (( DRY )); then cat "$WORK/prompt.txt"; exit 0; fi

# ---------- rulare agy in LXC $AGY_CT (fara acces la nimic altceva) ----------
IN=/home/agy/inbox
pct exec $AGY_CT -- install -d -o root -g root -m 0755 "$IN"
pct exec $AGY_CT -- install -d -o agy -g agy -m 0700 /home/agy/work/homelab
pct push $AGY_CT "$WORK/prompt.txt" "$IN/prompt.txt" --perms 0644
pct push $AGY_CT "$WORK/schema.json" "$IN/schema.json" --perms 0644

# Dupa un `agy update` numele modelelor se pot schimba: daca AGY_MODEL nu mai exista, ia varianta -medium.
avail=$(pct exec $AGY_CT -- su - agy -c "~/.local/bin/agy models" 2>/dev/null | awk -F"\t" 'NF>1{print $1}')
if [[ -n $avail ]] && ! grep -qx -- "$MODEL" <<<"$avail"; then
  new=$(grep -m1 -- "-medium$" <<<"$avail" || head -n1 <<<"$avail")
  echo "modelul $MODEL nu mai exista in agy; folosesc $new (actualizeaza AGY_MODEL in config.env)"; MODEL=$new
fi

t0=$(date +%s)
RAW=$(pct exec $AGY_CT -- su - agy -c "cd ~/work/homelab && timeout 600 ~/.local/bin/agy --sandbox --mode plan --model $MODEL --output-format json --json-schema $IN/schema.json --print-timeout 540s -p \"\$(cat $IN/prompt.txt)\"" 2>&1 | grep -E '^\{' | tail -n 1)
dur=$(( $(date +%s) - t0 ))
pct exec $AGY_CT -- rm -f "$IN/prompt.txt" "$IN/schema.json"

RES=$(jq -c '.structured_output // empty' <<<"$RAW" 2>/dev/null)
if [[ -z $RES ]]; then
  A=$(jq -nc --arg ts "$(date -Is)" --arg raw "${RAW:0:500}" --argjson d "$dur" '{ts:$ts,status:"error",summary:"agy nu a dat un raspuns valid",duration_s:$d,raw:$raw}')
else
  A=$(jq -c --arg ts "$(date -Is)" --argjson d "$dur" --argjson usage "$(jq -c '.usage // {}' <<<"$RAW")" \
    '. + {ts:$ts,status:"ok",duration_s:$d,tokens:($usage.total_tokens // null)}' <<<"$RES")
fi

if (( WEEKLY )); then
  A=$(jq -c '. + {kind:"weekly"}' <<<"$A")
  (( DRY )) || [[ $(jq -r .status <<<"$A") != ok ]] || weekly_done
fi

# ---------- propunerea -> runbook (cere mereu aprobare) ----------
act=$(jq -r '.proposal.action // "none"' <<<"$A")
if [[ $act != none && $act != null ]]; then
  arg=$(jq -r '.proposal.arg // ""' <<<"$A")
  reason="agy: $(jq -r '.summary' <<<"$A") — $(jq -r '.proposal.reason' <<<"$A")"
  if r=$("$DIR/runbook.sh" run "$act" ${arg:+"$arg"} --reason "${reason:0:400}" --by agy 2>&1); then
    A=$(jq -c --arg r "$r" '. + {runbook:$r}' <<<"$A")
  else
    A=$(jq -c --arg r "$r" '. + {runbook:("respins: " + $r)}' <<<"$A")
  fi
fi

echo "$A" > "$AOUT/$D.json"
find "$AOUT" -name '20*.json' -mtime +30 -delete
jq -nc '{name:"Homelab agy",unique_id:"homelab_agy",state_topic:"homelab/agy/state",
  value_template:"{{ value_json.status }}",json_attributes_topic:"homelab/agy/state",icon:"mdi:robot-outline",
  device:{identifiers:["homelab_check"],name:"Homelab check",manufacturer:"phateks"}}' | mqtt_pub homeassistant/sensor/homelab_agy/config 1
echo "$A" | mqtt_pub homelab/agy/state 1
echo "$A" | mqtt_pub homelab/agy/result 0
echo "$A" | jq .
