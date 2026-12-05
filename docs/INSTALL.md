# Installation guide (step by step)

This guide assumes you have never done this before. Follow the parts in order; each step says what you should see when it worked.

**What you will end up with**

| Part | What you get | Needed? |
|---|---|---|
| **A. The card** | live tiles for Internet, Proxmox and your router, with a window for each | yes |
| **B. Daily check on Proxmox** | a health check every morning at 08:00, the report in the card, update buttons | recommended |
| **C. Phone notifications** | alerts on your phone, approve or ignore actions from the notification | recommended |
| **D. agy analysis** | an AI summary of the morning problems | optional, advanced |

Part A works on its own. Parts B and C add the report, actions and updates.

---

## Before you start

You need:

- **Home Assistant** running, and an account with **Administrator** rights.
  Check your version: *Settings → About*. This guide shows the menus of **2026.11 or newer**; older versions are noted where they differ.
- **Proxmox VE** 8 or 9, and access to its web page (`https://<proxmox-ip>:8006`) as `root`.
- A computer on the same network.

Two things you will use a lot:

- **The Proxmox shell**: in the Proxmox web page, click your node (the server name under *Datacenter*), then **>_ Shell** at the top. A black window opens where you can paste commands (right-click → Paste, or Ctrl+Shift+V) and press **Enter**.
- **Home Assistant menus**: everything starts from **Settings** in the left sidebar.

---

## Part A — The card

### A1. Install the Proxmox VE integration

This is what gives Home Assistant the CPU, RAM and status of Proxmox and of every VM and container.

**In Proxmox — create a user for Home Assistant:**

1. *Datacenter → Permissions → Roles → Create*. Name: `HomeAssistant.Audit`. Privileges: tick `VM.Audit`, `Sys.Audit`, `Datastore.Audit`. Click *Create*.
2. Optional, for the start/restart buttons in Home Assistant: create a role `HomeAssistant.Power` with `VM.PowerMgmt`.
3. *Datacenter → Permissions → Groups → Create*. Name: `HomeAssistant`.
4. *Datacenter → Permissions → Add → Group Permission*. Path: `/`, Group: `HomeAssistant`, Role: `HomeAssistant.Audit`, **Propagate** ticked. Repeat for `HomeAssistant.Power` if you created it.
5. *Datacenter → Permissions → Users → Add*. User name: `homeassistant`, Realm: **Proxmox VE authentication server**, a strong password, Group: `HomeAssistant`, Expire: never.
6. *Datacenter → Permissions → API Tokens → Add*. User: `homeassistant@pve`, Token ID: `homeassistant`, **untick Privilege Separation**, Expire: never. Click *Add* and **copy the Secret now** — it is shown only once.

**In Home Assistant — install and add it:**

