# frigate.sh — update Frigate (Docker Compose intr-un VM) din runbook, cu revenire automata. Inclus de updates.sh.
# Totul ruleaza prin qemu-guest-agent (qm guest exec), fara SSH in VM.
#   frigate_update <vmid>    : descarca imaginea noua, opreste Frigate, salveaza config + baza de date, schimba
#                              versiunea in docker-compose.yml, porneste si asteapta ca toate camerele sa dea cadre.
#                              Daca nu porneste in FRIGATE_WAIT secunde: revine singur la versiunea si config-ul vechi.
#                              La final sterge imaginile vechi (pastreaza versiunea curenta + cea anterioara) si face fstrim.
#   frigate_rollback <vmid>  : revine la versiunea si config-ul de dinaintea ultimului update.
#   frigate_prune <vmid>     : doar curatenia de imagini + fstrim (folosit de cleanup.sh).
# Setari: FRIGATE_CONTAINER (frigate), FRIGATE_WAIT (300), FRIGATE_KEEP_BACKUPS (3).
FRIGATE_CONTAINER=${FRIGATE_CONTAINER:-frigate}
FRIGATE_WAIT=${FRIGATE_WAIT:-300}
FRIGATE_KEEP_BACKUPS=${FRIGATE_KEEP_BACKUPS:-3}

vm_x(){ # vmid timeout "comanda" -> iesirea comenzii; codul de iesire al comenzii
  local id=$1 t=$2 j; shift 2
  j=$(qm guest exec "$id" --timeout "$t" -- /bin/bash -lc "$*" 2>&1) || { echo "$j"; return 125; }
  jq -r '(."out-data" // "") + (."err-data" // "")' <<<"$j" 2>/dev/null | sed '/^$/d'
  return "$(jq -r 'if .exited == 1 then (.exitcode // 1) else 124 end' <<<"$j" 2>/dev/null || echo 1)"
}

