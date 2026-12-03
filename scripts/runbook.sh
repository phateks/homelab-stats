#!/bin/bash
# homelab runbook — singurul loc prin care se executa reparatii in homelab.
#
# Doar actiunile din lista alba de mai jos exista; fiecare are o comanda fixa.
# Cine propune (tu, Claude, agy) poate da doar un ID de actiune si un argument validat.
#   safe     -> se executa imediat
#   approve  -> devine "pending" si cere aprobarea pe telefon (notificare cu Aproba / Ignora)
#
# Utilizare:
#   runbook.sh run <actiune> [arg] [--reason "text"] [--by cine]
#   runbook.sh decide <id> approve|ignore [--by cine]
#   runbook.sh list                      # actiunile permise
#   runbook.sh publish                   # republica starea in HA
#   runbook.sh listen                    # asculta aprobari pe MQTT (rulat de systemd)
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
STATE=/var/lib/homelab-check
PENDING=$STATE/pending
LOG=/var/log/homelab-check/actions.jsonl
PENDING_TTL_H=24
mkdir -p "$PENDING" "$(dirname "$LOG")"

# ---------- lista alba ----------
# actiune|politica|argument|descriere
# restart_z2m / restart_mqtt exista doar daca Z2M_GUEST / MQTT_CT sunt setate in config.env.
ACTIONS="start_guest|safe|vmid|Porneste un guest oprit care are onboot=1
${Z2M_GUEST:+restart_z2m|safe|-|Reporneste serviciul Zigbee2MQTT (LXC $Z2M_GUEST)
}restart_guest|approve|vmid|Reporneste un VM/LXC (reboot)
${MQTT_CT:+restart_mqtt|approve|-|Reporneste brokerul MQTT (LXC $MQTT_CT) - afecteaza tot ce foloseste MQTT
}test|approve|-|Actiune de test: nu face nimic, verifica fluxul de aprobare
update_ct|approve|upd|Actualizeaza un container: snapshot inainte, apoi update aplicatie + pachete
rollback_ct|approve|vmid|Revine la starea de dinaintea ultimului update (LXC: snapshot; Frigate: versiunea si config-ul vechi)
update_host|approve|-|Actualizeaza Proxmox (apt dist-upgrade), fara restart
reboot_host|approve|-|Reporneste Proxmox: toate VM-urile si containerele sunt oprite cateva minute
cleanup|approve|cln|Curatenie: cache apt, jurnale, loguri vechi si kernel-uri vechi (all = host + toate LXC-urile, host, sau un LXC)"

policy_of(){ awk -F'|' -v a="$1" '$1==a{print $2}' <<<"$ACTIONS"; }
argtype_of(){ awk -F'|' -v a="$1" '$1==a{print $3}' <<<"$ACTIONS"; }
desc_of(){ awk -F'|' -v a="$1" '$1==a{print $4}' <<<"$ACTIONS"; }

die(){ echo "eroare: $*" >&2; exit 2; }
now(){ date -Is; }

mqtt_pub(){ # topic, payload pe stdin; $2=retain (1/0)
  [[ -n $MQTT_P ]] || return 0
  local r=(); [[ ${2:-0} == 1 ]] && r=(-r)
  mqtt_run mosquitto_pub "${r[@]}" -t "$1" -s
}

guest_kind(){ # vmid -> qemu | lxc | (gol)
  [[ $1 =~ ^[0-9]{3,4}$ ]] || return 0
  if qm config "$1" >/dev/null 2>&1; then echo qemu
  elif pct config "$1" >/dev/null 2>&1; then echo lxc; fi
}
guest_status(){ if [[ $(guest_kind "$1") == qemu ]]; then qm status "$1" | awk '{print $2}'; else pct status "$1" | awk '{print $2}'; fi; }
guest_onboot(){ if [[ $(guest_kind "$1") == qemu ]]; then qm config "$1"; else pct config "$1"; fi | awk '/^onboot:/{print $2}'; }
guest_name(){ if [[ $(guest_kind "$1") == qemu ]]; then qm config "$1" | awk '/^name:/{print $2}'; else pct config "$1" | awk '/^hostname:/{print $2}'; fi; }

