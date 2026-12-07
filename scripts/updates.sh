#!/bin/bash
# updates — ce update-uri exista in homelab si cum se aplica.
#
#   updates.sh check        -> JSON (lista componente) pe stdout; folosit de check.sh la 08:00
#   updates.sh do <id>      -> aplica update-ul unei componente (host / vmid); folosit DOAR de runbook.sh
#
# Metode:
#   host   apt dist-upgrade pe Proxmox, fara restart (spune daca trebuie restart)
#   cs     scriptul `update` din community-scripts, fara intrebari (PHS_SILENT=1) + apt in container
#   apt    aplicatia vine din apt (repo propriu) -> apt dist-upgrade in container
#   deb    .deb din release-urile GitHub (ebusd) + apt in container
#   agy    `agy update` + apt in container
#   frigate Frigate in Docker Compose intr-un VM (frigate.sh): backup config+db, versiune noua, revenire automata
#          daca nu porneste, apoi sterge imaginile vechi (pastreaza curenta + anterioara)
#   notify doar informare (update manual)
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
. "$DIR/frigate.sh"

# Ce se actualizeaza:
#   - host (Proxmox) mereu;
#   - regulile explicite din config.env (UPDATE_COMPONENTS), una pe linie:
#       id|nume|metoda|serviciu|versiune instalata|ultima versiune
#     ex: 105|Zigbee2MQTT|cs|zigbee2mqtt|pkgjson:/opt/zigbee2mqtt|gh:Koenkk/zigbee2mqtt
#   - (UPDATES_DISCOVER=1) restul containerelor pornite: cele facute cu community-scripts
#     (au comanda `update`) primesc metoda cs, celelalte apt. Versiunea aplicatiei lor nu
#     se compara cu GitHub (app_known=false), asa ca butonul apare cand au pachete de instalat.
#   - UPDATES_EXCLUDE: id-uri lasate deoparte (ex. un LXC pe care nu-l vrei actualizat).
discover(){
  [[ $UPDATES_DISCOVER == 1 ]] || return 0
  local known=" $(awk -F'|' '{print $1}' <<<"$UPDATE_COMPONENTS" | tr '\n' ' ') $UPDATES_EXCLUDE "
  local id name slug
  for id in $(pct list 2>/dev/null | awk 'NR>1 && $2=="running"{print $1}'); do
    [[ $known == *" $id "* ]] && continue
    name=$(pct config "$id" | awk '/^hostname:/{print $2}')
    slug=$(pct exec "$id" -- sh -c 'test -x /usr/bin/update || exit 0
      s=$(grep -m1 -o "SCRIPT_SLUG=\"[^\"]*\"" /usr/bin/update | cut -d\" -f2)
      [ -n "$s" ] || s=$(grep -m1 -oE "ct/[A-Za-z0-9_-]+\.sh" /usr/bin/update | sed "s|ct/||; s|\.sh||")
      echo "$s"' 2>/dev/null)
    if [[ -n $slug ]]; then echo "$id|$name|cs|-|csver:$slug|-"; else echo "$id|$name|apt|-|-|-"; fi
  done
}
DISCOVERED=$(discover)
COMPONENTS=$(printf '%s\n' 'host|Proxmox VE|host|-|dpkg:pve-manager|apt:pve-manager' "$UPDATE_COMPONENTS" "$DISCOVERED" | grep -v '^[[:space:]]*$' | grep -v '^#' | awk -F'|' '!seen[$1]++')
DISCOVERED_IDS=" $(awk -F'|' '{print $1}' <<<"$DISCOVERED" | tr '\n' ' ') "

field(){ awk -F'|' -v id="$1" -v n="$2" '$1==id{print $n}' <<<"$COMPONENTS"; }
in_guest(){ # id cmd...
  local id=$1; shift
  if [[ $id == host ]]; then bash -c "$*"; else pct exec "$id" -- bash -c "$*"; fi
}
norm(){ sed -E 's/^(v|release-)//; s/[+~].*$//' <<<"$1"; }

installed_version(){ # id spec
  local id=$1 spec=$2
  case $spec in
    dpkg:*)    in_guest "$id" "dpkg-query -W -f='\${Version}' ${spec#dpkg:} 2>/dev/null" ;;
    pkgjson:*) in_guest "$id" "jq -r .version ${spec#pkgjson:}/package.json 2>/dev/null" ;;
    npm:*)     in_guest "$id" "npm ls -g ${spec#npm:} --depth=0 2>/dev/null | grep -o '${spec#npm:}@[^ ]*' | cut -d@ -f2" ;;
    file:*)    in_guest "$id" "cat ${spec#file:} 2>/dev/null | head -n1" ;;  # prima cale existenta castiga
    esphome)   in_guest "$id" "(/opt/esphome/.venv/bin/esphome version 2>/dev/null || esphome version 2>/dev/null) | awk '{print \$2}'" ;;
    qbit)      in_guest "$id" "(/opt/qbittorrent/qbittorrent-nox --version 2>/dev/null || qbittorrent-nox --version 2>/dev/null) | awk '{print \$2}'" ;;
    agy)       pct exec "$id" -- su - agy -c '~/.local/bin/agy --version' 2>/dev/null | head -n1 ;;
    frigate)   [[ -n $FRIGATE_URL ]] && curl -s -m5 "$FRIGATE_URL/api/version" | cut -d- -f1 ;;
    csver:*)   in_guest "$id" "cat /root/.${spec#csver:} /opt/${spec#csver:}_version.txt 2>/dev/null | head -n1" ;;
  esac
}