frigate_info(){ # vmid -> F_IMG F_REPO F_TAG F_DIR F_BK
  local id=$1
  F_IMG=$(vm_x "$id" 30 "docker inspect $FRIGATE_CONTAINER --format '{{.Config.Image}}'") || { echo "eroare: nu gasesc containerul $FRIGATE_CONTAINER in VM $id"; return 1; }
  F_DIR=$(vm_x "$id" 30 "docker inspect $FRIGATE_CONTAINER --format '{{ index .Config.Labels \"com.docker.compose.project.working_dir\" }}'")
  [[ $F_IMG == *:* && -n $F_DIR && $F_DIR == /* ]] || { echo "eroare: Frigate nu ruleaza din docker compose (imagine '$F_IMG', folder '$F_DIR')"; return 1; }
  F_REPO=${F_IMG%:*}; F_TAG=${F_IMG##*:}; F_BK=$F_DIR/update-backups
  # Docker Compose v2 (docker compose). v1 (docker-compose 1.x) nu mai poate recrea containere pe Docker >= 25
  # (KeyError ContainerConfig), deci update-ul si revenirea automata nu ar fi sigure cu el.
  if vm_x "$id" 20 "docker compose version" >/dev/null 2>&1; then F_DC="docker compose"; else F_DC=""; fi
}

frigate_healthy(){ # versiune asteptata -> 0 cand API-ul raspunde cu versiunea si toate camerele dau cadre
  local want=$1 v s
  v=$(curl -s -m5 "$FRIGATE_URL/api/version" | cut -d- -f1)
  [[ $(norm "$v") == "$(norm "$want")" ]] || return 1
  s=$(curl -s -m8 "$FRIGATE_URL/api/stats") || return 1
  jq -e '(.cameras // {}) | length > 0 and ([.[] | .camera_fps // 0] | min) > 0' <<<"$s" >/dev/null
}

frigate_wait(){ local want=$1 i
  for i in $(seq 1 $(( FRIGATE_WAIT / 10 ))); do frigate_healthy "$want" && return 0; sleep 10; done
  return 1
}

frigate_set_tag(){ # vmid tag
  vm_x "$1" 30 "cd '$F_DIR' && sed -i -E 's#^([[:space:]]*image:[[:space:]]*)$F_REPO:[^[:space:]]+#\\1$F_REPO:$2#' docker-compose.yml && grep -q '$F_REPO:$2' docker-compose.yml"
}

frigate_prune(){ # vmid -> pastreaza imaginea care ruleaza + versiunea anterioara
  local id=$1 prev out
  frigate_info "$id" || return 1
  prev=$(vm_x "$id" 20 "cat '$F_BK/last' 2>/dev/null" | awk '{print $1}')
  # fara istoric de update: versiunea imediat dinaintea celei care ruleaza
  [[ -n $prev ]] || prev=$(vm_x "$id" 30 "docker images $F_REPO --format '{{.Tag}}'" | sort -uV | awk -v c="$F_TAG" '$0==c{print p; exit} {p=$0}')
  out=$(vm_x "$id" 300 "b=\$(df -k --output=used / | tail -n1); gone=''
    for t in \$(docker images $F_REPO --format '{{.Tag}}'); do
      if [ \"\$t\" != '$F_TAG' ] && [ \"\$t\" != '$prev' ]; then docker rmi -f $F_REPO:\$t >/dev/null 2>&1 && gone=\"\$gone \$t\"; fi
    done
    docker image prune -f >/dev/null 2>&1; fstrim -a >/dev/null 2>&1
    a=\$(df -k --output=used / | tail -n1); echo \"STERSE:\$gone\"; echo \"ELIBERAT: \$(( b > a ? b - a : 0 ))\"")
  F_FREED=$(sed -n 's/^ELIBERAT: //p' <<<"$out"); [[ $F_FREED =~ ^[0-9]+$ ]] || F_FREED=0
  F_REMOVED=$(sed -n 's/^STERSE: *//p' <<<"$out")
  echo "imagini Frigate: pastrez $F_TAG${prev:+ si $prev}${F_REMOVED:+; sterse: $F_REMOVED}"
}

frigate_restore(){ # vmid old_tag backup.tgz -> config + baza de date + versiunea veche
  local id=$1 old=$2 tgz=$3
  vm_x "$id" 120 "cd '$F_DIR' && $F_DC down >/dev/null 2>&1; rm -f config/frigate.db-wal config/frigate.db-shm; tar -xzf '$tgz' -C '$F_DIR' && true" || { echo "eroare: nu am putut restaura $tgz"; return 1; }
  frigate_set_tag "$id" "$old" >/dev/null || { echo "eroare: nu am putut pune inapoi versiunea $old in docker-compose.yml"; return 1; }
  vm_x "$id" 300 "cd '$F_DIR' && $F_DC up -d 2>&1 | tail -n 2"
}

frigate_update(){ # vmid
  local id=$1 new latest free ts tgz
  [[ -n $FRIGATE_URL ]] || { echo "eroare: FRIGATE_URL nu e setat in config.env"; return 2; }
  frigate_info "$id" || return 2
  [[ -n $F_DC ]] || { echo "eroare: in VM $id lipseste Docker Compose v2 (docker compose); exista doar docker-compose 1.x, care nu poate recrea containerele pe Docker-ul actual. Instaleaza-l in VM: apt install docker-compose-v2 (Ubuntu) sau docker-compose-plugin (repo Docker). Nimic schimbat."; return 2; }
  latest=$(latest_version "$id" "$(field "$id" 6)" | head -n1)
  new=$(norm "$latest")
  [[ -n $new ]] || { echo "eroare: nu aflu ultima versiune Frigate"; return 2; }
  if ! dpkg --compare-versions "$(norm "$F_TAG")" lt "$new"; then echo "Frigate e deja la $F_TAG"; return 0; fi
  local old=$F_TAG
  echo "Frigate $F_TAG -> $new (folder $F_DIR)"
  # loc pentru imaginea noua (~6.5 GB): daca nu ajunge, sterg intai imaginile vechi nefolosite
  free=$(vm_x "$id" 20 "df -k --output=avail / | tail -n1")
  if [[ $free =~ ^[0-9]+$ ]] && (( free < 9000000 )); then echo "loc putin in VM ($((free/1048576)) GB liber); sterg intai imaginile vechi"; frigate_prune "$id"; frigate_info "$id"; fi
  echo "descarc $F_REPO:$new (Frigate merge in continuare)..."
  vm_x "$id" 1800 "docker pull -q $F_REPO:$new" || { echo "eroare: descarcarea imaginii $new a esuat; nimic schimbat"; return 1; }
  ts=$(date +%Y%m%d-%H%M); tgz=$F_BK/config-$F_TAG-$ts.tgz
  echo "opresc Frigate si salvez config + baza de date in $tgz"
  vm_x "$id" 180 "mkdir -p '$F_BK' && cd '$F_DIR' && $F_DC stop >/dev/null 2>&1 && tar -czf '$tgz' --exclude=config/model_cache config docker-compose.yml && echo '$F_TAG $new $ts $tgz' > '$F_BK/last'" \
    || { echo "eroare: backup-ul config-ului a esuat; pornesc Frigate inapoi pe $F_TAG"; vm_x "$id" 120 "cd '$F_DIR' && $F_DC up -d >/dev/null 2>&1"; return 1; }
  frigate_set_tag "$id" "$new" >/dev/null || { echo "eroare: nu am putut schimba versiunea in docker-compose.yml"; vm_x "$id" 120 "cd '$F_DIR' && $F_DC up -d >/dev/null 2>&1"; return 1; }
  vm_x "$id" 300 "cd '$F_DIR' && $F_DC up -d 2>&1 | tail -n 2"
  echo "astept ca Frigate $new sa porneasca si toate camerele sa dea cadre (max ${FRIGATE_WAIT}s)..."
  if ! frigate_wait "$new"; then
    echo "eroare: Frigate $new nu a pornit corect; revin la $F_TAG cu config-ul salvat"
    vm_x "$id" 60 "docker logs --tail 15 $FRIGATE_CONTAINER 2>&1" | sed 's/^/  log: /' | tail -n 15
    frigate_restore "$id" "$F_TAG" "$tgz"
    if frigate_wait "$F_TAG"; then echo "revenit la $F_TAG, Frigate merge"; else echo "ATENTIE: nici $F_TAG nu porneste; verifica VM $id"; fi
    return 5
  fi
  echo "Frigate $new ruleaza, toate camerele dau cadre"
  vm_x "$id" 30 "ls -1t '$F_BK'/config-*.tgz | tail -n +$((FRIGATE_KEEP_BACKUPS + 1)) | xargs -r rm -f"
  frigate_info "$id" && frigate_prune "$id"
  echo "poti reveni la $old cu: rollback_ct $id"
  return 0
}

frigate_rollback(){ # vmid
  local id=$1 last old new ts tgz
  frigate_info "$id" || return 1
  [[ -n $F_DC ]] || { echo "eroare: lipseste Docker Compose v2 in VM $id (apt install docker-compose-v2)"; return 1; }
  last=$(vm_x "$id" 20 "cat '$F_BK/last' 2>/dev/null")
  read -r old new ts tgz <<<"$last"
  [[ -n $old && -n $tgz ]] || { echo "eroare: nu exista un update Frigate de la care sa revin"; return 1; }
  [[ $(norm "$F_TAG") == "$(norm "$new")" ]] || { echo "eroare: ruleaza $F_TAG, nu $new (ultimul update); nu revin automat"; return 1; }
  echo "revin Frigate $new -> $old cu config-ul din $ts"
  vm_x "$id" 600 "docker image inspect $F_REPO:$old >/dev/null 2>&1 || docker pull -q $F_REPO:$old" || { echo "eroare: imaginea $old nu mai exista si nu o pot descarca"; return 1; }
  frigate_restore "$id" "$old" "$tgz" || return 1
  if frigate_wait "$old"; then vm_x "$id" 20 "rm -f '$F_BK/last'"; echo "revenit la $old, Frigate merge"; else echo "eroare: $old nu porneste corect dupa revenire"; return 1; fi
}

frigate_can_rollback(){ # vmid -> 0 daca exista un update Frigate de la care se poate reveni
  [[ -n $(vm_x "$1" 20 "cat \"\$(docker inspect $FRIGATE_CONTAINER --format '{{ index .Config.Labels \"com.docker.compose.project.working_dir\" }}')/update-backups/last\" 2>/dev/null") ]]
}

frigate_rollback_info(){ # vmid -> {"at":epoch,"to":"versiune"} daca se poate reveni dupa ultimul update, altfel null
  local last old new ts tgz at
  frigate_info "$1" >/dev/null 2>&1 || { echo null; return; }
  last=$(vm_x "$1" 20 "cat '$F_BK/last' 2>/dev/null")
  read -r old new ts tgz <<<"$last"
  [[ -n $old && -n $ts && $(norm "$F_TAG") == "$(norm "$new")" ]] || { echo null; return; }
  at=$(date -d "${ts:0:4}-${ts:4:2}-${ts:6:2} ${ts:9:2}:${ts:11:2}" +%s 2>/dev/null) || { echo null; return; }
  jq -nc --argjson at "$at" --arg to "$old" '{at:$at,to:$to}'
}
