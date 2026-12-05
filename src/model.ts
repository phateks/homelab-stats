import { HomeAssistant } from "custom-card-helpers";
import {
  ActionLog,
  AgyResult,
  Check,
  chipLabel,
  DEFAULTS,
  GatewayCfg,
  HomelabCardConfig,
  InternetCfg,
  WanInfo,
  PendingAction,
  ProxmoxCfg,
  Report,
  Sev,
  SEV_RANK,
} from "./types";

/**
 * Everything the card and the details dialog show, computed once per hass update.
 * Live data comes from HA entities (UniFi, Proxmox VE); the rest from the daily report.
 */

const NO_VALUE = new Set(["unavailable", "unknown", ""]);
const UNIFI_OK = new Set(["connected", "online", "on"]);
const UNIFI_BUSY = new Set(["pending", "upgrading", "provisioning", "adopting", "heartbeat_missed"]);

export interface Tile {
  key: string;
  label: string;
  icon: string;
  value: string;
  unit?: string;
  valueClass?: string;
  sub: string;
  status: Sev;
  bar?: number;
  /** Entity used for the 24h sparkline. */
  spark?: string;
  /** Optional second, smaller line under `sub`. */
  sub2?: string;
  /** Small pill next to the label, e.g. "update" when a device on that site has new firmware. */
  badge?: string;
}

/** A firmware update offered by Home Assistant for a UniFi device (update.* entity in state "on"). */
export interface Firmware {
  entity: string;
  name: string;
  installed?: string;
  latest?: string;
  /** Tile it belongs to: "gateway", "remote" or "" when the site is unknown. */
  site: string;
  inProgress: boolean;
}

export interface Guest {
  id: string;
  name: string;
  on: boolean;
  cpu?: number;
  mem?: number;
}

export interface NetDevice {
  id: string;
  name: string;
  clients?: number;
  status: Sev;
  state?: string;
}

export interface Model {
  title: string;
  tiles: Tile[];
  guests: Guest[];
  unifi: NetDevice[];
  report?: Report;
  reportWhen: { text: string; stale: boolean };
  /** Root problems (live + report), worst first. */
  problems: Check[];
  nCrit: number;
  nWarn: number;
  sev: Sev;
  pending: PendingAction[];
  history: ActionLog[];
  allowed: { action: string; policy: string; arg: string; desc: string }[];
  agy?: AgyResult;
  /** false when the runbook sensor does not exist (runbook not installed). */
  hasActions: boolean;
  firmware: Firmware[];
  /** WAN details from homelab-wan.service, when installed and fresh. */
  wan?: WanInfo;
}

export class ModelBuilder {
  constructor(private hass: HomeAssistant, private config: HomelabCardConfig) {}

  private st(id?: string) {
    return id ? this.hass.states[id] : undefined;
  }
  private num(id?: string): number | undefined {
    const s = this.st(id);
    if (!s || NO_VALUE.has(s.state)) return undefined;
    const n = parseFloat(s.state);
    return isNaN(n) ? undefined : n;
  }
  private get registry(): Record<string, { platform?: string }> | undefined {
    return (this.hass as unknown as { entities?: Record<string, { platform?: string }> }).entities;
  }
  private platformIds(platform: string): string[] {
    const reg = this.registry;
    return reg ? Object.keys(reg).filter((id) => reg[id].platform === platform) : Object.keys(this.hass.states);
  }

  private ignored(id: string, name?: string): boolean {
    const list = (this.config.ignore ?? []).map((x) => String(x).toLowerCase().trim());
    if (!list.length) return false;
    return list.includes(id.toLowerCase()) || (!!name && list.includes(name.toLowerCase()));
  }

  /** Temperatures some devices report in milli-degrees (29000 -> 29). */
  private temp(id?: string): number | undefined {
    const t = this.num(id);
    return t !== undefined && Math.abs(t) > 200 ? t / 1000 : t;
  }