1. *Settings → Marketplace* → search **Proxmox VE** → Download.
   *(Home Assistant 2026.10 or older: the same, from HACS. If you don't have HACS, see [hacs.xyz](https://hacs.xyz/docs/use/download/download/).)*
2. If asked, restart Home Assistant (*Settings → System → Restart*).
3. *Settings → Devices & services → Add integration* → **Proxmox VE**. Fill in:
   - Host: the IP of Proxmox (e.g. `192.168.1.5`), port `8006`
   - User: `homeassistant`, Realm: `pve`
   - Token name: `homeassistant`, Password: the **token secret** you copied
   - Tick your node and the VMs/containers you want.

✅ *You should see* a device for your node and one for each VM/container, with sensors like `sensor.<name>_cpu_usage`.
If only the node shows up, Privilege Separation was left ticked: edit the token and untick it, then reload the integration.

### A2. A source for the Internet tile

Pick **one**:

- **You have UniFi** (UCG, UDM, Gateway Lite…): add the built-in **UniFi Network** integration. In UniFi, create a local admin for it first (*UniFi OS → Admins & Users → Create New Admin*, *Restrict to local access only*, role *Super Admin* or *Site Admin*). Then *Settings → Devices & services → Add integration → UniFi Network*, with the gateway IP and that user. The card finds the gateway, its WAN latency and your WiFi networks on its own. Keep *Track network clients* on in the integration's options: the access point windows use those trackers to show the WiFi clients per network and band. If a device's ports or other entities don't show up after a Home Assistant update, see *Which entities belong to a device* in the README.
- **Any other router**: add the built-in **Ping (ICMP)** integration: *Add integration → Ping (ICMP)*, Host `1.1.1.1`. Then open the new device and **enable** the sensor *Round trip time average* (it is disabled by default: click it → ⚙️ → *Enabled* → Update).

### A3. Install the card

1. *Settings → Marketplace* → **Add from link** (top right) → paste `https://github.com/phateks/homelab-stats` → type **Dashboard** → Add.
   *(HACS: ⋮ → Custom repositories → same link, type Dashboard.)*
2. Search **Homelab Stats Card** → Download.
3. Reload the page: **Ctrl+F5** on a computer. In the phone app: *Settings → Companion App → Debugging → Reset frontend cache*.

### A4. Put it on a dashboard

1. Open a dashboard → ✏️ (top right) → **+ Add card** → search **Homelab** → *Homelab Stats Card*.
2. Most things are found automatically. In the editor you can check or change them:
   - *Internet*, *Proxmox*: the entities it uses.
   - *Router / gateway principal*: for a non-UniFi router, pick its temperature, CPU, clients and status entities.
   - *Al doilea router / site*: a second location, or leave it; a tile with no entities is hidden.
3. Save. In a *Sections* dashboard, drag the card's corner to make it taller or wider: it shows more blocks when it has room.

✅ *You should see* the tiles with live values. Tapping a tile opens its window. The header says **date live** until Part B is done.

Minimal YAML, if you prefer it:

```yaml
type: custom:homelab-stats-card
```

---

## Part B — Daily check on Proxmox

The scripts run on the Proxmox host, check everything every morning and send the report to Home Assistant over **MQTT**. So first you need an MQTT broker.

### B1. An MQTT broker

**Skip this step if you already use MQTT** (for example for Zigbee2MQTT): you already have one — note where it runs (an LXC on Proxmox, or the Mosquitto app in Home Assistant).

Otherwise, the easiest is the **Mosquitto app in Home Assistant**:

1. *Settings → Apps → Install app* → **Mosquitto broker** → Install → Start. *(Older versions: Settings → Add-ons → Add-on store.)*
2. *Settings → Devices & services*: an **MQTT** integration is discovered → *Configure* → Submit.

### B2. A user for the scripts

The scripts log in to the broker with their own user.

- **Broker = Mosquitto app in Home Assistant**: *Settings → People → Users → Add user*. Name `homelab`, a password, **Can only log in from the local network** on, **Administrator** off. The app accepts Home Assistant users.
- **Broker = Mosquitto in a Proxmox LXC** (e.g. made with community-scripts): in the Proxmox shell, replace `104` with your container number:
  ```bash
  pct exec 104 -- mosquitto_passwd /etc/mosquitto/passwd homelab
  pct exec 104 -- systemctl restart mosquitto
  ```
  Type the password twice when asked (nothing shows while you type — that's normal).

Write the user name and password down for the next step.

### B3. Install the scripts

In the **Proxmox shell**, paste these lines one at a time:

```bash
apt update && apt install -y git
git clone https://github.com/phateks/homelab-stats /root/homelab-stats
cd /root/homelab-stats
```

Then run the installer. **Choose the line that matches your broker** and put in your password:

```bash
# broker in a Proxmox LXC (found automatically):
bash scripts/install.sh --mqtt-user homelab --mqtt-pass 'YOUR-PASSWORD'

# broker = Mosquitto app in Home Assistant (use the IP of Home Assistant):
bash scripts/install.sh --mqtt-host 192.168.1.10 --mqtt-user homelab --mqtt-pass 'YOUR-PASSWORD'
```

Keep the single quotes around the password. The installer takes 2–4 minutes; at the end it runs the first check and prints a line like:

```
2026-11-30T15:03:08+02:00 overall=ok crit=0 warn=0
```

✅ *You should see* in Home Assistant, a minute later: *Settings → Devices & services → MQTT → devices* → **Homelab check**, with the sensor `sensor.homelab_check_homelab_status`. The card's header now says *Verificarea de dimineață: trecută* (or the problems it found).

If it says `mqtt.pass lipseste` or nothing appears in Home Assistant, see *Troubleshooting* at the end.

### B4. Turn on the optional checks

The installer filled in what it could find. Open the settings file:

```bash
nano /opt/homelab-check/config.env
```

Move with the arrow keys and fill in what you have (leave the rest empty):

| Line | Example | What it adds |
|---|---|---|
| `HA_URL=` | `"http://192.168.1.10:8123"` | checks that Home Assistant answers |
| `HA_GUEST=` | `"100"` | the VM number of Home Assistant |
| `FRIGATE_URL=` | `"http://192.168.1.20:5000"` | Frigate, cameras, detector, recordings disk |
| `FRIGATE_GUEST=` | `"111"` | the VM/LXC number of Frigate |
| `Z2M_TOPIC=` | `"zigbee2mqtt"` | Zigbee2MQTT bridge state |
| `Z2M_GUEST=` | `"105"` | its container (adds a *restart Zigbee2MQTT* action) |
| `UPDATES_EXCLUDE=` | `"103"` | containers you never want updated |

Save with **Ctrl+O**, **Enter**, then exit with **Ctrl+X**. Run the check again to see the result:

```bash
/opt/homelab-check/check.sh
```

The container numbers are the ones shown in the Proxmox tree (100, 101…).

### B5. WAN monitor (optional, UniFi gateway)

Live download/upload, data usage per day and month, WAN port errors, the gateway's speedtest, WAN outages and OpenVPN clients in the Internet tile and window.

1. In UniFi: *Settings → Admins & Users → Create New Admin*, tick *Restrict to local access only*, role *View Only*. Note the user name and password.
2. On Proxmox:
   ```bash
   install -m 600 /opt/homelab-check/unifi.env.example /opt/homelab-check/unifi.env
   nano /opt/homelab-check/unifi.env
   ```
   Fill in `UNIFI_HOST` (the gateway IP), `UNIFI_USER` and `UNIFI_PASS`, save (**Ctrl+O**, **Enter**, **Ctrl+X**).
3. Start it and check the log says *login ok*:
   ```bash
   systemctl enable --now homelab-wan.service
   journalctl -u homelab-wan -n 5
   ```

Within a minute Home Assistant has `sensor.homelab_check_wan` and the card shows the new data. If the log says the login limit was reached, wait 10–15 minutes: UniFi OS blocks an account after several wrong passwords.

**Another site** with its own UniFi controller: create `/opt/homelab-check/unifi-<site>.env` the same way (for a UniFi OS Server: `UNIFI_HOST=<ip>:11443`) and start `systemctl enable --now homelab-wan@<site>.service`. To watch the link to that site (e.g. Site Magic), add `SITE_PING="<Site>=<ip at that site>"` to `unifi.env`. The account must be a local one whose password works on the controller's own login page; if the log says *Invalid username or password*, try it there first.

---

## Part C — Phone notifications and approvals

You need the **Home Assistant Companion app** on your phone, logged in to your Home Assistant.

### C1. Find the name of your phone

*Settings → Developer tools → Actions* tab → in the search box type `notify.mobile_app`. You will see something like `notify.mobile_app_johns_iphone`. That is your phone; copy it.

### C2. Add the automations

The files are in [`examples/ui/`](../examples/ui). For **each** file:

1. Open the file on GitHub and click *Copy raw file* (the copy icon).
2. In Home Assistant: *Settings → Automations & scenes → Create automation → Create new automation*.
3. ⋮ (top right) → **Edit in YAML** → select everything that is there and paste.
4. Replace `notify.mobile_app_YOUR_PHONE` with the name from C1 (every place it appears).
5. In file 2 and 5, replace `/YOUR-DASHBOARD/0` with the address of the dashboard that has the card (open that dashboard and look at the address bar, e.g. `/dashboard-home/0`).
6. **Save**.

| File | What it does |
|---|---|
| `1-morning-check.yaml` | morning alert when something is wrong, a quiet "passed ✓" when all is fine |
| `2-approval-request.yaml` | asks you on the phone to approve an action or an update |
| `3-approval-buttons.yaml` | sends your Approve / Ignore answer to Proxmox |
| `4-action-result.yaml` | tells you how an action or update ended |
| `5-agy-analysis.yaml` | the agy summary (only with Part D) |

✅ *Test it*: in the Proxmox shell run

```bash
/opt/homelab-check/runbook.sh run test --reason "test"
```

Your phone gets *"Homelab: aprobi actiunea?"*. Long-press it (iPhone) or expand it (Android) to see **Aprobă / Ignoră**. Tapping the notification opens the card's *Actions* tab.

---

## Part D — agy analysis (optional)

[agy](https://antigravity.google) is a command-line AI assistant. When the morning check finds problems, the scripts give agy the report and relevant logs (passwords and public IPs removed), and agy answers with a short explanation and at most one suggested action, which always needs your approval.

1. Create an unprivileged Debian LXC for it (e.g. with community-scripts), install agy inside it as a normal user called `agy` (`~/.local/bin/agy`), and log in once with your Google account.
2. In `/opt/homelab-check/config.env`, set `AGY_CT="<container number>"`.
3. Test what agy would receive: `/opt/homelab-check/agy-analyze.sh --force --dry-run`.

---

## Updating later

- **The card**: Home Assistant shows the update under *Settings → Updates* (or in the Marketplace). Install it, then Ctrl+F5.
- **The scripts on Proxmox**:
  ```bash
  cd /root/homelab-stats && git pull && bash scripts/install.sh
  ```
  Your `config.env` and passwords are kept; the old scripts are saved as `*.bak-<date>`.

---

## Troubleshooting

| What you see | What to do |
|---|---|
| The card says *date live* | The scripts aren't publishing. In the Proxmox shell run `/opt/homelab-check/check.sh` and read the last lines. `mqtt.pass lipseste` = run the installer again with `--mqtt-user` / `--mqtt-pass`. |
| `Connection refused` or `not authorised` | Wrong broker address or password. Check `MQTT_CT` / `MQTT_HOST` in `config.env` and the user from B2. |
| A tile shows `—` | Open the card editor and pick the right entity for that field. |
| Only the Proxmox node, no guests | In Proxmox, edit the API token and untick *Privilege Separation*; reload the integration. |
| *Update* or *Approve* does nothing | `systemctl status homelab-actions` must say *active (running)*. If not: `systemctl restart homelab-actions`. |
| No notifications | Check the phone name in the automations (C1) and that the automations are *on*. |
| The morning check didn't run | `systemctl list-timers homelab-check.timer` shows the next run; `journalctl -u homelab-check -n 50` shows the last one. |

**Uninstall**: in the Proxmox shell

```bash
systemctl disable --now homelab-check.timer homelab-actions.service
rm -f /etc/systemd/system/homelab-check.* /etc/systemd/system/homelab-actions.service
systemctl daemon-reload
rm -rf /opt/homelab-check
```

Then remove the card from the Marketplace and delete the *Homelab check* device under the MQTT integration.