latest_version(){ # id spec
  local id=$1 spec=$2
  case $spec in
    apt:*) in_guest "$id" "apt-cache policy ${spec#apt:} 2>/dev/null | awk '/Candidate:/{print \$2}'" ;;
    gh:*)  curl -fsSL -m10 "https://api.github.com/repos/${spec#gh:}/releases/latest" 2>/dev/null | jq -r '.tag_name // empty' ;;
    *)     echo "" ;;
  esac
}

guest_running(){ [[ $1 == host ]] && return 0
  if qm config "$1" >/dev/null 2>&1; then [[ $(qm status "$1" | awk '{print $2}') == running ]]
  else [[ $(pct status "$1" | awk '{print $2}') == running ]]; fi; }

cmd_check(){
  local out=()
  while IFS='|' read -r id name method svc vspec lspec; do
    if ! guest_running "$id"; then
      out+=("$(jq -nc --arg id "$id" --arg n "$name" --arg m "$method" '{id:$id,name:$n,method:$m,status:"stopped"}')"); continue
    fi
    local apt_n=0 sec_n=0 inst latest app=false reboot=false note=""
    if [[ $method != notify && $method != frigate ]]; then
      # un repo care nu raspunde nu are voie sa blocheze verificarea de dimineata
      if ! in_guest "$id" "DEBIAN_FRONTEND=noninteractive timeout 90 apt-get update -qq -o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 >/dev/null 2>&1"; then
        note="lista de pachete nu s-a putut actualiza (repo lent sau indisponibil)"
      fi
      local up; up=$(in_guest "$id" "timeout 60 apt list --upgradable 2>/dev/null | tail -n +2")
      apt_n=$(grep -c . <<<"$up"); sec_n=$(grep -c -- '-security' <<<"$up")
    fi
    inst=$(installed_version "$id" "$vspec" | head -n1 | tr -d '\r')
    latest=$(latest_version "$id" "$lspec" | head -n1 | tr -d '\r')
    if [[ -n $inst && -n $latest ]] && dpkg --compare-versions "$(norm "$inst")" lt "$(norm "$latest")"; then app=true; fi
    if [[ $id == host ]]; then
      local running newest
      running=$(uname -r); newest=$(ls /boot/vmlinuz-* 2>/dev/null | sed 's|/boot/vmlinuz-||' | sort -V | tail -n1)
      [[ -n $newest && $newest != "$running" ]] && { reboot=true; note="kernel nou instalat ($newest), ruleaza $running"; }
      grep -qE 'proxmox-kernel-[0-9]' <<<"$up" && note="${note:+$note; }kernel nou disponibil"
    fi
    [[ $method == notify && $app == true ]] && note="update manual (docker-compose in VM)"
    # Frigate: versiune noua de tip 0.X (nu doar patch) poate schimba configurarea
    if [[ $method == frigate && $app == true && $(norm "$inst" | cut -d. -f1-2) != $(norm "$latest" | cut -d. -f1-2) ]]; then
      note="versiune majora: citeste release notes (config-ul se poate schimba); la esec revine singur"; fi
    # revenire posibila dupa ultimul update: LXC la snapshot-ul pre-update, Frigate la versiunea + config-ul salvat
    local rb=null
    if [[ $method == frigate ]]; then rb=$(frigate_rollback_info "$id")
    elif [[ $id != host ]] && pct config "$id" >/dev/null 2>&1; then
      rb=$(pvesh get "/nodes/$NODE/lxc/$id/snapshot" --output-format json 2>/dev/null | jq -c '[.[] | select(.name|startswith("pre-update-"))] | sort_by(.snaptime) | last | if . then {at:.snaptime, to:"snapshot"} else null end')
    fi
    local known=true; [[ $DISCOVERED_IDS == *" $id "* ]] && known=false
    out+=("$(jq -nc --arg id "$id" --arg n "$name" --arg m "$method" --arg i "$inst" --arg l "$latest" \
      --argjson rb "${rb:-null}" \
      --argjson app $app --argjson apt "$apt_n" --argjson sec "$sec_n" --argjson rb $reboot --arg note "$note" --argjson known $known \
      '{id:$id,name:$n,method:$m,status:"ok",installed:$i,latest:$l,app_update:$app,apt:$apt,security:$sec,reboot_needed:$rb,note:$note,
        has_update:($app or $apt > 0)} + (if $known then {} else {app_known:false} end) + (if $rb then {rollback:$rb} else {} end)')")
  done <<<"$COMPONENTS"
  printf '%s\n' "${out[@]}" | jq -sc .
}