# Valideaza actiunea + argumentul. Iese cu eroare daca nu e permis.
validate(){ # action arg
  local a=$1 arg=${2:-}
  [[ -n $(policy_of "$a") ]] || die "actiune necunoscuta: $a (vezi: runbook.sh list)"
  case $(argtype_of "$a") in
    vmid) [[ -n $(guest_kind "$arg") ]] || die "$a cere un VMID existent (primit: '$arg')" ;;
    -)    [[ -z $arg ]] || die "$a nu primeste argument" ;;
    upd)  "$DIR/updates.sh" ids | grep -qx -- "$arg" && [[ $arg != host ]] || die "$a: '$arg' nu e un container cu update automat" ;;
    cln)  [[ $arg == all || $arg == host || $(guest_kind "$arg") == lxc ]] || die "$a: argument = all, host sau un LXC (primit: '$arg')" ;;
  esac
  if [[ $a == start_guest ]]; then
    [[ $(guest_status "$arg") != running ]] || die "guest $arg ruleaza deja"
    [[ $(guest_onboot "$arg") == 1 ]] || die "guest $arg nu are onboot=1; nu il pornesc automat"
  fi
  if [[ $a == restart_guest && -n $AGY_CT && $arg == "$AGY_CT" ]]; then die "nu repornesc LXC $AGY_CT (agy) prin runbook"; fi
  if [[ $a == rollback_ct ]]; then
    if [[ $(guest_kind "$arg") == qemu ]]; then
      "$DIR/updates.sh" can-rollback "$arg" || die "rollback_ct: VM-ul $arg nu are un update Frigate de la care sa revina"
    else
      [[ -n $(last_preupdate "$arg") ]] || die "rollback_ct: containerul $arg nu are snapshot pre-update"
    fi
  fi
  return 0
}

last_preupdate(){ pvesh get "/nodes/$(hostname)/lxc/$1/snapshot" --output-format json 2>/dev/null \
  | jq -r '[.[] | select(.name|startswith("pre-update-"))] | sort_by(.snaptime) | last | .name // empty'; }

# Update-urile dureaza: pornesc in fundal (systemd-run) si raporteaza singure la final.
start_bg(){ # kind arg reason by appr
  local unit="homelab-update-${2:-host}-$(date +%s)"
  systemd-run --quiet --collect --unit="$unit" --property=TimeoutStartSec=3600 \
    "$DIR/runbook.sh" _bg "$1" "${2:-host}" "$3" "$4" "$5" \
    && echo "pornit in fundal ($unit); primesti rezultatul pe telefon"
}

# Comenzile fixe. Nimic in afara acestui case nu se executa.
execute(){ # action arg -> stdout = rezultat
  local a=$1 arg=${2:-}
  case $a in
    start_guest)   if [[ $(guest_kind "$arg") == qemu ]]; then qm start "$arg"; else pct start "$arg"; fi
                   sleep 5; echo "status: $(guest_status "$arg")" ;;
    restart_guest) if [[ $(guest_kind "$arg") == qemu ]]; then qm reboot "$arg" --timeout 120; else pct reboot "$arg" --timeout 120; fi
                   echo "status: $(guest_status "$arg")" ;;
    restart_z2m)   pct exec "$Z2M_GUEST" -- systemctl restart "$Z2M_SERVICE" && sleep 5 && pct exec "$Z2M_GUEST" -- systemctl is-active "$Z2M_SERVICE" ;;
    restart_mqtt)  pct exec "$MQTT_CT" -- systemctl restart "$MQTT_SERVICE" && sleep 3 && pct exec "$MQTT_CT" -- systemctl is-active "$MQTT_SERVICE" ;;
    test)          echo "test ok (nicio schimbare)" ;;
    update_ct)     start_bg update "$arg" "${CUR_REASON:-}" "${CUR_BY:-}" "${CUR_APPR:-}" ;;
    update_host)   start_bg update host "${CUR_REASON:-}" "${CUR_BY:-}" "${CUR_APPR:-}" ;;
    rollback_ct)   if [[ $(guest_kind "$arg") == qemu ]]; then "$DIR/updates.sh" rollback "$arg"; return; fi
                   local snap; snap=$(last_preupdate "$arg")
                   pct rollback "$arg" "$snap" --start 1 && echo "revenit la $snap" ;;
    cleanup)       "$DIR/cleanup.sh" "$arg" ;;
    reboot_host)   systemd-run --quiet --collect --unit=homelab-reboot --on-active=20 /bin/systemctl reboot \
                     && echo "Proxmox se reporneste in 20 de secunde" ;;
    *)             echo "nimic de executat"; return 1 ;;
  esac
}