  // The config is already resolved (resolve.ts): explicit values, existing defaults or auto-detected.
  get internet(): InternetCfg { return this.config.internet ?? {}; }
  get proxmox(): ProxmoxCfg { return this.config.proxmox ?? {}; }
  get gateway(): GatewayCfg { return this.config.gateway ?? {}; }
  get remote(): GatewayCfg { return this.config.remote ?? {}; }

  /** Entity ids whose change should re-render the card. */
  watched(): string[] {
    const ids = [
      this.config.entity || DEFAULTS.entity,
      this.config.actions_entity || DEFAULTS.actions_entity,
      this.config.agy_entity || DEFAULTS.agy_entity,
      ...Object.values(this.internet),
      ...Object.values(this.proxmox),
      ...Object.values(this.gateway),
      ...Object.values(this.remote),
    ];
    for (const g of this.guestIds()) ids.push(g, cpuIdFor(g), memIdFor(g));
    for (const u of this.unifiIds()) ids.push(u, stateIdFor(u));
    return ids.filter((x): x is string => typeof x === "string" && x.includes("."));
  }

  // ---------- guests ----------
  guestIds(): string[] {
    const g = this.config.guests;
    if (Array.isArray(g)) return g;
    return this.platformIds("proxmoxve").filter(
      (id) =>
        /^binary_sensor\..+_status$/.test(id) &&
        !/_backup_status$/.test(id) &&
        id !== this.proxmox.status &&
        !this.isNode(id) &&
        !!this.hass.states[cpuIdFor(id)] &&
        !NO_VALUE.has(this.hass.states[id]?.state ?? "")
    );
  }

  /** Proxmox VE node entities (the host itself, not a guest). */
  private isNode(id: string): boolean {
    const ents = (this.hass as unknown as { entities?: Record<string, { device_id?: string }> }).entities ?? {};
    const devs = (this.hass as unknown as { devices?: Record<string, { identifiers?: [string, string][] }> }).devices ?? {};
    const dev = ents[id]?.device_id;
    return !!dev && (devs[dev]?.identifiers ?? []).some(([d, x]) => d === "proxmoxve" && /_node_/.test(x));
  }

  guests(): Guest[] {
    return this.guestIds()
      .map((id) => {
        const s = this.st(id);
        const fn = (s?.attributes.friendly_name as string | undefined) ?? id;
        return {
          id,
          name: fn.replace(/\s*status$/i, "").trim(),
          on: s?.state === "on",
          cpu: this.num(cpuIdFor(id)),
          mem: this.num(memIdFor(id)),
        };
      })
      .filter((g) => !this.ignored(g.id, g.name))
      .sort((a, b) => Number(a.on) - Number(b.on) || (b.cpu ?? 0) - (a.cpu ?? 0) || a.name.localeCompare(b.name));
  }

  // ---------- UniFi devices / SSIDs ----------
  unifiIds(): string[] {
    const u = this.config.unifi;
    if (Array.isArray(u)) return u;
    const ents = (this.hass as unknown as { entities?: Record<string, { device_id?: string }> }).entities ?? {};
    const devs = (this.hass as unknown as { devices?: Record<string, { model?: string }> }).devices ?? {};
    // WiFi networks are UniFi "devices" too; they belong in the gateway window, not in the device list.
    const wlan = (id: string) => /wlan/i.test(devs[ents[id]?.device_id ?? ""]?.model ?? "");
    return this.platformIds("unifi").filter(
      (id) => /^sensor\..+_clients$/.test(id) && !wlan(id) && !!this.hass.states[id] && !NO_VALUE.has(this.hass.states[id].state)
    );
  }

  unifi(): NetDevice[] {
    return this.unifiIds()
      .map((id) => {
        const s = this.st(id);
        const fn = (s?.attributes.friendly_name as string | undefined) ?? id;
        const stateEnt = this.st(stateIdFor(id));
        const state = stateEnt?.state;
        return {
          id,
          name: fn.replace(/\s*clients$/i, "").trim(),
          clients: this.num(id),
          state,
          status: stateEnt ? unifiSev(state) : ("ok" as Sev),
        };
      })
      .filter((d) => !this.ignored(d.id, d.name) && !this.ignored(stateIdFor(d.id)))
      .sort((a, b) => SEV_RANK[b.status] - SEV_RANK[a.status] || (b.clients ?? 0) - (a.clients ?? 0));
  }

