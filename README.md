# Homelab Stats Card

> **Installing?** Start with the [step-by-step guide](docs/INSTALL.md).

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

**Always:** title, status badge and four live tiles — Internet (WAN latency; with the WAN monitor also live download/upload, today's data usage and VPN clients), Proxmox (CPU, RAM bar), main UniFi gateway (temperature, CPU, clients) and a remote UniFi site (online/offline). Optional 24h sparklines in the tiles.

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

**Daily report, actions and updates: from scripts on the Proxmox host.** The morning check, the *Problems and report*, *Actions* and *History* tabs, updates with approval and the agy analysis come from `scripts/` installed on the Proxmox host, which publish over MQTT (see below). Without them the live part works as usual; the header says *date live* and the report tabs stay empty. `scripts/install.sh` sets them up on any Proxmox VE host: containers are found automatically and optional checks (Home Assistant, Frigate, Zigbee2MQTT, agy) are turned on in `config.env` (see below).

## Data sources

| Source | What |
|---|---|
| [UniFi Network](https://www.home-assistant.io/integrations/unifi/) | gateway/site state, temperature, CPU, clients, WAN latency |
| [Proxmox VE](https://github.com/dougiteixeira/proxmoxve) (HACS) | host CPU/RAM, guest status, CPU and RAM |
| `scripts/check.sh` on the Proxmox host | daily report: guests (onboot), RAM, swap, OOM, storages, SMART, CPU temp, systemd, vzdump, internet, HA, Zigbee2MQTT, Frigate |

Guests and UniFi devices are discovered automatically from those integrations.

## Daily health check (Proxmox host)

`scripts/check.sh` runs without any AI, writes `/var/log/homelab-check/YYYY-MM-DD.json` (30 days) and publishes the report over MQTT (retained) with discovery, so HA creates `sensor.homelab_check_homelab_status` (state `ok` / `warn` / `crit`, report in attributes).

**Install on the Proxmox host** (as root, from a clone of this repo):

```bash
# an MQTT user for the scripts, if your broker runs in an LXC (here 104):
pct exec 104 -- mosquitto_passwd /etc/mosquitto/passwd homelab && pct exec 104 -- systemctl reload mosquitto
bash scripts/install.sh --mqtt-user homelab --mqtt-pass 'the-password'
```

`install.sh` copies the scripts to `/opt/homelab-check` (keeping the previous ones as `*.bak-<date>`), creates `config.env` on the first install, installs the systemd units (check at 08:00 and 5 minutes after boot, plus the approvals listener) and runs the first check. On the first install it detects the LXC running Mosquitto, a Zigbee2MQTT container, a Home Assistant VM and containers with host bind mounts. An existing `config.env` is never changed; run `install.sh` again to update the scripts.

**Settings** live in `/opt/homelab-check/config.env` (template: [`scripts/config.env.example`](scripts/config.env.example)). An empty value turns that check or action off:

| Setting | Turns on |
|---|---|
| `MQTT_CT` / `MQTT_HOST` | where the broker is (in an LXC, or reachable from the host) |
| `HA_URL`, `HA_GUEST` | Home Assistant check; problems grouped under its guest |
| `FRIGATE_URL`, `FRIGATE_GUEST` | Frigate, camera fps, detector speed, recordings disk |
| `Z2M_TOPIC`, `Z2M_GUEST` | Zigbee2MQTT bridge state and the `restart_z2m` action |
| `AGY_CT` | the agy analysis |
| `UPDATES_EXCLUDE`, `NO_SNAPSHOT`, `UPDATE_COMPONENTS` | see *Updates* |
| `WARN_PCT`, `CRIT_PCT`, `CPU_TEMP_*`, `PING_HOST`, `THIN_POOL` | thresholds and targets |

Root causes are grouped automatically from these settings: cameras under Frigate, Frigate under its guest, Zigbee2MQTT under its container and the broker, Home Assistant under its VM.

Phone notification example: [`examples/notify-automation.yaml`](examples/notify-automation.yaml).

## Runbook: repairs with an allowlist (Proxmox host)

`scripts/runbook.sh` is the only way repairs happen. It knows a fixed list of actions, each with a fixed command; whoever proposes (you, Claude, agy) can only pass an action id and a validated argument.

| Action | Policy | What it does |
|---|---|---|
| `start_guest <vmid>` | safe (runs at once) | starts a stopped guest that has `onboot=1` |
| `restart_z2m` | safe | restarts Zigbee2MQTT in `Z2M_GUEST` (only when set) |
| `restart_guest <vmid>` | needs approval | reboots a VM/LXC (never the agy container) |
| `restart_mqtt` | needs approval | restarts the MQTT broker in `MQTT_CT` (only when set) |
| `test` | needs approval | does nothing; tests the approval flow |
| `update_ct <vmid>` | needs approval | snapshot + update of a container (see *Updates*) |
| `rollback_ct <vmid>` | needs approval | back to the last pre-update snapshot |
| `update_host` | needs approval | Proxmox `apt dist-upgrade`, no reboot |
| `reboot_host` | needs approval | reboots Proxmox (every VM and container goes down for a few minutes) |

Actions that need approval become *pending* and send a phone notification with **Approve / Ignore** buttons (`homelab/actions/pending`). The buttons publish the decision to `homelab/actions/cmd`; `homelab-actions.service` on the host executes only pending ids it created itself, re-validating them first. Pending proposals expire after 24 h. Results go to `/var/log/homelab-check/actions.jsonl`, to `homelab/actions/result` (phone notification) and to `sensor.homelab_check_homelab_actions` (pending count + history).

```bash
/opt/homelab-check/runbook.sh list
/opt/homelab-check/runbook.sh run test --reason "check the phone buttons"
```

HA automations for the notifications: one per file, ready to paste in the automation editor, in [`examples/ui/`](examples/ui) (or all together in [`examples/actions-automations.yaml`](examples/actions-automations.yaml) for `automations.yaml`).

## agy: analysis of the morning problems (optional)

When the 08:00 report has problems, `scripts/agy-analyze.sh` (run as `ExecStartPost` of `homelab-check.service`) collects the relevant context from the host — guest status and tasks, kernel OOM lines, Zigbee2MQTT / Frigate logs, storage, the last backup log — removes secrets (MQTT password, `password=`/`token=`-style values, long tokens, public IPs) and hands it to [agy](https://antigravity.google) in the LXC set as `AGY_CT` (empty = no analysis).

agy gets everything inside the prompt and runs with `--sandbox --mode plan` in headless mode, where every tool permission is denied: it has no SSH, no HA token and cannot run commands. It must answer with a fixed JSON schema: a short summary, per-problem cause (and whether it is normal), confidence, and at most one proposal from the runbook allowlist (or `none`). A proposal goes through `runbook.sh run … --by agy`, which **always asks for approval**, even for actions that are normally "safe".

Results: `/var/log/homelab-check/agy/YYYY-MM-DD.json`, `sensor.homelab_check_homelab_agy` (MQTT), and a phone notification with the summary (`homelab/agy/result`).

```bash
/opt/homelab-check/agy-analyze.sh --force --dry-run   # see exactly what agy would receive
```

## Cleanup (Proxmox host, with approval)

The `cleanup` runbook action (**Curăță** in the Actions tab, or proposed by agy in the weekly report) asks for your approval, then:

- **host:** apt cache, journal trimmed to 300 MB, old Proxmox kernels (keeps the running one and one spare), `apt autoremove`, old backups of the homelab-check scripts and homelab systemd units (keeps the last `KEEP_BACKUPS`, default 2, `*.bak*` copies per file) and nano emergency saves (`*.save`);
- **containers:** apt cache, journal trimmed to 100 MB, rotated logs, then `fstrim` so the space goes back to the thin pool;
- **Frigate VM** (if `FRIGATE_GUEST` is set): old Frigate images (keeps the running and the previous version), then `fstrim`.

Other VMs and snapshots are never touched. The result says how much was freed.

## WAN monitor (Proxmox host, optional, UniFi gateways)

`scripts/wan-monitor.sh` runs as `homelab-wan.service` and reads the local API of the UniFi gateway (UCG, UDM, UXG…): traffic every 10 s, the rest every minute. It publishes to MQTT and Home Assistant creates the sensors through discovery:

| Entity | What |
|---|---|
| `sensor.homelab_check_wan` | `online` / `degradat` / `offline`, with the details as attributes: ISP, connection type, public IP, WAN uptime, 24h availability and latency per monitor, WAN port (speed, duplex, errors, drops), last speedtest of the gateway, WAN outages of the last 7 days, OpenVPN server and connected clients, site-to-site VPN, data usage today / this month / last 31 days |
| `sensor.homelab_check_wan_download`, `_upload` | live traffic in Mbit/s (24h graph in the Internet window, sparkline in the tile) |
| `sensor.homelab_check_wan_azi`, `_luna` | data used today / this month in GB (`total_increasing`, usable in the Energy-style statistics) |

Data usage is computed from the WAN port counters, so it keeps counting across gateway restarts; the month starts counting from the day the monitor was installed. Outages are detected by polling the WAN state every 10 s. The morning check adds *Căderi WAN (24h)*, *Port WAN* (new errors since the last check) and warns if the monitor stopped.

Turn it on with a local UniFi account (*Settings → Admins & Users → Create New Admin*, *Restrict to local access only*; *View Only* is enough):

```bash
install -m 600 /opt/homelab-check/unifi.env.example /opt/homelab-check/unifi.env
nano /opt/homelab-check/unifi.env        # UNIFI_HOST, UNIFI_USER, UNIFI_PASS
systemctl enable --now homelab-wan.service
journalctl -u homelab-wan -f             # "login ok"
```

After repeated wrong passwords UniFi OS blocks the account for a while; the monitor waits 5 minutes between failed logins so it never makes that worse. The card finds the sensors on its own; set `internet: { wan, down, up }` only if you renamed them.

**Other sites.** `SITE_PING="Dobro=192.168.1.100"` in `unifi.env` pings another site every minute (e.g. through Site Magic): the Internet window shows it under *Alte site-uri* (online, latency, loss), its outages go to the outage list and the morning check gets a *Legătura Dobro* line. The UniFi API has no live state for Site Magic tunnels (its site-to-site counters only cover classic site-to-site VPNs), so a ping is the reliable test.

**A second gateway** (another site with its own UniFi controller, e.g. a UniFi OS Server on port 11443): copy `unifi.env.example` to `unifi-<site>.env`, fill it in and run `systemctl enable --now homelab-wan@<site>.service`. It publishes `sensor.homelab_check_wan_<site>`, `_download`, `_upload`, `_azi`, `_luna`; the remote site tile and window show them like the Internet ones (set `remote: { wan, down, up }` if your site isn't called `dobro`). The morning check covers every instance.

## Updates (Proxmox host and containers)

`scripts/updates.sh check` runs inside the 08:00 check and adds an `updates` list to the report: for each component the installed and latest version (from GitHub releases or apt) and the number of pending OS packages (and how many are security updates). They show in the card (*Updates* block) and in the popup (*Actions* tab), each with an **Update** button.

**Which components.** The Proxmox host, plus every running LXC, found automatically:

| Container | How it is updated (`updates.sh do <id>`) |
|---|---|
| made with [community-scripts](https://community-scripts.github.io/ProxmoxVE/) (has the `update` command) | that script in silent mode (`PHS_SILENT=1`, default menu choice) + OS packages |
| anything else | OS packages (`apt dist-upgrade`) |
| Proxmox host | `apt dist-upgrade`, no automatic reboot (a separate `reboot_host` action, with a warning) |

For discovered containers the app version is not compared with GitHub, so the **Update** button shows when they have packages to install. To compare app versions, or for a special method, add a rule to `UPDATE_COMPONENTS` in `config.env` (one per line, `id|name|method|service|installed|latest`), e.g.:

```
105|Zigbee2MQTT|cs|zigbee2mqtt|pkgjson:/opt/zigbee2mqtt|gh:Koenkk/zigbee2mqtt
109|ebusd|deb|ebusd|dpkg:ebusd|gh:john30/ebusd
111|Frigate|notify|-|frigate|gh:blakeblackshear/frigate
```

Methods: `cs`, `apt`, `deb` (ebusd `.deb` from GitHub), `agy`, `notify` (information only, e.g. a VM updated by hand). `UPDATES_EXCLUDE` leaves containers out; `NO_SNAPSHOT` lists containers with host bind mounts, which Proxmox can't snapshot (they update without one). A repository that doesn't answer is skipped after 90 s instead of blocking the check.

The **Update** button publishes a request (`homelab/actions/request`); the runbook turns it into a proposal that needs approval. Container updates take a snapshot first (`pre-update-*`, at most 2 snapshots per guest; manual snapshots are never deleted) and run in the background (`systemd-run`); the result arrives as a phone notification and the report is refreshed. `rollback_ct <id>` (approval) returns a container to its last pre-update snapshot, and Frigate to the previous version with its saved config. In the card this is the **Revino** button on the update row: it shows for 7 days after an update, when the morning check reports something to go back to.

## Installation

**New to this? Follow the [step-by-step installation guide](docs/INSTALL.md)**: Proxmox VE integration, MQTT broker, the card, the scripts on Proxmox and phone notifications, with what you should see after each step.

**Marketplace / HACS:** Frontend → ⋮ → Custom repositories → `https://github.com/phateks/homelab-stats` (Dashboard) → install *Homelab Stats Card*.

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
# internet: { wan: sensor.homelab_check_wan, down: sensor.homelab_check_wan_download, up: sensor.homelab_check_wan_upload }   # WAN monitor (found automatically)
# remote: { wan: sensor.homelab_check_wan_dobro, down: sensor.homelab_check_wan_dobro_download, up: sensor.homelab_check_wan_dobro_upload }
# proxmox:  { cpu: sensor.proxmox_cpu_usage, memory: sensor.proxmox_memory_usage_percentage, status: binary_sensor.proxmox_status }
# gateway:  { name: UCG Ultra, temp: ..., cpu: ..., clients: ..., status: ... }
# remote:   { name: Dobro, temp: ..., cpu: ..., clients: ..., status: ... }
# remote:   { show: false }   # hide a tile (each of the four takes `show`)
# guests: auto         # or a list of Proxmox VE *_status binary_sensors
# unifi: auto          # or a list of UniFi *_clients sensors
# devices:             # corrections for a device's entities (see "Which entities belong to a device")
#   sensor.usw_ultra_60w_clients:
#     include: ["sensor.usw_ultra_60w_poe_out_*"]
#     exclude: ["sensor.usw_ultra_60w_poe_out_data_poe_power_7"]
```

Everything is also available in the visual editor, except `devices` (YAML only).

### Which entities belong to a device

The windows of the gateways, switches and access points show what the card finds for each device. Nothing is hard-coded per device: the card reads Home Assistant's entity and device registry and applies these rules, in order:

1. the entities on the device itself;
2. the entities on its **child devices**. Since Home Assistant 2026.12 the UniFi integration puts every switch and gateway port on its own child device (PoE power, PoE on/off, port on/off, power cycle, link speed), so they are no longer on the switch's device;
3. UniFi entities whose id starts with the device's name (`sensor.usw_ultra_60w_…`), in case the frontend doesn't expose the parent link of a child device;
4. your corrections in `devices`, keyed by the device's `<x>_clients` sensor: `include` adds entities, `exclude` takes some away. Both accept entity ids or patterns with `*`.

What the card then looks for among them, by the end of the entity id:

| What | Entities |
|---|---|
| State, CPU, RAM, uptime, temperature | `sensor.*_state`, `*_cpu_utilization`, `*_memory_utilization`, `*_uptime`, `*_temperature` |
| PoE ports (switch) | `sensor.*_poe_power[_N]`, with `switch.*_poe[_N]` (PoE on/off), `switch.*[_N]` (port on/off), `button.*_power_cycle[_N]`, `sensor.*_link_speed[_N]` |
| Ports (gateway) | `sensor.*_port_N_link_speed` |
| LED, firmware, restart | `light.*_led`, `update.*`, `button.*_restart` |
| WiFi networks (gateway) | the UniFi WLAN devices of the same integration, with their clients sensor |
| WiFi clients (access point) | UniFi client trackers (`device_tracker.*`) connected to the AP: attributes `ap_mac` (matched with the AP's MAC), `essid` and `radio`; shown per network and band (2.4 / 5 / 6 GHz) |

If an integration update moves or renames entities again, add them with `devices.<sensor>.include` until the card is updated.

## Build

```bash
npm install
npm run build   # -> homelab-stats-card.js
```

Releases: dispatch the `Claude Release` workflow with a version (`v1.2.3`); it bumps the version, builds, tags and publishes the GitHub release.