# ---------- aplicare ----------
snapshot_ct(){ # id -> creeaza pre-update-*; pastreaza cel mult 2 snapshot-uri per guest
  local id=$1 snaps n oldest
  while :; do
    snaps=$(pvesh get "/nodes/$NODE/lxc/$id/snapshot" --output-format json | jq -r '.[] | select(.name!="current") | "\(.snaptime) \(.name)"' | sort -n)
    n=$(grep -c . <<<"$snaps")
    (( n < 2 )) && break
    oldest=$(head -n1 <<<"$snaps" | awk '{print $2}')
    if [[ $oldest == pre-update-* ]]; then
      echo "sterg snapshot vechi $oldest"; pct delsnapshot "$id" "$oldest" || return 1
    else
      echo "eroare: guest $id are deja 2 snapshot-uri facute de mana ($oldest ...); nu le sterg"; return 1
    fi
  done
  local err
  if ! err=$(pct snapshot "$id" "pre-update-$(date +%Y%m%d-%H%M)" --description "inainte de update (runbook)" 2>&1); then
    if pct config "$id" | grep -qE '^mp[0-9]+: /'; then
      echo "eroare: nu pot face snapshot la $id (are un folder montat din host); update anulat, nimic schimbat"
    else
      echo "eroare: snapshot esuat la $id ($(tail -n1 <<<"$err")); update anulat, nimic schimbat"
    fi
    return 1
  fi
  echo "snapshot pre-update-$(date +%Y%m%d-%H%M) facut"
}

apt_upgrade(){ in_guest "$1" "export DEBIAN_FRONTEND=noninteractive; apt-get update -qq && apt-get -y -qq -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold dist-upgrade && apt-get -y -qq autoremove"; }

free_pct(){ in_guest "$1" "df -P / | awk 'NR==2{print 100-\$5+0}'"; }

ensure_space(){ # id -> curata cache/loguri daca / are sub ${MIN_FREE_PCT:-25}% liber (scripturile community refuza sub 20%)
  local id=$1 min=${MIN_FREE_PCT:-25} f
  f=$(free_pct "$id") || return 0
  [[ $f =~ ^[0-9]+$ ]] && (( f < min )) || return 0
  echo "loc putin pe disc ($f% liber); curat cache apt si loguri vechi"
  in_guest "$id" "apt-get clean >/dev/null 2>&1; journalctl --vacuum-size=20M >/dev/null 2>&1; find /var/log -type f \( -name '*.gz' -o -name '*.[0-9]' -o -name '*.old' \) -delete 2>/dev/null; rm -rf /tmp/* /var/tmp/* 2>/dev/null; true"
  f=$(free_pct "$id")
  echo "dupa curatenie: $f% liber"
  (( f >= 20 )) || echo "ATENTIE: tot sub 20% liber; update-ul poate fi refuzat. Mareste discul: pct resize $id rootfs +2G"
}

wait_service(){ # id svc
  local id=$1 svc=$2 i
  [[ $svc == - ]] && return 0
  for i in $(seq 1 12); do in_guest "$id" "systemctl is-active --quiet $svc" && return 0; sleep 5; done
  return 1
}

