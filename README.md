# Homelab Stats Card

A compact Home Assistant card for a homelab: internet, Proxmox, UniFi gateways and guests **live**, plus a **daily health-check report** from the Proxmox host. Each tile opens its own window; the rest of the card opens the general window with the report, actions and history.

| Phone | Laptop |
|---|---|
| ![Card on a phone](docs/images/card-phone.png) | ![Card on a laptop](docs/images/card-laptop.png) |

**Incident mode**: problems grouped by root cause, live problems next to the daily report.

![Incident mode](docs/images/card-incident.png)

### A window for every tile

| Internet | Proxmox |
|---|---|
| ![Internet window](docs/images/window-internet.png) | ![Proxmox window](docs/images/window-proxmox.png) |

| UniFi gateway | UniFi switch (PoE ports) |
|---|---|
| ![UCG Ultra window](docs/images/window-ucg.png) | ![USW Ultra 60W tab](docs/images/window-switch.png) |

### General window: report, actions, history

| Problems and report | Actions: approvals and updates |
|---|---|
| ![Problems and report tab](docs/images/general-report.png) | ![Actions tab](docs/images/general-actions.png) |

## What it shows

**Always:** title, status badge and four live tiles — Internet (WAN latency), Proxmox (CPU, RAM bar), main UniFi gateway (temperature, CPU, clients) and a remote UniFi site (online/offline). Optional 24h sparklines in the tiles.

**When there is room**, blocks are added in priority order while they fit:

1. Problems (live + daily report), grouped by root cause
2. Proxmox guests (top CPU)
3. UniFi devices and networks (clients)
4. Daily report summary (services, storage, host, backup)
5. Fullest storages
6. Last 7 reports
7. Frigate cameras

The card measures itself: give it more rows/columns in a **Sections** dashboard and it shows more. Wide cards place blocks side by side (2 columns from 820px, 3 from 1100px). In a masonry dashboard (or with *Fit height to content*) it shows `blocks` extra blocks.

Sizing comes from the Sections rows (`grid_options.rows`, default 6) or from an explicit `height`; with *Fit height to content* the card uses its natural height.

**When the cell is too small**, things are removed in this fixed order until it fits:

1. extra blocks, lowest priority first (problems stay)
2. 24h sparklines
3. problems as one-line rows
4. fewer problem rows, replaced by “+N problems (k critical)”
5. the secondary line in the tiles
6. mini mode: smaller tiles, no subtitle, no footer
7. the problems block (the badge still shows the count)

Rough guide (Sections rows): 3 rows = mini tiles only · 4 rows = tiles · 6 rows (default) = tiles with sparklines, plus one block on wide cards · 8–10 rows = several blocks.

**Incident mode:** problems come first, worst first. A cause and its effects are one entry (e.g. *VM 111 stopped ↳ Frigate down, cameras 0 fps*; *Dobro offline ↳ U6 offline*). If they do not fit: compact rows, then *“+N problems (k critical)”* which opens the popup.

**Popup** (bottom sheet on phones, centred dialog elsewhere): *Live* (all guests with CPU/RAM, all UniFi devices), *Problems & report* (everything from the 08:00 check), *Actions* (runbook proposals waiting for approval with **Approve / Ignore** buttons, the last agy analysis, executed actions), *History* (last 7 days).

A pending action also shows at the top of the card itself, with the same buttons. Opening a dashboard URL with `?homelab=actions` (e.g. `/dashboard-dacia/0?homelab=actions`) opens the popup on the Actions tab — the phone notifications use it, so a simple tap is enough.

Every problem and section is tagged **LIVE** (from HA entities, now) or **08:00** (from the daily report).

## Using it with your own setup

The card has two halves with different sources.

**Live part: from your Home Assistant integrations.** The four tiles, their windows and the guest and UniFi blocks only read entities. For every tile field the card uses, in order: what you set in the config, the built-in default if that entity exists, or what it finds on its own:

| Tile | Found automatically | Otherwise |
|---|---|---|
| Proxmox | the node of the [Proxmox VE](https://github.com/dougiteixeira/proxmoxve) integration (any node name); all its VMs and containers | pick CPU, RAM and status entities |
| Internet | the WAN latency sensors of a UniFi gateway, or the [Ping](https://www.home-assistant.io/integrations/ping/) integration | any latency (ms) and status entity |
| Router / gateway | the busiest UniFi gateway (UCG, UDM, UXG, Gateway Lite…) | any router with entities in HA (MikroTik, OPNsense, Fritz!Box…): pick temperature, CPU, clients, status |
| Second router / site | a second UniFi gateway | same as above, or leave it out |

A tile with none of its entities in Home Assistant is hidden; `show: true/false` forces it. The windows show what each device exposes: firmware updates, restart buttons, ports, PoE and LEDs appear when the device has those entities. The per-device tabs, WiFi networks and the *UniFi network* block are UniFi-only.

**Daily report, actions and updates: from scripts on the Proxmox host.** The morning check, the *Problems and report*, *Actions* and *History* tabs, updates with approval and the agy analysis come from `scripts/` installed on the Proxmox host, which publish over MQTT (see below). Without them the live part works as usual; the header says *date live* and the report tabs stay empty. The scripts are still written for the author's homelab (container ids, Frigate address, update list) and need editing before use elsewhere.

## Data sources

| Source | What |
|---|---|
| [UniFi Network](https://www.home-assistant.io/integrations/unifi/) | gateway/site state, temperature, CPU, clients, WAN latency |
| [Proxmox VE](https://github.com/dougiteixeira/proxmoxve) (HACS) | host CPU/RAM, guest status, CPU and RAM |
| `scripts/check.sh` on the Proxmox host | daily report: guests (onboot), RAM, swap, OOM, storages, SMART, CPU temp, systemd, vzdump, internet, HA, Zigbee2MQTT, Frigate |

Guests and UniFi devices are discovered automatically from those integrations.

## Daily health check (Proxmox host)

`scripts/check.sh` runs without any AI, writes `/var/log/homelab-check/YYYY-MM-DD.json` (30 days) and publishes the report over MQTT (retained) with discovery, so HA creates `sensor.homelab_check_homelab_status` (state `ok` / `warn` / `crit`, report in attributes).

```bash
mkdir -p /opt/homelab-check
cp scripts/check.sh /opt/homelab-check/ && chmod 700 /opt/homelab-check/check.sh
# MQTT user for the script (password typed by you, stored root-only)
pct exec 104 -- mosquitto_passwd /etc/mosquitto/passwd homelab && pct exec 104 -- systemctl reload mosquitto
read -rs -p "MQTT password: " P && printf '%s' "$P" > /opt/homelab-check/mqtt.pass && chmod 600 /opt/homelab-check/mqtt.pass && unset P
cp scripts/homelab-check.{service,timer} /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now homelab-check.timer
/opt/homelab-check/check.sh   # first run
```

Edit the variables at the top of the script (HA and Frigate URLs, MQTT container id) and the `deps()` map in the assembly section (which check depends on which guest) for your setup.

Phone notification example: [`examples/notify-automation.yaml`](examples/notify-automation.yaml).

## Runbook: repairs with an allowlist (Proxmox host)

`scripts/runbook.sh` is the only way repairs happen. It knows a fixed list of actions, each with a fixed command; whoever proposes (you, Claude, agy) can only pass an action id and a validated argument.

| Action | Policy | What it does |
|---|---|---|
| `start_guest <vmid>` | safe (runs at once) | starts a stopped guest that has `onboot=1` |
| `restart_z2m` | safe | restarts Zigbee2MQTT in LXC 105 |
| `restart_guest <vmid>` | needs approval | reboots a VM/LXC (never LXC 112 / agy) |
| `restart_mqtt` | needs approval | restarts the MQTT broker |
| `test` | needs approval | does nothing; tests the approval flow |
| `update_ct <vmid>` | needs approval | snapshot + update of a container (see *Updates*) |
| `rollback_ct <vmid>` | needs approval | back to the last pre-update snapshot |
| `update_host` | needs approval | Proxmox `apt dist-upgrade`, no reboot |
| `reboot_host` | needs approval | reboots Proxmox (HA and everything else go down for a few minutes) |

Actions that need approval become *pending* and send a phone notification with **Approve / Ignore** buttons (`homelab/actions/pending`). The buttons publish the decision to `homelab/actions/cmd`; `homelab-actions.service` on the host executes only pending ids it created itself, re-validating them first. Pending proposals expire after 24 h. Results go to `/var/log/homelab-check/actions.jsonl`, to `homelab/actions/result` (phone notification) and to `sensor.homelab_check_homelab_actions` (pending count + history).

```bash
cp scripts/runbook.sh /opt/homelab-check/ && chmod 700 /opt/homelab-check/runbook.sh
cp scripts/homelab-actions.service /etc/systemd/system/ && systemctl daemon-reload && systemctl enable --now homelab-actions
/opt/homelab-check/runbook.sh list
/opt/homelab-check/runbook.sh run test --reason "check the phone buttons"
```

HA automations for the notifications: [`examples/actions-automations.yaml`](examples/actions-automations.yaml).

## agy: analysis of the morning problems (optional)

When the 08:00 report has problems, `scripts/agy-analyze.sh` (run as `ExecStartPost` of `homelab-check.service`) collects the relevant context from the host — guest status and tasks, kernel OOM lines, Zigbee2MQTT / Frigate logs, storage, the last backup log — removes secrets (MQTT password, `password=`/`token=`-style values, long tokens, public IPs) and hands it to [agy](https://antigravity.google) in LXC 112.

agy gets everything inside the prompt and runs with `--sandbox --mode plan` in headless mode, where every tool permission is denied: it has no SSH, no HA token and cannot run commands. It must answer with a fixed JSON schema: a short summary, per-problem cause (and whether it is normal), confidence, and at most one proposal from the runbook allowlist (or `none`). A proposal goes through `runbook.sh run … --by agy`, which **always asks for approval**, even for actions that are normally "safe".

Results: `/var/log/homelab-check/agy/YYYY-MM-DD.json`, `sensor.homelab_check_homelab_agy` (MQTT), and a phone notification with the summary (`homelab/agy/result`).

```bash
cp scripts/agy-analyze.sh /opt/homelab-check/ && chmod 700 /opt/homelab-check/agy-analyze.sh
/opt/homelab-check/agy-analyze.sh --force --dry-run   # see exactly what agy would receive
```

## Updates (Proxmox host and containers)

`scripts/updates.sh check` runs inside the 08:00 check and adds an `updates` list to the report: for each component the installed and latest version (from GitHub releases or apt) and the number of pending OS packages (and how many are security updates). They show in the card (*Updates* block) and in the popup (*Actions* tab), each with an **Update** button.

| Component | How it is updated (`updates.sh do <id>`) |
|---|---|
| Proxmox host | `apt dist-upgrade`, no automatic reboot (a separate `reboot_host` action, with a warning) |
| community-scripts LXCs (ESPHome, Mosquitto, Zigbee2MQTT, Node-RED, qBittorrent, Jellyfin, Heimdall) | their `update` script in silent mode (`PHS_SILENT=1`, first/default menu choice) + OS packages |
| cloudflared | apt (Cloudflare repo) |
| ebusd | the matching `.deb` from the GitHub release (same Debian codename / MQTT variant) + OS packages |
| agy | `agy update` + OS packages |
| Frigate (VM, docker-compose) | info only — update by hand, the config changes between versions |

The **Update** button publishes a request (`homelab/actions/request`); the runbook turns it into a proposal that needs approval. Container updates take a snapshot first (`pre-update-*`, at most 2 snapshots per guest; manual snapshots are never deleted) and run in the background (`systemd-run`); the result arrives as a phone notification and the report is refreshed. `rollback_ct <id>` (approval) returns a container to its last pre-update snapshot.

## Installation

**HACS:** Frontend → ⋮ → Custom repositories → `https://github.com/phateks/homelab-stats` (Dashboard) → install *Homelab Stats Card*.

**Manual:** copy `homelab-stats-card.js` to `/config/www/` and add the resource `/local/homelab-stats-card.js` (JavaScript Module).

## Configuration

```yaml
type: custom:homelab-stats-card
entity: sensor.homelab_check_homelab_status
# title: Homelab
# actions_entity: sensor.homelab_check_homelab_actions   # runbook (pending + history)
# agy_entity: sensor.homelab_check_homelab_agy           # last agy analysis
# sparklines: true
# blocks: 3            # extra blocks in masonry dashboards
# height: 420          # optional fixed height (px or CSS length); overrides Sections rows
# width: 600           # optional fixed width (px or CSS length), centred, never wider than the column
# ignore:              # guests / UniFi devices to leave out (entity ids or names)
#   - sensor.u6_plus_clients
# stale_hours: 26      # report older than this = "stale"
# theme: auto          # auto | dark | light
# Tiles: leave them out and the card finds the entities itself (see "Using it with your own setup").
# internet: { latency: sensor.ucg_phat_cloudflare_wan_latency, status: sensor.ucg_phat_state }
# proxmox:  { cpu: sensor.proxmox_cpu_usage, memory: sensor.proxmox_memory_usage_percentage, status: binary_sensor.proxmox_status }
# gateway:  { name: UCG Ultra, temp: ..., cpu: ..., clients: ..., status: ... }
# remote:   { name: Dobro, temp: ..., cpu: ..., clients: ..., status: ... }
# remote:   { show: false }   # hide a tile (each of the four takes `show`)
# guests: auto         # or a list of Proxmox VE *_status binary_sensors
# unifi: auto          # or a list of UniFi *_clients sensors
```

Everything is also available in the visual editor.

## Build

```bash
npm install
npm run build   # -> homelab-stats-card.js
```

Releases: dispatch the `Claude Release` workflow with a version (`v1.2.3`); it bumps the version, builds, tags and publishes the GitHub release.