  // ---------- daily report ----------
  report(): Report | undefined {
    const st = this.st(this.config.entity || DEFAULTS.entity);
    if (!st) return undefined;
    const a = st.attributes as Partial<Report>;
    const checks = Array.isArray(a.checks) ? a.checks : [];
    const roots = Array.isArray(a.problems) ? a.problems : checks.filter((c) => c.status !== "ok" && !c.parent);
    return {
      ts: a.ts,
      overall: (["ok", "warn", "crit"].includes(st.state) ? st.state : "warn") as Sev,
      problems: roots.map((p) => ({ ...p, source: "report" as const })),
      checks,
      history: Array.isArray(a.history) ? a.history : [],
      updates: Array.isArray(a.updates) ? a.updates : [],
    };
  }

  when(ts?: string): { text: string; stale: boolean } {
    if (!ts) return { text: "fără raport", stale: true };
    const d = new Date(ts);
    if (isNaN(d.getTime())) return { text: ts, stale: false };
    const now = new Date();
    const hm = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
    const day0 = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day0(now) - day0(d)) / 86400000);
    const label =
      diff === 0 ? `azi ${hm}` : diff === 1 ? `ieri ${hm}` : `${d.toLocaleDateString("ro-RO", { day: "2-digit", month: "2-digit" })} ${hm}`;
    return {
      text: label,
      stale: (now.getTime() - d.getTime()) / 3600000 > (this.config.stale_hours ?? DEFAULTS.stale_hours),
    };
  }

  /** Clients sensors that belong to the same UniFi integration entry (site) as `entityId`. */
  private siteDevices(entityId?: string): Set<string> {
    const h = this.hass as unknown as {
      entities?: Record<string, { device_id?: string; platform?: string }>;
      devices?: Record<string, { config_entries?: string[] }>;
    };
    const out = new Set<string>();
    if (!entityId || !h.entities || !h.devices) return out;
    const dev = h.entities[entityId]?.device_id;
    const entries = new Set(dev ? h.devices[dev]?.config_entries ?? [] : []);
    if (!entries.size) return out;
    for (const id of this.unifiIds()) {
      const d = h.entities[id]?.device_id;
      if (d && (h.devices[d]?.config_entries ?? []).some((e) => entries.has(e))) out.add(id);
    }
    return out;
  }

  /** "de 12 min" since the entity last changed state. */
  private since(id?: string): string {
    const lc = this.st(id)?.last_changed;
    if (!lc) return "";
    const min = Math.max(0, Math.round((Date.now() - new Date(lc).getTime()) / 60000));
    if (min < 60) return `de ${min} min`;
    const h = Math.round(min / 60);
    return h < 48 ? `de ${h} h` : `de ${Math.round(h / 24)} zile`;
  }

  // ---------- tiles ----------
  private stateText(id: string | undefined, fallback: string): string {
    const s = this.st(id)?.state;
    if (!s || NO_VALUE.has(s)) return fallback;
    return UNIFI_OK.has(s) ? "conectat" : stateLabel(s);
  }

  /** WAN details from homelab-wan.service (sensor.homelab_check_wan), when it is installed and fresh. */
  get wan(): WanInfo | undefined {
    return wanInfo(this.st(this.internet.wan));
  }

  tiles(): Tile[] {
    const inet = this.internet;
    const wan = this.wan;
    const lat = this.num(inet.latency) ?? (wan?.latency ?? undefined);
    const wanSev: Sev = wan
      ? wan.status === "offline" ? "crit" : wan.status === "degradat" ? "warn" : "ok"
      : this.st(inet.status) ? unifiSev(this.st(inet.status)!.state) : "ok";
    const inetDown = wanSev === "crit" || (!!inet.latency && lat === undefined);
    const inetSev: Sev = inetDown ? "crit" : lat !== undefined && lat > 100 ? "warn" : wanSev;
    const down = this.num(inet.down) ?? wan?.down;
    const up = this.num(inet.up) ?? wan?.up;
    const today = wan?.usage?.today ? wan.usage.today.rx + wan.usage.today.tx : undefined;
    const vpn = wan?.vpn?.active ?? 0;
    const inetSub = wan && down !== undefined && up !== undefined
      ? `↓ ${fmtRate(down)} ↑ ${fmtRate(up)} Mbps`
      : `latență WAN · ${this.stateText(inet.status, "WAN")}`;
    const inetSub2 = wan
      ? [today !== undefined ? `azi ${fmtGb(today)}` : "", vpn ? `VPN ${vpn} conectat${vpn === 1 ? "" : "i"}` : "",
         wan.outages_24h ? `${wan.outages_24h} căderi 24h` : ""].filter(Boolean).join(" · ") || undefined
      : undefined;
    const pmx = this.proxmox;
    const pOn = this.st(pmx.status)?.state !== "off";
    const cpu = this.num(pmx.cpu);
    const mem = this.num(pmx.memory);
    const pSev: Sev = !pOn ? "crit" : mem !== undefined && mem >= 90 ? "warn" : "ok";
    return [
      {
        key: "internet",
        label: "Internet",
        icon: "mdi:web",
        value: inetDown && lat === undefined ? "Offline" : fmt(lat),
        unit: lat !== undefined ? "ms" : undefined,
        valueClass: inetDown && lat === undefined ? "bad" : "",
        sub: inetSub,
        sub2: inetSub2,
        status: inetSev,
        // with the WAN monitor the tile graphs the download traffic; the latency is in the window
        spark: wan && inet.down && this.st(inet.down) ? inet.down : inet.latency,
      },
      {
        key: "proxmox",
        label: "Proxmox",
        icon: "mdi:server",
        value: pOn ? fmt(cpu) : "Offline",
        unit: pOn && cpu !== undefined ? "% CPU" : undefined,
        valueClass: pOn ? "" : "bad",
        sub: `RAM ${fmt(mem)}%`,
        status: pSev,
        bar: mem,
        spark: pmx.cpu,
      },
      this.gatewayTile("gateway", this.gateway, "mdi:router-network"),
      this.gatewayTile("remote", this.remote, "mdi:office-building-marker-outline"),
    ].filter((t) => (this.config as unknown as Record<string, { show?: boolean } | undefined>)[t.key]?.show !== false);
  }

  private gatewayTile(key: string, g: GatewayCfg, icon: string): Tile {
    const stEnt = this.st(g.status);
    const sev: Sev = stEnt ? unifiSev(stEnt.state) : "ok";
    const temp = this.temp(g.temp);
    const cpu = this.num(g.cpu);
    const clients = this.num(g.clients);
    const parts: string[] = [];
    if (cpu !== undefined) parts.push(`CPU ${cpu.toFixed(0)}%`);
    if (clients !== undefined) parts.push(`${clients.toFixed(0)} clienți`);
    if (key === "remote") {
      if (temp !== undefined) parts.unshift(`${temp.toFixed(0)}°C`);
      const s = stEnt?.state;
      const w = wanInfo(this.st(g.wan));
      const down = this.num(g.down) ?? w?.down;
      const up = this.num(g.up) ?? w?.up;
      const today = w?.usage?.today ? w.usage.today.rx + w.usage.today.tx : undefined;
      const wanLine = w && down !== undefined && up !== undefined ? `↓ ${fmtRate(down)} ↑ ${fmtRate(up)} Mbps` : "";
      return {
        key,
        label: g.name ?? "Remote",
        icon,
        value: sev === "ok" ? "Online" : sev === "warn" && s ? stateLabel(s) : "Offline",
        valueClass: sev === "ok" ? "good" : sev === "warn" ? "" : "bad",
        sub: sev === "crit" ? [this.since(g.status), "nu răspunde"].filter(Boolean).join(" · ") : wanLine || parts.join(" · ") || "online",
        sub2: sev !== "crit" && wanLine
          ? [today !== undefined ? `azi ${fmtGb(today)}` : "", clients !== undefined ? `${clients.toFixed(0)} clienți` : ""].filter(Boolean).join(" · ") || undefined
          : undefined,
        status: sev,
        spark: w && g.down && this.st(g.down) ? g.down : g.clients,
      };
    }
    return {
      key,
      label: g.name ?? "Gateway",
      icon,
      value: sev === "crit" ? "Offline" : fmt(temp),
      unit: sev !== "crit" && temp !== undefined ? "°C" : undefined,
      valueClass: sev === "crit" ? "bad" : "",
      sub: sev === "crit" ? [this.since(g.status), "nu răspunde"].filter(Boolean).join(" · ") : parts.join(" · "),
      status: sev,
      spark: g.temp,
    };
  }

  // ---------- problems ----------
  private liveProblems(tiles: Tile[], guests: Guest[], unifi: NetDevice[], report?: Report): Check[] {
    const out: Check[] = [];
    const remoteDevices = this.siteDevices(this.remote.status);
    for (const t of tiles) {
      if (t.status === "ok") continue;
      const p: Check = {
        id: `live_${t.key}`,
        title: t.label,
        status: t.status,
        value: `${t.value}${t.unit ? " " + t.unit : ""}`,
        detail: t.sub,
        source: "live",
        view: t.key,
      };
      if (t.key === "proxmox" && t.value !== "Offline") {
        p.title = "RAM Proxmox";
        p.value = `${fmt(t.bar)}%`;
        p.detail = "memorie host aproape plină";
      }
      if (t.key === "remote") {
        p.title = `${t.label} ${t.status === "crit" ? "offline" : t.value}`;
        p.detail = t.sub;
        // Devices of the same UniFi site go down with it: show them as effects.
        p.effects = unifi
          .filter((d) => d.status !== "ok" && remoteDevices.has(d.id) && d.id !== this.remote.clients)
          .map((d) => `${d.name}: ${stateLabel(d.state ?? "offline")}`);
      }
      out.push(p);
    }
    // Stopped guests: the report knows onboot, so prefer its entry when it has one.
    const reportGuests = new Set(
      (report?.problems ?? []).filter((p) => p.id.startsWith("guest_")).map((p) => chipLabel(p).toLowerCase())
    );
    for (const g of guests.filter((x) => !x.on && !reportGuests.has(x.name.toLowerCase()))) {
      out.push({ id: `live_${g.id}`, title: `Guest ${g.name}`, status: "warn", value: "oprit", source: "live", view: "proxmox" });
    }
    // UniFi devices down; the gateways already have their own tile problem.
    const tileEntities = new Set([this.gateway.clients, this.remote.clients]);
    const remoteDown = tiles.find((t) => t.key === "remote")?.status === "crit";
    for (const d of unifi.filter(
      (x) => x.status !== "ok" && !tileEntities.has(x.id) && !(remoteDown && remoteDevices.has(x.id))
    )) {
      const remote = remoteDevices.has(d.id);
      out.push({
        id: `live_${d.id}`,
        title: remote ? `${this.remote.name ?? "Dobro"} · ${d.name}` : d.name,
        status: d.status,
        value: stateLabel(d.state ?? "offline"),
        source: "live",
        view: remote ? "remote" : "gateway",
      });
    }
    return out;
  }

  /** UniFi firmware updates offered by Home Assistant, tagged with the tile (site) they belong to. */
  firmware(): Firmware[] {
    const ents = (this.hass as unknown as { entities?: Record<string, { device_id?: string; platform?: string }> }).entities ?? {};
    const devs = (this.hass as unknown as { devices?: Record<string, { config_entries?: string[]; name?: string; name_by_user?: string }> }).devices ?? {};
    const entriesOf = (id?: string) => new Set(devs[ents[id ?? ""]?.device_id ?? ""]?.config_entries ?? []);
    const sites: [string, Set<string>][] = [
      ["gateway", entriesOf(this.gateway.clients ?? this.gateway.status)],
      ["remote", entriesOf(this.remote.clients ?? this.remote.status)],
    ];
    return Object.keys(this.hass.states)
      .filter((id) => id.startsWith("update.") && ents[id]?.platform === "unifi" && this.hass.states[id].state === "on")
      .map((id) => {
        const a = this.hass.states[id].attributes as { installed_version?: string; latest_version?: string; in_progress?: boolean | number; friendly_name?: string };
        const dev = devs[ents[id]?.device_id ?? ""];
        const entries = dev?.config_entries ?? [];
        const site = sites.find(([, set]) => entries.some((e) => set.has(e)))?.[0] ?? "";
        return {
          entity: id,
          name: dev?.name_by_user ?? dev?.name ?? (a.friendly_name ?? id).replace(/\s*Firmware$/i, ""),
          installed: a.installed_version,
          latest: a.latest_version,
          site,
          inProgress: !!a.in_progress,
        };
      });
  }

  build(): Model {
    const firmware = this.firmware();
    const tiles = this.tiles().map((t) =>
      firmware.some((f) => f.site === t.key) ? { ...t, badge: "update" } : t
    );
    const guests = this.guests();
    const unifi = this.unifi();
    const report = this.report();
    const reportWhen = this.when(report?.ts);
    const live = this.liveProblems(tiles, guests, unifi, report);
    const liveRam = live.some((p) => p.id === "live_proxmox");
    const fromReport = (report?.problems ?? []).filter((p) => !(liveRam && p.id === "mem"));
    const problems = [...live, ...fromReport].sort(
      (a, b) => SEV_RANK[b.status] - SEV_RANK[a.status]
    );
    // No report sensor at all = the Proxmox scripts are not installed: not a problem, just no report.
    const reportInstalled = !!this.hass.states[this.config.entity || DEFAULTS.entity];
    if (reportInstalled && (!report || reportWhen.stale)) {
      problems.push({
        id: "report_stale",
        title: report ? "Raportul zilnic nu s-a actualizat" : "Lipsește raportul zilnic",
        status: "warn",
        value: report ? reportWhen.text : "—",
        detail: report ? "Verifică homelab-check.timer pe Proxmox." : `Nu găsesc ${this.config.entity || DEFAULTS.entity}.`,
        source: "report",
      });
    }
    const actSt = this.st(this.config.actions_entity || DEFAULTS.actions_entity);
    const actAttr = (actSt?.attributes ?? {}) as { pending?: PendingAction[]; history?: ActionLog[]; allowed?: Model["allowed"] };
    const agySt = this.st(this.config.agy_entity || DEFAULTS.agy_entity);
    const agy = agySt && agySt.attributes.ts ? ({ ...(agySt.attributes as unknown as AgyResult), status: agySt.state } as AgyResult) : undefined;
    const nCrit = problems.filter((p) => p.status === "crit").length;
    const nWarn = problems.filter((p) => p.status === "warn").length;
    return {
      title: this.config.title ?? DEFAULTS.title,
      tiles,
      guests,
      unifi,
      report,
      reportWhen,
      problems,
      nCrit,
      nWarn,
      sev: nCrit ? "crit" : nWarn ? "warn" : "ok",
      pending: Array.isArray(actAttr.pending) ? actAttr.pending : [],
      history: Array.isArray(actAttr.history) ? actAttr.history : [],
      allowed: Array.isArray(actAttr.allowed) ? actAttr.allowed : [],
      agy,
      hasActions: !!actSt,
      firmware,
      wan: this.wan,
    };
  }
}