cmd_do(){
  local id=${1:-}
  local name method svc vspec
  name=$(field "$id" 2); method=$(field "$id" 3); svc=$(field "$id" 4); vspec=$(field "$id" 5)
  [[ -n $method ]] || { echo "eroare: componenta necunoscuta: $id"; return 2; }
  [[ $method != notify ]] || { echo "eroare: $name se actualizeaza manual"; return 2; }
  guest_running "$id" || { echo "eroare: guest $id nu ruleaza"; return 2; }
  local before after rc=0
  before=$(installed_version "$id" "$vspec" | head -n1)
  echo "== $name ($id): incep update, versiune $before"
  if [[ $method == frigate ]]; then
    frigate_update "$id"; rc=$?
    after=$(installed_version "$id" "$vspec" | head -n1)
    echo "== $name: $before -> $after (rc=$rc)"
    return $rc
  fi
  [[ $id == host ]] || ensure_space "$id"
  if [[ " $NO_SNAPSHOT " == *" $id "* ]]; then
    echo "fara snapshot pentru $id (folder montat din host; update fara plasa de siguranta, ales de tine)"
  elif [[ $id != host ]]; then
    snapshot_ct "$id" || return 1
  fi
  case $method in
    host) apt_upgrade host || rc=$? ;;
    cs)   pct exec "$id" -- env TERM=dumb DEBIAN_FRONTEND=noninteractive PHS_SILENT=1 bash -c update </dev/null 2>&1 \
            | sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g' | tr '\r' '\n' | grep -E 'Updated|updated|ERROR|error|No update|already|✖|✔' | tail -n 15 | tee "/tmp/homelab-cs-$id.log"
          rc=${PIPESTATUS[0]}
          (( rc == 0 )) && { apt_upgrade "$id" || rc=$?; } ;;
    apt)  apt_upgrade "$id" || rc=$? ;;
    deb)  apt_upgrade "$id" || rc=$?
          local codename variant tag url
          codename=$(in_guest "$id" ". /etc/os-release; echo \$VERSION_CODENAME")
          in_guest "$id" "dpkg -s ebusd | grep -q libmosquitto" && variant=_mqtt1 || variant=""
          tag=$(curl -fsSL -m10 https://api.github.com/repos/john30/ebusd/releases/latest | jq -r .tag_name)
          if dpkg --compare-versions "$before" lt "$tag"; then
            url="https://github.com/john30/ebusd/releases/download/$tag/ebusd-${tag}_amd64-${codename}${variant}.deb"
            in_guest "$id" "cd /tmp && curl -fsSL -o ebusd.deb '$url' && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq -o Dpkg::Options::=--force-confold ./ebusd.deb; rm -f /tmp/ebusd.deb" || rc=$?
          else echo "ebusd e deja la ultima versiune ($tag)"; fi ;;
    agy)  pct exec "$id" -- su - agy -c '~/.local/bin/agy update' 2>&1 | tail -n 3
          apt_upgrade "$id" || rc=$? ;;
  esac
  if (( rc == 0 )) && ! wait_service "$id" "$svc"; then echo "eroare: serviciul $svc nu ruleaza dupa update"; rc=3; fi
  after=$(installed_version "$id" "$vspec" | head -n1)
  # scriptul de update poate refuza si totusi iesi cu 0: daca exista versiune noua si nu s-a schimbat nimic, e esec
  local latest; latest=$(latest_version "$id" "$(field "$id" 6)" | head -n1)
  if (( rc == 0 )) && [[ $method == cs && -n $latest && -n $before && "$(norm "$after")" == "$(norm "$before")" ]] \
     && dpkg --compare-versions "$(norm "$before")" lt "$(norm "$latest")"; then
    local why; why=$(grep -m1 -E '✖' "/tmp/homelab-cs-$id.log" 2>/dev/null | sed -E 's/^[[:space:]]*✖️?[[:space:]]*//')
    echo "eroare: aplicatia a ramas la $before (noua: $latest)${why:+: $why}"; rc=4
  fi
  echo "== $name: $before -> $after (rc=$rc)"
  if [[ $id == host ]]; then
    local running newest
    running=$(uname -r); newest=$(ls /boot/vmlinuz-* 2>/dev/null | sed 's|/boot/vmlinuz-||' | sort -V | tail -n1)
    [[ $newest != "$running" ]] && echo "ATENTIE: kernel nou ($newest) — e nevoie de restart (reboot_host)"
  fi
  [[ $rc != 0 && $id != host ]] && echo "poti reveni cu: rollback_ct $id"
  return $rc
}

case ${1:-} in
  check) cmd_check ;;
  do)    shift; cmd_do "$@" ;;
  ids)   awk -F'|' '$3!="notify"{print $1}' <<<"$COMPONENTS" ;;
  rollback)      shift; frigate_rollback "$1" ;;      # doar Frigate (LXC-urile revin la snapshot din runbook)
  can-rollback)  shift; [[ $(field "$1" 3) == frigate ]] && frigate_can_rollback "$1" ;;
  *)     sed -n '2,15p' "$0"; exit 2 ;;
esac
