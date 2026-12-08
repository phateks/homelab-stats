export const CARD_VERSION = "1.9.2";

export type Sev = "ok" | "warn" | "crit";

/** One line of the homelab-check report (see scripts/check.sh). */
export interface Check {
  id: string;
  title: string;
  status: Sev;
  value: string;
  detail?: string;
  /** Root cause id when this problem is a consequence of another one. */
  parent?: string;
  /** For root problems: "title: value" of the problems it causes. */
  effects?: string[];
  /** Where the problem comes from: computed live in the card, or the daily report. */
  source?: "live" | "report";
  /** Tile window that shows this problem in context (live problems). */
  view?: string;
}

export interface HistoryDay {
  date: string;
  overall: Sev;
  n_crit: number;
  n_warn: number;
  titles?: string[];
}

/** One component in the daily update check (scripts/updates.sh). */
export interface UpdateItem {
  id: string;
  name: string;
  method: string;
  status: string;
  installed?: string;
  latest?: string;
  app_update?: boolean;
  apt?: number;
  security?: number;
  reboot_needed?: boolean;
  note?: string;
  has_update?: boolean;
  app_known?: boolean;
  /** Set when the last update can be undone: when it ran (epoch s) and what you go back to ("snapshot" for containers, the previous version for Frigate). */
  rollback?: { at: number; to: string };
}

/** Update care merita buton: versiune noua de aplicatie (la host: orice update Proxmox). Pachetele OS singure = "La zi". */
export function isActionable(u: UpdateItem): boolean {
  if (!u.has_update || u.method === "notify") return false;
  // app_known=false: a discovered container whose app version isn't compared; its packages are the update.
  return !!u.app_update || ((u.id === "host" || u.app_known === false) && (u.apt ?? 0) > 0);
}

export interface Report {
  ts?: string;
  overall: Sev;
  problems: Check[];
  checks: Check[];
  history: HistoryDay[];
  updates: UpdateItem[];
}

/** A runbook action waiting for approval (sensor.homelab_check_homelab_actions). */
export interface PendingAction {
  id: string;
  ts: string;
  action: string;
  arg?: string;
  target?: string;
  desc?: string;
  reason?: string;
  by?: string;
}

/** One executed / ignored / expired runbook action. */
export interface ActionLog {
  ts: string;
  action: string;
  arg?: string;
  target?: string;
  reason?: string;
  by?: string;
  approved_by?: string;
  ignored_by?: string;
  ok: boolean;
  result?: string;
}

/** Last agy analysis (sensor.homelab_check_homelab_agy). */
export interface AgyResult {
  ts?: string;
  status: string;
  summary?: string;
  findings?: { problem: string; cause: string; normal: boolean }[];
  proposal?: { action: string; arg?: string; reason?: string };
  confidence?: string;
  runbook?: string;
  duration_s?: number;
}

/** `show`: force a tile on or off. Unset: shown when at least one of its entities exists. */
/**
 * `wan`, `down`, `up`: sensors published by scripts/wan-monitor.sh (homelab-wan.service) from the UniFi gateway API:
 * WAN state with details (ISP, IP, port, speedtest, outages, VPN, data usage) and live download / upload in Mbit/s.
 */
export interface InternetCfg { latency?: string; status?: string; wan?: string; down?: string; up?: string; show?: boolean }

/** Attributes of sensor.homelab_check_wan (homelab/wan/state). */
export interface WanInfo {
  ts?: string;
  status?: string;
  isp?: string | null;
  ip?: string | null;
  type?: string | null;
  uptime_s?: number | null;
  availability?: number | null;
  latency?: number | null;
  monitors?: { target: string; latency?: number; availability?: number }[];
  down?: number;
  up?: number;
  peak24?: { down?: number; up?: number };
  usage?: { today?: { rx: number; tx: number }; month?: { rx: number; tx: number } };
  days?: { d: string; rx: number; tx: number }[];
  port?: { idx?: number; name?: string; speed?: number; full_duplex?: boolean; media?: string; up?: boolean;
    rx_errors?: number; tx_errors?: number; rx_dropped?: number; tx_dropped?: number };
  speedtest?: { down?: number; up?: number; ping?: number; at?: string; status?: string } | null;
  outages?: { ts: string; t?: number; duration_s: number; site?: string }[];
  /** Other sites pinged by the monitor (SITE_PING), e.g. through Site Magic. */
  sites?: { name: string; host: string; up: boolean; latency?: number | null; loss?: number; since?: number | null }[];
  outages_24h?: number;
  vpn?: {
    openvpn?: { name: string; enabled: boolean }[];
    active?: number;
    clients?: { name: string; ip?: string | null; since?: number | string | null; uptime?: number | null; rx?: number | null; tx?: number | null }[];
    site_to_site?: { active?: number; inactive?: number };
  };
}
export interface ProxmoxCfg { cpu?: string; memory?: string; status?: string; show?: boolean }
/** `wan`, `down`, `up`: WAN monitor sensors of this site (homelab-wan@<id>.service), like InternetCfg. */
export interface GatewayCfg { name?: string; temp?: string; cpu?: string; clients?: string; status?: string; wan?: string; down?: string; up?: string; show?: boolean }

