# Changelog

## [1.9.2] - 2026-12-09
### Changed
- The „Revino” button shows for 2 days after an update (was 7).

## [1.9.1] - 2026-12-07
### Added
- „Revino” (rollback) button on update rows for 7 days after an update, with phone approval; `updates.sh check` reports `rollback` per component (LXC snapshot or previous Frigate version).
### Changed
- `cleanup` keeps only the last 2 backups (`*.bak*`) of each homelab-check script and homelab systemd unit (`KEEP_BACKUPS`), and removes nano `*.save` files.
### Fixed
- Frigate update failed at the config backup on VMs with only `docker-compose` 1.x; it now requires Docker Compose v2 and says how to install it. The rollback hint names the previous version.

## [1.9.0] - 2026-12-05
### Added
- WAN monitor per site (`homelab-wan@<site>.service`, `unifi-<site>.env`): remote site tile and window with traffic, usage, WAN port, outages and WAN link details.
- `SITE_PING`: ping other sites (Site Magic) — *Alte site-uri* in the Internet window, outages, morning check line.
- Morning check for every WAN monitor instance.
### Fixed
- Misleading site-to-site VPN counters replaced by the ping check; no speedtest block when none ran.

## [1.8.0] - 2026-12-05
### Added
- WAN monitor (`wan-monitor.sh`, `homelab-wan.service`): traffic, data usage, WAN port, speedtest, outages and OpenVPN from the UniFi gateway API, over MQTT.
- Internet tile: live ↓/↑, today's usage, VPN clients, 24h outages; download sparkline. Internet window: traffic graph, usage, WAN port, speedtest, outages, VPN, ISP and public IP.
- Morning check: WAN outages (24h), new WAN port errors, WAN monitor stopped.

## [1.7.1] - 2026-12-04
### Added
- WiFi clients per network and band in the access point windows (UniFi client trackers).
- `devices` option: per-device `include` / `exclude` corrections (ids or `*` patterns) on top of the automatic detection.
### Docs
- README section *Which entities belong to a device*: detection rules and entity patterns; INSTALL notes client tracking.

## [1.7.0] - 2026-12-04
- Same code as 1.6.1 (published before the 1.7 changes were pushed); use 1.7.1.

## [1.6.1] - 2026-12-03
### Fixed
- UniFi PoE ports and gateway ports missing since Home Assistant 2026.12 (ports moved to child devices); the card now includes child-device entities.

## [1.6.0] - 2026-12-03
### Added
- Frigate updates from the card (`frigate` update method, `scripts/frigate.sh`): pull, config + database backup, new version, wait for every camera, automatic rollback if it doesn't come up; `rollback_ct` returns to the previous version and config.
- Old Frigate images pruned after an update and by `cleanup` (keeps the running and the previous version), then fstrim.

## [1.5.1] - 2026-12-03
### Fixed
- After a cleanup the card shows when it ran and how much it freed (agy finding marked "rezolvat", Întreținere block without a button for an hour) instead of offering it again.
- New `homelab_action_clear` automation in `examples/actions-automations.yaml`: the phone approval notification is cleared once the action is decided, from the phone or the card.

## [1.5.0] - 2026-12-03
### Added
- Weekly agy report (Monday and Friday by default, `WEEKLY_DAYS`): updates done and pending, every VM/container, cleanup candidates, backups against the Proxmox backup jobs, snapshots and SMART on every drive (compared week to week). Shown as six findings in the Actions tab; phone notification titled "raport săptămânal".
- `cleanup` runbook action with approval (apt cache, journals, rotated logs, old kernels, autoremove, fstrim; VMs untouched): **Curăță** button on the agy "Curățenie" finding and a new **Întreținere** block in the Actions tab. agy can propose it in the weekly report.
### Fixed
- agy analysis broke when `agy update` renamed the models: default `AGY_MODEL` is now `gemini-4-hydrogen-medium`, with a fallback to the available `-medium` model.

## [1.4.3] - 2026-12-02
### Fixed
- Container updates no longer stop on a nearly full disk: when a container has less than `MIN_FREE_PCT` (default 25%) free, the apt cache, old logs and temp files are cleaned first (community-scripts refuse to update below 20% free). If it's still too full, the update log says how to grow the disk.

## [1.4.2] - 2026-12-01
### Added
- UniFi firmware updates offered by Home Assistant (`update.*` of the UniFi integration) show in the main card: an **update** pill on the tile of that site, and a row with an **Actualizează** button in the Update-uri block and in the Actions tab (installs directly through Home Assistant).
### Changed
- When something can be installed, the Update-uri block moves right after the problems, so it stays visible on small cards.

## [1.4.1] - 2026-11-30
### Added
- UniFi switch tab: tapping a PoE port opens a popup with power draw, link speed, PoE on/off, port on/off and power cycle. The power-cycle button stays on each port.
- Port boxes show "PoE oprit" / "port oprit"; the PoE total counts only active ports. The uplink (PoE In) is left out.

## [1.4.0] - 2026-11-30
### Added
- `scripts/install.sh`: installs or updates homelab-check on any Proxmox VE host (scripts, config, systemd units, first check); detects the MQTT, Zigbee2MQTT and Home Assistant guests on the first install and keeps an existing config.
- `/opt/homelab-check/config.env` (template `scripts/config.env.example`) replaces the values hard-coded in the scripts; an empty setting turns its check or action off.
- Update discovery: every running LXC is included automatically (community-scripts containers with their `update`, others with apt); explicit rules in `UPDATE_COMPONENTS`, exclusions in `UPDATES_EXCLUDE`.
- Card: discovered containers (`app_known: false`) get the Update button when they have packages to install.
### Changed
- Root-cause grouping is built from the config (Frigate, Zigbee2MQTT, broker, Home Assistant guests).
- `restart_z2m` / `restart_mqtt` exist only when their container is configured.
### Fixed
- A package repository that doesn't answer no longer blocks the daily check (90 s limit, noted in the report).
- The approvals listener stops orphaned MQTT subscribers left from a previous run.

