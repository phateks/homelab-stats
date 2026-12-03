# weekly.sh — raportul saptamanal agy (implicit luni si vineri), inclus de agy-analyze.sh.
# Strange: update-urile din ultimele 7 zile si ce mai e de facut, starea tuturor guest-urilor,
# ce e de curatat, backup-urile fata de job-urile din Proxmox, snapshot-urile si SMART-ul discurilor.
# Setari (config.env): WEEKLY_DAYS="1 5" (1=luni ... 7=duminica; gol = oprit), WEEKLY_MAX_CONTEXT.
WEEKLY_DAYS=${WEEKLY_DAYS-1 5}
WEEKLY_MAX_CONTEXT=${WEEKLY_MAX_CONTEXT:-60000}
WSTAMP=$OUT/agy/weekly-last        # data ultimului raport saptamanal reusit
SMART_DIR=$OUT/smart                # instantanee SMART, ca sa vedem ce creste de la o saptamana la alta

weekly_due(){ local dow; dow=$(date +%u)
  [[ " $WEEKLY_DAYS " == *" $dow "* ]] || return 1
  [[ $(cat "$WSTAMP" 2>/dev/null) != "$(date +%F)" ]]; }
weekly_done(){ date +%F > "$WSTAMP"; }

smart_disk(){
  smartctl -j -a "/dev/$1" 2>/dev/null | jq -c --arg d "$1" '{
    disk:$d, model:.model_name, transport:.device.type,
    passed:.smart_status.passed, temp:.temperature.current, power_on_h:.power_on_time.hours, power_cycles:.power_cycle_count,
    nvme:(.nvme_smart_health_information_log // null | if . == null then null else with_entries(select(.key|IN(
      "critical_warning","temperature","available_spare","available_spare_threshold","percentage_used",
      "media_errors","num_err_log_entries","unsafe_shutdowns","data_units_written","warning_temp_time","critical_comp_time"))) end),
    ata:([.ata_smart_attributes.table[]? | select(.id|IN(1,5,9,10,177,184,187,188,190,194,196,197,198,199,231,233,241))
          | {id,name,prefail:(.flags.prefailure // false),val:.value,worst:.worst,thresh:.thresh,raw:.raw.value,failed:(.when_failed // "")}] | if length==0 then null else . end),
    ata_errors:(.ata_smart_error_log.summary.count // null),
    selftests:([(.ata_smart_self_test_log.standard.table // [])[], (.nvme_self_test_log.table // [])[]][:3]
               | map({type:(.type.string // .self_test_code.string), result:(.status.string // .self_test_result.string),
                      at_h:(.lifetime_hours // .power_on_hours)}))
  } | with_entries(select(.value != null))'
}

build_weekly(){
  local since cut; since=$(date -d '-7 days' +%F); cut=$(date -d '-7 days' +%s)
  local now; now=$(date +%s)

  sec "UPDATE-URI FACUTE IN ULTIMELE 7 ZILE (din istoricul actiunilor)"
  jq -r --arg s "$since" 'select((.ts|.[0:10]) >= $s)
    | "\(.ts[0:16]) \(.action) \(.target // .arg // "") ok=\(.ok) de=\(.by // "?")/\(.approved_by // "-") → \(.result // "" | .[0:160])"' \
    "$OUT/actions.jsonl" 2>/dev/null | tail -n 40
  sec "UPDATE-URI DISPONIBILE ACUM (raportul de azi)"
  jq -r '.updates[]? | select(.has_update or .status!="ok" or .reboot_needed)
    | "\(.id) \(.name) [metoda \(.method)]: instalat=\(.installed) ultima=\(.latest) apt=\(.apt) security=\(.security) restart=\(.reboot_needed) status=\(.status) \(.note)"' "$REPORT"
  echo "la zi: $(jq '[.updates[]? | select((.has_update|not) and .status=="ok" and (.reboot_needed|not))] | length' "$REPORT") componente"

  sec "TOATE GUEST-URILE (VM + LXC)"
  pvesh get /cluster/resources --type vm --output-format json 2>/dev/null | jq -r 'sort_by(.vmid)[]
    | "\(.vmid) \(.type) \(.name) \(.status) uptime=\(((.uptime//0)/86400*10|floor)/10)z mem=\((.mem//0)/1048576|floor)/\((.maxmem//0)/1048576|floor)MB cpu=\(((.cpu//0)*100)|floor)%" +
      (if .type=="lxc" then " rootfs=\((.disk//0)/1073741824*10|floor/10)/\((.maxdisk//0)/1073741824*10|floor/10)GB (\(if (.maxdisk//0)>0 then ((.disk//0)*100/.maxdisk|floor) else 0 end)%)" else "" end)'
  echo "-- onboot / lock / discuri unused:"
  awk 'FNR==1{f=FILENAME; sub(".*/","",f); main=1} /^\[/{main=0} main && /^(onboot|lock|unused[0-9]+):/{print f": "$0}' /etc/pve/qemu-server/*.conf /etc/pve/lxc/*.conf 2>/dev/null
  echo "(fara onboot in lista = nu porneste singur la boot)"
  echo "-- ce ocupa loc in LXC-urile pornite (jurnal / /var/log / cache apt / /tmp):"
  local id
  for id in $(pct list | awk 'NR>1 && $2=="running"{print $1}'); do
    printf '%s: ' "$id"
    timeout 25 pct exec "$id" -- sh -c 'j=$(journalctl --disk-usage 2>/dev/null | grep -oE "up [0-9.]+[KMGT]" | cut -c4-); \
      printf "jurnal=%s " "${j:-?}"; for p in /var/log /var/cache/apt /tmp /var/tmp; do [ -d $p ] && printf "%s=%s " $p "$(du -sh $p 2>/dev/null | cut -f1)"; done' 2>/dev/null
    echo
  done

  sec "CURATENIE PE HOST"
  df -h -x tmpfs -x devtmpfs -x overlay 2>/dev/null | head -n 15
  echo "-- thin pool:"; lvs --noheadings -o lv_name,lv_size,data_percent,metadata_percent "$THIN_POOL" 2>/dev/null
  echo "-- jurnal host: $(journalctl --disk-usage 2>/dev/null | grep -oE "up [0-9.]+[KMGT]" | cut -c4-)"
  du -sh /var/cache/apt /var/log /var/lib/vz/dump /var/lib/vz/template/cache /var/tmp /tmp 2>/dev/null
  echo "-- kernel ruland: $(uname -r); kernel-uri instalate:"
  dpkg -l 'proxmox-kernel-*' 'pve-kernel-*' 2>/dev/null | awk '/^ii/ && $2 ~ /[0-9]-pve/ {print "  " $2}'
  [[ -f /var/run/reboot-required ]] && echo "-- /var/run/reboot-required exista"
  echo "-- unitati systemd cazute: $(systemctl --failed --no-legend --plain | awk '{print $1}' | xargs)"

  sec "BACKUP: JOB-URILE DIN PROXMOX (Datacenter > Backup)"
  pvesh get /cluster/backup --output-format json 2>/dev/null | jq -r '.[]
    | "job \(.id): enabled=\(.enabled // 1) schedule=\"\(.schedule)\" storage=\(.storage) mode=\(.mode) guest-uri=\(if .all==1 then "toate" else .vmid end) exclude=\(.exclude // "-") pastreaza=\(."prune-backups" // {} | to_entries | map("\(.key)=\(.value)") | join(",")) urmatoarea=\(if ."next-run" then (."next-run"|todate) else "?" end)"'
  echo "-- guest-uri care nu sunt in niciun job: $(pvesh get /cluster/backup-info/not-backed-up --output-format json 2>/dev/null | jq -r 'map("\(.vmid) \(.name)") | join(", ") | if .=="" then "niciunul" else . end')"
  echo "-- ultimele rulari vzdump:"
  pvesh get "/nodes/$NODE/tasks" --typefilter vzdump --limit 8 --output-format json 2>/dev/null \
    | jq -r '.[] | "  \(.starttime|todate) → \((.endtime // 0) | if .>0 then todate else "ruleaza" end) \(.status // "ruleaza")"'
  local st
  for st in $(pvesh get /cluster/backup --output-format json 2>/dev/null | jq -r '.[].storage' | sort -u); do
    echo "-- backup-uri pe $st (per guest: cate, ultimul, vechime, marime ultimul):"
    pvesh get "/nodes/$NODE/storage/$st/content" --content backup --output-format json 2>/dev/null \
      | jq -r --argjson now "$now" 'group_by(.vmid)[] | sort_by(.ctime) | last as $l
        | "  \($l.vmid) \($l.notes // ""): \(length) buc, ultimul \($l.ctime|todate[0:16]) (\((($now-$l.ctime)/86400*10|floor)/10) zile), \(($l.size//0)/1073741824*100|floor/100) GB\(if $l.protected then " protejat" else "" end)"'
  done

  sec "SNAPSHOT-URI (politica: cel mult 2 per guest)"
  local row t n
  for row in $(pvesh get /cluster/resources --type vm --output-format json 2>/dev/null | jq -r 'sort_by(.vmid)[] | "\(.vmid):\(.type)"'); do
    id=${row%%:*}; t=${row#*:}
    n=$(pvesh get "/nodes/$NODE/$t/$id/snapshot" --output-format json 2>/dev/null | jq -r --argjson now "$now" \
      '[.[] | select(.name!="current") | "\(.name) (\(if .snaptime then "\((($now-.snaptime)/86400)|floor) zile" else "?" end))"] | "\(length): \(join(", "))"')
    echo "$id: ${n:-?}"
  done

  sec "DISCURI — SMART"
  mkdir -p "$SMART_DIR"
  local d cur="$SMART_DIR/$(date +%F).json" prev
  for d in $(lsblk -dn -o NAME,TYPE | awk '$2=="disk"{print $1}'); do smart_disk "$d"; done | jq -s . > "$cur.tmp" && mv "$cur.tmp" "$cur"
  lsblk -dn -o NAME,SIZE,TRAN,MODEL | grep -v '^loop' | sed 's/^/  /'
  echo "-- pe ce disc sta fiecare storage:"
  for st in $(pvesm status | awk 'NR>1{print $1}'); do
    p=$(pvesh get /storage/$st --output-format json 2>/dev/null | jq -r '.path // .vgname // empty')
    [[ -n $p ]] && printf '  %s (%s) -> %s\n' "$st" "$p" "$( { findmnt -no SOURCE -T "$p" 2>/dev/null || pvs --noheadings -o pv_name -S vg_name="$p" 2>/dev/null; } | head -n1 | xargs)"
  done
  echo "-- acum:"; jq -c '.[]' "$cur"
  prev=$(ls "$SMART_DIR"/20*.json 2>/dev/null | grep -v "$(date +%F)" | sort | tail -n1)
  if [[ -n $prev ]]; then echo "-- data trecuta ($(basename "$prev" .json)), pentru comparatie:"; jq -c '.[]' "$prev"
  else echo "-- nu exista inca o masuratoare anterioara (prima rulare)"; fi
  find "$SMART_DIR" -name '20*.json' -mtime +120 -delete
}

weekly_prompt(){ # $1 = prompt.txt (se completeaza), $2 = contextul saptamanal
  cat >> "$1" <<EOF

==================== RAPORT SAPTAMANAL ====================
Azi e si raportul saptamanal (luni si vineri). Pe langa problemele de mai sus, analizeaza datele de mai jos.
In "findings" pune INTAI exact 6 intrari, in ordinea asta, cu "problem" = numele zonei + concluzia in cateva cuvinte:
 1. "Update-uri": ce s-a actualizat in ultimele 7 zile (si daca vreunul a esuat) + ce mai e de facut.
    Componentele cu metoda "notify" se actualizeaza manual${UPDATES_EXCLUDE:+, guest-urile $UPDATES_EXCLUDE sunt excluse} — nu le cere. Un restart necesar la host conteaza.
 2. "Containere si VM-uri": toate pornite si stabile? uptime mic = repornit recent; memorie sau rootfs peste ~85%;
    onboot lipsa la ceva care ruleaza; lock ramas agatat; discuri "unused".
 3. "Curatenie": ce merita curatat sau eliberat (jurnale mari, cache apt, /tmp, kernel-uri vechi in plus fata de
    cel ruland + unul de rezerva, dump-uri/template-uri vechi, storage-uri pline). Spune concret unde si cat.
 4. "Backup": fiecare guest din job-uri are backup pe FIECARE storage al job-ului, cu vechime in ritmul
    programarii (ex. job saptamanal duminica => nimic mai vechi de ~8 zile)? rulari vzdump esuate? guest-uri lipsa?
    numar de copii conform "pastreaza"? loc liber pe storage-ul de backup pentru urmatoarea rulare?
 5. "Snapshot-uri": peste 2 per guest sau snapshot-uri mai vechi de ~30 de zile (ocupa thin pool-ul) => de sters.
${NO_SNAPSHOT:+    Guest-urile $NO_SNAPSHOT nu au snapshot-uri intentionat (foldere montate de pe host).}
 6. "Discuri": SMART pe fiecare disc. Semne de defect: Reallocated/Pending/Offline_Uncorrectable (5/197/198) > 0
    sau in crestere, Reported_Uncorrect (187) > 0, CRC (199) in crestere (cablu/adaptor USB), valoare <= prag,
    "failed" nenul, (dar "failed" la un atribut cu prefail=false, ex. Power_On_Hours, inseamna doar varsta — spune-o ca uzura, nu defect), uzura SSD (177/231/233, percentage_used), available_spare sub prag, media_errors > 0,
    critical_warning != 0, self-test esuat, temperatura mare (HDD > 50°C, SSD SATA > 60°C, NVMe > 70°C).
    num_err_log_entries la NVMe creste des fara sa fie un defect — conteaza doar impreuna cu media_errors.
    Compara cu masuratoarea anterioara si spune ce a crescut. Numeste discul (model + ce storage tine).
 "normal": true daca zona e in regula, false daca cere ceva de la om. In "cause" pune detaliile concrete (id-uri,
 valori, cat se elibereaza), fara generalitati. Dupa cele 6, adauga cate o intrare pentru fiecare problema din
 raportul de dimineata, daca sunt.
 "summary": 1-2 propozitii pentru telefon, incepe cu "Raport saptamanal:" si spune ce cere atentie (sau ca e totul ok).
 Propunerea ramane tot din lista de actiuni permise. Daca nu e nimic urgent si la "Curatenie" se pot elibera
 peste ~2 GB, propune "cleanup" cu arg "all" (cache apt, jurnale, loguri rotite, kernel-uri vechi; omul o aproba
 de pe telefon). O problema din raportul de dimineata care cere o actiune are prioritate fata de cleanup.
 Snapshot-urile NU le sterge cleanup — pe ele doar le recomanzi in findings.

DATE SAPTAMANALE:
$(cat "$2")
EOF
}
