#!/bin/bash
# cleanup.sh <all|host|vmid> — curatenie, rulata DOAR de runbook.sh (actiunea cleanup, cu aprobare).
#   host: apt-get clean, jurnal redus la 300M, kernel-uri vechi sterse (raman cel ruland + cel mai nou dintre celelalte),
#         apt autoremove
#   LXC:  apt-get clean, jurnal redus la 100M, loguri rotite (*.gz, *.1, *.old) sterse, apoi fstrim ca spatiul sa revina
#         in thin pool.
#   Frigate (all, daca FRIGATE_GUEST e un VM cu Frigate in Docker): sterge imaginile vechi (pastreaza curenta + anterioara)
#         si face fstrim in VM. Altfel VM-urile nu se ating.
# Iesire: o linie cu ce s-a eliberat (pentru istoricul din card si notificare).
set -u
export LC_ALL=C
DIR=${HOMELAB_DIR:-/opt/homelab-check}
. "$DIR/lib.sh"
. "$DIR/frigate.sh"
human(){ numfmt --to=iec --suffix=B $(( $1 * 1024 )) 2>/dev/null || echo "${1}K"; }
TOTAL=0 PARTS=()

clean_host(){
  local b a gone="" k running keep
  b=$(df -k --output=used / | tail -n1)
  apt-get clean
  journalctl --vacuum-size=300M >/dev/null 2>&1
  running=$(uname -r)
  # kernel-uri: pastreaza cel ruland si cel mai nou dintre celelalte (rezerva)
  keep=$(dpkg -l 'proxmox-kernel-*-pve-signed' 2>/dev/null | awk '/^ii/{print $2}' | sed -E 's/^proxmox-kernel-(.*)-signed$/\1/' \
         | grep -vx "$running" | sort -V | tail -n1)
  for k in $(dpkg -l 'proxmox-kernel-*-pve-signed' 2>/dev/null | awk '/^ii/{print $2}' | sed -E 's/^proxmox-kernel-(.*)-signed$/\1/'); do
    [[ $k == "$running" || $k == "$keep" ]] && continue
    gone+=" $k"
  done
  if [[ -n $gone ]]; then
    local pk=() ser
    for k in $gone; do pk+=("proxmox-kernel-$k-signed"); ser=${k%%-*}; ser=${ser%.*}
      # pachetul meta al seriei (ex. proxmox-kernel-6.8) doar daca nu mai ramane niciun kernel din seria aia
      if ! grep -q "^$ser\." <<<"$running"$'\n'"$keep"; then pk+=("proxmox-kernel-$ser"); fi
    done
    DEBIAN_FRONTEND=noninteractive apt-get purge -y "${pk[@]}" >/dev/null 2>&1 || gone+=" (eroare la stergere)"
  fi
  DEBIAN_FRONTEND=noninteractive apt-get autoremove --purge -y >/dev/null 2>&1
  a=$(df -k --output=used / | tail -n1)
  local f=$(( b > a ? b - a : 0 )); TOTAL=$((TOTAL + f))
  PARTS+=("host $(human $f)${gone:+ (kernel sters:$gone)}")
}

clean_ct(){ local id=$1 f
  f=$(timeout 120 pct exec "$id" -- sh -c 'b=$(df -k --output=used / | tail -n1); apt-get clean >/dev/null 2>&1;
    journalctl --vacuum-size=100M >/dev/null 2>&1;
    find /var/log -type f \( -name "*.gz" -o -name "*.[0-9]" -o -name "*.old" \) -delete 2>/dev/null;
    a=$(df -k --output=used / | tail -n1); [ "$b" -gt "$a" ] && echo $((b-a)) || echo 0' 2>/dev/null | tail -n1)
  [[ $f =~ ^[0-9]+$ ]] || { PARTS+=("$id eroare"); return; }
  pct fstrim "$id" >/dev/null 2>&1
  TOTAL=$((TOTAL + f))
  (( f >= 51200 )) && PARTS+=("$id $(human $f)")   # listez doar ce a eliberat peste 50M
}

case ${1:-} in
  host) clean_host ;;
  all)  clean_host; for id in $(pct list | awk 'NR>1 && $2=="running"{print $1}'); do clean_ct "$id"; done
        if [[ -n $FRIGATE_GUEST ]] && qm status "$FRIGATE_GUEST" 2>/dev/null | grep -q running; then
          if frigate_prune "$FRIGATE_GUEST" >/dev/null 2>&1; then TOTAL=$((TOTAL + F_FREED))
            (( F_FREED >= 51200 )) && PARTS+=("$FRIGATE_GUEST $(human $F_FREED)${F_REMOVED:+ (imagini $F_REMOVED)}"); fi
        fi ;;
  *)    [[ $1 =~ ^[0-9]{3,4}$ ]] && pct status "$1" 2>/dev/null | grep -q running || { echo "eroare: $1 nu e un LXC pornit"; exit 2; }
        clean_ct "$1" ;;
esac
echo "eliberat $(human $TOTAL): $(IFS=,; echo "${PARTS[*]:-nimic}" | sed 's/,/, /g')"