## [1.3.0] - 2026-11-30
### Added
- Auto-detection for other setups: the Proxmox VE node (any name), UniFi gateways (busiest = main, next = second site) and WAN latency from the gateway or the Ping integration. For each tile field the card uses the config value, then the built-in default if it exists, then what it finds.
- `show: true/false` per tile; a tile with none of its entities in HA is hidden automatically.
- Visual editor shows the entities the card really uses and saves only what you change.
- README: "Using it with your own setup".
### Changed
- Without the homelab-check scripts the card no longer warns about a missing report; the header says "date live".
- Router windows show only what the device exposes (no empty state, RAM or firmware rows for non-UniFi routers).
- The Proxmox node is never listed as a guest, whatever its name.

## [1.2.6] - 2026-11-30
### Added
- UCG Ultra and Dobro windows have a tab per UniFi device on the site (gateway, switches, access points). A switch or access point shows state, uptime, firmware with Update, restart, CPU/RAM when available, clients, PoE power per port with power cycle, PoE total, port speeds (when enabled in HA) and an LED toggle.
- Internet window chart has a scale (max ms, 0 ms) and the 24h span.
### Fixed
- Internet window: provider names come from the entity id (the Google line was labelled "Phat").
- WiFi networks are no longer listed among UniFi devices in the card.

## [1.2.5] - 2026-11-30
### Fixed
- UCG Ultra / Dobro windows: WiFi networks are read from the UniFi WLAN devices, one row per network, preferring the one with data when UniFi left an old duplicate behind.
- WiFi networks are no longer listed as offline devices under "Dispozitive pe site".
- "1 client" instead of "1 clienți".

## [1.2.4] - 2026-11-30
### Added
- Each tile opens its own window: Internet (WAN latency per provider, 24h chart, morning check), Proxmox (node, sortable guest table with details and restart/start via approval, storage), UCG Ultra and Dobro (firmware with Update button, restart, CPU, RAM, temperature, uptime, ports, WiFi networks, other devices on the site).
- Morning check verdict in the card header and popup ("Verificarea de dimineață: trecută"), passive phone notification when the morning check passes.
### Changed
- Header, badge, blocks and footer open the general window; problem rows open the window of their tile.
- UniFi devices of the remote site are labelled with the site name (e.g. "Dobro · U6+").
- An agy analysis older than the latest report is dimmed and marked as possibly outdated.

## [1.2.3] - 2026-11-30
### Changed
- Approved updates queue up and run one after another instead of being refused while another update runs.
- qBittorrent and Jellyfin update without a snapshot (host bind mounts make snapshots impossible).
- The daily check also runs 5 minutes after the Proxmox host boots.
### Fixed
- Card requests that are refused now send a phone notification with the reason.
- An update whose app version did not change is reported as failed, with the update script's reason.
- Snapshot failures explain why (e.g. a folder mounted from the host).
- qBittorrent version read from the static build in /opt/qbittorrent.
- "Ultimul backup: niciunul" after a busy day: the last vzdump is read from the node's full task history.

## [1.2.2] - 2026-11-29
### Changed
- Update button only when a new app version exists (on the host: any Proxmox update). OS packages alone show "La zi" with the package count as info; they are installed with the next app update.
### Fixed
- Runbook listener dropped every MQTT message (card requests and phone approvals) after it started listening on two topics.
- Heimdall version not read after an update (version file moved to /root/.heimdall).

## [1.2.1] - 2026-11-29
### Added
- Updates block and Actions-tab section with Update buttons (request -> approval), reboot button after kernel updates, thin-pool usage.
- Scripts: updates.sh; runbook actions update_ct / rollback_ct / update_host / reboot_host; card requests over MQTT.

## [1.1.0] - 2026-11-29
### Added
- Actions tab (pending approvals with Approve/Ignore, last agy analysis, action history) and pending block in the card.
- `?homelab=actions` deep link; `actions_entity` / `agy_entity` options.
- Runbook with allowlist and phone approval; agy analysis of the morning problems.

## [1.0.2] - 2026-11-29
### Fixed
- Sections sizing when HA does not pass the cell height to the card.
- Milli-degree temperatures shown as °C.
- Guest / UniFi lists grow into spare height; report summary chips no longer cut.
### Added
- `height`, `width` and `ignore` options.

## [1.0.1] - 2026-11-29
### Fixed
- Auto-sizing when the Sections cell is smaller than the content (tiles were clipped).
- Fixed order of what is hidden when space runs out; mini mode for very small cells.
### Changed
- Default Sections size 12 × 6 rows.

## [1.0.0] - 2026-11-29
### Added
- Live tiles (Internet, Proxmox, UniFi gateway, remote site) with 24h sparklines.
- Adaptive block layout based on the card's size; incident mode with root-cause grouping.
- Details popup with Live, Problems & report and History tabs.
- Auto-discovery of Proxmox VE guests and UniFi devices.
- Daily health-check script for the Proxmox host with MQTT discovery, root causes and 7-day history.