export function cpuIdFor(statusId: string): string {
  return statusId.replace(/^binary_sensor\./, "sensor.").replace(/_status$/, "_cpu_usage");
}
export function memIdFor(statusId: string): string {
  return statusId.replace(/^binary_sensor\./, "sensor.").replace(/_status$/, "_memory_usage_percentage");
}
export function stateIdFor(clientsId: string): string {
  return clientsId.replace(/_clients$/, "_state");
}

export function unifiSev(s?: string): Sev {
  if (s === undefined) return "ok";
  if (UNIFI_OK.has(s)) return "ok";
  if (UNIFI_BUSY.has(s)) return "warn";
  return "crit";
}

const STATE_RO: Record<string, string> = {
  disconnected: "Offline",
  offline: "Offline",
  unavailable: "indisponibil",
  upgrading: "update",
  provisioning: "provizionare",
  pending: "în așteptare",
  heartbeat_missed: "fără semnal",
  adopting: "adoptare",
};
export function stateLabel(s: string): string {
  return STATE_RO[s] ?? s.replace(/_/g, " ");
}

export function fmt(n: number | undefined, digits = 0): string {
  return n === undefined ? "—" : n.toFixed(digits);
}

/** Send Approve / Ignore for a pending runbook action (handled on the Proxmox host). */
export async function decideAction(hass: HomeAssistant, id: string, decision: "approve" | "ignore"): Promise<void> {
  await hass.callService("mqtt", "publish", {
    topic: "homelab/actions/cmd",
    payload: JSON.stringify({ id, decision }),
  });
}