log_action(){ # json
  echo "$1" >> "$LOG"
}

do_execute(){ # action arg reason by approved_by
  local a=$1 arg=$2 reason=$3 by=$4 appr=${5:-}
  local out rc
  CUR_REASON=$reason CUR_BY=$by CUR_APPR=$appr
  out=$(execute "$a" "$arg" 2>&1); rc=$?
  local entry
  entry=$(jq -nc --arg ts "$(now)" --arg a "$a" --arg arg "$arg" --arg reason "$reason" --arg by "$by" \
    --arg appr "$appr" --arg out "${out:0:300}" --argjson ok "$([[ $rc == 0 ]] && echo true || echo false)" \
    --arg target "$( [[ -n $arg && -n $(guest_kind "$arg") ]] && echo "$arg $(guest_name "$arg")" || echo "")" \
    '{ts:$ts,action:$a,arg:$arg,target:$target,reason:$reason,by:$by,approved_by:$appr,ok:$ok,result:$out}')
  log_action "$entry"
  echo "$entry" | mqtt_pub homelab/actions/result 0
  echo "$entry"
  return $rc
}

publish(){
  # expira propunerile mai vechi de PENDING_TTL_H
  find "$PENDING" -name '*.json' -mmin +$((PENDING_TTL_H*60)) -print0 2>/dev/null | while IFS= read -r -d '' f; do
    jq -c '. + {expired:true}' "$f" | while read -r p; do log_action "$(jq -c '{ts:(now|todate),action,arg,reason,by,ok:false,result:"expirat fara raspuns"}' <<<"$p")"; done
    rm -f "$f"
  done
  local pend hist
  pend=$(cat "$PENDING"/*.json 2>/dev/null | jq -sc 'sort_by(.ts)')
  hist=$(tail -n 20 "$LOG" 2>/dev/null | jq -sc 'reverse')
  local J
  J=$(jq -nc --argjson p "${pend:-[]}" --argjson h "${hist:-[]}" --arg ts "$(now)" \
    --argjson allowed "$(awk -F'|' '{printf "{\"action\":\"%s\",\"policy\":\"%s\",\"arg\":\"%s\",\"desc\":\"%s\"}\n",$1,$2,$3,$4}' <<<"$ACTIONS" | jq -sc .)" \
    '{ts:$ts,pending:$p,history:$h,allowed:$allowed}')
  jq -nc '{name:"Homelab actions",unique_id:"homelab_actions",
    state_topic:"homelab/actions/state",value_template:"{{ value_json.pending | length }}",
    json_attributes_topic:"homelab/actions/state",icon:"mdi:wrench-clock",
    device:{identifiers:["homelab_check"],name:"Homelab check",manufacturer:"phateks"}}' \
    | mqtt_pub homeassistant/sensor/homelab_actions/config 1
  echo "$J" | mqtt_pub homelab/actions/state 1
}

cmd_run(){
  local a=${1:-} arg="" reason="" by=manual
  shift || true
  [[ $# -gt 0 && $1 != --* ]] && { arg=$1; shift; }
  while [[ $# -gt 0 ]]; do case $1 in
    --reason) reason=${2:-}; shift 2 ;; --by) by=${2:-}; shift 2 ;; *) die "optiune necunoscuta: $1" ;;
  esac; done
  [[ $by =~ ^[a-z0-9_-]{1,20}$ ]] || die "--by invalid"
  validate "$a" "$arg"
  # propunerile lui agy cer mereu aprobarea, chiar si cele "safe"
  if [[ $(policy_of "$a") == safe && $by != agy ]]; then
    do_execute "$a" "$arg" "$reason" "$by" "auto"; local rc=$?
    publish; return $rc
  fi
  # aceeasi actiune deja in asteptare -> nu dubla
  if grep -lsq "\"action\":\"$a\",\"arg\":\"$arg\"" "$PENDING"/*.json; then echo "deja in asteptare: $a $arg"; return 0; fi
  local id; id="$(date +%Y%m%d%H%M%S)-$(head -c2 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  local p
  p=$(jq -nc --arg id "$id" --arg ts "$(now)" --arg a "$a" --arg arg "$arg" --arg reason "$reason" --arg by "$by" \
    --arg desc "$(desc_of "$a")" \
    --arg target "$( [[ -n $arg ]] && { [[ -n $(guest_kind "$arg") ]] && echo "$arg $(guest_name "$arg")" || echo "$arg"; } )|| echo "")" \
    '{id:$id,ts:$ts,action:$a,arg:$arg,target:$target,desc:$desc,reason:$reason,by:$by}')
  echo "$p" > "$PENDING/$id.json"
  echo "$p" | mqtt_pub homelab/actions/pending 0
  publish
  echo "in asteptarea aprobarii: $id"
}

cmd_decide(){
  local id=${1:-} decision=${2:-} by=phone
  shift 2 || true
  [[ ${1:-} == --by ]] && by=${2:-phone}
  [[ $id =~ ^[0-9]{14}-[0-9a-f]{4}$ ]] || die "id invalid"
  [[ $decision == approve || $decision == ignore ]] || die "decizie invalida"
  local f=$PENDING/$id.json
  [[ -f $f ]] || die "nu exista propunerea $id (expirata sau deja decisa)"
  local a arg reason pby
  a=$(jq -r .action "$f"); arg=$(jq -r .arg "$f"); reason=$(jq -r .reason "$f"); pby=$(jq -r .by "$f")
  rm -f "$f"
  if [[ $decision == ignore ]]; then
    log_action "$(jq -nc --arg ts "$(now)" --arg a "$a" --arg arg "$arg" --arg reason "$reason" --arg by "$pby" --arg appr "$by" \
      '{ts:$ts,action:$a,arg:$arg,reason:$reason,by:$by,approved_by:"",ignored_by:$appr,ok:true,result:"ignorat"}')"
    publish; echo "ignorat: $id"; return 0
  fi
  # re-validare: starea se poate fi schimbat intre timp
  if ! (validate "$a" "$arg"); then
    log_action "$(jq -nc --arg ts "$(now)" --arg a "$a" --arg arg "$arg" --arg by "$pby" '{ts:$ts,action:$a,arg:$arg,by:$by,ok:false,result:"nu mai e valid la aprobare"}')"
    publish; return 1
  fi
  do_execute "$a" "$arg" "$reason" "$pby" "$by"; local rc=$?
  publish; return $rc
}

cmd_bg(){ # update <id|host> reason by appr  (rulat de systemd-run)
  local kind=$1 id=$2 reason=$3 by=$4 appr=$5
  local logf="/var/log/homelab-check/updates/${id}-$(date +%Y%m%d-%H%M).log" rc summary
  mkdir -p "$(dirname "$logf")"
  # coada: update-urile aprobate ruleaza pe rand, unul dupa altul
  exec 8>/run/homelab-update.lock
  if ! flock -n 8; then
    echo "{\"ts\":\"$(now)\",\"action\":\"$([[ $id == host ]] && echo update_host || echo update_ct)\",\"target\":\"$id\",\"ok\":true,\"result\":\"in coada; porneste dupa update-ul in curs\"}" | mqtt_pub homelab/actions/result 0 || true
    flock 8
  fi
  "$DIR/updates.sh" do "$id" > "$logf" 2>&1; rc=$?
  summary=$(grep -E '^== .*->|eroare|ATENTIE|rollback_ct' "$logf" | sed 's/^== //' | tail -n 3 | tr '\n' ' ')
  local a=update_ct; [[ $id == host ]] && a=update_host
  local entry
  entry=$(jq -nc --arg ts "$(now)" --arg a "$a" --arg arg "$([[ $id == host ]] || echo "$id")" \
    --arg target "$([[ $id == host ]] && echo "Proxmox" || echo "$id $(guest_name "$id")")" \
    --arg reason "$reason" --arg by "$by" --arg appr "$appr" --arg out "${summary:0:300}" --arg log "$logf" \
    --argjson ok "$([[ $rc == 0 ]] && echo true || echo false)" \
    '{ts:$ts,action:$a,arg:$arg,target:$target,reason:$reason,by:$by,approved_by:$appr,ok:$ok,result:$out,log:$log}')
  log_action "$entry"
  echo "$entry" | mqtt_pub homelab/actions/result 0
  publish
  # raportul din HA se actualizeaza cu versiunile noi
  "$DIR/check.sh" >/dev/null 2>&1 || true
}

cmd_listen(){
  [[ -n $MQTT_P ]] || die "mqtt.pass lipseste"
  publish
  # Fiecare mesaj: {"id":"...","decision":"approve|ignore"}. Doar propunerile existente pot fi decise.
  # homelab/actions/request: {"action":"update_ct","arg":"101"} din card -> propunere (validata ca orice alta)
  # la restart, abonatul din containerul MQTT poate ramane orfan; il opresc inainte sa pornesc altul
  [[ -n $MQTT_CT ]] && pct exec "$MQTT_CT" -- pkill -f 'mosquitto_sub .*homelab/actions/cmd' 2>/dev/null
  mqtt_run mosquitto_sub -v -t homelab/actions/cmd -t homelab/actions/request | while IFS=" " read -r topic line; do
    if [[ $topic == homelab/actions/request ]]; then
      act=$(jq -r '.action // empty' <<<"$line" 2>/dev/null); arg=$(jq -r '.arg // empty' <<<"$line" 2>/dev/null)
      [[ $act =~ ^[a-z_]{1,20}$ && $arg =~ ^[a-z0-9]{0,6}$ ]] || continue
      if ! err=$("$0" run "$act" ${arg:+"$arg"} --reason "cerut din card" --by card 2>&1 >/dev/null); then
        # cererea a fost refuzata: anunta pe telefon, nu tacea
        jq -nc --arg ts "$(now)" --arg a "$act" --arg arg "$arg" --arg e "$(tail -n1 <<<"$err" | sed 's/^eroare: //')" \
          '{ts:$ts,action:$a,arg:$arg,target:$arg,by:"card",ok:false,result:("cerere refuzata: "+$e)}' | mqtt_pub homelab/actions/result 0 || true
      fi
      continue
    fi
    id=$(jq -r '.id // empty' <<<"$line" 2>/dev/null); dec=$(jq -r '.decision // empty' <<<"$line" 2>/dev/null)
    [[ -n $id && -n $dec ]] || continue
    ( flock 9; "$0" decide "$id" "$dec" --by phone ) 9>/run/homelab-runbook.lock || true
  done
}

case ${1:-} in
  run)     shift; exec 9>/run/homelab-runbook.lock; flock 9; cmd_run "$@" ;;
  decide)  shift; cmd_decide "$@" ;;
  list)    awk -F'|' '{printf "%-14s %-8s %-5s %s\n",$1,$2,$3,$4}' <<<"$ACTIONS" ;;
  publish) publish ;;
  listen)  cmd_listen ;;
  _bg)     shift; cmd_bg "$@" ;;
  *)       sed -n '2,15p' "$0"; exit 2 ;;
esac