/**
 * Manual corrections for one device (gateway, switch, access point), keyed by its `<x>_clients` sensor.
 * The card finds a device's entities itself (its HA device, its child devices, UniFi entities named after it);
 * `include` adds entities, `exclude` removes some. Both take entity ids or patterns with `*`.
 */
export interface DeviceCfg { include?: string[]; exclude?: string[] }

export interface HomelabCardConfig {
  type: string;
  /** Daily report sensor published by homelab-check over MQTT. */
  entity: string;
  /** Runbook state (pending approvals + history). */
  actions_entity?: string;
  /** Last agy analysis. */
  agy_entity?: string;
  title?: string;
  stale_hours?: number;
  theme?: "auto" | "dark" | "light";
  internet?: InternetCfg;
  proxmox?: ProxmoxCfg;
  gateway?: GatewayCfg;
  remote?: GatewayCfg;
  /** Proxmox guest status binary_sensors; default: auto-discover (proxmoxve). */
  guests?: string[] | "auto";
  /** UniFi "<x>_clients" sensors; default: auto-discover (unifi). */
  unifi?: string[] | "auto";
  /** 24h mini graphs in the tiles. */
  sparklines?: boolean;
  /** Extra blocks shown when the dashboard does not give the card a fixed height (masonry). */
  blocks?: number;
  /** Per-device corrections of the auto-detected entities, keyed by the device's `<x>_clients` sensor. */
  devices?: Record<string, DeviceCfg>;
  /** Entity ids (or names) to leave out of guests / UniFi devices, e.g. a removed access point. */
  ignore?: string[];
  /** Fixed card height (px number or CSS length). Overrides the Sections rows; content adapts to it. */
  height?: number | string;
  /** Fixed card width (px number or CSS length), never wider than the column. */
  width?: number | string;
}

/**
 * Built-in defaults (the author's setup). An entity default is used only when it exists in
 * Home Assistant; otherwise the card finds the entities itself (see resolve.ts).
 */
export const DEFAULTS = {
  title: "Homelab",
  entity: "sensor.homelab_check_homelab_status",
  actions_entity: "sensor.homelab_check_homelab_actions",
  agy_entity: "sensor.homelab_check_homelab_agy",
  stale_hours: 26,
  sparklines: true,
  blocks: 3,
  internet: {
    latency: "sensor.ucg_phat_cloudflare_wan_latency",
    status: "sensor.ucg_phat_state",
    wan: "sensor.homelab_check_wan",
    down: "sensor.homelab_check_wan_download",
    up: "sensor.homelab_check_wan_upload",
  },
  proxmox: {
    cpu: "sensor.proxmox_cpu_usage",
    memory: "sensor.proxmox_memory_usage_percentage",
    status: "binary_sensor.proxmox_status",
  },
  gateway: {
    name: "UCG Ultra",
    temp: "sensor.ucg_phat_ucg_phat_cpu_temperature",
    cpu: "sensor.ucg_phat_cpu_utilization",
    clients: "sensor.ucg_phat_clients",
    status: "sensor.ucg_phat_state",
  },
  remote: {
    name: "Dobro",
    temp: "sensor.gateway_lite_gateway_lite_cpu_temperature",
    cpu: "sensor.gateway_lite_cpu_utilization",
    clients: "sensor.gateway_lite_clients",
    status: "sensor.gateway_lite_state",
    wan: "sensor.homelab_check_wan_dobro",
    down: "sensor.homelab_check_wan_dobro_download",
    up: "sensor.homelab_check_wan_dobro_upload",
  },
};

export interface Group {
  key: string;
  title: string;
  icon: string;
  match: (c: Check) => boolean;
}

const pre = (c: Check, ...p: string[]) => p.some((x) => c.id.startsWith(x));
const one = (c: Check, ...ids: string[]) => ids.includes(c.id);

/** Report sections (guests are live and rendered separately). */
export const REPORT_GROUPS: Group[] = [
  {
    key: "services",
    title: "Servicii",
    icon: "mdi:puzzle-outline",
    match: (c) => one(c, "ha", "z2m", "frigate") || pre(c, "cam_", "det_"),
  },
  {
    key: "storage",
    title: "Stocare",
    icon: "mdi:harddisk",
    match: (c) => pre(c, "store_", "smart_") || one(c, "rootfs", "frigate_disk", "lvm_thin"),
  },
  {
    key: "host",
    title: "Host Proxmox",
    icon: "mdi:chip",
    match: (c) => one(c, "mem", "swap", "oom", "systemd", "cpu_temp", "vzdump"),
  },
];

export function chipLabel(c: Check): string {
  const m = c.title.match(/^(?:VM|LXC) \d+ (.+)$/);
  if (m) return m[1];
  return c.title
    .replace(/^Storage /, "")
    .replace(/^Camera /, "")
    .replace(/^Detector /, "detector ")
    .replace(/ host$/, "")
    .replace(/^Servicii systemd$/, "systemd");
}

export const SEV_RANK: Record<Sev, number> = { ok: 0, warn: 1, crit: 2 };
export const worst = (cs: { status: Sev }[]): Sev =>
  cs.reduce<Sev>((w, c) => (SEV_RANK[c.status] > SEV_RANK[w] ? c.status : w), "ok");