const ACTION_RO: Record<string, string> = {
  start_guest: "Pornește guest",
  restart_guest: "Repornește guest",
  restart_z2m: "Repornește Zigbee2MQTT",
  restart_mqtt: "Repornește MQTT",
  test: "Test",
  update_ct: "Actualizează",
  update_host: "Actualizează Proxmox",
  rollback_ct: "Revino la snapshot",
  reboot_host: "Repornește Proxmox",
  cleanup: "Curățenie",
  none: "Nicio acțiune",
};
/** Attributes of a WAN monitor sensor, or undefined when missing or older than 5 minutes (service stopped). */
export function wanInfo(e?: { state: string; attributes: Record<string, unknown> }): WanInfo | undefined {
  if (!e || NO_VALUE.has(e.state)) return undefined;
  const a = e.attributes as WanInfo;
  return a.ts && Date.now() - new Date(a.ts).getTime() > 5 * 60000 ? undefined : a;
}

/** 38.2 / 412 / 0.3 — one decimal under 100 Mbps. */
export function fmtRate(v: number): string {
  return v >= 100 ? v.toFixed(0) : v.toFixed(1);
}
/** GB with sensible precision; TB above 1000 GB. */
export function fmtGb(v: number): string {
  return v >= 1000 ? `${(v / 1000).toFixed(2)} TB` : v >= 100 ? `${v.toFixed(0)} GB` : v >= 10 ? `${v.toFixed(1)} GB` : `${v.toFixed(2)} GB`;
}

export function actionLabel(a: string): string {
  return ACTION_RO[a] ?? a;
}

/** "azi 08:02" / "ieri 21:40" / "27.11 08:00". */
export function shortWhen(ts?: string): string {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts;
  const now = new Date();
  const hm = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
  const day0 = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day0(now) - day0(d)) / 86400000);
  return diff === 0 ? `azi ${hm}` : diff === 1 ? `ieri ${hm}` : `${d.toLocaleDateString("ro-RO", { day: "2-digit", month: "2-digit" })} ${hm}`;
}

/** Ask the runbook (on the Proxmox host) for an action; approval actions become pending. */
export async function requestAction(hass: HomeAssistant, action: string, arg = ""): Promise<void> {
  await hass.callService("mqtt", "publish", {
    topic: "homelab/actions/request",
    payload: JSON.stringify({ action, arg }),
  });
}

/** Strip packaging noise from a version for display: "2.1.4-0mosquitto1~trixie1" -> "2.1.4". */
export function shortVer(v?: string): string {
  if (!v) return "";
  return v.replace(/^(v|release-)/, "").replace(/[-+~].*$/, "");
}
